import test from 'node:test';
import assert from 'node:assert/strict';
import { sample } from './monitor-release.mjs';

test('keeps a 502 visible and never retries or records its body', async () => {
  let attempts = 0;
  const result = await sample('/', async (_url, options) => {
    attempts++;
    assert.equal(options.redirect, 'manual');
    return new Response('upstream details', { status: 502 });
  });
  assert.equal(attempts, 1);
  assert.equal(result.status, 502);
  assert.equal(result.error, 'http');
  assert.ok(!JSON.stringify(result).includes('upstream details'));
});

test('distinguishes readiness, fallback HTML, invalid JSON and timeouts', async () => {
  const ready = body => sample('/health/ready', async () => new Response(body));
  assert.equal((await ready('{"status":"ready"}')).error, null);
  assert.equal((await ready('{"status":"unavailable"}')).error, 'unexpected-body');
  assert.equal((await ready('<html>')).error, 'invalid-json');
  assert.equal((await sample('/', async () => { throw new DOMException('', 'TimeoutError'); })).error, 'TimeoutError');
  const page = body => sample('/api/v1/public/pages?slug=%2F', async () => new Response(body));
  assert.equal((await page('{"page":null,"destinations":[]}')).error, null);
  assert.equal((await page('{}')).error, 'unexpected-body');
});
