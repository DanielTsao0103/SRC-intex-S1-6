import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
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
  assert.equal((await sample('/', async () => { throw new DOMException('', 'TimeoutError'); })).error, 'timeout');
  const page = body => sample('/api/v1/public/pages?slug=%2F', async () => new Response(body));
  assert.equal((await page('{"page":null,"destinations":[]}')).error, null);
  assert.equal((await page('{}')).error, 'unexpected-body');
});

test('each round opens a fresh socket even when the server supports keep-alive', async t => {
  const sockets = new Set();
  const connections = [];
  const server = createServer((request, response) => {
    sockets.add(request.socket);
    connections.push(request.headers.connection);
    if (connections.length > 3) return request.socket.destroy();
    response.end('{"status":"ready"}');
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}/health/ready`;
  for (let round = 0; round < 3; round++) {
    const result = await sample('/health/ready', (_, options) => fetch(url, options));
    assert.equal(result.error, null);
  }
  assert.deepEqual(connections, ['close', 'close', 'close']);
  assert.equal(sockets.size, 3);
  const closed = await sample('/health/ready', (_, options) => fetch(url, options));
  assert.equal(closed.error, 'connection');
  assert.equal(closed.status, null);
  assert.equal(connections.length, 4, 'the closed connection was not retried');
});

test('network failures are classified without retries or exception details', async () => {
  for (const [code, category] of [
    ['ENOTFOUND', 'dns'], ['EAI_AGAIN', 'dns'], ['UND_ERR_SOCKET', 'connection'],
    ['ECONNRESET', 'connection'], ['ECONNREFUSED', 'connection'], ['ETIMEDOUT', 'timeout'],
    ['UND_ERR_CONNECT_TIMEOUT', 'timeout'], ['unknown private code', 'request-error'],
  ]) {
    let attempts = 0;
    const result = await sample('/', async () => {
      attempts++;
      throw { name: 'private name', message: 'private message', cause: { code } };
    });
    assert.equal(attempts, 1);
    assert.equal(result.status, null);
    assert.equal(result.error, category);
    assert.ok(!JSON.stringify(result).includes('private'));
  }
});
