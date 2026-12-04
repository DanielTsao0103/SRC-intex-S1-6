import { initializeNumbers } from './site-numbers.mjs';
import { trackerSampleAmounts } from '../../prototype/src/data/siteNumbers.ts';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createHash, randomBytes } from 'node:crypto';
import test from 'node:test';
import express from 'express';
import pg from 'pg';
import { createAccount } from './auth.mjs';
import { createAuthRouter } from './fixture-login.mjs';
import { actorId, checkStaffSetup, createDatabase } from './database.mjs';
import { inquiryCsvCell, registerInquiries } from './inquiries.mjs';
import { registerEditor } from './editor.mjs';
import { initializeKpiSamples, registerMeasurementTickers } from './measurement-tickers.mjs';
import { blankSection } from '../../prototype/src/editor/model.ts';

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

async function checkRepeatIntake(request, db, users, payload) {
  const email = 'returning@example.invalid';
  const submit = async (key, changes) => {
    const response = await request('POST', '/inquiries', { 'idempotency-key': key },
      { ...payload, type: 'other', university: '', email, ...changes });
    assert.equal(response.status, 201, await response.clone().text());
    return (await response.json()).data.id;
  };
  const key = () => randomBytes(20).toString('hex');
  const firstKey = key();
  const secondKey = key();
  const first = { email: ' Returning@Example.Invalid ', name: 'First name', message: 'First message', phone: '111' };
  const second = { name: 'Second name', message: 'Second message', phone: '222' };
  const [a, b] = await Promise.all([submit(firstKey, first), submit(secondKey, second)]);
  assert.notEqual(a, b);
  assert.deepEqual(await Promise.all([submit(firstKey, first), submit(secondKey, second)]), [a, b]);
  const { rows } = await db.query(`
    SELECT q.submitter_person_id, p.full_name, p.phone, r.submitted_name, r.submitted_phone, r.message
    FROM src_course.inquiry q JOIN src_course.person p ON p.person_id=q.submitter_person_id
    JOIN src_course.inquiry_revision r USING (inquiry_id)
    WHERE r.submitted_email=$1 ORDER BY q.inquiry_id`, [email]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].submitter_person_id, rows[1].submitter_person_id, 'repeat intake must reuse one public contact');
  assert.equal(rows[1].full_name, rows[0].submitted_name);
  assert.equal(rows[1].phone, rows[0].submitted_phone);
  assert.deepEqual(rows.map(r => [r.submitted_name, r.submitted_phone, r.message]).sort(),
    [[first.name, first.phone, first.message], [second.name, second.phone, second.message]]);

  const detail = await request('GET', '/inquiries/' + a, users.Editor);
  const original = (await detail.json()).data;
  const updated = await request('PATCH', '/inquiries/' + a,
    { ...users.Editor, 'if-match': detail.headers.get('etag') }, { status: 'Contacted' });
  assert.equal(updated.status, 200);
  const other = await request('GET', '/inquiries/' + b, users.Editor);
  const sibling = (await other.json()).data;
  assert.deepEqual(sibling.history.map(entry => entry.action), ['Status: New']);
  assert.deepEqual(sibling.related, { total: 1, items: [
    { id: a, type: 'other', status: 'Contacted', archived: false, received: original.received },
  ] });
  assert.deepEqual(original.related, { total: 1, items: [
    { id: b, type: 'other', status: 'New', archived: false, received: sibling.received },
  ] });
  assert.deepEqual((await updated.json()).data.related, original.related, 'saving status keeps related links');
  const read = async (id, headers) => (await (await request('GET', '/inquiries/' + id, headers)).json()).data;
  assert.equal((await read(b, users.Viewer)).related, undefined, 'restricted details omit contact relationships');
  const archived = await request('DELETE', '/inquiries/' + a, { ...users.Admin, 'if-match': updated.headers.get('etag') });
  assert.equal(archived.status, 204);
  assert.deepEqual((await read(a, users.Editor)).related, original.related);
  const afterArchive = await read(b, users.Admin);
  assert.deepEqual(afterArchive.related.items, [{ ...sibling.related.items[0], archived: true }]);
  assert.deepEqual(afterArchive.history, sibling.history, 'archiving another inquiry does not change this history');
  const otherEmail = 'returning+other@example.invalid';
  const { rows: [unrelated] } = await db.query(`
    INSERT INTO src_course.person(person_ref,full_name,email,created_at)
    VALUES ('CONTACT-' || gen_random_uuid(), 'Unrelated contact', $1, now()) RETURNING person_id`, [otherEmail]);
  const different = await submit(key(), { email: otherEmail });
  const personFor = async ref => (await db.query(
    'SELECT submitter_person_id FROM src_course.inquiry WHERE inquiry_ref=$1', [ref])).rows[0].submitter_person_id;
  assert.notEqual(await personFor(different), rows[0].submitter_person_id);
  assert.notEqual(await personFor(different), unrelated.person_id);

  // Model two pre-existing public contacts at a shared address. Neither is safe to select automatically.
  const legacyEmail = 'shared@example.invalid';
  const legacy = await personFor(await submit(key(), { email: legacyEmail }));
  await db.query('UPDATE src_course.person SET email=NULL WHERE person_id=$1', [legacy]);
  const extra = await personFor(await submit(key(), { email: legacyEmail }));
  await db.query('UPDATE src_course.person SET email=$2 WHERE person_id=$1', [legacy, legacyEmail]);
  assert.notEqual(extra, legacy);
  const separateRef = await submit(key(), { email: legacyEmail });
  const separate = await personFor(separateRef);
  assert.deepEqual((await read(separateRef, users.Editor)).related, { total: 0, items: [] },
    'a matching email without a persisted contact link is not a related inquiry');
  assert.notEqual(separate, legacy);
  assert.notEqual(separate, extra);
}

