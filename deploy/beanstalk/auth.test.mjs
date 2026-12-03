// Run: node --test auth.test.mjs   (needs express installed; uses the PGlite PostgreSQL engine
// when available: `npm i --no-save @electric-sql/pglite`, or PGLITE_MODULE=/path/to/pglite/dist/index.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import express from 'express';
import { createAuthRouter, createAccount } from './auth.mjs';
import { postgresDiagnostic } from './database.mjs';

let PGlite;
try { ({ PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite')); } catch { /* skipped below */ }
const skip = PGlite ? false : 'PGlite not installed; cannot run against a PostgreSQL engine';

test('failed staff requests return a safe reference and a matching stdout diagnostic', async t => {
  const privateText = 'postgres://secret:secret@database.internal/private';
  const driverError = Object.assign(new Error(privateText), {
    code: 'ECONNREFUSED', detail: 'private query value', address: '192.0.2.5',
  });
  let failure = driverError;
  const app = express();
  app.use('/api/v1', createAuthRouter({ query: async () => { throw failure; }, secureCookie: false }));
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const cookie = `src_session=${'T'.repeat(43)}`;
  const stdout = t.mock.method(console, 'log', () => {});
  const loginFailure = await fetch(`${origin}/api/v1/session/login`, {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'test-user', password: 'test-password' }),
  });
  const guardFailure = await fetch(`${origin}/api/v1/staff-accounts?ignore=private`, {
    headers: { cookie },
  });
  assert.equal(stdout.mock.callCount(), 2);
  for (const [index, response] of [loginFailure, guardFailure].entries()) {
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { status: 'error', code: 'database_unavailable' });
    const line = stdout.mock.calls[index].arguments[0];
    assert.doesNotMatch(line, /private|secret|192\.0\.2\.5|test-(user|password)|T{43}/);
    const event = JSON.parse(line);
    assert.equal(event.requestId, response.headers.get('x-request-id'));
    assert.match(event.requestId, /^[a-f0-9-]{36}$/);
    assert.equal(event.event, 'postgres_api_error');
    assert.equal(event.code, 'ECONNREFUSED');
    assert.equal(event.reason, 'connection_refused');
    assert.equal(event.phase, index === 0 ? 'handler' : 'session_guard');
    assert.equal(event.route, index === 0 ? '/session/login' : '/staff-accounts');
  }

  failure = Object.assign(new Error(privateText), { code: '42501' });
  const permissionFailure = await fetch(`${origin}/api/v1/staff-accounts`, {
    headers: { cookie },
  });
  assert.equal(permissionFailure.status, 503);
  assert.equal((await permissionFailure.json()).code, 'unavailable');
  assert.equal(JSON.parse(stdout.mock.calls[2].arguments[0]).reason, 'insufficient_privilege');
});

test('PostgreSQL diagnostics distinguish TLS, credential, pool, and query failures', () => {
  for (const [error, reason, connectionFailure] of [
    [{ code: 'ERR_TLS_CERT_ALTNAME_INVALID' }, 'tls_failed', true],
    [{ code: '28P01' }, 'authentication_failed', true],
    [{ message: 'timeout exceeded when trying to connect' }, 'pool_acquire_timed_out', true],
    [{ message: 'Connection terminated due to connection timeout' }, 'connection_timed_out', true],
    [{ message: 'Query read timeout' }, 'query_timed_out_or_cancelled', false],
  ]) {
    assert.deepEqual(postgresDiagnostic(error), { code: error.code ?? null, reason, connectionFailure });
  }
});

