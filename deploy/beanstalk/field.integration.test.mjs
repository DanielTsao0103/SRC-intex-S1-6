import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import express from 'express';
import pg from 'pg';
import { createAccount, createAuthRouter } from './auth.mjs';
import { createDatabase } from './database.mjs';
import { registerEditor } from './editor.mjs';
import { verifyConsentPractice } from './consent-practice.integration.mjs';
import { registerField, validateVisit } from './field.mjs';

test('visit validation rejects extra actor/media/state fields and invalid dates',()=> {
  const value={clientId:randomUUID(),operationId:randomUUID(),baseRevisionId:null,targetKind:'project',targetId:'1',pillar:'EDU',date:'2026-12-01',capturedAt:'2026-12-01T01:00:00.000Z',latitude:0,longitude:0,minutes:0,note:''};
  assert.equal(validateVisit(value).minutes,0);
  for(const patch of [{recordedBy:'1'},{photos:[]},{reviewStatus:'approved'},{date:'2026-02-30'},{minutes:1441},{minutes:0.1},{latitude:'1'},{longitude:NaN},{baseRevisionId:1},{targetId:'0'}]) assert.throws(()=>validateVisit({...value,...patch}));
});

test('authenticated field visits persist, replay safely and require independent review',async t=> {
  assert.ok(process.env.INTEX_TEST_PGPORT,'Use the disposable PostgreSQL fixture');
  const pool=new pg.Pool({host:'127.0.0.1',port:Number(process.env.INTEX_TEST_PGPORT),database:'intex',user:'intex_app',password:'intex_ci_only',options:'-c search_path=pg_catalog,staff_auth'});
  t.after(()=>pool.end());const database=createDatabase(pool);const accountMap={};const suffix=randomUUID().slice(0,8);
  const users={};
  for(const [name,role] of [['Sender','Editor'],['Reviewer','Admin'],['Viewer','Viewer'],['Unlinked','Editor']]) {
    const password=randomUUID();const result=await createAccount(database.query,{username:name+suffix,role,password,displayName:'Synthetic '+name});assert.equal(result.ok,true);
    users[name]={id:result.account.id,password,username:result.account.username};
    if(name==='Unlinked') continue;
    await database.transaction(async query=> {
      await query('SET LOCAL search_path=src_course,pg_catalog');
      const {rows:[person]}=await query(`INSERT INTO person(person_ref,full_name,email,created_at)VALUES($1,$2,$3,now()) RETURNING person_id`,[randomUUID(),'Synthetic '+name,`${name.toLowerCase()}-${suffix}@example.invalid`]);
      const {rows:[account]}=await query(`INSERT INTO account(person_id,auth_subject,login_email,created_at)VALUES($1,$2,$3,now()) RETURNING account_id::text AS id`,[person.person_id,'fixture:'+randomUUID(),`${name.toLowerCase()}-${suffix}@example.invalid`]);
      await query(`INSERT INTO account_access_role(account_id,role_code,granted_at)VALUES($1,$2,now())`,[account.id,role.toLowerCase()]);accountMap[result.account.id]=account.id;
    });
  }
  const {rows:[target]}=await database.query(`INSERT INTO src_course.project(project_ref,name,description,status)VALUES($1,'Synthetic field project','Disposable API test','active')RETURNING project_id::text AS id`,[randomUUID()]);
  await database.query(`INSERT INTO src_course.project_pillar(project_id,pillar_code)VALUES($1,'EDU')`,[target.id]);
  const app=express();app.use('/api/v1',createAuthRouter({query:database.query,secureCookie:false,registerFeatures:(router,auth)=>registerField(router,auth,database,{enabled:true,accountMap})}));
  const server=app.listen(0,'127.0.0.1');t.after(()=>new Promise(resolve=>server.close(resolve)));await once(server,'listening');
  const origin=`http://127.0.0.1:${server.address().port}`;
  const disabled=express();disabled.use('/api/v1',createAuthRouter({query:database.query,secureCookie:false,registerFeatures:(router,auth)=>registerField(router,auth,database,{enabled:false,accountMap})}));
  const disabledServer=disabled.listen(0,'127.0.0.1');t.after(()=>new Promise(resolve=>disabledServer.close(resolve)));await once(disabledServer,'listening');
  async function request(method,path,headers={},body) {
    return fetch(origin+'/api/v1'+path,{method,headers:{origin,'content-type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)});
  }
  async function login(name){const user=users[name];const response=await request('POST','/session/login',{}, {username:user.username,password:user.password});assert.equal(response.status,200);const data=await response.json();return {cookie:response.headers.get('set-cookie').split(';')[0],'x-csrf-token':data.csrfToken,'x-field-staff-id':user.id};}
  const sender=await login('Sender'),reviewer=await login('Reviewer'),viewer=await login('Viewer'),unlinked=await login('Unlinked');
  assert.equal((await request('GET','/field/bootstrap')).status,401);
  assert.equal((await fetch(`http://127.0.0.1:${disabledServer.address().port}/api/v1/field/bootstrap`,{headers:sender})).status,503);
  assert.equal((await request('GET','/field/bootstrap',viewer)).status,403);
  assert.equal((await request('GET','/field/bootstrap',unlinked)).status,409);
  const summary = async user => (await request('GET', '/field-entries/summary', user)).json();
  assert.deepEqual(await summary(unlinked), { state: 'unlinked' });
  assert.equal((await request('GET', '/field-entries/summary', viewer)).status, 403);
  assert.deepEqual(await summary(reviewer), { state: 'ready', pending: 0, training: false });
  const boot=await (await request('GET','/field/bootstrap',sender)).json();assert.equal(boot.actorId,accountMap[users.Sender.id]);assert.ok(boot.targets.some(item=>item.id===target.id));
  const payload={clientId:randomUUID(),operationId:randomUUID(),baseRevisionId:null,targetKind:'project',targetId:target.id,pillar:'EDU',date:'2026-12-01',capturedAt:'2026-12-01T01:00:00.000Z',latitude:-9.4,longitude:159.9,minutes:45,note:'Synthetic visit'};
  assert.equal((await request('POST','/field-entries/sync',{cookie:sender.cookie},payload)).status,403);
  assert.equal((await request('POST','/field-entries/sync',{...sender,origin:'https://invalid.example'},payload)).status,403);
  assert.equal((await request('POST','/field-entries/sync',viewer,payload)).status,403);
  assert.equal((await request('POST','/field-entries/sync',{...sender,'x-field-staff-id':users.Reviewer.id},payload)).status,409);
  assert.equal((await request('POST','/field-entries/sync',sender,{...payload,photos:[]})).status,422);
  let response=await request('POST','/field-entries/sync',sender,payload);assert.equal(response.status,200,await response.clone().text());const receipt=await response.json();
  const concurrent=await Promise.all([request('POST','/field-entries/sync',sender,payload),request('POST','/field-entries/sync',sender,payload)]);
  for(const replay of concurrent){assert.equal(replay.status,200);assert.deepEqual(await replay.json(),receipt);}
  assert.equal((await request('POST','/field-entries/sync',sender,{...payload,note:'Changed under same key'})).status,409);
  assert.equal((await request('POST','/field-entries/sync',reviewer,{...payload,operationId:randomUUID()})).status,403);
  const {rows:[count]}=await database.query(`SELECT count(*)::int AS n FROM src_course.field_revision WHERE field_entry_id=$1`,[receipt.entryId]);assert.equal(count.n,1);
  assert.deepEqual(await summary(reviewer), { state: 'ready', pending: 1, training: false });
  const reviewBody={revisionId:receipt.revisionId,decision:'approved',reason:'Synthetic independent check'};
  assert.equal((await request('POST',`/field-entries/${receipt.entryId}/review`,sender,reviewBody)).status,403);
  response=await request('POST',`/field-entries/${receipt.entryId}/review`,reviewer,reviewBody);assert.equal(response.status,200,await response.clone().text());
  const approved = await response.json();
  assert.equal(approved.reviewedBy, 'Synthetic Reviewer');
  assert.ok(Number.isFinite(Date.parse(approved.reviewedAt)));
  const replay = await request('POST', `/field-entries/${receipt.entryId}/review`, reviewer, reviewBody);
  assert.deepEqual(await replay.json(), approved, 'A replay must keep the original decision time');
  const historyFor = (revision, staff = reviewer) => request('GET',
    `/field-entries/${revision.entryId}/history?revisionId=${revision.revisionId}`, staff);
  assert.deepEqual((await (await historyFor(receipt)).json()).versions, []);
  assert.equal((await request('POST',`/field-entries/${receipt.entryId}/review`,reviewer,{...reviewBody,decision:'rejected'})).status,409);
  const pendingQueue = async () => (await (await request('GET','/field-entries?status=pending',reviewer)).json()).entries;
  assert.ok(!(await pendingQueue()).some(row => row.entryId === receipt.entryId));
  assert.equal((await summary(reviewer)).pending, 0);
  const nextPayload={...payload,operationId:randomUUID(),baseRevisionId:receipt.revisionId,note:'Synthetic correction'};
  response=await request('POST','/field-entries/sync',sender,nextPayload);assert.equal(response.status,200,await response.clone().text());const next=await response.json();assert.equal(next.version,2);
  assert.equal((await request('POST','/field-entries/sync',sender,{...nextPayload,operationId:randomUUID()})).status,409);
  assert.equal((await request('POST',`/field-entries/${receipt.entryId}/review`,reviewer,reviewBody)).status,409);
  response=await request('GET','/field-entries',reviewer);assert.equal(response.status,200,await response.clone().text());let list=await response.json();const item=list.entries.find(e=>e.entryId===receipt.entryId);assert.equal(item.reviewStatus,'pending');assert.equal(item.minutes,45);
  assert.equal((await pendingQueue()).find(row => row.entryId === receipt.entryId)?.revisionId, next.revisionId);
  assert.equal((await summary(reviewer)).pending, 1, 'Only the latest revision of a corrected visit counts');
  await t.test('a pending correction has one private comparison, also visible to the recorder', async () => {
    assert.equal(item.reviewedAt, null);
    assert.equal(item.reviewedBy, null);
    assert.equal('versions' in item, false, 'Queue pages should not preload older notes');
    const result = await historyFor(next);
    assert.equal(result.status, 200);
    assert.equal(result.headers.get('cache-control'), 'no-store');
    const comparison = await result.json();
    assert.equal(comparison.staffId, users.Reviewer.id);
    assert.equal(comparison.entryId, receipt.entryId);
    assert.equal(comparison.revisionId, next.revisionId);
    assert.deepEqual(comparison.versions, [{
      revisionId: receipt.revisionId, version: 1, date: payload.date,
      latitude: '-9.4000000', longitude: '159.9000000', note: payload.note, minutes: 45,
      reviewStatus: 'approved', reason: reviewBody.reason,
      reviewedAt: approved.reviewedAt, reviewedBy: approved.reviewedBy,
    }]);
    assert.deepEqual((await (await historyFor(next, sender)).json()).versions, comparison.versions);
    assert.equal((await historyFor(receipt)).status, 409, 'Superseded selection must be refreshed');
  });
  response=await request('POST',`/field-entries/${receipt.entryId}/review`,reviewer,{...reviewBody,revisionId:next.revisionId,decision:'rejected'});assert.equal(response.status,200);
  assert.ok(!(await pendingQueue()).some(row => row.entryId === receipt.entryId));
  assert.equal((await summary(reviewer)).pending, 0);
  const {rows:history}=await database.query(`SELECT decision FROM src_course.field_review q JOIN src_course.field_revision r USING(field_revision_id) WHERE field_entry_id=$1 ORDER BY version_no`,[receipt.entryId]);assert.deepEqual(history.map(row=>row.decision),['approved','rejected']);
  const {rows:[audit]}=await database.query(`SELECT count(*)::int AS n FROM src_course.audit_event WHERE object_type='field_revision' AND object_ref=ANY($1::text[])`,[[receipt.revisionId,next.revisionId]]);assert.equal(audit.n,4);
  // Public release is a separate workflow; private approval never inserts a release.
  const {rows:[release]}=await database.query(`SELECT count(*)::int AS n FROM src_course.field_public_release WHERE field_revision_id=ANY($1::bigint[])`,[[receipt.revisionId,next.revisionId]]);assert.equal(release.n,0);
  // Invalid targets roll back without consuming an entry or creating a receipt.
  response=await request('POST','/field-entries/sync',sender,{...payload,clientId:randomUUID(),operationId:randomUUID(),pillar:'JOB'});assert.equal(response.status,422);
  // Leave a pending operational record so the training checks also exercise separation.
  const otherVisit = await request('POST', '/field-entries/sync', sender,
    { ...payload, clientId: randomUUID(), operationId: randomUUID() });
  assert.equal(otherVisit.status, 200);
  assert.equal((await summary(reviewer)).pending, 1);
  const restarted=express();restarted.use('/api/v1',createAuthRouter({query:database.query,secureCookie:false,registerFeatures:(router,auth)=>registerField(router,auth,database,{enabled:true,accountMap})}));
  const nextServer=restarted.listen(0,'127.0.0.1');t.after(()=>new Promise(resolve=>nextServer.close(resolve)));await once(nextServer,'listening');
  const restartOrigin=`http://127.0.0.1:${nextServer.address().port}`;
  response=await fetch(restartOrigin+'/api/v1/field-entries/sync',{method:'POST',headers:{...sender,origin:restartOrigin,'content-type':'application/json'},body:JSON.stringify(payload)});
  assert.equal(response.status,200);assert.deepEqual(await response.json(),receipt,'A new server replays the original durable receipt');
  response=await fetch(restartOrigin+'/api/v1/field-entries',{headers:reviewer});assert.equal((await response.json()).entries.find(item=>item.entryId===receipt.entryId).reviewStatus,'rejected');
  await t.test('history stays bounded while keeping the preceding version, last decision and last approval', async () => {
    let latest = next;
    for (let version = 3; version <= 8; version++) {
      const update = await request('POST', '/field-entries/sync', sender, {
        ...payload, operationId: randomUUID(), baseRevisionId: latest.revisionId,
        date: '2026-12-02', minutes: null, latitude: 0, longitude: 0, note: 'Correction ' + version,
      });
      assert.equal(update.status, 200);
      latest = await update.json();
    }
    const result = await fetch(restartOrigin + `/api/v1/field-entries/${latest.entryId}/history?revisionId=${latest.revisionId}`,
      { headers: await login('Reviewer') });
    assert.equal(result.status, 200);
    const { versions } = await result.json();
    assert.deepEqual(versions.map(row => [row.version, row.reviewStatus]),
      [[7, 'superseded'], [2, 'rejected'], [1, 'approved']]);
    assert.equal(versions[0].minutes, null);
    assert.equal(versions[0].reviewedAt, null);
    assert.equal(versions[1].reviewedBy, 'Synthetic Reviewer');
    assert.equal(versions[2].reviewedAt, approved.reviewedAt);
  });
  await database.query('DELETE FROM src_course.account_access_role WHERE account_id=$1',[accountMap[users.Sender.id]]);
  assert.equal((await request('GET','/field/bootstrap',sender)).status,403,'A live staff session cannot override removed domain permissions');
});

test('Admin explicitly pairs two training employees for one private visit and independent review', async t => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const pool = new pg.Pool({ host: '127.0.0.1', port, database: 'intex', user: 'intex_app', password: 'intex_ci_only',
    options: '-c search_path=pg_catalog,staff_auth' });
  t.after(() => pool.end());
  const db = createDatabase(pool);
  const app = express();
  for (const [name, trainingEnabled] of [['practice', true], ['off', false]]) {
    app.use('/' + name, createAuthRouter({ query: db.query, secureCookie: false, registerFeatures: (router, auth) => {
      registerField(router, auth, db, { enabled: false, trainingEnabled });
      registerEditor(router, auth, db, { allowLocalHttp: true, practiceEnabled: trainingEnabled });
    } }));
  }
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const request = (path, headers, body, mode = 'practice') => fetch(origin + '/' + mode + path, {
    method: body ? 'POST' : 'GET', headers: { origin, 'content-type': 'application/json', ...headers },
    body: body && JSON.stringify(body),
  });
  async function login(label, role) {
    const username = label + '.' + randomUUID().slice(0, 8);
    const password = randomUUID();
    const { account } = await createAccount(db.query, { username, password, role });
    const response = await request('/session/login', {}, { username, password });
    assert.equal(response.status, 200);
    const headers = { cookie: response.headers.get('set-cookie').split(';')[0],
      'x-csrf-token': (await response.json()).csrfToken, 'x-field-staff-id': account.id };
    return { id: account.id, headers };
  }
  const admin = await login('Supervisor', 'Admin');
  const recorder = await login('training.recorder', 'Editor');
  const reviewer = await login('training.reviewer', 'Editor');
  const other = await login('Employee', 'Editor');
  const pair = { recorderId: recorder.id, reviewerId: reviewer.id };
  const setup = '/field-training';
  const unavailable = await request('/consents/practice', admin.headers, { confirmPractice: true });
  assert.equal((await unavailable.json()).code, 'practice_unavailable');
  assert.equal((await request(setup, admin.headers, pair, 'off')).status, 503);
  assert.equal((await request(setup, admin.headers, { ...pair, reviewerId: other.id })).status, 422);
  assert.equal((await request(setup, admin.headers, { ...pair, reviewerId: recorder.id })).status, 422);
  assert.equal((await request(setup, admin.headers)).status, 200);
  const justSaved = await Promise.all([request(setup, admin.headers, pair), request(setup, admin.headers, pair)]);
  for (const res of justSaved) assert.equal(res.status, 200, await res.clone().text());
  const persisted = await (await request(setup, admin.headers)).json();
  assert.deepEqual(persisted, { enabled: true, configured: true, ...pair, project: 'Field training only · Education' });
  assert.equal((await request(setup, admin.headers, { recorderId: reviewer.id, reviewerId: recorder.id })).status, 409);
  const info = await (await request('/field/bootstrap', recorder.headers)).json();
  assert.equal(info.trainingRole, 'recorder');
  assert.equal(info.targets.length, 1);
  assert.equal(info.targets[0].name, persisted.project);
  const item = { clientId: randomUUID(), operationId: randomUUID(), baseRevisionId: null, targetKind: 'project',
    targetId: info.targets[0].id, pillar: 'EDU', date: '2026-12-02', capturedAt: '2026-12-02T01:00:00.000Z',
    latitude: 0, longitude: 0, minutes: 15, note: '[Training] Fictional visit' };
  const submit = body => request('/field-entries/sync', recorder.headers, body);
  assert.equal((await submit({ ...item, latitude: 5 })).status, 422);
  const delivered = await submit(item);
  assert.equal(delivered.status, 200, await delivered.clone().text());
  const receipt = await delivered.json();
  assert.deepEqual(await (await submit(item)).json(), receipt);
  const list = async staff => (await (await request('/field-entries', staff.headers)).json()).entries;
  const pending = await list(reviewer);
  assert.equal(pending.length, 1);
  assert.equal(pending[0].reviewStatus, 'pending');
  const decision = { revisionId: receipt.revisionId, decision: 'approved', reason: 'Fictional training record checked' };
  const reviewUrl = '/field-entries/' + receipt.entryId + '/review';
  assert.equal((await request(reviewUrl, reviewer.headers, decision)).status, 200);
  assert.equal((await list(recorder))[0].reviewStatus, 'approved');
  const { rows: [row] } = await db.query(`SELECT
    (SELECT count(*)::int FROM src_course.audit_event WHERE action='field.training.enroll') AS enrollments,
    (SELECT count(*)::int FROM src_course.field_review WHERE field_revision_id=$1) AS reviews,
    (SELECT count(*)::int FROM src_course.field_public_release WHERE field_revision_id=$1) AS releases`, [receipt.revisionId]);
  assert.deepEqual(row, { enrollments: 1, reviews: 1, releases: 0 });
  await t.test('pending review excludes completed visits while the full list retains decisions', async () => {
    const submitted = await submit({ ...item, clientId: randomUUID(), operationId: randomUUID() });
    assert.equal(submitted.status, 200);
    const second = await submitted.json();
    const queue = await request('/field-entries?status=pending', reviewer.headers);
    assert.equal(queue.status, 200);
    assert.deepEqual((await queue.json()).entries.map(entry => entry.revisionId), [second.revisionId]);
    assert.deepEqual((await list(reviewer)).map(entry => entry.reviewStatus), ['pending', 'approved']);
  });
  await t.test('the overview matches every page even when the boundary visit is reviewed', async () => {
    const summary = async staff => (await request('/field-entries/summary', staff.headers)).json();
    assert.deepEqual(await summary(admin), { state: 'unlinked' });
    assert.equal((await request('/field-entries/summary', reviewer.headers, undefined, 'off')).status, 503);
    assert.deepEqual(await summary(reviewer), { state: 'ready', pending: 1, training: true });
    for (let i = 0; i < 100; i++) {
      const response = await submit({ ...item, clientId: randomUUID(), operationId: randomUUID() });
      assert.equal(response.status, 200);
      await response.json();
    }
    const queue = await request('/field-entries?status=pending', reviewer.headers);
    const first = await queue.json();
    assert.equal(first.entries.length, 100);
    const boundary = first.entries.at(-1);
    assert.equal(first.nextBefore, boundary.revisionId);
    assert.equal(first.staffId, reviewer.id);
    assert.equal(first.trainingRole, 'reviewer');
    assert.equal(first.actorId, (await (await request('/field/bootstrap', reviewer.headers)).json()).actorId);
    assert.deepEqual(await summary(reviewer), { state: 'ready', pending: 101, training: true });
    assert.deepEqual(await summary(recorder), await summary(reviewer));

    // Removing an item from the first page must not skip the last pending visit.
    const saved = await request('/field-entries/' + boundary.entryId + '/review', reviewer.headers,
      { ...decision, revisionId: boundary.revisionId });
    assert.equal(saved.status, 200);
    const page = async path => (await request(path, reviewer.headers)).json();
    const last = await page('/field-entries?status=pending&before=' + first.nextBefore);
    assert.equal(last.entries.length, 1);
    assert.equal(last.nextBefore, null);
    assert.equal(last.entries[0].reviewStatus, 'pending');
    assert.equal(new Set([...first.entries, ...last.entries].map(entry => entry.entryId)).size, 101);
    assert.equal((await summary(reviewer)).pending, 100);
    assert.equal((await page('/field-entries?status=pending')).nextBefore, null);
    const history = await page('/field-entries?before=' + first.nextBefore);
    assert.deepEqual(history.entries.map(entry => entry.reviewStatus), ['pending', 'approved']);
    assert.equal((await request('/field-entries?before=invalid', reviewer.headers)).status, 422);
  });
  await t.test('the training recorder sees the independent review on their corrected practice visit', async () => {
    const update = await submit({ ...item, operationId: randomUUID(), baseRevisionId: receipt.revisionId, minutes: 0 });
    assert.equal(update.status, 200);
    const latest = await update.json();
    const path = `/field-entries/${latest.entryId}/history?revisionId=${latest.revisionId}`;
    const { versions } = await (await request(path, recorder.headers)).json();
    assert.equal(versions.length, 1);
    assert.equal(versions[0].reviewedBy, 'Training reviewer');
    assert.equal(versions[0].reason, decision.reason);
    assert.equal(versions[0].minutes, 15);
    assert.equal(versions[0].revisionId, receipt.revisionId);
    assert.deepEqual((await (await request(path, reviewer.headers)).json()).versions, versions);
  });
  await t.test('Admin rehearses a single website-only grant and permanent withdrawal', () =>
    verifyConsentPractice({ db, request, admin, recorder, reviewer, login }));
});
