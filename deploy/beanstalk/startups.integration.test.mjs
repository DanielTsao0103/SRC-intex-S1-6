import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import test from 'node:test';
import express from 'express';
import pg from 'pg';
import { createAccount } from './auth.mjs';
import { createAuthRouter } from './fixture-login.mjs';
import { createDatabase } from './database.mjs';
import { registerEditor } from './editor.mjs';
import { registerStartups } from './startups.mjs';

test('startup profiles, photo clearance, permissions and conflicting edits', async t => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const pool = new pg.Pool({ host: '127.0.0.1', port, database: 'intex', user: 'intex_app', password: 'intex_ci_only',
    options: '-c search_path=pg_catalog,staff_auth' });
  t.after(() => pool.end());
  const db = createDatabase(pool);
  const app = express();
  app.use('/api/v1', createAuthRouter({ query: db.query, secureCookie: false,
    registerFeatures(router, auth) {
      registerEditor(router, auth, db, { allowLocalHttp: true });
      registerStartups(router, auth, db);
    } }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const request = (path, headers = {}, body) => fetch(origin + '/api/v1' + path, {
    method: body ? 'POST' : 'GET', headers: { origin, 'content-type': 'application/json', ...headers },
    body: body && JSON.stringify(body),
  });
  async function login(role) {
    const username = 'Startup' + role + randomBytes(5).toString('hex');
    const password = randomBytes(24).toString('hex');
    assert.ok((await createAccount(db.query, { username, password, role })).ok);
    const response = await request('/session/login', {}, { username, password });
    assert.equal(response.status, 200);
    return { cookie: response.headers.get('set-cookie').split(';')[0], 'x-csrf-token': (await response.json()).csrfToken };
  }
  const editor = await login('Editor');
  const admin = await login('Admin');
  const viewer = await login('Viewer');
  const staff = async () => (await (await request('/startups', admin)).json()).startups;
  const visitors = async () => (await (await request('/public/startups')).json()).data.startups;
  assert.equal(await visitors(), null);
  assert.equal((await staff()).length, 6);
  const save = (body, user = admin) => request('/startups', user, body);
  const photo = id => request('/public/startups/photos/' + id);
  const upload = async kind => {
    const response = await request('/pages/images', admin, { kind, name: 'Synthetic fixture', alt: 'Test pixel',
      place: 'Test site', credit: 'Test credit', noPeople: true, approved: true,
      data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGPgENX7DwABvwFLzrhCKAAAAABJRU5ErkJggg==' });
    assert.equal(response.status, 201);
    return (await response.json()).id;
  };
  const picture = await upload('photo');
  const logo = await upload('logo');
  const profile = { name: 'Test only', status: '', partner: '', description: 'Synthetic', location: 'Test province', startedOn: '',
    jobs: 0, employees: 2, progress: 'Testing', asOf: '2025-01-01', source: 'Private test evidence', stage: 'in-progress', running: false,
    published: false, photos: [picture, 'business-class'] };
  const create = { id: null, version: 0, profile };
  assert.equal((await request('/startups')).status, 401);
  assert.equal((await request('/startups', editor)).status, 200);
  assert.equal((await request('/startups', viewer)).status, 403);
  assert.equal((await save(create, viewer)).status, 403);
  assert.equal((await save(create, { cookie: admin.cookie })).status, 403);
  for (const invalid of [{ employees: -1 }, { jobs: -1 }, { jobs: 1.5 }, { stage: 'bad' }, { photos: [logo] },
    { photos: [picture, picture] }, { photos: ['upload-' + '0'.repeat(32)] }, { startedOn: '2025-02-29' },
    { published: true, source: '' }, { published: true, asOf: '' }]) {
    assert.equal((await save({ ...create, profile: { ...profile, ...invalid } })).status, 422);
  }
  // The shared picker must keep a new upload out of Startups until an Admin reviews it.
  assert.equal((await save(create)).status, 422);
  assert.equal((await photo(picture)).status, 404);
  assert.equal((await request('/consents/photos/' + picture, admin, {
    version: 0, decision: 'approved',
    review: { roster: 'none', subjects: [], rights: 'Synthetic fixture', expires: '', notes: '', checked: true, safe: true },
  })).status, 200);
  assert.equal((await save({ initialize: true, version: 0 })).status, 200);
  assert.equal((await visitors()).length, 6);
  assert.equal((await save({ initialize: true, version: 0 })).status, 409);
  const result = await save({ ...create, version: 1 });
  assert.equal(result.status, 200);
  const { id } = await result.json();
  assert.deepEqual((await staff()).find(row => row.id === id), { id, version: 2, ...profile });
  const read = async () => (await visitors()).find(row => row.id === id);
  assert.equal(await read(), undefined);
  assert.equal((await photo(picture)).status, 404);
  const release = { id, version: 2, profile: { ...profile, published: true } };
  assert.equal((await save(release)).status, 200);
  assert.equal((await save(release)).status, 409);
  const first = await read();
  assert.equal(first.stage, 'in-progress');
  assert.equal(first.jobs, 0);
  assert.equal(first.employees, 2);
  assert.equal(first.progress, 'Testing');
  assert.equal(first.photos[0].alt, 'Test pixel');
  assert.equal(first.photos[1].id, 'business-class');
  assert.equal('source' in first, false);
  assert.equal((await photo(picture)).status, 200);
  const established = { ...release.profile, running: true, stage: 'established', jobs: 7, photos: [] };
  assert.equal((await save({ id, version: 3, profile: established })).status, 200);
  assert.equal((await read()).stage, 'established');
  assert.equal((await read()).jobs, 7);
  assert.equal((await photo(picture)).status, 404);
  assert.equal((await save({ ...release, version: 4 })).status, 200);
  assert.equal((await read()).stage, 'in-progress');
  assert.equal((await save({ id, version: 5, profile })).status, 200);
  assert.equal(await read(), undefined);
  assert.equal((await photo(picture)).status, 404);
  assert.equal((await save({ ...release, version: 6 })).status, 200);
  assert.equal((await save({ id, version: 6, remove: true })).status, 409);
  assert.equal((await save({ id, version: 7, remove: true })).status, 200);
  assert.equal((await staff()).some(row => row.id === id), false);
  assert.equal(await read(), undefined);
  assert.equal((await photo(picture)).status, 404);
  const audit = await db.query(`SELECT COUNT(*)::int AS revisions FROM src_course.content_page p
    JOIN src_course.content_revision USING(content_page_id) WHERE p.slug='@policy/startups-staff'`);
  assert.equal(audit.rows[0].revisions, 8);
  assert.equal((await save({ version: 8, id: 'farming-gardens', move: -1 }, editor)).status, 200);
  assert.equal((await visitors())[0].id, 'farming-gardens');
  let version = 9;
  for (const item of await staff()) {
    assert.equal((await save({ id: item.id, version: version++, remove: true })).status, 200);
  }
  assert.deepEqual(await visitors(), []);
  const privateCopy = await db.query(`SELECT count(*)::int AS leaked FROM src_course.safe_public_content r
    JOIN src_course.content_page p USING(content_page_id) WHERE p.slug='@policy/startups-staff'`);
  assert.equal(privateCopy.rows[0].leaked, 0);
});
