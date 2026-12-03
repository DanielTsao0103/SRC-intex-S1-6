import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import test from 'node:test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import express from 'express';
import pg from 'pg';
import { createAccount, createAuthRouter } from './auth.mjs';
import { checkStaffSetup, createDatabase } from './database.mjs';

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
  const seedFile = fileURLToPath(new URL('./seed-admin.mjs', import.meta.url));
  const runSeed = (username, password) => promisify(execFile)(process.execPath, [seedFile], {
    env: { ...process.env, LOCAL_DATABASE_URL: `postgresql://intex_app:intex_ci_only@127.0.0.1:${port}/intex`,
      ADMIN_USERNAME: username, ADMIN_PASSWORD: password },
  });
  await Promise.all([runSeed('CIAdmin', adminPassword), runSeed('CIAlternate', adminPassword)]);
  const { rows: admins } = await db.query("SELECT username FROM staff_auth.staff_account WHERE role='Admin'");
  assert.equal(admins.length, 1);
  const adminName = admins[0].username;
  assert.ok(['CIAdmin', 'CIAlternate'].includes(adminName));
  await runSeed(adminName.toLowerCase(), randomBytes(24).toString('hex'));
  assert.equal((await db.query('SELECT count(*)::int AS n FROM staff_auth.staff_account')).rows[0].n, 1);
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
  const admin = await login(adminName, adminPassword);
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

  // A recovery must be deliberate even when the directory has lost its last active Admin.
  await db.query('UPDATE staff_auth.staff_account SET active = false WHERE username = $1', [adminName]);
  try {
    await assert.rejects(runSeed('CIRecovery', adminPassword), /Existing staff accounts need administrator recovery/);
    const { rows: [state] } = await db.query(`SELECT count(*)::int AS total, bool_or(active) AS active
      FROM staff_auth.staff_account WHERE role='Admin'`);
    assert.deepEqual(state, { total: 1, active: false });
  } finally {
    await db.query('UPDATE staff_auth.staff_account SET active = true WHERE username = $1', [adminName]);
  }
});
