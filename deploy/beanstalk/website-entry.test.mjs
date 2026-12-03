import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { brotliCompressSync, brotliDecompressSync, gunzipSync } from 'node:zlib';
import express from 'express';
import { registerFieldAssets, registerWebsiteEntry } from './website-entry.mjs';

const html = Buffer.from('<!doctype html><title>SR&amp;C</title>' + '<p>Fictional entry</p>'.repeat(100));

/** Use raw HTTP so browser-style transparent decoding cannot hide a bad header. */
async function start(t, directory, packedFile) {
  const app = express();
  registerWebsiteEntry(app, html, packedFile);
  if (directory) {
    registerFieldAssets(app, join(directory, 'field', 'assets'));
    app.use(express.static(directory));
  }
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
    ['gzip, deflate, br, zstd', 'br', brotliDecompressSync],
    ['gzip;q=0.9, br;q=0.9', 'br', brotliDecompressSync],
    ['gzip, br;q=0.5', 'gzip', gunzipSync],
    ['gzip', 'gzip', gunzipSync],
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

test('ships the exact packaged Brotli bytes and never serves an unrelated or damaged copy', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'packed-entry-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, 'website.br');
  const packed = brotliCompressSync(html);
  const headers = { 'Accept-Encoding': 'gzip, deflate, br' };
  for (const bytes of [packed, brotliCompressSync('Old page'), Buffer.from('damaged')]) {
    writeFileSync(file, bytes);
    const read = await start(t, undefined, file);
    const response = await read('/', headers);
    assert.equal(response.headers['content-encoding'], 'br');
    assert.deepEqual(brotliDecompressSync(response.body), html);
    if (bytes === packed) assert.deepEqual(response.body, packed);
  }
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

function fieldDirectory(t) {
  const directory = mkdtempSync(join(tmpdir(), 'field-bundles-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  mkdirSync(join(directory, 'field', 'assets'), { recursive: true });
  writeFileSync(join(directory, 'field', 'index.html'), html);
  return directory;
}

test('field HTML uses revalidated compression and keeps the slash redirect', async t => {
  const read = await start(t, fieldDirectory(t));
  const bare = await read('/field?launch=home');
  assert.equal(bare.status, 301);
  assert.equal(bare.headers.location, '/field/?launch=home');
  for (const path of ['/field/', '/field/index.html']) {
    const accept = { 'Accept-Encoding': 'br, gzip' };
    const response = await read(path, accept);
    assert.equal(response.status, 200);
    assert.match(response.headers['content-type'], /^text\/html/);
    assert.equal(response.headers['cache-control'], 'no-cache');
    assert.equal(response.headers.vary, 'Accept-Encoding');
    assert.deepEqual(brotliDecompressSync(response.body), html);
    assert.deepEqual(gunzipSync((await read(path, { 'Accept-Encoding': 'gzip' })).body), html);
    assert.deepEqual((await read(path)).body, html);
    assert.equal((await read(path, { ...accept, 'If-None-Match': response.headers.etag })).status, 304);
    assert.equal((await read(path, accept, 'HEAD')).body.length, 0);
  }
});

test('field bundles decompress exactly and do not pin the worker or mutable files', async t => {
  const directory = fieldDirectory(t);
  const files = ['index-A_b3X-9f.js', 'index-aB34ef78.css', 'sw.js', 'index.js', 'icon-aB34ef78.svg'];
  for (const file of files) writeFileSync(join(directory, 'field', 'assets', file), html);
  const read = await start(t, directory);
  for (const file of files.slice(0, 2)) {
    const path = '/field/assets/' + file;
    const accept = { 'Accept-Encoding': 'br, gzip' };
    const response = await read(path, accept);
    assert.equal(response.status, 200);
    assert.match(response.headers['content-type'], file.endsWith('.js') ? /javascript/ : /text\/css/);
    assert.match(response.headers['cache-control'], /immutable/);
    assert.equal(response.headers.vary, 'Accept-Encoding');
    assert.deepEqual(brotliDecompressSync(response.body), html);
    assert.deepEqual(gunzipSync((await read(path, { 'Accept-Encoding': 'gzip' })).body), html);
    assert.deepEqual((await read(path)).body, html);
    assert.equal((await read(path, { ...accept, 'If-None-Match': response.headers.etag })).status, 304);
  }
  for (const file of files.slice(2)) {
    const response = await read('/field/assets/' + file, { 'Accept-Encoding': 'br' });
    assert.equal(response.headers['content-encoding'], undefined);
    assert.doesNotMatch(response.headers['cache-control'], /immutable/);
  }
  assert.equal((await read('/field/sw.js')).status, 404);
});
