// Mock transport only: no database, AWS account, credential, or real HTTP call.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const directory = await mkdtemp(join(tmpdir(), 'src-api-check-'));
try {
  const outfile = join(directory, 'contracts.mjs');
  await build({ stdin: { contents: `export * from './prototype/src/data/http'; export * from './prototype/src/data/contentApi'; export * from './prototype/src/data/inquiryApi'; export { initialEditor } from './prototype/src/editor/model';`, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'silent' });
  const { createApiClient, createContentApi, createInquiryApi, initialEditor } = await import(pathToFileURL(outfile));
  const requests = [];
  const document = initialEditor().home.draft;
  const value = { id: 'page-1', version: 1, document, publishedRevisionId: null, deletedAt: null };
  let response = () => new Response(JSON.stringify({ data: value }), { headers: { 'Content-Type': 'application/json', ETag: '"v1"' } });
  const client = createApiClient({ origin: 'https://example.test', csrfToken: () => 'csrf-fixture', fetcher: async (url, init) => { requests.push({ url, init }); return response(); } });
  const pages = createContentApi(client), key = 'test-operation-000001';
  assert.equal(requests.length, 0, 'Imports and constructors must not contact a backend');
  assert.equal((await pages.read('page-1')).etag, '"v1"');
  await pages.create(document, key);
  await pages.update('page-1', document, '"v1"');
  assert.equal(requests.at(-1).init.headers.get('If-Match'), '"v1"');
  assert.equal(requests.at(-1).init.headers.get('X-CSRF-Token'), 'csrf-fixture');
  assert.equal(requests.at(-1).init.credentials, 'same-origin');
  assert.equal(requests.at(-1).init.redirect, 'error');
  response = () => new Response(null, { status: 204 });
  await pages.trash('page-1', '"v1"');
  await assert.rejects(pages.read('page-1'), e => e.kind === 'invalid-response', '204 cannot satisfy a record read');
  response = () => new Response(JSON.stringify({ data: value }), { headers: { 'Content-Type': 'application/json' } });
  await pages.restore('page-1', '"v1"', key);
  await pages.publish('page-1', '"v1"', key);
  assert.equal(requests.at(-1).init.headers.get('Idempotency-Key'), key);
  response = () => new Response(JSON.stringify({ data: { items: [value], nextCursor: 'next-page' } }), { headers: { 'Content-Type': 'application/json' } });
  assert.equal((await pages.list('cursor&limit=999')).data.items.length, 1);
  assert.ok(requests.at(-1).url.includes('cursor=cursor%26limit%3D999&limit=50'));
  const beforeInvalid = requests.length;
  assert.throws(() => pages.read('../admin'), /identifier/);
  assert.throws(() => pages.update('page-1', document, ''), /version/);
  assert.throws(() => pages.create({ ...document, sections: [] }, key), /document/);
  await assert.rejects(client.request({ path: '//evil.test', decode: x => x }), /path/);
  await assert.rejects(client.request({ path: '/api/v1/pages', method: 'POST', idempotencyKey: key, publicInquiry: true, decode: x => x }), /limited/);
  await assert.rejects(client.request({ path: '/api/v1/pages', method: 'PATCH', decode: x => x }), /version/);
  await assert.rejects(client.request({ path: '/api/v1/pages', method: 'POST', decode: x => x }), /idempotency/);
  assert.equal(requests.length, beforeInvalid, 'Invalid mutations never reach transport');
  for (const origin of ['http://public.test', 'https://user:password@example.test', 'https://example.test/path']) assert.throws(() => createApiClient({ origin }));
  for (const [status, kind] of [[401,'unauthenticated'],[403,'forbidden'],[404,'not-found'],[409,'conflict'],[412,'conflict'],[422,'validation'],[429,'rate-limited'],[503,'unavailable']]) {
    response = () => new Response('<html>private stack or proxy error</html>', { status, headers: { 'X-Request-Id': 'request-1', 'Retry-After': '10' } });
    const before = requests.length;
    await assert.rejects(pages.read('page-1'), e => e.kind === kind && e.requestId === 'request-1' && !e.message.includes('private stack'));
    assert.equal(requests.length, before + 1, 'No automatic retries');
  }
  for (const body of ['not-json', '{}', JSON.stringify({ data: { ...value, version: -1 } })]) {
    response = () => new Response(body, { headers: { 'Content-Type': 'application/json' } });
    await assert.rejects(pages.read('page-1'), e => e.kind === 'invalid-response');
  }
  response = () => new Response('<html>Static host fallback</html>', { headers: { 'Content-Type': 'text/html' } });
  await assert.rejects(pages.read('page-1'), e => e.kind === 'invalid-response');
  const anonymous = createApiClient({ origin: 'https://example.test', fetcher: async () => { throw Error('Must not send protected mutation'); } });
  await assert.rejects(anonymous.request({ path: '/api/v1/pages', method: 'POST', idempotencyKey: key, decode: x => x }), /CSRF/);
  const totals = { volunteers: 0, giving: 3, overdue: 1 };
  const inquiries = createInquiryApi(client);
  response = () => Response.json({ data: { ...totals, unrelated: 'omitted' } });
  assert.deepEqual((await inquiries.summary()).data, totals);
  assert.equal(new URL(requests.at(-1).url).pathname, '/api/v1/inquiry-summary');
  const groups = ['failed', 'unknown', 'queued', 'dispatching', 'suppressed', 'accepted', 'sent', 'delivered', 'captured']
    .map((status, index) => ({ status, count: index + 1, latestCreatedAt: '2026-12-01T00:00:00Z' }));
  response = () => Response.json({ data: groups.map(row => ({ ...row, extra: 'omitted' })).reverse() });
  assert.deepEqual((await inquiries.outboxSummary()).data, groups);
  assert.equal(new URL(requests.at(-1).url).pathname, '/api/v1/email-outbox/summary');
  assert.equal(requests.at(-1).init.method, 'GET');
  for (const data of [null, {}, [groups[0], groups[0]], [{ ...groups[0], count: 0 }],
    [{ ...groups[0], status: 'other' }], [{ ...groups[0], latestCreatedAt: 'unknown' }]]) {
    response = () => Response.json({ data });
    await assert.rejects(inquiries.outboxSummary(), e => e.kind === 'invalid-response');
  }
  const byStatus = { New: 5, Contacted: 0, 'In conversation': 2, 'Partner/Donor': 1, Closed: 0 };
  response = () => Response.json({ data: { ...totals, byStatus: { ...byStatus, unrelated: 'omitted' } } });
  assert.deepEqual((await inquiries.summary()).data, { ...totals, byStatus });
  for (const invalid of [null, {}, { ...byStatus, New: -1 }, { ...byStatus, 'Partner/Donor': '1' }]) {
    response = () => Response.json({ data: { ...totals, byStatus: invalid } });
    await assert.rejects(inquiries.summary(), e => e.kind === 'invalid-response');
  }
  for (const giving of [-1, 1.2, '1', undefined, null, Number.MAX_SAFE_INTEGER + 1]) {
    response = () => Response.json({ data: { ...totals, giving } });
    await assert.rejects(inquiries.summary(), e => e.kind === 'invalid-response');
  }
  const publicClient = createApiClient({ origin: 'https://example.test', fetcher: async (_url, init) => {
    assert.equal(init.headers.has('X-CSRF-Token'), false);
    return new Response(JSON.stringify({ data: { id: 'inquiry-1', receivedAt: '2026-12-01T00:00:00Z', status: 'New', privateField: 'not returned' } }), { headers: { 'Content-Type': 'application/json' } });
  } });
  assert.equal((await createInquiryApi(publicClient).submit({ message: 'Fictional contract test' }, key)).data.privateField, undefined);
  const inbox = createInquiryApi(client);
  const record = { id: 'INQ-1', type: 'business', name: 'Fictional tester', owner: 'Staff',
    received: '2026-12-01T10:00:00Z', status: 'New', archived: false, overdue: false, pillars: ['Education'],
    original: {}, responseRecordedAt: null, contacts: [], notes: [], owners: [{ id: '4', name: 'Staff' }], ownerStaffId: '4', hasOwner: true };
  response = () => Response.json({ data: record });
  assert.equal((await inbox.get(record.id)).data.related, undefined, 'older instances may omit related inquiries');
  const sibling = { id: 'INQ-2', type: 'other', status: 'Contacted', archived: true, received: record.received };
  const related = { total: 1, items: [sibling] };
  response = () => Response.json({ data: { ...record, related } });
  assert.deepEqual((await inbox.get(record.id)).data.related, related);
  for (const invalid of [{ ...related, total: 0 }, { ...related, items: [{ ...sibling, archived: 'false' }] }]) {
    response = () => Response.json({ data: { ...record, related: invalid } });
    await assert.rejects(inbox.get(record.id), e => e.kind === 'invalid-response');
  }
  response = () => new Response(JSON.stringify({ data: record }), { headers: { 'Content-Type': 'application/json', ETag: '"v2"' } });
  for (const [change, method, suffix, body] of [
    [{ kind: 'response' }, 'PATCH', '', { staffResponse: true }],
    [{ kind: 'owner', ownerStaffId: '4' }, 'PATCH', '', { ownerStaffId: '4' }],
    [{ kind: 'owner', ownerStaffId: null }, 'PATCH', '', { ownerStaffId: null }],
    [{ kind: 'notes', body: { text: 'Recorded' }, key }, 'POST', '/notes', { text: 'Recorded' }],
    [{ kind: 'contacts', body: { name: 'Fictional contact' }, key }, 'POST', '/contacts', { name: 'Fictional contact' }],
    [{ kind: 'contactState', id: 'CONTACT-1', archived: true }, 'PATCH', '/contacts/CONTACT-1', { archived: true }],
  ]) {
    const saved = await inbox.update('INQ-1', change, '"v1"');
    assert.equal(saved.etag, '"v2"');
    const { url, init } = requests.at(-1);
    assert.equal(url, 'https://example.test/api/v1/inquiries/INQ-1' + suffix);
    assert.equal(init.method, method);
    assert.deepEqual(JSON.parse(init.body), body);
    assert.equal(init.headers.get('If-Match'), '"v1"');
    assert.equal(init.headers.get('X-CSRF-Token'), 'csrf-fixture');
    if (method === 'POST') assert.equal(init.headers.get('Idempotency-Key'), key);
  }
  response = () => new Response(JSON.stringify({ data: { ...record, notes: [{ at: 'bad date' }] } }),
    { headers: { 'Content-Type': 'application/json' } });
  await assert.rejects(inbox.get('INQ-1'), e => e.kind === 'invalid-response');
  const networkClient = createApiClient({ origin: 'https://example.test', fetcher: async () => { throw Error('network failure'); } });
  await assert.rejects(networkClient.request({ path: '/api/v1/pages', decode: x => x }), e => e.kind === 'network');
  const blockedFetch = (_url, init) => new Promise((_resolve, reject) => {
    if (init.signal.aborted) reject(init.signal.reason);
    else init.signal.addEventListener('abort', () => reject(init.signal.reason), { once: true });
  });
  const timeoutClient = createApiClient({ origin: 'https://example.test', timeoutMs: 5, fetcher: blockedFetch });
  await assert.rejects(timeoutClient.request({ path: '/api/v1/pages', decode: x => x }), e => e.kind === 'timeout');
  const abort = new AbortController(); abort.abort();
  await assert.rejects(timeoutClient.request({ path: '/api/v1/pages', decode: x => x, signal: abort.signal }), e => e.name === 'AbortError');
  console.log('PASS API readiness: CRUD routes, version/idempotency/CSRF headers, public intake scope, pagination, safe errors, malformed responses, no retries, timeout/abort, no calls before use.');
  console.log('LIMIT: mocked HTTP contract only; no server enforcement, authentication, AWS connectivity or database persistence implemented.');
} finally { await rm(directory, { recursive: true, force: true }); }
