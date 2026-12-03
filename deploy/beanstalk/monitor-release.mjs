// Public, read-only deployment sampler. Keep this outside the application bundle.
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const origin = 'https://solomonriseandcare.1-06.is404.net';
const checks = {
  '/': body => /<!doctype html>/i.test(body) && body.includes('id="root"'),
  '/health/ready': body => JSON.parse(body).status === 'ready',
  '/api/v1/public/pages?slug=%2F': body => {
    const data = JSON.parse(body);
    return 'page' in data && Array.isArray(data.destinations);
  },
};

// Node fetch wraps DNS and transport failures in TypeError with a lower-level cause.
// Record only fixed classes, never the exception name, message, hostname or stack.
function classifyError(error) {
  const code = error?.cause?.code ?? error?.code;
  if (error instanceof SyntaxError) return 'invalid-json';
  if (['ENOTFOUND', 'EAI_AGAIN', 'EAI_FAIL'].includes(code)) return 'dns';
  if (error?.name === 'TimeoutError' ||
      ['ETIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT'].includes(code)) return 'timeout';
  if (['UND_ERR_SOCKET', 'ECONNRESET', 'ECONNREFUSED', 'EHOSTUNREACH', 'ENETUNREACH', 'EPIPE'].includes(code)) return 'connection';
  return 'request-error';
}

/** Preserve HTTP errors even if the error body is malformed. Never log response bodies. */
export async function sample(path, request = fetch) {
  const start = performance.now();
  let status = null;
  let error = null;
  try {
    const response = await request(origin + path, {
      // A warm socket can conceal failures that affect a new visitor.
      headers: { Connection: 'close' }, redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    status = response.status;
    if (status !== 200) {
      error = 'http';
      await response.body?.cancel();
    } else if (!checks[path](await response.text())) {
      error = 'unexpected-body';
    }
  } catch (cause) {
    error ??= classifyError(cause);
  }
  return { path, status, error, ms: Math.round(performance.now() - start) };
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
