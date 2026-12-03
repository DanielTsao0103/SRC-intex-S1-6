// Public, read-only deployment sampler. Keep this outside the application bundle.
import https from 'node:https';
import { buffer } from 'node:stream/consumers';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';

const origin = 'https://solomonriseandcare.1-06.is404.net';
const checks = {
  '/': body => /<!doctype html>/i.test(body) && body.includes('id="root"'),
  '/health/ready': body => JSON.parse(body).status === 'ready',
  '/api/v1/public/pages?slug=%2F': body => {
    const data = JSON.parse(body);
    return 'page' in data && Array.isArray(data.destinations);
  },
};

// Read to completion before validating. A truncated body must fail even if its
// first chunk happens to look like a complete page or readiness response.
async function readText(response) {
  const bytes = await buffer(response);
  switch (response.headers['content-encoding']) {
    case 'br': return brotliDecompressSync(bytes).toString('utf8');
    case 'gzip': return gunzipSync(bytes).toString('utf8');
    default: return bytes.toString('utf8');
  }
}

// A response can pass through several intermediaries. Keep only a bounded hint
// for correlation with service metrics. Never persist raw headers or versions.
function gatewayHint(server) {
  if (typeof server !== 'string') return 'unknown';
  if (/^awselb(?:\/[0-9.]+)?$/i.test(server)) return 'load-balancer';
  if (/^nginx(?:\/[0-9.]+)?$/i.test(server)) return 'web-proxy';
  return 'unknown';
}

// Connection: close requests closure after the response. Disabling the agent
// also makes each probe start on its own socket, independently of previous rounds.
function freshRequest(url, { headers, signal }) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, {
      agent: false, signal,
      headers: { ...headers, 'Accept-Encoding': 'gzip, br', 'Cache-Control': 'no-cache' },
    }, response => {
      // Expose the status before reading the body so a broken 502 is still a 502.
      resolve({
        status: response.statusCode,
        headers: response.headers,
        body: { cancel: () => response.destroy() },
        text: () => readText(response),
      });
    });
    request.on('error', reject);
  });
}

// Injected fetch clients may wrap a transport failure in a lower-level cause.
// Record only fixed classes, never the exception name, message, hostname or stack.
function classifyError(error) {
  const code = error?.cause?.code ?? error?.code;
  if (error instanceof SyntaxError) return 'invalid-json';
  if (['ENOTFOUND', 'EAI_AGAIN', 'EAI_FAIL'].includes(code)) return 'dns';
  if (error?.name === 'TimeoutError' ||
      ['ETIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT'].includes(code)) return 'timeout';
  if (['UND_ERR_SOCKET', 'ECONNRESET', 'ECONNREFUSED', 'EHOSTUNREACH', 'ENETUNREACH', 'EPIPE',
    'ERR_STREAM_PREMATURE_CLOSE'].includes(code)) return 'connection';
  return 'request-error';
}

/** Preserve HTTP errors even if the error body is malformed. Never log response bodies. */
export async function sample(path, request = freshRequest) {
  const start = performance.now();
  const signal = AbortSignal.timeout(8000);
  let status = null;
  let error = null;
  let hint;
  try {
    const response = await request(origin + path, {
      headers: { Connection: 'close' }, redirect: 'manual', cache: 'no-store', signal,
    });
    status = response.status;
    if (status !== 200) {
      error = 'http';
      if (status === 502) {
        const headers = response.headers;
        hint = gatewayHint(headers?.get?.('server') ?? headers?.server);
      }
      await response.body?.cancel();
    } else if (!checks[path](await response.text())) {
      error = 'unexpected-body';
    }
  } catch (cause) {
    // A deadline during body consumption can surface as a socket reset.
    error ??= classifyError(signal.aborted ? signal.reason : cause);
  }
  const result = { path, status, error, ms: Math.round(performance.now() - start) };
  if (hint) result.gatewayHint = hint;
  return result;
}

async function monitor(seconds) {
  if (!Number.isInteger(seconds) || seconds < 1 || seconds > 7200) {
    throw new Error('Supply a whole duration from 1 to 7200 seconds.');
  }
  const stop = new AbortController();
  process.once('SIGINT', () => stop.abort());
  process.once('SIGTERM', () => stop.abort());
  const end = performance.now() + seconds * 1000;
  const totals = { requests: 0, failures: 0, http502: 0 };
  while (!stop.signal.aborted && performance.now() < end) {
    const start = performance.now();
    const at = new Date().toISOString();
    const samples = await Promise.all(Object.keys(checks).map(path => sample(path)));
    totals.requests += samples.length;
    totals.failures += samples.filter(s => s.error).length;
    totals.http502 += samples.filter(s => s.status === 502).length;
    console.log(JSON.stringify({ at, samples }));
    // Skip missed intervals on a slow network. Never retry or overlap rounds.
    const wait = Math.min(start + 2000, end) - performance.now();
    if (wait > 0 && !stop.signal.aborted) {
      try {
        await delay(wait, undefined, { signal: stop.signal });
      } catch (error) {
        if (error.name !== 'AbortError') throw error;
      }
    }
  }
  console.log(JSON.stringify({ finished: new Date().toISOString(), ...totals }));
  if (!totals.requests || totals.failures) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await monitor(Number(process.argv[2] ?? 900));
}
