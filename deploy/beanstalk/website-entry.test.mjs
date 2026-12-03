import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import { test } from 'node:test';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import express from 'express';
import { registerWebsiteEntry } from './website-entry.mjs';

const html = Buffer.from('<!doctype html><title>SR&amp;C</title>' + '<p>Fictional entry</p>'.repeat(100));

/** Use raw HTTP so browser-style transparent decoding cannot hide a bad header. */
async function start(t) {
  const app = express();
  registerWebsiteEntry(app, html);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return async (path, headers = {}, method = 'GET') => {
    const req = request({ host: '127.0.0.1', port: server.address().port, path, headers, method });
    const response = once(req, 'response');
    req.end();
    const [res] = await response;
    const chunks = [];
    for await (const chunk of res) chunks.push(chunk);
    return { status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) };
  };
}

test('negotiates smaller lossless HTML and keeps an uncompressed fallback', async t => {
  const read = await start(t);
  const plain = await read('/');
  assert.equal(plain.status, 200);
  assert.equal(plain.headers['content-encoding'], undefined);
  assert.deepEqual(plain.body, html);
  for (const [accept, encoding, decode] of [
    ['br, gzip', 'br', brotliDecompressSync],
    ['gzip, br', 'gzip', gunzipSync],
    ['gzip, br;q=0', 'gzip', gunzipSync],
  ]) {
    const { status, headers, body } = await read('/index.html', { 'Accept-Encoding': accept });
    assert.equal(status, 200);
    assert.equal(headers['content-encoding'], encoding);
    assert.equal(headers.vary, 'Accept-Encoding');
    assert.match(headers['content-type'], /^text\/html/);
    assert.equal(headers['cache-control'], 'no-cache');
    assert.notEqual(headers.etag, plain.headers.etag);
    assert.ok(body.length < html.length);
    assert.deepEqual(decode(body), html);
  }
  assert.equal((await read('/', { 'Accept-Encoding': 'identity;q=0, *;q=0' })).status, 406);
});

test('supports HEAD and conditional requests without taking over field or API routes', async t => {
  const read = await start(t);
  const accept = { 'Accept-Encoding': 'gzip' };
  const page = await read('/', accept);
  const head = await read('/', accept, 'HEAD');
  assert.equal(head.headers['content-length'], String(page.body.length));
  assert.equal(head.body.length, 0);
  assert.equal((await read('/', { ...accept, 'If-None-Match': page.headers.etag })).status, 304);
  for (const path of ['/field/', '/field/index.html', '/api/v1/setup-status', '/health/ready']) {
    assert.equal((await read(path, accept)).status, 404);
  }
});
