import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import test from 'node:test';
import express from 'express';
import pg from 'pg';
import { createAccount, createAuthRouter } from './auth.mjs';
import { checkStaffSetup, createDatabase } from './database.mjs';
import { registerInquiries } from './inquiries.mjs';

test('a feature API uses restricted PostgreSQL CRUD with staff roles and CSRF', async (t) => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const pool = new pg.Pool({
    host: '127.0.0.1', port, database: 'intex', user: 'intex_app', password: 'intex_ci_only',
    options: '-c search_path=pg_catalog,staff_auth',
  });
  t.after(() => pool.end());
  const db = createDatabase(pool);

  assert.deepEqual(await checkStaffSetup(db.query), { state: 'failed', code: 'staff_admin_missing' });
  const adminPassword = randomBytes(24).toString('hex');
  const viewerPassword = randomBytes(24).toString('hex');
  assert.equal((await createAccount(db.query, { username: 'CIAdmin', password: adminPassword, role: 'Admin' })).ok, true);
  assert.equal((await createAccount(db.query, { username: 'CIViewer', password: viewerPassword, role: 'Viewer' })).ok, true);
  assert.deepEqual(await checkStaffSetup(db.query), { state: 'ready', code: null });

  const app = express();
  const key = randomBytes(32).toString('hex');
  const read = 'SELECT verifier_hash FROM src_course.android_pairing WHERE verifier_hash = $1';
  const insert = `INSERT INTO src_course.android_pairing (verifier_hash, code_hash, expires_at)
                  VALUES ($1, $2, now() + interval '5 minutes')`;
  app.use('/api/v1', createAuthRouter({
    query: db.query, secureCookie: false,
    registerFeatures(router, { requireStaff, wrap }) {
      const canWrite = requireStaff({ roles: ['Admin', 'Editor'], write: true });
      router.get('/fixture', requireStaff(), wrap(async (_req, res) => {
        const { rows } = await db.query(read, [key]);
        res.json(rows);
      }));
      router.post('/fixture', canWrite, wrap(async (_req, res) => {
        await db.transaction(async (query) => {
          await query(insert, [key, key]);
          assert.equal((await query(read, [key])).rowCount, 1);
        });
        res.sendStatus(201);
      }));
      router.patch('/fixture', canWrite, wrap(async (_req, res) => {
        const result = await db.query('UPDATE src_course.android_pairing SET approved_session = NULL WHERE verifier_hash = $1', [key]);
        res.sendStatus(result.rowCount ? 204 : 404);
      }));
      router.delete('/fixture', requireStaff({ roles: ['Admin'], write: true }), wrap(async (_req, res) => {
        await db.query('DELETE FROM src_course.android_pairing WHERE verifier_hash = $1', [key]);
        res.sendStatus(204);
      }));
    },
  }));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = (method, path, { headers, body } = {}) => fetch(`${origin}/api/v1${path}`, {
    method, headers: { origin, 'content-type': 'application/json', ...headers },
    body: body && JSON.stringify(body),
  });
  async function login(username, password) {
    const res = await request('POST', '/session/login', { body: { username, password } });
    assert.equal(res.status, 200);
    return { cookie: res.headers.get('set-cookie').split(';')[0], 'x-csrf-token': (await res.json()).csrfToken };
  }

  assert.equal((await request('GET', '/fixture')).status, 401);
  const admin = await login('CIAdmin', adminPassword);
  const viewer = await login('CIViewer', viewerPassword);
  assert.equal((await request('POST', '/fixture', { headers: { cookie: admin.cookie } })).status, 403);
  assert.equal((await request('POST', '/fixture', { headers: { ...admin, origin: 'https://invalid.example' } })).status, 403);
  assert.equal((await request('POST', '/fixture', { headers: viewer })).status, 403);
  await assert.rejects(db.transaction(async (query) => {
    await query(insert, [key, key]);
    throw new Error('roll back the test');
  }), /roll back the test/);
  assert.equal((await db.query(read, [key])).rowCount, 0);
  await assert.rejects(db.transaction(async (query) => {
    await query(insert, [key, key]);
    await assert.rejects(query(insert, [key, key]), { code: '23505' });
  }), /PostgreSQL aborted the transaction/);
  assert.equal((await db.query(read, [key])).rowCount, 0);
  assert.equal((await request('POST', '/fixture', { headers: admin })).status, 201);
  assert.deepEqual(await (await request('GET', '/fixture', { headers: viewer })).json(), [{ verifier_hash: key }]);
  assert.equal((await request('PATCH', '/fixture', { headers: admin })).status, 204);
  await assert.rejects(db.query('UPDATE src_course.android_pairing SET code_hash = $2 WHERE verifier_hash = $1', [key, 'other']), { code: '42501' });
  assert.equal((await request('DELETE', '/fixture', { headers: admin })).status, 204);
  assert.deepEqual(await (await request('GET', '/fixture', { headers: admin })).json(), []);
});