async function inquiryFixture(t, options = {}) {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const pool = new pg.Pool({
    host: '127.0.0.1', port, database: 'intex', user: 'intex_app', password: 'intex_ci_only',
    options: '-c search_path=pg_catalog,staff_auth',
  });
  t.after(() => pool.end());
  const db = createDatabase(pool);
  const app = express();
  app.set('trust proxy', 'loopback');
  app.use('/secure-only', createAuthRouter({
    query: db.query, registerFeatures: (router, auth) => registerInquiries(router, auth, db),
  }));
  app.use('/api/v1', createAuthRouter({
    query: db.query, secureCookie: false,
    registerFeatures: (router, auth) => {
      const worker = registerInquiries(router, auth, db, { allowLocalHttp: true, ...options });
      if (worker) t.after(() => worker.stop());
      registerEditor(router, auth, db, { allowLocalHttp: true });
      registerMeasurementTickers(router, auth, db);
    },
  }));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = (method, path, headers = {}, body) => fetch(origin + '/api/v1' + path, {
    method, headers: { origin, 'content-type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { db, request, origin };
}

async function addTickerGiftFixtures(db, historical = false) {
  return db.transaction(async query => {
    await query('SET LOCAL search_path=pg_catalog,src_course');
    const token = randomBytes(12).toString('hex');
    const accounts = {};
    for (const role of ['editor', 'admin']) {
      const { rows: [person] } = await query(
        'INSERT INTO src_course.person(person_ref,full_name,created_at) VALUES ($1,$2,now()) RETURNING person_id',
        [token + role, 'Synthetic ' + role]);
      const { rows: [account] } = await query(
        'INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at) VALUES ($1,$2,$3,now()) RETURNING account_id',
        [person.person_id, token + role, token + role + '@example.invalid']);
      await query('INSERT INTO src_course.account_access_role(account_id,role_code,granted_at) VALUES ($1,$2,now())',
        [account.account_id, role]);
      accounts[role] = { id: account.account_id, person: person.person_id };
    }
    const { rows: [organization] } = await query(
      "INSERT INTO src_course.organization(organization_ref,name) VALUES ($1,'Ticker test office') RETURNING organization_id", [token]);
    const { rows: [document] } = await query(
      "INSERT INTO src_course.document(document_ref,title,access_class) VALUES ($1,'Synthetic receipt evidence','private') RETURNING document_id", [token]);
    const { rows: [evidence] } = await query(
      `INSERT INTO src_course.document_version(document_id,version_no,object_key,sha256,mime_type,uploaded_by,uploaded_at)
       VALUES ($1,1,$2,repeat('1',64),'text/plain',$3,now()) RETURNING document_version_id`,
      [document.document_id, 'ticker-fixture/' + token, accounts.editor.id]);
    const references = {};
    if (historical) {
      const { rows: [project] } = await query(`INSERT INTO src_course.project(project_ref,name,description,status)
        VALUES ($1,'Test project','Synthetic spending','active') RETURNING project_id`, [token]);
      await query(`INSERT INTO src_course.expenditure_record(source_system,source_transaction_ref,revision_no,
        project_id,paid_on,currency_code,amount,description,record_state,evidence_version_id,recorded_by,verified_by,verified_at)
        SELECT 'fixture', $1 || offset_month::text, 1, $2, date_trunc('month',now() AT TIME ZONE 'Pacific/Guadalcanal')
          - offset_month * interval '1 month', 'USD', 90, 'Fixture expense','paid',$3,$4,$5,now()
        FROM generate_series(0,3) offset_month`,
        [token, project.project_id, evidence.document_version_id, accounts.editor.id, accounts.admin.id]);
    }
    for (const { currency, suffix, approved } of [
      { currency: 'SBD', suffix: 'sbd', approved: true },
      { currency: 'USD', suffix: 'usd', approved: true },
      { currency: 'USD', suffix: 'pending', approved: false },
    ]) {
      const reference = token + '-' + suffix;
      references[suffix] = reference;
      const { rows: [gift] } = await query(
        `INSERT INTO src_course.donation(donation_ref,provider,provider_account_ref,external_transaction_ref,
         recipient_organization_id,donor_person_id,created_at)
         VALUES ($1,'fixture',$2,$1,$3,$4,now()) RETURNING donation_id`,
        [reference, token, organization.organization_id, accounts.editor.person]);
      const { rows: [revision] } = await query(
        `INSERT INTO src_course.donation_revision(donation_id,version_no,received_on,currency_code,gross_amount,
         fee_amount,evidence_version_id,recorded_by,created_at)
         VALUES ($1,1,(now() AT TIME ZONE 'Pacific/Guadalcanal')::date - $5::int * interval '1 month',
           $2,100.25,1.10,$3,$4,now()) RETURNING donation_revision_id`,
        [gift.donation_id, currency, evidence.document_version_id, accounts.editor.id, historical ? 3 : 0]);
      if (!approved) continue;
      await query("INSERT INTO src_course.donation_review(donation_revision_id,decision,reviewed_by,reviewed_at) VALUES ($1,'approved',$2,now())",
        [revision.donation_revision_id, accounts.admin.id]);
      if (currency === 'SBD') {
        await query(`INSERT INTO src_course.donation_event(donation_id,external_event_ref,event_type,amount,
          effective_on,evidence_version_id,recorded_by) VALUES ($1,$2,'refund',12.05,current_date,$3,$4)`,
          [gift.donation_id, reference + '-refund', evidence.document_version_id, accounts.admin.id]);
      }
    }
    return references;
  });
}

test('Work With Us persists consented intake, audited status and archive through the API', async (t) => {
  const { db, request, origin } = await inquiryFixture(t);
  assert.equal((await fetch(origin + '/secure-only/inquiries')).status, 426);
  const users = {}, staff = {};
  for (const role of ['Admin', 'Editor', 'Viewer']) {
    const username = 'Inquiry' + role + randomBytes(3).toString('hex');
    const password = randomBytes(24).toString('hex');
    assert.equal((await createAccount(db.query, { username, password, role })).ok, true);
    const logged = await request('POST', '/session/login', {}, { username, password });
    assert.equal(logged.status, 200);
    const login = await logged.json();
    users[role] = { cookie: logged.headers.get('set-cookie').split(';')[0], 'x-csrf-token': login.csrfToken };
    staff[role] = login.user;
  }
  const tickerPath = '/metrics/tickers';
  assert.equal((await request('GET', tickerPath)).status, 401);
  for (const role of ['Editor', 'Viewer']) {
    assert.equal((await request('GET', tickerPath, users[role])).status, 403);
  }
  async function readTickers() {
    const response = await request('GET', tickerPath, users.Admin);
    assert.equal(response.status, 200, await response.clone().text());
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const { data } = await response.json();
    assert.ok(Number.isFinite(new Date(data.asOf).valueOf()));
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Pacific/Guadalcanal' }).format(new Date(data.asOf));
    const [year, month] = today.split('-').map(Number);
    assert.deepEqual(data.planning, data.donations.map(({ currency }) =>
      ({ currency, projectedFunding: null, monthlyCosts: null })));
    assert.deepEqual(data.monthly, data.donations.flatMap(({ currency }) =>
      Array.from({ length: 6 }, (_, i) => {
        const key = new Date(Date.UTC(year, month - 6 + i, 1)).toISOString().slice(0, 7);
        return { currency, month: key, grossAmount: i === 5 ? '100.25' : '0' };
      })));
    return { inquiries: data.inquiries, donations: data.donations };
  }
  assert.deepEqual(await readTickers(), { inquiries: '0', donations: [] });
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
  assert.deepEqual(await readTickers(), { inquiries: '1', donations: [] }, 'one persisted intake despite an idempotent replay');
  const path = '/inquiries/' + receipt.id;
  const detail = await request('GET', path, users.Editor);
  assert.equal(detail.status, 200, await detail.clone().text());
  assert.equal((await detail.json()).data.original.message, payload.message);
  const etag = detail.headers.get('etag');
  const viewer = (await (await request('GET', path, users.Viewer)).json()).data;
  assert.deepEqual(viewer, { id: receipt.id, name: payload.name, received: receipt.receivedAt,
    confirmationStatus: null, responseRecordedAt: null });
  const viewerList = await request('GET', '/inquiries?q=' + encodeURIComponent(payload.name), users.Viewer);
  assert.deepEqual((await viewerList.json()).data.items, [viewer]);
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
  await addTickerGiftFixtures(db);
  assert.deepEqual(await readTickers(), { inquiries: '0', donations: [
    { currency: 'SBD', grossAmount: '100.25', adjustedAmount: '87.10' },
    { currency: 'USD', grossAmount: '100.25', adjustedAmount: '99.15' },
  ] });
  await addTickerGiftFixtures(db, true);
  const snapshot = await (await request('GET', tickerPath, users.Admin)).json();
  assert.deepEqual(snapshot.data.planning, [
    { currency: 'SBD', projectedFunding: '33.42', monthlyCosts: null },
    { currency: 'USD', projectedFunding: '33.42', monthlyCosts: '90.00' },
  ], 'Three closed months exclude current activity and pending gifts, keeping currency totals independent');
  const { rows: [persisted] } = await db.query(`
    SELECT q.archived_at IS NOT NULL AS archived, q.row_version, r.message,
      (SELECT count(*)::int FROM src_course.inquiry_status_event WHERE inquiry_id=q.inquiry_id) AS events,
      (SELECT count(*)::int FROM src_course.audit_event WHERE object_ref=q.inquiry_ref AND action='archive' AND actor_account_id IS NOT NULL) AS audits
    FROM src_course.inquiry q JOIN src_course.inquiry_revision r USING (inquiry_id) WHERE q.inquiry_ref=$1`, [receipt.id]);
  assert.deepEqual(persisted, { archived: true, row_version: 3, message: payload.message, events: 2, audits: 1 });
  assert.equal((await request('GET', '/inquiry-summary')).status, 401);
  const empty = { New: 0, Contacted: 0, 'In conversation': 0, 'Partner/Donor': 0, Closed: 0 };
  async function summary(user) {
    const response = await request('GET', '/inquiry-summary', user);
    assert.equal(response.status, 200, await response.clone().text());
    assert.match(response.headers.get('cache-control'), /no-store/);
    return (await response.json()).data;
  }
  assert.deepEqual(await summary(users.Viewer), { volunteers: 0, giving: 0, overdue: 0, byStatus: empty });
  const refs = [];
  for (const type of ['donor', 'funder', 'volunteer/mentor']) {
    const created = await request('POST', '/inquiries', { 'idempotency-key': randomBytes(20).toString('hex') },
      { ...payload, type, university: '', range: type === 'volunteer/mentor' ? '' : 'discuss' });
    assert.equal(created.status, 201, await created.clone().text());
    refs.push('/inquiries/' + (await created.json()).data.id);
  }
  assert.deepEqual(await summary(users.Editor), { volunteers: 1, giving: 2, overdue: 0, byStatus: { ...empty, New: 3 } });
  await db.query("UPDATE src_course.inquiry SET created_at=now()-interval '14 days' WHERE inquiry_ref=$1",
    [refs[0].split('/').pop()]);
  const donor = await request('GET', refs[0], users.Editor);
  assert.equal((await request('PATCH', refs[0], { ...users.Editor, 'if-match': donor.headers.get('etag') },
    { status: 'Contacted' })).status, 200);
  assert.deepEqual(await summary(users.Admin), {
    volunteers: 1, giving: 1, overdue: 1, byStatus: { ...empty, New: 2, Contacted: 1 },
  });
  for (const status of ['In conversation', 'Partner/Donor', 'Closed']) {
    const current = await request('GET', refs[0], users.Editor);
    const change = await request('PATCH', refs[0], { ...users.Editor, 'if-match': current.headers.get('etag') }, { status });
    assert.equal(change.status, 200);
    assert.deepEqual((await summary(users.Viewer)).byStatus, { ...empty, New: 2, [status]: 1 });
    const limited = await request('GET', '/inquiries?status=' + encodeURIComponent(status), users.Viewer);
    assert.equal((await limited.json()).data.items.length, 3, 'Viewer inbox does not expose private status through filtering');
    const filtered = await request('GET', '/inquiries?status=' + encodeURIComponent(status), users.Admin);
    assert.deepEqual((await filtered.json()).data.items.map(row => '/inquiries/' + row.id), [refs[0]]);
  }
  for (const ref of refs) {
    const detail = await request('GET', ref, users.Admin);
    assert.equal((await request('DELETE', ref, { ...users.Admin, 'if-match': detail.headers.get('etag') })).status, 204);
  }
  assert.deepEqual(await summary(users.Viewer), { volunteers: 0, giving: 0, overdue: 0, byStatus: empty });

  const business = await request('POST', '/inquiries', { 'idempotency-key': randomBytes(20).toString('hex') },
    { ...payload, type: 'business', university: '', source: '#/businesses' });
  assert.equal(business.status, 201);
  const businessRef = (await business.json()).data.id;
  assert.deepEqual((await summary(users.Viewer)).byStatus, { ...empty, New: 1 }, 'Business inquiries count in All new');
  const businessDetail = await request('GET', '/inquiries/' + businessRef, users.Editor);
  assert.equal((await businessDetail.json()).data.original.source, '#/businesses');
  await t.test('one form saves all follow-up fields atomically and retries without duplicate append records', async () => {
    const created = await request('POST', '/inquiries', { 'idempotency-key': randomBytes(20).toString('hex') },
      { ...payload, name: 'Combined form fixture' });
    assert.equal(created.status, 201);
    const path = '/inquiries/' + (await created.json()).data.id;
    const initial = await request('GET', path, users.Admin);
    const version = initial.headers.get('etag');
    const before = (await initial.json()).data;
    const changes = { status: 'In conversation', ownerStaffId: staff.Admin.id, staffResponse: true,
      note: { text: 'One reviewed follow-up' }, contact: { name: 'Fictional contact', email: 'combined@example.invalid', phone: '' } };
    const headers = { ...users.Admin, 'if-match': version, 'idempotency-key': randomBytes(20).toString('hex') };
    assert.equal((await request('PATCH', path, { ...headers, ...users.Viewer }, { changes })).status, 403);
    assert.equal((await request('PATCH', path, headers, { changes: { ...changes, contact: { name: '' } } })).status, 422);
    // Reject a syntactically valid owner after an earlier status change; no partial save may remain.
    assert.equal((await request('PATCH', path, headers, { changes: { status: 'Closed', ownerStaffId: staff.Viewer.id } })).status, 422);
    const unchanged = await request('GET', path, users.Admin);
    assert.equal(unchanged.headers.get('etag'), version);
    assert.deepEqual((await unchanged.json()).data, before);
    const saved = await request('PATCH', path, headers, { changes });
    assert.equal(saved.status, 200, await saved.clone().text());
    const after = (await saved.json()).data;
    assert.equal(after.status, 'In conversation');
    assert.equal(after.ownerStaffId, staff.Admin.id);
    assert.ok(after.responseRecordedAt);
    assert.equal(after.notes.length, 1);
    assert.equal(after.contacts.length, 1);
    const retry = await request('PATCH', path, headers, { changes });
    assert.equal(retry.status, 200);
    assert.equal(retry.headers.get('etag'), saved.headers.get('etag'));
    assert.deepEqual((await retry.json()).data, after);
    assert.equal((await request('PATCH', path, { ...headers, 'idempotency-key': randomBytes(20).toString('hex') }, { changes })).status, 412);
    assert.equal((await request('PATCH', path, headers, { changes: { status: 'Closed' } })).status, 409);
    const fresh = (await (await request('GET', path, users.Admin)).json()).data;
    assert.deepEqual(fresh, after);
    const returned = await request('PATCH', path, { ...users.Admin, 'if-match': saved.headers.get('etag'),
      'idempotency-key': randomBytes(20).toString('hex') },
      { changes: { ownerStaffId: null, note: { text: 'Return to intake with context' } } });
    assert.equal(returned.status, 200);
    assert.equal((await returned.json()).data.ownerStaffId, null, 'explicit unassignment wins over automatic note claiming');
    assert.equal((await request('DELETE', path, { ...users.Admin, 'if-match': returned.headers.get('etag') })).status, 204);
  });

  await t.test('staff follow-up survives separate sessions, retries, contact restoration and archive', async () => {
    await checkFollowUp({ request, db, users, staff, ref: businessRef, original: payload.message });
  });

  await t.test('repeat submissions share only an unambiguous public contact and keep separate histories', async () => {
    await checkRepeatIntake(request, db, users, payload);
  });

  await t.test('inquiries retain public source pages and an original receipt across archival', async () => {
    const sourcePage = '/pages/page-outreach';
    const document = { schema: 1, template: 'generic', meta: { label: 'Outreach', slug: '/outreach', archived: false },
      sections: [blankSection('text', 'hero')] };
    const save = version => request('POST', sourcePage + '/draft', users.Editor, { version, document });
    const publish = (version, revision) => request('POST', sourcePage + '/publish', users.Editor, { version, revision });
    const submit = async (source, expected, id = randomBytes(20).toString('hex')) => {
      const result = await request('POST', '/inquiries', { 'idempotency-key': id }, { ...payload, source });
      assert.equal(result.status, 201, await result.clone().text());
      const { data } = await result.json();
      const detail = await request('GET', '/inquiries/' + data.id, users.Editor);
      assert.equal((await detail.json()).data.original.source, expected);
      return data.id;
    };
    await submit('#/about', '#/about');
    assert.equal((await save(0)).status, 200);
    const draftKey = randomBytes(20).toString('hex');
    const draftInquiry = await submit('#/outreach', 'Direct entry', draftKey);
    // Replay a pre-change receipt, which folded the same path into Direct entry.
    const legacyKey = randomBytes(20).toString('hex');
    const digest = input => createHash('sha256').update(input).digest('hex');
    const { name, email, phone, organization, country, range, university, message, type, individual,
      pillars, support, newsletter } = payload;
    const legacyBody = { name, email, phone, organization, country, range, university, message,
      source: 'Direct entry', type, individual, pillars, support, newsletter };
    await db.query(`INSERT INTO src_course.request_receipt(scope,request_key,fingerprint,result)
      SELECT scope,$1,$2,result FROM src_course.request_receipt WHERE scope='work-with-us' AND request_key=$3`,
    [digest(legacyKey), digest(JSON.stringify(legacyBody)), digest(draftKey)]);
    assert.equal((await publish(1, 1)).status, 200);
    assert.equal(await submit('#/outreach', 'Direct entry', legacyKey), draftInquiry);
    const retryKey = randomBytes(20).toString('hex');
    const original = await submit('#/outreach', '#/outreach', retryKey);
    // A previous release must be able to replay a receipt created by this release.
    const { rows: [stored] } = await db.query(`SELECT fingerprint FROM src_course.request_receipt
      WHERE scope='work-with-us' AND request_key=$1`, [digest(retryKey)]);
    assert.equal(stored.fingerprint, digest(JSON.stringify(legacyBody)));
    // These two pages share the deployed Direct entry bucket. Keep the first source immutable.
    assert.equal(await submit('#/about', '#/outreach', retryKey), original);
    assert.equal((await request('POST', '/inquiries', { 'idempotency-key': retryKey },
      { ...payload, source: '#/work-with-us' })).status, 409);
    document.meta.slug = '/new-outreach';
    assert.equal((await save(2)).status, 200);
    assert.equal((await publish(3, 2)).status, 200);
    await submit('#/outreach', '#/outreach');
    await submit('#/new-outreach', '#/new-outreach');
    document.meta.archived = true;
    assert.equal((await save(4)).status, 200);
    assert.equal((await publish(5, 3)).status, 200);
    await submit('#/outreach', 'Direct entry');
    assert.equal(await submit('#/outreach', '#/outreach', retryKey), original);
  });
});

async function checkFollowUp({ request, db, users, staff, ref, original }) {
  const path = '/inquiries/' + ref;
  const read = async role => (await (await request('GET', path, users[role])).json()).data;
  // Backdate this disposable fixture past the five business days in the installed inquiry calendar.
  await db.query("UPDATE src_course.inquiry SET created_at=now()-interval '14 days' WHERE inquiry_ref=$1", [ref]);
  const start = await request('GET', path, users.Admin);
  const { data: initial } = await start.json();
  assert.equal(initial.overdue, true);
  assert.equal(initial.responseRecordedAt, null);
  assert.ok(initial.owners.some(person => person.id === staff.Editor.id));
  assert.ok(!initial.owners.some(person => person.id === staff.Viewer.id));
  let version = start.headers.get('etag');
  const write = async (role, method, suffix, body, expected = 200, key = randomBytes(20).toString('hex'), match = version) => {
    const response = await request(method, path + suffix, { ...users[role], 'if-match': match, 'idempotency-key': key }, body);
    assert.equal(response.status, expected, await response.clone().text());
    if (response.ok) version = response.headers.get('etag');
    return expected === 200 ? (await response.json()).data : null;
  };
  const contacted = await write('Editor', 'PATCH', '', { status: 'Contacted' });
  assert.equal(contacted.overdue, true, 'a status change does not record a response');
  await write('Editor', 'PATCH', '', { ownerStaffId: staff.Viewer.id }, 403);
  await write('Editor', 'PATCH', '', { ownerStaffId: staff.Editor.id, status: 'Closed' }, 422);
  const assigned = await write('Editor', 'PATCH', '', { ownerStaffId: staff.Editor.id });
  assert.equal(assigned.owner, staff.Editor.username);
  assert.equal((await read('Editor')).ownerStaffId, staff.Editor.id);
  const list = await request('GET', '/inquiries?owner=' + staff.Editor.username, users.Editor);
  assert.ok((await list.json()).data.items.some(item => item.id === ref));
  await write('Editor', 'PATCH', '', { ownerStaffId: null }, 403);
  await write('Editor', 'PATCH', '', { ownerStaffId: staff.Admin.id }, 403);
  assert.equal((await write('Admin', 'PATCH', '', { ownerStaffId: null })).owner, 'Unassigned intake queue');
  await write('Admin', 'PATCH', '', { ownerStaffId: staff.Admin.id });
  assert.equal((await request('GET', path, users.Editor)).status, 404);
  const hidden = await request('GET', '/inquiries?q=' + ref, users.Editor);
  assert.deepEqual((await hidden.json()).data.items, []);
  await write('Editor', 'POST', '/notes', { text: 'Assigned elsewhere' }, 404);
  await write('Admin', 'PATCH', '', { ownerStaffId: null });
  await write('Admin', 'PATCH', '', { status: 'New' });
  const note = { text: '  Follow up next week.  ' };
  await write('Viewer', 'POST', '/notes', note, 403);
  await write('Editor', 'POST', '/notes', { text: '   ' }, 422);
  await write('Editor', 'POST', '/notes', { ...note, actor: 'Other' }, 422);
  const initialVersion = version, noteKey = randomBytes(20).toString('hex');
  const claimed = await write('Editor', 'POST', '/notes', note, 200, noteKey);
  assert.equal(claimed.ownerStaffId, staff.Editor.id);
  assert.equal(claimed.status, 'Contacted');
  assert.equal(claimed.responseRecordedAt, null);
  assert.equal((await read('Editor')).ownerStaffId, staff.Editor.id);
  const afterNote = version;
  const retry = await write('Editor', 'POST', '/notes', note, 200, noteKey, initialVersion);
  assert.equal(afterNote, version);
  assert.equal(retry.notes.length, 1);
  assert.equal(retry.overdue, true, 'notes and ownership changes do not record a response');
  assert.equal(retry.notes[0].actor, staff.Editor.username);
  assert.ok(Number.isFinite(Date.parse(retry.notes[0].at)));
  await write('Editor', 'POST', '/notes', { text: 'Other' }, 409, noteKey);
  await write('Admin', 'POST', '/notes', { text: 'New entry' }, 412, undefined, initialVersion);
  await write('Admin', 'POST', '/notes', { text: 'Scheduled' });
  const contact = { name: 'Fictional coordinator', email: ' Test2@Example.invalid ', phone: ' 000-555 ' };
  await write('Editor', 'POST', '/contacts', { name: ' ' }, 422);
  await write('Editor', 'POST', '/contacts', { ...contact, email: 'invalid' }, 422);
  const contactVersion = version, contactKey = randomBytes(20).toString('hex');
  await write('Editor', 'POST', '/contacts', contact, 200, contactKey);
  const saved = await write('Editor', 'POST', '/contacts', contact, 200, contactKey, contactVersion);
  assert.equal(saved.contacts.length, 1);
  const [person] = saved.contacts;
  assert.deepEqual(person, { ...contact, id: person.id, email: 'test2@example.invalid', phone: '000-555', archived: false });
  const link = '/contacts/' + person.id;
  await write('Editor', 'PATCH', link, { archived: true }, 403);
  await write('Admin', 'PATCH', link, { archived: true });
  assert.deepEqual((await read('Editor')).contacts, []);
  assert.equal((await read('Admin')).contacts[0].archived, true);
  await write('Admin', 'PATCH', link, { archived: false });
  assert.deepEqual((await read('Editor')).contacts, [person]);
  const viewer = await read('Viewer');
  assert.deepEqual(Object.keys(viewer).sort(), ['confirmationStatus', 'id', 'name', 'received', 'responseRecordedAt']);
  assert.equal(viewer.responseRecordedAt, null);
  const overdue = async () => (await (await request('GET', '/inquiries?overdue=true&q=' + ref, users.Editor)).json()).data.items;
  assert.equal((await overdue()).length, 1);
  await write('Viewer', 'PATCH', '', { staffResponse: true }, 403);
  await write('Editor', 'PATCH', '', { staffResponse: false }, 422);
  await write('Editor', 'PATCH', '', { staffResponse: true, status: 'Closed' }, 422);
  await write('Editor', 'PATCH', '', { status: 'New' });
  const response = await write('Editor', 'PATCH', '', { staffResponse: true });
  assert.equal(response.status, 'Contacted');
  assert.equal(response.overdue, false);
  assert.ok(Number.isFinite(Date.parse(response.responseRecordedAt)));
  assert.equal((await read('Admin')).responseRecordedAt, response.responseRecordedAt);
  assert.equal((await read('Viewer')).responseRecordedAt, response.responseRecordedAt);
  assert.equal((await overdue()).length, 0);
  const replied = await request('GET', '/inquiries?q=' + ref, users.Editor);
  assert.equal((await replied.json()).data.items[0].responseRecordedAt, response.responseRecordedAt);
  const respondedVersion = version;
  await write('Admin', 'PATCH', '', { staffResponse: true });
  assert.equal(version, respondedVersion, 'recording the first response twice does not add another event');
  await write('Admin', 'PATCH', '', { ownerStaffId: staff.Admin.id });
  await write('Admin', 'DELETE', '', undefined, 204);
  await write('Editor', 'POST', '/notes', { text: 'After archive' }, 404);
  await write('Admin', 'POST', '/notes', { text: 'After archive' }, 409);
  const archived = await read('Admin');
  assert.equal(archived.original.message, original);
  assert.equal(archived.owner, staff.Admin.username);
  assert.deepEqual(archived.notes.map(n => [n.number, n.text]), [[1, 'Follow up next week.'], [2, 'Scheduled']]);
  assert.deepEqual(archived.contacts, [person]);
  const actions = archived.history.map(event => event.action);
  assert.equal(actions.at(-1), 'Archived');
  for (const action of ['Status: New', 'Status: Contacted', 'Assigned to ' + staff.Editor.username,
    'Returned to intake queue', 'Assigned to ' + staff.Admin.username, 'Claimed by the staff member who added the note',
    'Note added', 'Additional contact added', 'Additional contact archived', 'Additional contact restored']) {
    assert.ok(actions.includes(action), action);
  }
  assert.equal(archived.history.find(event => event.action === 'Staff response recorded').actor, staff.Editor.username);
  const { rows } = await db.query(`SELECT
    a.auth_subject AS owner, a.disabled_at IS NOT NULL AS reference_only,
    (SELECT count(*)::int FROM src_course.inquiry_status_event e WHERE e.inquiry_id=q.inquiry_id AND staff_response) AS responses,
    (SELECT count(*)::int FROM src_course.inquiry_contact c WHERE c.inquiry_id=q.inquiry_id) AS contacts,
    (SELECT count(*)::int FROM src_course.inquiry_note n WHERE n.inquiry_id=q.inquiry_id) AS notes,
    (SELECT count(*)::int FROM src_course.inquiry_revision r WHERE r.inquiry_id=q.inquiry_id) AS revisions
    FROM src_course.inquiry q JOIN src_course.account a ON a.account_id=q.owner_account_id WHERE q.inquiry_ref=$1`, [ref]);
  assert.deepEqual(rows, [{ owner: 'staff_auth:' + staff.Admin.id, reference_only: true, responses: 1, contacts: 1, notes: 2, revisions: 1 }]);
}

test('staff audit lookup preserves the identity after field access is activated', async (t) => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const fixture = { host: '127.0.0.1', port, database: 'intex' };
  const runtime = new pg.Pool({ ...fixture, user: 'intex_app', password: 'intex_ci_only' });
  const owner = new pg.Pool({ ...fixture, user: 'postgres', password: 'intex_fixture_only' });
  t.after(() => Promise.all([runtime.end(), owner.end()]));

  const db = createDatabase(runtime);
  const staff = { id: 'audit-' + randomBytes(8).toString('hex'), displayName: 'Field audit fixture' };
  const lookup = () => db.transaction(query => actorId(query, staff));
  const original = await lookup();
  assert.equal((await owner.query(
    'UPDATE src_course.account SET disabled_at=NULL WHERE account_id=$1 AND disabled_at IS NOT NULL',
    [original],
  )).rowCount, 1);
  assert.equal(await lookup(), original);
});

test('inquiry CSV quotes human-readable fields and keeps spreadsheet operators as text', () => {
  assert.equal(inquiryCsvCell(null), '""');
  assert.equal(inquiryCsvCell('Staff, "A"'), '"Staff, ""A"""');
  assert.equal(inquiryCsvCell('Education\r\nteam'), '"Education team"');
  for (const prefix of ['=', '+', '-', '@']) {
    assert.equal(inquiryCsvCell('  ' + prefix + 'Team'), `"'  ${prefix}Team"`);
  }
});

test('inquiry CSV matches every filtered inbox page and records an Admin audit', async t => {
  const { db, request } = await inquiryFixture(t);
  const username = 'Export' + randomBytes(4).toString('hex');
  const password = randomBytes(24).toString('hex');
  const { account } = await createAccount(db.query, { username, password, role: 'Admin', displayName: '@Training, "Team"' });
  const logged = await request('POST', '/session/login', {}, { username, password });
  assert.equal(logged.status, 200);
  const headers = { cookie: logged.headers.get('set-cookie').split(';')[0], 'x-csrf-token': (await logged.json()).csrfToken };
  const csv = filters => request('GET', '/exports/inquiries?' + filters, headers);
  const marker = 'PrivateSubmitter' + randomBytes(4).toString('hex');
  const actor = await db.transaction(query => actorId(query, account));

  // This is the disposable runtime-role fixture. No mail or real visitor submissions.
  async function seed(count) {
    return db.transaction(async query => {
      await query('SET LOCAL search_path = pg_catalog,src_course');
      await query(`WITH batch AS (
          INSERT INTO inquiry(inquiry_ref,submitter_person_id,owner_account_id,created_at)
          SELECT 'INQ-' || gen_random_uuid(),person_id,$1,now()-interval '14 days'
          FROM account CROSS JOIN generate_series(1,$2::int) WHERE account_id=$1 RETURNING inquiry_id
        ), revisions AS (
          INSERT INTO inquiry_revision(inquiry_id,version_no,inquiry_type_code,submitted_name,submitted_email,submitted_phone,
            country_code,region,giving_range,message,source_page,contact_consent_at,created_at)
          SELECT inquiry_id,1,'donor',$3,'private@example.invalid','PrivatePhone','SB','','discuss','PrivateMessage',
            'Direct entry',now(),now() FROM batch RETURNING inquiry_revision_id
        ), support AS (
          INSERT INTO inquiry_support SELECT inquiry_revision_id,'FUND' FROM revisions
        ) INSERT INTO inquiry_pillar SELECT inquiry_revision_id,code FROM revisions
          CROSS JOIN (VALUES ('EDU'),('BASIC')) AS choices(code)`, [actor, count, marker]);
    });
  }

  await seed(102);
  const filters = new URLSearchParams({ q: marker, type: 'donor-funder', pillar: 'Education', owner: 'training' });
  const inbox = async cursor => {
    const response = await request('GET', '/inquiries?' + filters + (cursor ? '&cursor=' + cursor : ''), headers);
    assert.equal(response.status, 200);
    return (await response.json()).data;
  };
  const head = (await inbox()).items;
  const [archived, replied] = head;
  await t.test('a large contact history gives bounded links in both directions', async () => {
    const detail = await request('GET', '/inquiries/' + head[10].id, headers);
    const { related } = (await detail.json()).data;
    assert.equal(related.total, 101);
    assert.deepEqual(related.items.map(row => row.id), [...head.slice(7, 10), ...head.slice(11, 14)].map(row => row.id));
  });
  for (const [row, method, change] of [[archived, 'DELETE'], [replied, 'PATCH', { staffResponse: true }]]) {
    const path = '/inquiries/' + row.id;
    const detail = await request('GET', path, headers);
    const response = await request(method, path, { ...headers, 'if-match': detail.headers.get('etag') }, change);
    assert.equal(response.status, method === 'DELETE' ? 204 : 200);
  }
  const first = await inbox(), second = await inbox(first.nextCursor), third = await inbox(second.nextCursor);
  assert.deepEqual([first.items.length, second.items.length, third.items.length, third.nextCursor], [50, 50, 1, null]);
  const response = await csv(filters);
  assert.equal(response.status, 200, await response.clone().text());
  assert.match(response.headers.get('content-type'), /^text\/csv; charset=utf-8$/i);
  assert.match(response.headers.get('content-disposition'), /^attachment; filename=(?:"inquiries\.csv"|inquiries\.csv)$/);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const contents = await response.text();
  assert.doesNotMatch(contents, /Private|@example.invalid/);
  const [header, ...lines] = contents.trimEnd().split('\r\n');
  assert.equal(header, '"Inquiry reference","Received (UTC)","Type","Status","Pillars","Owner","Overdue","Response recorded (UTC)","Archived"');
  assert.deepEqual(lines.map(line => line.split('"')[1]), [...first.items, ...second.items, ...third.items].map(row => row.id));
  assert.match(lines[0], /Z","donor","Contacted","Basic human needs \| Education","'@Training, ""Team""","No","[\dT:.\-]+Z","No"$/);
  assert.ok(lines.slice(1).every(line => line.endsWith(',"Yes","","No"')));

  const overdue = await (await csv(filters + '&overdue=true')).text();
  assert.equal(overdue.trimEnd().split('\r\n').length, 101);
  assert.ok(!overdue.includes(replied.id));
  const archive = await (await csv(filters + '&archived=true')).text();
  assert.ok(archive.includes(archived.id) && archive.endsWith(',"No","","Yes"\r\n'));
  assert.equal(archive.trimEnd().split('\r\n').length, 2);
  const noMatches = { type: 'business', status: 'Closed', pillar: 'Job creation', owner: 'another', q: 'no-results' };
  for (const [key, value] of Object.entries(noMatches)) {
    const empty = new URLSearchParams(filters);
    empty.set(key, value);
    assert.equal(await (await csv(empty)).text(), header + '\r\n', key);
  }
  for (const invalid of ['cursor=5', 'status=unknown', 'owner=a&owner=b', 'archived=unknown', 'overdue=2', 'pillar=unknown', 'q=' + 'a'.repeat(101)]) {
    assert.equal((await csv(invalid)).status, 422, invalid);
  }
  await seed(4899);
  const atLimit = await csv(filters);
  assert.equal(atLimit.status, 200);
  assert.equal((await atLimit.text()).trimEnd().split('\r\n').length, 5001, 'header and all 5,000 records');
  await seed(1);
  const tooLarge = await csv(filters);
  assert.equal(tooLarge.status, 413);
  assert.deepEqual(await tooLarge.json(), { status: 'error', code: 'export_too_large', limit: 5000 });
  const audit = await db.query(`SELECT summary FROM src_course.audit_event WHERE actor_account_id=$1
    AND action='export' AND object_type='inquiry_export' ORDER BY audit_event_id`, [actor]);
  assert.equal(audit.rowCount, 9, 'only complete CSV results count as successful exports');
  assert.match(audit.rows[0].summary, /101 active/);
  assert.match(audit.rows[2].summary, /1 archived/);
  assert.match(audit.rows.at(-1).summary, /5000 active/);
  assert.ok(audit.rows.every(row => !row.summary.includes(marker) && !row.summary.includes('training')));
});

test('all inquiry paths send a matched email pair and accept a single private follow-up', async t => {
  const { createAiService } = await import('./ai.mjs');
  const { setTimeout: delay } = await import('node:timers/promises');
  const captures = [];
  const mail = {
    mode: 'capture', origin: 'https://example.invalid', secret: randomBytes(32), staffEmail: 'staff@example.invalid',
    async send(message) {
      captures.push({ ...message, at: performance.now() });
      if (message.to.startsWith('timeout-')) throw Error('Simulated uncertain delivery');
      return { state: 'captured' };
    },
  };
  const { db, request } = await inquiryFixture(t, { mail });
  const { readyMail } = await import('./inquiry-mail.mjs');
  assert.equal(await readyMail(db.query, mail), mail);
  const users = {};
  for (const role of ['Admin', 'Viewer']) {
    const username = 'Mail' + role + randomBytes(4).toString('hex'), password = randomBytes(24).toString('hex');
    assert.ok((await createAccount(db.query, { username, password, role })).ok);
    const login = await request('POST', '/session/login', {}, { username, password });
    users[role] = { cookie: login.headers.get('set-cookie').split(';')[0] };
  }
  const cases = [
    ['university', 'university', 'your university project'],
    ['business', 'business', 'business partnership'],
    ['funder', 'institution', 'a funding opportunity'],
    ['donor', 'person', 'supporting our work'],
    ['volunteer/mentor', 'person', 'volunteering or mentoring'],
    ['other', 'institution', 'getting involved'],
  ];
  const invitations = new Set();
  const elapsed = [];
  const committed = [];
  const follow = (token, answers) => request('POST', '/inquiry-partnership', {}, { token, answers });
  const suffix = randomBytes(6).toString('hex');
  const client = '192.0.2.' + (1 + randomBytes(1)[0] % 254);
  const submit = (key, payload) => request('POST', '/inquiries', { 'idempotency-key': key, 'x-forwarded-for': client }, payload);
  let last;
  for (const [type, participant, snippet] of cases) {
    const individual = participant === 'person';
    const email = [type === 'other' ? 'university' : type.replace('/', '-'), suffix].join('-') + '@example.invalid';
    const payload = { type, email, name: 'Private Sender', individual, organization: individual ? '' : 'Sample organization',
      phone: '', university: type === 'university' ? 'Sample College' : '', message: 'Private inquiry text',
      range: ['funder', 'donor'].includes(type) ? 'discuss' : '', country: 'Solomon Islands', pillars: ['Education'],
      support: ['expertise'], newsletter: false, consent: true, source: '#/work-with-us' };
    const key = randomBytes(20).toString('hex');
    for (const invalid of [undefined, '', 'a..b@sample.org', 'two@sample.org,other@sample.org', 'a@bad..org']) {
      assert.equal((await submit(key, { ...payload, email: invalid })).status, 422);
    }
    const start = performance.now();
    const [res, again] = await Promise.all([submit(key, payload), submit(key, payload)]);
    assert.equal(res.status, 201, await res.clone().text());
    const receipt = (await res.json()).data;
    assert.deepEqual((await again.json()).data, receipt);
    committed.push(Math.ceil(performance.now() - start));
    const count = invitations.size * 2;
    while (captures.length < count + 2 && performance.now() - start < 2000) await delay(5);
    const pair = captures.slice(count);
    assert.equal(pair.length, 2);
    const message = pair.find(m => m.to === email);
    assert.ok(message && message.html.includes(snippet) && message.text.includes(snippet));
    assert.ok(message.at - start < 2000);
    elapsed.push(Math.ceil(message.at - start));
    const token = message.text.match(/partnership\?key=([\w-]{43})/)[1];
    assert.ok(message.html.includes(token) && !invitations.has(token));
    invitations.add(token);
    const staff = pair.find(m => m.to === mail.staffEmail);
    assert.ok(staff.text.endsWith(receipt.id) && !staff.text.includes(token));
    assert.ok(message.text.includes(receipt.id) && message.html.includes(receipt.id));
    assert.ok(!message.text.includes(payload.message) && !JSON.stringify(receipt).includes(token));
    const invitation = (await (await follow(token)).json()).data;
    assert.deepEqual(invitation, { complete: false, participant, type, canReuse: !individual });
    if (type === 'other') {
      const provider = { configured: true, provider: 'fixture', model: 'test', async generate(_purpose, signals) {
        assert.ok(!JSON.stringify(signals).includes(payload.organization));
        return { ok: true, output: { inquiryType: 'university', potentialSpam: false,
          pillar: 'education', likelyValue: 'unknown', reason: 'Synthetic suggestion' } };
      } };
      await createAiService(db, { provider }).generate({ inquiryRef: receipt.id, purpose: 'triage', requestId: key });
      assert.equal((await (await follow(token)).json()).data.participant, 'university');
    }
    const keyForTopic = { university: 'team', business: 'capacity', funder: 'fundingCriteria',
      donor: 'projectFocus', 'volunteer/mentor': 'skills', other: 'mission' };
    const answers = { participant, goal: 'Sample goal ' + type, timing: 'Next term', details: 'Remote',
      useOriginal: !individual, [keyForTopic[type]]: 'Sample answer ' + type, nextStep: 'Reply by email' };
    assert.equal((await follow(token, { ...answers, participant: 'business', useOriginal: false })).status, 422);
    assert.equal((await follow(token, { ...answers, nextStep: 'Made up' })).status, 422);
    assert.equal((await follow(token, { ...answers, [keyForTopic[type]]: 'x'.repeat(301) })).status, 422);
    assert.equal((await follow(token, { ...answers, [type === 'university' ? 'skills' : 'team']: 'Wrong path' })).status, 422);
    if (individual) assert.equal((await follow(token, { ...answers, useOriginal: true })).status, 422);
    const saved = await Promise.all([follow(token, answers), follow(token, answers)]);
    const responses = await Promise.all(saved.map(async result => (await result.json()).data));
    assert.deepEqual(responses.map(x => x.alreadySaved).sort(), [false, true]);
    assert.deepEqual((await (await follow(token)).json()).data, { complete: true, alreadySaved: true });
    const path = '/inquiries/' + receipt.id;
    const detail = (await (await request('GET', path, users.Admin)).json()).data;
    assert.equal(detail.partnership.goal, answers.goal);
    assert.ok(detail.history.some(entry => entry.actor === 'Submitter' && entry.action === 'Partnership details received'));
    assert.equal(detail.partnership.participant, participant);
    assert.equal(detail.partnership.originalAffiliation, individual ? null : payload.organization);
    assert.equal(detail.partnership.responses.length, 2);
    assert.ok(detail.partnership.responses.some(entry => entry.answer === 'Sample answer ' + type && entry.label.endsWith('?')));
    assert.ok(detail.partnership.responses.some(entry => entry.answer === 'Reply by email'));
    assert.equal(detail.original.message, payload.message);
    assert.equal(detail.responseRecordedAt, null);
    assert.equal(detail.status, 'New');
    assert.equal(detail.messages.length, 2);
    const restricted = (await (await request('GET', path, users.Viewer)).json()).data;
    assert.ok(!restricted.partnership && !restricted.original && !restricted.messages);
    last = { token, payload, id: receipt.id };
  }
  t.diagnostic(`Request to both intake responses, ms: ${committed.join(', ')}`);
  t.diagnostic(`Request to local confirmation capture, ms: ${elapsed.join(', ')}`);
  assert.equal((await follow('x'.repeat(43))).status, 404);
  await db.query('UPDATE src_course.inquiry SET archived_at=now() WHERE inquiry_ref=$1', [last.id]);
  assert.equal((await follow(last.token)).status, 404);
  const timeout = await submit(randomBytes(20).toString('hex'), { ...last.payload, email: 'timeout-' + suffix + '@example.invalid' });
  const { data } = await timeout.json();
  const status = async () => (await db.query(`SELECT status,attempt_count FROM src_course.email_outbox
    JOIN src_course.inquiry USING(inquiry_id) WHERE inquiry_ref=$1 AND kind='acknowledgment'`, [data.id])).rows[0];
  for (let tries = 0; tries < 100 && (await status()).status !== 'unknown'; tries++) await delay(10);
  assert.deepEqual(await status(), { status: 'unknown', attempt_count: 1 });
});

test('SES sends both formats from a no-reply address without redirecting replies', async () => {
  const { sesTransport, configuredMail, confirmation, renderConfirmation } = await import('./inquiry-mail.mjs');
  assert.equal(configuredMail({}), null);
  const attempts = [];
  const client = { async send(command) {
    attempts.push(command.input);
    if (attempts.length === 2) throw Object.assign(Error(), { name: 'TooManyRequestsException' });
    if (attempts.length === 3) throw Error('Timeout after handoff');
    return { MessageId: 'test-receipt' };
  } };
  const send = sesTransport(client, { from: 'no-reply@sample.org', configurationSet: 'fixture' });
  const message = { ...renderConfirmation(confirmation('donor'), 'https://sample.org', 'sample-key'), to: 'visitor@sample.org' };
  assert.deepEqual(await send(message, 'attempt'), { state: 'accepted', messageId: 'test-receipt' });
  assert.deepEqual(attempts[0].Destination, { ToAddresses: [message.to] });
  assert.equal(attempts[0].FromEmailAddress, 'no-reply@sample.org');
  assert.equal(attempts[0].ReplyToAddresses, undefined);
  for (const body of [message.html, message.text]) assert.match(body, /Replies to this email aren’t monitored/);
  const env = { MAIL_DELIVERY_ENABLED: 'true', APP_ORIGIN: 'https://sample.org', AWS_REGION: 'us-west-1',
    SES_FROM_ADDRESS: 'no-reply@sample.org', SES_CONFIGURATION_SET: 'fixture', INQUIRY_LINK_SECRET: randomBytes(32).toString('hex') };
  assert.equal(configuredMail(env)?.mode, 'ses');
  assert.equal(configuredMail({ ...env, SES_FROM_ADDRESS: 'team@sample.org' }), null);
  assert.equal(attempts[0].Content.Simple.Body.Html.Data, message.html);
  assert.equal(attempts[0].Content.Simple.Body.Text.Data, message.text);
  assert.equal((await send(message, 'attempt2')).state, 'throttled');
  assert.equal((await send(message, 'attempt3')).state, 'unknown');
  assert.equal((await send({ ...message, to: 'synthetic@example.invalid' }, 'attempt4')).state, 'suppressed');
  assert.equal(attempts.length, 3);
});

test('public tickers allow only selected verified gifts and an immutable delayed inquiry range', async (t) => {
  const { db, request } = await inquiryFixture(t);
  const sessions = {};
  for (const role of ['Admin', 'Viewer']) {
    const username = 'Ticker' + role + randomBytes(4).toString('hex');
    const password = randomBytes(20).toString('hex');
    assert.equal((await createAccount(db.query, { username, password, role })).ok, true);
    const response = await request('POST', '/session/login', {}, { username, password });
    assert.equal(response.status, 200);
    const logged = await response.json();
    sessions[role] = { cookie: response.headers.get('set-cookie').split(';')[0], 'x-csrf-token': logged.csrfToken };
  }

  // Two rolling instances cannot duplicate the import or reset a later publication.
  await Promise.all([initializeNumbers(db), initializeNumbers(db)]);
  const readNumbers = async () => {
    const response = await request('GET', '/public/site-numbers');
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    return (await response.json()).data;
  };
  const trackerResponse = await request('GET', '/public/tracker-data');
  assert.equal(trackerResponse.status, 200);
  assert.equal(trackerResponse.headers.get('cache-control'), 'no-store');
  const trackerData = (await trackerResponse.json()).data;
  assert.deepEqual(trackerData.samples, trackerSampleAmounts);
  assert.ok(Array.isArray(trackerData.history));
  const trackerSlug = '@policy/website-tracker-samples-v1';
  assert.equal((await db.query(`SELECT count(*)::int AS n FROM src_course.content_revision
    JOIN src_course.content_page USING(content_page_id) WHERE slug=$1`, [trackerSlug])).rows[0].n, 1);
  await initializeNumbers(db);
  assert.deepEqual((await (await request('GET', '/public/tracker-data')).json()).data, trackerData);
  // Withdrawal is sticky across starts, and removes every fixture from the public read.
  const { rows: [fixture] } = await db.query(`SELECT p.content_page_id, r.content_revision_id,
    r.author_account_id FROM src_course.content_page p JOIN src_course.content_revision r USING(content_page_id)
    WHERE p.slug=$1`, [trackerSlug]);
  await db.query(`INSERT INTO src_course.publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
    VALUES ($1,2,'withdraw',$2,clock_timestamp())`, [fixture.content_revision_id, fixture.author_account_id]);
  await initializeNumbers(db);
  assert.deepEqual((await (await request('GET', '/public/tracker-data')).json()).data.samples, {});
  await db.query(`INSERT INTO src_course.publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
    VALUES ($1,3,'publish',$2,clock_timestamp())`, [fixture.content_revision_id, fixture.author_account_id]);
  const baseline = await readNumbers();
  assert.equal(baseline.values.entrants, 9000);
  const update = { ...baseline, values: { ...baseline.values, entrants: 9100 }, source:'Synthetic QA' };
  const publishNumbers = (headers, body = update) => request('POST','/metrics/tickers/site-numbers',headers,body);
  assert.equal((await publishNumbers({})).status, 401);
  assert.equal((await publishNumbers(sessions.Viewer)).status, 403);
  assert.equal((await publishNumbers({cookie:sessions.Admin.cookie})).status, 403);
  for (const change of [{poverty:101}, {jobs:1.5}, {volunteerMin:27}, {paidEmployees:999}, {jobs:null}]) {
    assert.equal((await publishNumbers(sessions.Admin,{...update,values:{...update.values,...change}})).status,422);
  }
  const saved = await Promise.all([publishNumbers(sessions.Admin), publishNumbers(sessions.Admin)]);
  assert.deepEqual(saved.map(response => response.status).sort(), [200,409]);
  await initializeNumbers(db);
  assert.deepEqual(await readNumbers(), { version:baseline.version+1, values:update.values });

  const report = { amount: 0, month: '2025-10', lowerBound: false };
  const revised = { ...update, version: baseline.version + 1 };
  for (const highlights of [null, [], { donations: report }, { paidEmployees: -1 },
    { educationServices: { ...report, amount: -1 } }, { food_support: { ...report, month: '2025-13' } },
    { microloans: { ...report, month: '2099-10' } }, { safe_water: { ...report, source: 'private' } }]) {
    assert.equal((await publishNumbers(sessions.Admin, { ...revised, highlights })).status, 422);
  }
  const highlights = { educationServices: report, microloans: { ...report, amount: 21, lowerBound: true } };
  assert.equal((await publishNumbers(sessions.Admin, { ...revised, highlights })).status, 200);
  // A facts-only publication from an older client must preserve the dated reports.
  assert.equal((await publishNumbers(sessions.Admin, { ...revised, version: revised.version + 1 })).status, 200);
  assert.deepEqual(await readNumbers(), { version: revised.version + 2, values: update.values, highlights });
  assert.equal((await publishNumbers(sessions.Admin, { ...revised, version: revised.version + 2, highlights: {} })).status, 200);
  assert.deepEqual((await readNumbers()).highlights, {});

  const readPublic = async () => {
    const response = await request('GET', '/public/tickers');
    assert.equal(response.status, 200, await response.clone().text());
    assert.equal(response.headers.get('cache-control'), 'public, max-age=60');
    return (await response.json()).data;
  };
  assert.deepEqual(await readPublic(), { donations: [], inquiries: null });
  assert.equal((await request('GET', '/public/tickers?month=2026-09')).status, 400);

  const gifts = await addTickerGiftFixtures(db);
  const donationPath = '/metrics/tickers/public/donations';
  const gift = (reference, included = true) => ({ giftReference: reference, included });
  assert.equal((await request('POST', donationPath, {}, gift(gifts.sbd))).status, 401);
  assert.equal((await request('POST', donationPath, sessions.Viewer, gift(gifts.sbd))).status, 403);
  assert.equal((await request('POST', donationPath, { cookie: sessions.Admin.cookie }, gift(gifts.sbd))).status, 403);
  assert.equal((await request('POST', donationPath, sessions.Admin, gift(gifts.pending))).status, 404);
  for (const reference of [gifts.sbd, gifts.usd]) {
    const response = await request('POST', donationPath, sessions.Admin, gift(reference));
    assert.equal(response.status, 200, await response.clone().text());
  }
  assert.deepEqual((await readPublic()).donations, [
    { currency: 'SBD', amount: '87.10' }, { currency: 'USD', amount: '99.15' },
  ]);
  assert.equal((await request('POST', donationPath, sessions.Admin, gift(gifts.sbd, false))).status, 200);
  assert.deepEqual((await readPublic()).donations, [{ currency: 'USD', amount: '99.15' }]);
  assert.equal((await request('POST', donationPath, sessions.Admin, gift(gifts.sbd))).status, 200);

  const inquiryRefs = [];
  for (let index = 0; index < 16; index++) {
    const response = await request('POST', '/inquiries', {
      'idempotency-key': randomBytes(20).toString('hex'), 'x-forwarded-for': '198.51.100.23',
    }, {
      type: 'university', name: 'Synthetic public ticker review', email: `ticker-${index < 13 ? index : 0}@example.invalid`, phone: '',
      country: 'Solomon Islands', individual: false, organization: 'Synthetic university', pillars: ['Education'],
      support: ['student projects'], range: '', university: 'Synthetic university and program',
      message: 'Fictional PostgreSQL ticker fixture', source: '#/work-with-us', newsletter: false, consent: true,
    });
    assert.equal(response.status, 201, await response.clone().text());
    inquiryRefs.push((await response.json()).data.id);
  }
  await db.query(`UPDATE src_course.inquiry SET created_at='2026-09-15T12:00:00Z'
    WHERE inquiry_ref=ANY($1::text[])`, [inquiryRefs]);
  const archived = inquiryRefs.at(-1);
  const route = '/inquiries/' + archived;
  const detail = await request('GET', route, sessions.Admin);
  assert.equal((await request('DELETE', route, { ...sessions.Admin, 'if-match': detail.headers.get('etag') })).status, 204);
  const month = '2026-09';
  const publishPath = '/metrics/tickers/public/inquiries';
  const publish = (refs, targetMonth = month) => request('POST', publishPath, sessions.Admin,
    { month: targetMonth, inquiryReferences: refs });
  assert.equal((await publish(inquiryRefs.slice(0, 9))).status, 422);
  assert.equal((await publish(Array.from({ length: 120 }, () => 'INQ-' + randomBytes(20).toString('hex')))).status, 422,
    'a larger bounded cohort reaches validation instead of the normal staff JSON size limit');
  assert.equal((await publish([...inquiryRefs.slice(0, 8), ...inquiryRefs.slice(13, 15)])).status, 422,
    'ten distinct inquiries from fewer than ten submitters cannot publish');
  assert.equal((await publish(Array(10).fill(inquiryRefs[0]))).status, 422);
  assert.equal((await publish(inquiryRefs)).status, 422);
  assert.equal((await publish(inquiryRefs.slice(0, 13), '2999-12')).status, 422);
  assert.equal((await readPublic()).inquiries, null);
  const released = await publish(inquiryRefs.slice(0, 13));
  assert.equal(released.status, 201, await released.clone().text());
  assert.deepEqual(await released.json(), { data: { month, lowerBound: 10 } });
  assert.equal((await publish(inquiryRefs.slice(0, 15))).status, 409, 'same month cannot be republished at a new threshold');
  const result = await readPublic();
  assert.deepEqual(result, {
    donations: [{ currency: 'SBD', amount: '87.10' }, { currency: 'USD', amount: '99.15' }],
    inquiries: { month, lowerBound: 10 },
  });
  const { rows: [row] } = await db.query(`
    SELECT to_char(reporting_month, 'YYYY-MM') AS month, lower_bound AS "lowerBound"
    FROM src_course.public_ticker_inquiry_month WHERE reporting_month='2026-09-01'`);
  assert.deepEqual(row, result.inquiries);
});


test('private KPI sample charts read persistent database figures without changing operational totals', async t => {
  const {db,request}=await inquiryFixture(t);
  const headers={};
  for (const role of ['Admin','Editor','Viewer']) {
    const username='Kpi'+role+randomBytes(4).toString('hex'),password=randomBytes(24).toString('hex');
    assert.equal((await createAccount(db.query,{username,password,role})).ok,true);
    const response=await request('POST','/session/login',{}, {username,password});
    assert.equal(response.status,200);
    headers[role]={cookie:response.headers.get('set-cookie').split(';')[0]};
  }
  const endpoint='/metrics/kpi-sample';
  assert.equal((await request('GET',endpoint)).status,401);
  assert.equal((await request('GET',endpoint,headers.Editor)).status,403);
  assert.equal((await request('GET',endpoint,headers.Viewer)).status,403);
  assert.equal((await request('GET',endpoint,headers.Admin)).status,503);
  const operational=async()=> (await db.query(`SELECT
    (SELECT count(*)::int FROM src_course.inquiry) AS inquiries,
    (SELECT count(*)::int FROM src_course.donation) AS donations,
    (SELECT count(*)::int FROM src_course.expenditure_record) AS spending`)).rows[0];
  const before=await operational();
  await initializeKpiSamples(db);
  await initializeKpiSamples(db);
  const response=await request('GET',endpoint,headers.Admin);
  assert.equal(response.status,200,await response.clone().text());
  assert.match(response.headers.get('cache-control'),/no-store/);
  const snapshot=(await response.json()).data;
  assert.equal(snapshot.sample,true);
  assert.ok(Number.isFinite(Date.parse(snapshot.asOf)));
  assert.equal(snapshot.monthly.length,6);
  assert.equal(snapshot.monthly.at(-1).grossAmount,'12800');
  assert.equal(snapshot.monthly.at(-1).projectedAmount,'13500');
  assert.equal(Object.values(snapshot.inquirySummary.byStatus).reduce((a,b)=>a+b,0),150);
  assert.equal(Number(snapshot.planning[0].monthlyCosts)-Number(snapshot.planning[0].reliableIncome),7000);
  assert.equal(Number(snapshot.planning[0].unrestrictedCash)/7000,6);
  assert.deepEqual(await operational(),before,'sample storage creates no inquiries, donations or expenses');
  const {rows:[stored]}=await db.query(`SELECT p.content_page_id AS id,count(r.*)::int AS versions,
    count(pub.*)::int AS publications FROM src_course.content_page p
    JOIN src_course.content_revision r USING(content_page_id)
    LEFT JOIN src_course.publication pub USING(content_revision_id)
    WHERE p.slug='@staff/kpi-sample-v1' AND p.editor_key IS NULL GROUP BY p.content_page_id`);
  assert.equal(stored.versions,1);
  assert.equal(stored.publications,0,'the sample document is private and unpublished');
  const changed={...snapshot,planning:[{...snapshot.planning[0],unrestrictedCash:'21000.00'}]};
  await db.query(`INSERT INTO src_course.content_revision(content_page_id,version_no,title,body,author_account_id,created_at)
    SELECT content_page_id,2,title,$2,author_account_id,now() FROM src_course.content_revision
    WHERE content_page_id=$1 AND version_no=1`,[stored.id,JSON.stringify(changed)]);
  await initializeKpiSamples(db);
  const fresh=(await (await request('GET',endpoint,headers.Admin)).json()).data;
  assert.equal(fresh.planning[0].unrestrictedCash,'21000.00','a new API read uses the stored figure, not a hardcoded response');
  assert.equal(fresh.monthly[0].grossAmount,snapshot.monthly[0].grossAmount);
});
