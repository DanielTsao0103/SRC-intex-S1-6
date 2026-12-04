import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import express from 'express';
import pg from 'pg';
import { createDatabase } from './database.mjs';
import { createAuthRouter } from './fixture-login.mjs';
import { registerPublicAccountability } from './public-accountability.mjs';

test('accountability serves only published public fields and honors withdrawal', async t => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const pool = new pg.Pool({ host: '127.0.0.1', port, database: 'intex', user: 'intex_app', password: 'intex_ci_only',
    options: '-c search_path=pg_catalog,staff_auth' });
  t.after(() => pool.end());
  const db = createDatabase(pool);
  const app = express();
  app.use('/api/v1', createAuthRouter({ query: db.query, secureCookie: false,
    registerFeatures: (router, guards) => registerPublicAccountability(router, guards, db) }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));

  async function read() {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v1/public/accountability`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    return (await response.json()).data;
  }

  assert.equal(await read(), null);

  const finance = { period: 'Disposable test period', currency: 'XXX', received: 0,
    byPillar: [{ name: 'Test pillar', amount: 0 }] };
  const body = { finance: { ...finance, privateEvidence: 'test-only' } };

  const { rows: [revision] } = await db.query(`WITH page AS (
    INSERT INTO src_course.content_page(slug,page_kind,created_at)
    VALUES ('@policy/public-accountability','policy',now()) RETURNING content_page_id
  ), person AS (
    INSERT INTO src_course.person(person_ref,full_name,created_at)
    VALUES ('fixture:accountability','Disposable test author',now()) RETURNING person_id
  ), actor AS (
    INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at,disabled_at)
    SELECT person_id,'fixture:accountability','accountability@test.invalid',now(),now() FROM person
    RETURNING account_id
  )
  INSERT INTO src_course.content_revision(content_page_id,version_no,title,body,author_account_id,created_at)
  SELECT page.content_page_id,1,'Disposable test publication',$1,actor.account_id,now() FROM page CROSS JOIN actor
  RETURNING content_revision_id, author_account_id`, [JSON.stringify(body)]);

  const recordEvent = (number, action) => db.query(`INSERT INTO src_course.publication
    (content_revision_id,event_no,action,actor_account_id,occurred_at)
    VALUES ($1,$2,$3,$4,clock_timestamp())`, [revision.content_revision_id, number, action, revision.author_account_id]);

  assert.equal(await read(), null);
  await recordEvent(1, 'publish');
  assert.deepEqual(await read(), { sample: false, finance, annualReports: [], governanceDocuments: [] });
  await recordEvent(2, 'withdraw');
  assert.equal(await read(), null);

  const { rows: [approver] } = await db.query(`WITH person AS (
    INSERT INTO src_course.person(person_ref,full_name,created_at)
    VALUES ('fixture:accountability-admin','Disposable test reviewer',now()) RETURNING person_id
  )
  INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at)
  SELECT person_id,'fixture:accountability-admin','accountability-reviewer@test.invalid',now() FROM person
  RETURNING account_id`);
  await db.query("INSERT INTO src_course.account_access_role(account_id,role_code,granted_at) VALUES ($1,'admin',now())",
    [approver.account_id]);

  async function createDocument(id, title, category) {
    const bytes = Buffer.from('Disposable test file');
    const { rows: [document] } = await db.query(`INSERT INTO src_course.document
      (document_ref,title,access_class) VALUES ($1,$2,'private') RETURNING document_id`, [id, title]);
    const { rows: [upload] } = await db.query(`INSERT INTO src_course.document_version
      (document_id,version_no,object_key,sha256,mime_type,uploaded_by,uploaded_at)
      VALUES ($1,1,$2,encode(sha256($3),'hex'),'text/plain',$4,now()) RETURNING document_version_id`,
    [document.document_id, 'fixture/' + id, bytes, revision.author_account_id]);
    await db.query('INSERT INTO src_course.accountability_file(document_version_id,file_bytes) VALUES ($1,$2)',
      [upload.document_version_id, bytes]);
    const { rows: [material] } = await db.query(`INSERT INTO src_course.accountability_material
      (kind,category,document_id) VALUES ('document',$1,$2) RETURNING material_id`, [category, document.document_id]);
    const { rows: [draft] } = await db.transaction(async query => {
      await query('SET LOCAL search_path = src_course, pg_catalog');
      return query(`INSERT INTO src_course.accountability_revision
      (material_id,version_no,title,created_by,document_version_id) VALUES ($1,1,$2,$3,$4) RETURNING revision_id`,
            [material.material_id, title, revision.author_account_id, upload.document_version_id]);
    });
    return (event, action) => db.transaction(async query => {
      await query('SET LOCAL search_path = src_course, pg_catalog');
      await query(`INSERT INTO src_course.accountability_decision(material_id,revision_id,event_no,action,reviewer,reason)
        VALUES ($1,$2,$3,$4,$5,'Disposable test')`, [material.material_id, draft.revision_id, event, action, approver.account_id]);
    });
  }

  const annualDecision = await createDocument('test-report', 'Test report', 'annual_report');
  const governanceDecision = await createDocument('test-governance', 'Test governance entry', 'governance');
  const download = id => fetch(`http://127.0.0.1:${server.address().port}/api/v1/public/accountability/document?id=${id}`);
  assert.equal((await download('test-report')).status, 404);
  assert.equal(await read(), null);
  await annualDecision(1, 'publish');
  await governanceDecision(1, 'publish');
  assert.deepEqual(await read(), {
    sample: false,
    finance: null,
    annualReports: [{ id: 'test-report', title: 'Test report' }],
    governanceDocuments: [{ id: 'test-governance', title: 'Test governance entry' }],
  });
  const file = await download('test-report');
  assert.equal(file.status, 200);
  assert.match(file.headers.get('content-disposition'), /^attachment/);
  assert.equal(await file.text(), 'Disposable test file');
  await annualDecision(2, 'withdraw');
  assert.equal((await download('test-report')).status, 404);
  assert.deepEqual((await read()).annualReports, []);
  await governanceDecision(2, 'withdraw');
  assert.equal(await read(), null);
});