async function boot(options = {}) {
  const db = new PGlite();
  await db.exec(readFileSync(new URL('./sql/001_staff_accounts.sql', import.meta.url), 'utf8'));
  const query = (text, params) => db.query(text, params);
  const seeded = await createAccount(query, { username: 'SRCAdmin', password: 'AdminTest', role: 'Admin', displayName: 'Administrator' });
  assert.equal(seeded.ok, true);
  const app = express();
  app.use('/api/v1', createAuthRouter({ query, secureCookie: false, ...options }));
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const origin = base;
  async function call(method, path, { body, cookie, csrf, sendOrigin = true } = {}) {
    const headers = { 'content-type': 'application/json' };
    if (cookie) headers.cookie = cookie;
    if (csrf) headers['x-csrf-token'] = csrf;
    if (sendOrigin) headers.origin = origin;
    const res = await fetch(`${base}/api/v1${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    return { status: res.status, json: text ? JSON.parse(text) : null, setCookie: res.headers.get('set-cookie'), res };
  }
  async function login(username, password) {
    const r = await call('POST', '/session/login', { body: { username, password } });
    return { ...r, cookie: r.setCookie?.split(';')[0], csrf: r.json?.csrfToken };
  }
  return { db, query, call, login, close: async () => { server.close(); await db.close(); } };
}

test('seeded admin can sign in; password is stored only as a hash', { skip }, async () => {
  const t = await boot();
  try {
    const { rows: [row] } = await t.query(`SELECT password_hash FROM staff_account WHERE username = 'SRCAdmin'`);
    assert.match(row.password_hash, /^scrypt\$/);
    assert.ok(!row.password_hash.includes('AdminTest'));
    const ok = await t.login('SRCAdmin', 'AdminTest');
    assert.equal(ok.status, 200);
    assert.equal(ok.json.user.role, 'Admin');
    assert.match(ok.setCookie, /HttpOnly/);
    assert.match(ok.setCookie, /SameSite=Lax/);
    assert.ok(!JSON.stringify(ok.json).includes('password'));
    // Username is case-insensitive, password is not.
    assert.equal((await t.login('srcadmin', 'AdminTest')).status, 200);
    assert.equal((await t.login('SRCAdmin', 'admintest')).status, 401);
  } finally { await t.close(); }
});

test('wrong user and wrong password look identical', { skip }, async () => {
  const t = await boot();
  try {
    const a = await t.login('SRCAdmin', 'nope-nope'), b = await t.login('nobody', 'nope-nope');
    assert.equal(a.status, 401); assert.equal(b.status, 401);
    assert.deepEqual(a.json, b.json);
  } finally { await t.close(); }
});

test('login needs a matching Origin; session endpoint reports state', { skip }, async () => {
  const t = await boot();
  try {
    assert.equal((await t.call('POST', '/session/login', { body: { username: 'SRCAdmin', password: 'AdminTest' }, sendOrigin: false })).status, 403);
    assert.deepEqual((await t.call('GET', '/session')).json, { authenticated: false });
    const s = await t.login('SRCAdmin', 'AdminTest');
    const me = await t.call('GET', '/session', { cookie: s.cookie });
    assert.equal(me.json.authenticated, true);
    assert.equal(me.json.user.username, 'SRCAdmin');
  } finally { await t.close(); }
});

test('only a signed-in Admin with the CSRF token can create accounts; no sign-up route exists', { skip }, async () => {
  const t = await boot();
  try {
    const body = { username: 'Maria.Editor', password: 'Welcome2026', role: 'Editor', displayName: 'Maria' };
    assert.equal((await t.call('POST', '/staff-accounts', { body })).status, 401);
    assert.equal((await t.call('POST', '/signup', { body })).status, 404);
    const admin = await t.login('SRCAdmin', 'AdminTest');
    assert.equal((await t.call('POST', '/staff-accounts', { body, cookie: admin.cookie })).status, 403, 'missing CSRF');
    assert.equal((await t.call('POST', '/staff-accounts', { body, cookie: admin.cookie, csrf: 'wrong' })).status, 403, 'wrong CSRF');
    assert.equal((await t.call('POST', '/staff-accounts', { body, cookie: admin.cookie, csrf: admin.csrf, sendOrigin: false })).status, 403, 'missing Origin');
    const created = await t.call('POST', '/staff-accounts', { body, cookie: admin.cookie, csrf: admin.csrf });
    assert.equal(created.status, 201);
    assert.equal(created.json.account.role, 'Editor');
    assert.ok(!JSON.stringify(created.json).includes('Welcome2026'));
    assert.equal((await t.call('POST', '/staff-accounts', { body: { ...body, username: 'maria.editor' }, cookie: admin.cookie, csrf: admin.csrf })).status, 409, 'case-insensitive duplicate');
    assert.equal((await t.call('POST', '/staff-accounts', { body: { ...body, username: 'x', password: 'short' }, cookie: admin.cookie, csrf: admin.csrf })).status, 422);
    const list = await t.call('GET', '/staff-accounts', { cookie: admin.cookie });
    assert.deepEqual(list.json.accounts.map(a => a.username).sort(), ['Maria.Editor', 'SRCAdmin']);
    assert.ok(!JSON.stringify(list.json).includes('scrypt'));
    // The new employee can sign in but cannot manage accounts.
    const editor = await t.login('Maria.Editor', 'Welcome2026');
    assert.equal(editor.status, 200);
    assert.equal((await t.call('GET', '/staff-accounts', { cookie: editor.cookie })).status, 403);
    assert.equal((await t.call('POST', '/staff-accounts', { body: { ...body, username: 'sneaky' }, cookie: editor.cookie, csrf: editor.csrf })).status, 403);
  } finally { await t.close(); }
});

test('logout ends the session; disabling an account or changing its password signs it out', { skip }, async () => {
  const t = await boot();
  try {
    const admin = await t.login('SRCAdmin', 'AdminTest');
    await t.call('POST', '/staff-accounts', { body: { username: 'viewer1', password: 'Password123', role: 'Viewer' }, cookie: admin.cookie, csrf: admin.csrf });
    const v = await t.login('viewer1', 'Password123');
    const { json: { accounts } } = await t.call('GET', '/staff-accounts', { cookie: admin.cookie });
    const id = accounts.find(a => a.username === 'viewer1').id;
    assert.equal((await t.call('PATCH', `/staff-accounts/${id}`, { body: { password: 'NewPassword456' }, cookie: admin.cookie, csrf: admin.csrf })).status, 200);
    assert.equal((await t.call('GET', '/session', { cookie: v.cookie })).json.authenticated, false, 'old session revoked');
    assert.equal((await t.login('viewer1', 'Password123')).status, 401);
    const v2 = await t.login('viewer1', 'NewPassword456');
    assert.equal(v2.status, 200);
    await t.call('PATCH', `/staff-accounts/${id}`, { body: { active: false }, cookie: admin.cookie, csrf: admin.csrf });
    assert.equal((await t.call('GET', '/session', { cookie: v2.cookie })).json.authenticated, false);
    assert.equal((await t.login('viewer1', 'NewPassword456')).status, 401, 'disabled account cannot sign in');
    const out = await t.call('POST', '/session/logout', { cookie: admin.cookie, csrf: admin.csrf });
    assert.equal(out.status, 200);
    assert.equal((await t.call('GET', '/session', { cookie: admin.cookie })).json.authenticated, false);
  } finally { await t.close(); }
});

test('the last active Admin cannot be disabled or demoted', { skip }, async () => {
  const t = await boot();
  try {
    const admin = await t.login('SRCAdmin', 'AdminTest');
    const id = admin.json.user.id;
    assert.equal((await t.call('PATCH', `/staff-accounts/${id}`, { body: { active: false }, cookie: admin.cookie, csrf: admin.csrf })).status, 409);
    assert.equal((await t.call('PATCH', `/staff-accounts/${id}`, { body: { role: 'Viewer' }, cookie: admin.cookie, csrf: admin.csrf })).status, 409);
    assert.equal((await t.call('GET', '/session', { cookie: admin.cookie })).json.authenticated, true);
  } finally { await t.close(); }
});

test('repeated wrong passwords are throttled, then recover after the window', { skip }, async () => {
  let clock = Date.now();
  const t = await boot({ now: () => clock });
  try {
    for (let i = 0; i < 5; i++) assert.equal((await t.login('SRCAdmin', 'wrong-password')).status, 401);
    assert.equal((await t.login('SRCAdmin', 'AdminTest')).status, 429, 'locked even with the right password');
    clock += 16 * 60 * 1000;
    assert.equal((await t.login('SRCAdmin', 'AdminTest')).status, 200);
  } finally { await t.close(); }
});

test('idle sessions expire', { skip }, async () => {
  let clock = Date.now();
  const t = await boot({ now: () => clock, idleMs: 60_000 });
  try {
    const s = await t.login('SRCAdmin', 'AdminTest');
    clock += 61_000;
    assert.equal((await t.call('GET', '/session', { cookie: s.cookie })).json.authenticated, false);
  } finally { await t.close(); }
});

test('non-admins cannot create accounts or change roles, including their own', { skip }, async () => {
  const t = await boot();
  try {
    const admin = await t.login('SRCAdmin', 'AdminTest');
    for (const [username, role] of [['editor1', 'Editor'], ['viewer1', 'Viewer']]) {
      await t.call('POST', '/staff-accounts', { body: { username, password: 'Password123', role }, cookie: admin.cookie, csrf: admin.csrf });
    }
    const { json: { accounts } } = await t.call('GET', '/staff-accounts', { cookie: admin.cookie });
    const idOf = (name) => accounts.find(a => a.username === name).id;
    for (const [name] of [['editor1'], ['viewer1']]) {
      const s = await t.login(name, 'Password123');
      const self = idOf(name);
      assert.equal((await t.call('PATCH', `/staff-accounts/${self}`, { body: { role: 'Admin' }, cookie: s.cookie, csrf: s.csrf })).status, 403, `${name} cannot promote self`);
      assert.equal((await t.call('PATCH', `/staff-accounts/${idOf('SRCAdmin')}`, { body: { active: false }, cookie: s.cookie, csrf: s.csrf })).status, 403, `${name} cannot disable the admin`);
      assert.equal((await t.call('PATCH', `/staff-accounts/${idOf('SRCAdmin')}`, { body: { password: 'Hijacked999' }, cookie: s.cookie, csrf: s.csrf })).status, 403, `${name} cannot reset the admin password`);
      assert.equal((await t.call('POST', '/staff-accounts', { body: { username: `x${name}`, password: 'Password123', role: 'Admin' }, cookie: s.cookie, csrf: s.csrf })).status, 403, `${name} cannot create accounts`);
    }
    const { rows: [{ role }] } = await t.query(`SELECT role FROM staff_account WHERE username = 'editor1'`);
    assert.equal(role, 'Editor');
    assert.equal((await t.login('SRCAdmin', 'AdminTest')).status, 200, 'admin password unchanged');
  } finally { await t.close(); }
});
