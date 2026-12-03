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

/** Preserve HTTP errors even if the error body is malformed. Never log response bodies. */
export async function sample(path, request = fetch) {
  const start = performance.now();
  let status = null;
  let error = null;
  try {
    const response = await request(origin + path, {
      redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    status = response.status;
    if (status !== 200) {
      error = 'http';
      await response.body?.cancel();
    } else if (!checks[path](await response.text())) {
      error = 'unexpected-body';
    }
  } catch (cause) {
    error ??= cause.name === 'SyntaxError' ? 'invalid-json' : cause.name || 'request-error';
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
