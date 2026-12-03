import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer, get } from 'node:http';
import https from 'node:https';
import { once } from 'node:events';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { sample } from './monitor-release.mjs';

// Exercise the default client and its request options. Only the destination and
// TLS layer are replaced, so no test needs a remote site or a certificate.
async function localServer(t, respond, afterHeaders) {
  const server = createServer(respond);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  t.mock.method(globalThis, 'fetch', () => { throw Error('Unexpected fetch'); });
  t.mock.method(https, 'get', (url, options, receive) => {
    const { pathname, search } = new URL(url);
    assert.equal(options.agent, false);
    return get(`http://127.0.0.1:${server.address().port}${pathname}${search}`, options, response => {
      receive(response);
      if (afterHeaders) setImmediate(afterHeaders);
    });
  });
}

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
  await localServer(t, (request, response) => {
    sockets.add(request.socket);
    connections.push(request.headers.connection);
    if (connections.length > 3) return request.socket.destroy();
    response.end('{"status":"ready"}');
  });
  for (let round = 0; round < 3; round++) {
    const result = await sample('/health/ready');
    assert.equal(result.error, null);
  }
  assert.deepEqual(connections, ['close', 'close', 'close']);
  assert.equal(sockets.size, 3);
  const closed = await sample('/health/ready');
  assert.equal(closed.error, 'connection');
  assert.equal(closed.status, null);
  assert.equal(connections.length, 4, 'the closed connection was not retried');
});

test('reads compressed pages and checks the complete publication response', async t => {
  const paths = [];
  await localServer(t, (req, res) => {
    paths.push(req.url);
    if (req.url === '/') {
      res.setHeader('Content-Encoding', 'br');
      return res.end(brotliCompressSync('<!doctype html><div id="root"></div>'));
    }
    res.setHeader('Content-Encoding', 'gzip');
    res.end(gzipSync(paths.length === 2 ? '{"page":null,"destinations":[]}' : '{}'));
  });
  const pages = '/api/v1/public/pages?slug=%2F';
  assert.equal((await sample('/')).error, null);
  assert.equal((await sample(pages)).error, null);
  assert.equal((await sample(pages)).error, 'unexpected-body');
  assert.deepEqual(paths, ['/', pages, pages]);
});

test('retains the first status on a broken body and does not follow redirects', async t => {
  const statuses = [502, 302, 200];
  let requests = 0;
  await localServer(t, (_req, res) => {
    res.writeHead(statuses[requests++] ?? 500, { 'Content-Length': 500, Location: '/' });
    res.end('{"status":"ready"}'); // Complete JSON, incomplete HTTP body.
  });
  for (const status of statuses) {
    const result = await sample('/health/ready');
    assert.equal(result.status, status);
    assert.equal(result.error, status === 200 ? 'connection' : 'http');
  }
  assert.equal(requests, 3);
});

for (const headersSent of [false, true]) {
  test(`one deadline covers the response ${headersSent ? 'body' : 'headers'}`, async t => {
    const controller = new AbortController();
    const expire = () => controller.abort(new DOMException('', 'TimeoutError'));
    t.mock.method(AbortSignal, 'timeout', ms => {
      assert.equal(ms, 8000);
      return controller.signal;
    });
    let requests = 0;
    await localServer(t, (_req, res) => {
      requests++;
      if (headersSent) res.write('partial');
      else expire();
    }, expire);
    const result = await sample('/health/ready');
    assert.equal(result.status, headersSent ? 200 : null);
    assert.equal(result.error, 'timeout');
    assert.equal(requests, 1);
  });
}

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

test('502 evidence retains only a bounded gateway hint, never a raw header', async t => {
  const cases = [
    [502, 'awselb/2.0', 'load-balancer'],
    [502, 'nginx/1.26.2', 'web-proxy'],
    [502, 'nginx-proxy private details', 'unknown'],
    [502, undefined, 'unknown'],
    [503, 'nginx', undefined],
    [200, 'awselb/2.0', undefined],
  ];
  let calls = 0;
  await localServer(t, (_req, res) => {
    const [status, server] = cases[calls++];
    if (server) res.setHeader('Server', server);
    res.writeHead(status, { 'X-Record': 'private details' });
    res.end(status === 200 ? '{"status":"ready"}' : 'private details');
  });
  for (const [status, server, hint] of cases) {
    const result = await sample('/health/ready');
    assert.equal(result.status, status);
    assert.equal(result.gatewayHint, hint);
    assert.equal(Object.hasOwn(result, 'gatewayHint'), status === 502);
    assert.equal(result.error, status === 200 ? null : 'http');
    const serialized = JSON.stringify(result);
    assert.ok(!serialized.includes('private details'));
    if (server) assert.ok(!serialized.includes(server));
  }
  assert.equal(calls, cases.length);
});