test('Work With Us persists consented intake, audited status and archive through the API', async (t) => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const pool = new pg.Pool({
    host: '127.0.0.1', port, database: 'intex', user: 'intex_app', password: 'intex_ci_only',
    options: '-c search_path=pg_catalog,staff_auth',
  });
  t.after(() => pool.end());
  const db = createDatabase(pool);
  const app = express();
  app.use('/secure-only', createAuthRouter({
    query: db.query, registerFeatures: (router, auth) => registerInquiries(router, auth, db),
  }));
  app.use('/api/v1', createAuthRouter({
    query: db.query, secureCookie: false,
    registerFeatures: (router, auth) => registerInquiries(router, auth, db, { allowLocalHttp: true }),
  }));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(origin + '/secure-only/inquiries')).status, 426);
  const request = (method, path, headers = {}, body) => fetch(origin + '/api/v1' + path, {
    method, headers: { origin, 'content-type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const users = {};
  for (const role of ['Admin', 'Editor', 'Viewer']) {
    const username = 'Inquiry' + role + randomBytes(3).toString('hex');
    const password = randomBytes(24).toString('hex');
    assert.equal((await createAccount(db.query, { username, password, role })).ok, true);
    const logged = await request('POST', '/session/login', {}, { username, password });
    assert.equal(logged.status, 200);
    users[role] = { cookie: logged.headers.get('set-cookie').split(';')[0], 'x-csrf-token': (await logged.json()).csrfToken };
  }
  const payload = { type: 'university', name: 'Synthetic tester', email: 'test@example.invalid', phone: '',
    country: 'Solomon Islands', individual: false, organization: 'Test org and role', pillars: ['Education'],
    support: ['student projects'], range: '', university: 'Test university and program', message: 'Synthetic inquiry',
    source: '#/work-with-us', newsletter: false, consent: true };
  const key = { 'idempotency-key': randomBytes(20).toString('hex') };
  assert.equal((await request('POST', '/inquiries', key, { ...payload, consent: false })).status, 422);
  assert.equal((await request('POST', '/inquiries', { ...key, origin: 'https://invalid.example' }, payload)).status, 403);
  assert.equal((await request('GET', '/inquiries')).status, 401);
  const created = await request('POST', '/inquiries', key, payload);
  assert.equal(created.status, 201, await created.clone().text());
  const { data: receipt } = await created.json();
  assert.deepEqual(Object.keys(receipt).sort(), ['id', 'receivedAt', 'status']);
  assert.deepEqual((await (await request('POST', '/inquiries', key, payload)).json()).data, receipt);
  assert.equal((await request('POST', '/inquiries', key, { ...payload, message: 'Changed' })).status, 409);
  const intakeHits = await db.query("SELECT hits FROM src_course.intake_window WHERE bucket LIKE 'inquiry:%' AND period_start=date_trunc('hour',now())");
  assert.deepEqual(intakeHits.rows, [{ hits: 1 }], 'receipt retries do not consume another intake slot');
  const path = '/inquiries/' + receipt.id;
  const detail = await request('GET', path, users.Editor);
  assert.equal(detail.status, 200, await detail.clone().text());
  assert.equal((await detail.json()).data.original.message, payload.message);
  const etag = detail.headers.get('etag');
  const viewer = (await (await request('GET', path, users.Viewer)).json()).data;
  assert.equal(viewer.name, 'Restricted');
  assert.equal(viewer.original, undefined);
  const list = await request('GET', '/inquiries?q=Synthetic&status=New&pillar=Education&type=university', users.Editor);
  assert.equal(list.status, 200, await list.clone().text());
  assert.ok((await list.json()).data.items.some(item => item.id === receipt.id));
  assert.equal((await request('PATCH', path, { ...users.Viewer, 'if-match': etag }, { status: 'Contacted' })).status, 403);
  assert.equal((await request('PATCH', path, users.Editor, { status: 'Contacted' })).status, 428);
  const updated = await request('PATCH', path, { ...users.Editor, 'if-match': etag }, { status: 'Contacted' });
  assert.equal(updated.status, 200, await updated.clone().text());
  const changed = updated.headers.get('etag');
  assert.equal((await updated.json()).data.status, 'Contacted');
  assert.equal((await request('PATCH', path, { ...users.Editor, 'if-match': etag }, { status: 'Closed' })).status, 412);
  assert.equal((await request('DELETE', path, { ...users.Editor, 'if-match': changed })).status, 403);
  assert.equal((await request('DELETE', path, { ...users.Admin, 'if-match': changed })).status, 204);
  const archivedDetail = (await (await request('GET', path, users.Admin)).json()).data;
  assert.deepEqual(archivedDetail.history.map(entry => entry.action), ['Status: New', 'Status: Contacted', 'Archived']);
  const archive = await request('GET', '/inquiries?archived=true&q=' + receipt.id, users.Admin);
  assert.equal((await archive.json()).data.items[0].id, receipt.id);
  const active = await request('GET', '/inquiries?q=' + receipt.id, users.Admin);
  assert.deepEqual((await active.json()).data.items, []);
  const { rows: [persisted] } = await db.query(`
    SELECT q.archived_at IS NOT NULL AS archived, q.row_version, r.message,
      (SELECT count(*)::int FROM src_course.inquiry_status_event WHERE inquiry_id=q.inquiry_id) AS events,
      (SELECT count(*)::int FROM src_course.audit_event WHERE object_ref=q.inquiry_ref AND action='archive' AND actor_account_id IS NOT NULL) AS audits
    FROM src_course.inquiry q JOIN src_course.inquiry_revision r USING (inquiry_id) WHERE q.inquiry_ref=$1`, [receipt.id]);
  assert.deepEqual(persisted, { archived: true, row_version: 3, message: payload.message, events: 2, audits: 1 });
  assert.equal((await request('GET', '/inquiry-summary')).status, 401);
  async function summary(user) {
    const response = await request('GET', '/inquiry-summary', user);
    assert.equal(response.status, 200, await response.clone().text());
    assert.match(response.headers.get('cache-control'), /no-store/);
    return (await response.json()).data;
  }
  assert.deepEqual(await summary(users.Viewer), { volunteers: 0, giving: 0, overdue: 0 });
  const refs = [];
  for (const type of ['donor', 'funder', 'volunteer/mentor']) {
    const created = await request('POST', '/inquiries', { 'idempotency-key': randomBytes(20).toString('hex') },
      { ...payload, type, university: '', range: type === 'volunteer/mentor' ? '' : 'discuss' });
    assert.equal(created.status, 201, await created.clone().text());
    refs.push('/inquiries/' + (await created.json()).data.id);
  }
  assert.deepEqual(await summary(users.Editor), { volunteers: 1, giving: 2, overdue: 0 });
  await db.query("UPDATE src_course.inquiry SET created_at=now()-interval '14 days' WHERE inquiry_ref=$1",
    [refs[0].split('/').pop()]);
  const donor = await request('GET', refs[0], users.Editor);
  assert.equal((await request('PATCH', refs[0], { ...users.Editor, 'if-match': donor.headers.get('etag') },
    { status: 'Contacted' })).status, 200);
  assert.deepEqual(await summary(users.Admin), { volunteers: 1, giving: 1, overdue: 1 });
  for (const ref of refs) {
    const detail = await request('GET', ref, users.Admin);
    assert.equal((await request('DELETE', ref, { ...users.Admin, 'if-match': detail.headers.get('etag') })).status, 204);
  }
  assert.deepEqual(await summary(users.Viewer), { volunteers: 0, giving: 0, overdue: 0 });

  const business = await request('POST', '/inquiries', { 'idempotency-key': randomBytes(20).toString('hex') },
    { ...payload, type: 'business', university: '', source: '#/businesses' });
  assert.equal(business.status, 201);
  const businessRef = (await business.json()).data.id;
  const businessDetail = await request('GET', '/inquiries/' + businessRef, users.Editor);
  assert.equal((await businessDetail.json()).data.original.source, '#/businesses');
});
