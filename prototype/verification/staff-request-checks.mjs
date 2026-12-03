// Local transport doubles let us stop a response before its headers or during JSON.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mock } from 'node:test';
import { transform } from 'esbuild';

const source = await readFile(new URL('../src/data/authApi.ts', import.meta.url), 'utf8');
const { code } = await transform(source, { loader: 'ts', format: 'esm' });
const { requestJson, refreshSession, authMessage } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

const originalFetch = globalThis.fetch;
const calls = [];
let respond;
globalThis.fetch = async (url, init) => {
  calls.push({ url, ...init });
  return respond(init.signal);
};
function stall(signal) {
  return new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  });
}

mock.timers.enable({ apis: ['setTimeout'] });
try {
  respond = stall;
  const first = refreshSession();
  assert.equal(refreshSession(), first, 'Concurrent staff checks share one request');
  const firstCheck = assert.rejects(first, { code: 'timeout' });
  mock.timers.tick(14_999);
  assert.equal(calls[0].signal?.aborted, false, 'A pending staff check needs an abort signal');
  mock.timers.tick(1);
  await firstCheck;
  assert.equal(calls.length, 1, 'A timeout must not retry in the background');

  respond = () => Response.json({ authenticated: false });
  assert.equal(await refreshSession(), null, 'A manual retry gets a fresh request');
  assert.equal(calls.length, 2);
  mock.timers.tick(15_000);
  assert.equal(calls[1].signal.aborted, false, 'Successful requests clear their timer');

  // The body must share the original deadline, even after a slow response header.
  const reading = Promise.withResolvers();
  respond = signal => ({
    status: 200, ok: true, headers: new Headers({ 'content-type': 'application/json' }),
    json() {
      reading.resolve();
      return stall(signal);
    },
  });
  const save = requestJson('POST', '/pages/test/draft', { version: 2 });
  mock.timers.tick(12_000);
  await reading.promise;
  const outcome = assert.rejects(save, error => {
    assert.equal(error.code, 'unknown_result');
    assert.match(authMessage(error), /check .*before/i);
    return true;
  });
  mock.timers.tick(3_000);
  await outcome;
  assert.equal(calls.length, 3, 'Never replay a write after losing its response');

  respond = stall;
  const cancel = new AbortController();
  const abandoned = requestJson('GET', '/pages', undefined, cancel.signal);
  cancel.abort();
  await assert.rejects(abandoned, { name: 'AbortError' });
  const count = calls.length;
  await assert.rejects(requestJson('GET', '/pages', undefined, cancel.signal), { name: 'AbortError' });
  assert.equal(calls.length, count, 'A pre-cancelled read must not start a request');

  respond = () => { throw new TypeError('Connection lost'); };
  await assert.rejects(requestJson('GET', '/pages'), { code: 'network' });
  await assert.rejects(requestJson('PATCH', '/staff-accounts/test', {}), { code: 'unknown_result' });
  await assert.rejects(requestJson('POST', '/session/logout', {}), { code: 'sign_out_unknown' });
  await assert.rejects(requestJson('POST', '/session/login', {}), { code: 'sign_in_unknown' });
  respond = () => new Response('<html>Gateway error</html>', { status: 502 });
  await assert.rejects(requestJson('POST', '/pages/test/publish', {}), { code: 'unknown_result' });
  respond = () => Response.json({ code: 'unavailable' }, { status: 503 });
  await assert.rejects(requestJson('POST', '/pages/test/draft', {}), { code: 'unknown_result' });
  respond = () => Response.json({ code: 'practice_disabled' }, { status: 503 });
  await assert.rejects(requestJson('POST', '/consents/practice', {}), { code: 'practice_disabled' });
  respond = () => new Response('{', { headers: { 'content-type': 'application/json' } });
  await assert.rejects(requestJson('POST', '/pages/test/draft', {}), { code: 'unknown_result' });

  respond = () => Response.json({ code: 'validation', fields: { displayName: 'Too long' } }, { status: 422 });
  await assert.rejects(requestJson('PATCH', '/staff-accounts/test', {}), {
    code: 'validation', status: 422, fields: { displayName: 'Too long' },
  });
  respond = () => Response.json({ version: 3 });
  assert.deepEqual(await requestJson('POST', '/pages/test/draft', {}), { version: 3 });
  console.log('PASS staff request deadlines, cancellation, manual recovery and uncertain writes.');
} finally {
  globalThis.fetch = originalFetch;
  mock.timers.reset();
}
