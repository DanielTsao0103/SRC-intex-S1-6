// Exercise the emitted worker with an unavailable network, including a repository subpath.
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const dist = new URL('../dist/', import.meta.url);
const source = await readFile(new URL('field/sw.js', dist), 'utf8');
for (const base of ['https://example.test/', 'https://example.test/SRC-intex-S1-6/']) {
  const scope = base + 'field/';
  const handlers = new Map();
  const stored = new Map();
  const deleted = [];
  let cacheName;
  let requests = [];
  let claimed = false;
  const cache = {
    async addAll(urls) {
      requests = urls;
      for (const url of urls) {
        const relative = url.slice(base.length);
        stored.set(url, await readFile(new URL(relative, dist), 'utf8'));
      }
    },
    async match(request, options) {
      assert.equal(options?.ignoreVary, true, 'public shell match must handle preview Vary: Origin');
      return stored.get(typeof request === 'string' ? request : request.url);
    },
  };
  const context = {
    URL,
    self: { registration: { scope }, clients: { async claim() { claimed = true; } }, addEventListener(name, fn) { handlers.set(name, fn); } },
    caches: { async open(name) { cacheName = name; return cache; }, async keys() { return [cacheName, 'src-field-shell-old', 'unrelated-cache']; }, async delete(name) { deleted.push(name); } },
    fetch: () => { throw new Error('Network unavailable'); },
  };
  vm.runInNewContext(source, context);
  let waiting;
  handlers.get('install')({ waitUntil(promise) { waiting = promise; } });
  await waiting;
  assert(requests.length >= 5);
  assert(requests.every(url => !/main-.*\.(css|js)|\.webp$/.test(url)), 'public/editor assets must not be precached');
  assert(requests.filter(url => url.endsWith('.woff2')).every(url => /\/figtree-(regular|semibold)-[\w-]+\.woff2$/.test(url)), 'only the two shared Figtree faces may be precached');
  assert.equal(requests.filter(url => url.endsWith('.woff2')).length, 2, 'both Figtree faces must be available offline');
  let total = (await stat(new URL('field/sw.js', dist))).size;
  for (const url of requests) total += (await stat(new URL(url.slice(base.length), dist))).size;
  assert(total < 1_000_000, `Field installation exceeds 1 MB: ${total}`);
  const html = stored.get(scope + 'index.html');
  assert.match(html, /manifest.webmanifest/);
  assert.match(html, /assets\/index-/);
  for (const url of [scope, scope + '?launch=home', scope + 'index.html']) {
    let response;
    handlers.get('fetch')({ request: { method: 'GET', mode: 'navigate', url }, respondWith(promise) { response = promise; } });
    assert.equal(await response, html, 'offline reopen must return field HTML');
  }
  for (const url of requests) {
    let response;
    handlers.get('fetch')({ request: { method: 'GET', mode: 'cors', url }, respondWith(promise) { response = promise; } });
    assert.equal(await response, stored.get(url), 'cached dependencies work offline');
  }
  for (const request of [
    { method: 'GET', mode: 'cors', url: base + 'api/v1/session' },
    { method: 'POST', mode: 'cors', url: base + 'api/v1/field-entries/sync' },
    { method: 'GET', mode: 'navigate', url: base },
  ]) handlers.get('fetch')({ request, respondWith() { assert.fail('Worker intercepted unrelated/private request'); } });
  handlers.get('activate')({ waitUntil(promise) { waiting = promise; } });
  await waiting;
  assert.deepEqual(deleted, ['src-field-shell-old']);
  assert(claimed);
  console.log(`PASS ${scope}: offline HTML/dependencies, cache isolation, update cleanup, ${total.toLocaleString()} raw installation bytes`);
}
console.log(`PASS field shell worker checks (${fileURLToPath(dist)})`);
