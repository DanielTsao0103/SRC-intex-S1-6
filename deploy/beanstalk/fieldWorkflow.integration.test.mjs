import assert from 'node:assert/strict';
import {once} from 'node:events';
import {randomBytes,randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import express from 'express';
import pg from 'pg';
import {createAccount} from './auth.mjs';
import {createAuthRouter} from './fixture-login.mjs';
import {createDatabase} from './database.mjs';
import {registerField} from './field.mjs';
import {initializeImpactSamples} from './impact-samples.mjs';
import {digest,inspectJpeg,validateCapture} from './fieldPayload.mjs';
import {totp} from './fieldSecurity.mjs';
const jpeg=Buffer.from(readFileSync(new URL('./fixtures/field-photo.base64',import.meta.url),'utf8').trim(),'base64');
function decode(value){let bits=0,n=0;const out=[];for(const ch of value){n=(n<<5)|'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(ch);bits+=5;if(bits>=8){out.push((n>>>(bits-8))&255);bits-=8;}}return Buffer.from(out);}

test('TOTP RFC 6238 vectors, JPEG metadata/dimensions and capture validation',()=>{
  assert.equal(totp(Buffer.from('12345678901234567890'),1,8),'94287082');
  assert.deepEqual(inspectJpeg(jpeg),{width:16,height:16});
  assert.throws(()=>inspectJpeg(Buffer.from('not a jpeg')));
  assert.throws(()=>validateCapture({recordedBy:'forged'}));
});

test('ten four-type photo entries: MFA, durable resume, independent consent/review, public metrics, conflicts, withdrawal and restart',async t=>{
  assert.ok(process.env.INTEX_TEST_PGPORT,'Disposable PostgreSQL port required');
  const pool=new pg.Pool({host:'127.0.0.1',port:Number(process.env.INTEX_TEST_PGPORT),database:'intex',user:'intex_app',password:'intex_ci_only',options:'-c search_path=pg_catalog,staff_auth'});
  const db=createDatabase(pool);t.after(()=>pool.end());const accountMap={},users={},sealKey=randomBytes(32),suffix=randomUUID().slice(0,7);
  for(const [name,role] of [['Owner','Editor'],['Reviewer','Admin'],['Viewer','Viewer']]){
    const password=randomUUID();const result=await createAccount(db.query,{username:name+suffix,role,password});assert.equal(result.ok,true);users[name]={id:result.account.id,username:result.account.username,password};
    await db.transaction(async query=>{
      const {rows:[p]}=await query('INSERT INTO src_course.person(person_ref,full_name,created_at) VALUES($1,$2,now()) RETURNING person_id',[randomUUID(),'Synthetic '+name]);
      const {rows:[a]}=await query('INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at) VALUES($1,$2,$3,now()) RETURNING account_id::text AS id',[p.person_id,randomUUID(),name.toLowerCase()+suffix+'@example.invalid']);
      await query('INSERT INTO src_course.account_access_role(account_id,role_code,granted_at) VALUES($1,$2,now())',[a.id,role.toLowerCase()]);accountMap[users[name].id]=a.id;
    });
  }
  const {rows:[project]}=await db.query(`INSERT INTO src_course.project(project_ref,name,description,status) VALUES($1,'Synthetic field project','Test only','active') RETURNING project_id::text AS id`,[randomUUID()]);
  const {rows:[business]}=await db.query(`INSERT INTO src_course.business(business_ref,name,activity,ownership_state) VALUES($1,'Synthetic business','Test only','unknown') RETURNING business_id::text AS id`,[randomUUID()]);
  await db.query("INSERT INTO src_course.project_pillar(project_id,pillar_code) VALUES($1,'EDU')",[project.id]);
  await db.query("INSERT INTO src_course.business_pillar(business_id,pillar_code) VALUES($1,'JOB')",[business.id]);
  function app(){const value=express();value.use('/api/v1',createAuthRouter({query:db.query,secureCookie:false,registerFeatures:(router,auth)=>registerField(router,auth,db,{enabled:true,accountMap,security:{sealKey}})}));return value;}
  const server=app().listen(0,'127.0.0.1');t.after(()=>new Promise(resolve=>server.close(resolve)));await once(server,'listening');
  let origin='http://127.0.0.1:'+server.address().port;
  async function call(method,path,headers={},body,expected=200){const response=await fetch(origin+'/api/v1'+path,{method,headers:{origin,'content-type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)});assert.equal(response.status,expected,method+' '+path+' '+await response.clone().text());return response;}
  async function login(name){const u=users[name];const response=await call('POST','/session/login',{}, {username:u.username,password:u.password});const data=await response.json();return {cookie:response.headers.get('set-cookie').split(';')[0],'x-csrf-token':data.csrfToken,'x-field-staff-id':u.id};}
  const owner=await login('Owner'),reviewer=await login('Reviewer'),viewer=await login('Viewer');
  await call('GET','/field/records/options',{},undefined,401);
  await call('GET','/field/records/options',owner,undefined,403);
  await call('GET','/field/records/options',viewer,undefined,403);
  for(const headers of [owner,reviewer]){
    const enrollment=await (await call('POST','/field/security/enroll',headers,{})).json();
    const verified=await (await call('POST','/field/security/verify',headers,{code:totp(decode(enrollment.secret),Math.floor(Date.now()/30000))})).json();assert.equal(verified.recoveryCodes.length,8);
    await call('POST','/field/security/verify',headers,{code:verified.recoveryCodes[0]});
    await call('POST','/field/security/verify',headers,{code:verified.recoveryCodes[0]},403);
  }
  const options=await (await call('GET','/field/records/options',owner)).json();assert.ok(options.targets.some(row=>row.id===project.id));
  const summary='/field/records/options?catalog=summary';
  assert.equal((await (await call('GET',summary,owner)).json()).catalog,undefined);
  const before=(await (await call('GET',summary,reviewer)).json()).catalog;
  assert.ok(before.project.eligible>=1 && before.business.eligible>=1);
  await db.query("INSERT INTO src_course.project(project_ref,name,description,status) VALUES($1,'Unassigned test','Test only','active')",[randomUUID()]);
  const after=(await (await call('GET',summary,reviewer)).json()).catalog;
  assert.equal(after.project.unassigned,before.project.unassigned+1);
  assert.equal(after.project.eligible,before.project.eligible);
  assert.deepEqual(after.business,before.business);
  const records=[];const types=['visit','people_served','business_metrics','story'];
  function body(i,type=types[i%4]){return {clientId:randomUUID(),operationId:randomUUID(),baseRevisionId:null,entryType:type,targetKind:type==='business_metrics'?'business':'project',targetId:type==='business_metrics'?business.id:project.id,pillar:type==='business_metrics'?'JOB':'EDU',date:'2026-11-30',location:{latitude:-9.4,longitude:159.9,accuracy:12,capturedAt:'2026-11-30T01:00:00.000Z'},note:'Synthetic observation '+i,
    metrics:type==='visit'?{minutes:45}:type==='people_served'?{count:i+1,source:'Synthetic nonoverlapping event '+i}:type==='business_metrics'?{employees:i+1,paidMinutes:480,volunteerMinutes:60,revenue:'100.00',donations:'0',grants:'0',currency:'SBD',month:'2026-11',basis:'cash_collections',source:'Synthetic month-end ledger '+i}:{},
    people:[{id:randomUUID(),name:'Synthetic subject '+i,giver:'Synthetic giver '+i,date:'2026-11-30',scope:'Synthetic permission for test story and photo',minor:false,guardian:'',relationship:'',guardianConsent:false,consented:true,policyLabel:'Synthetic test wording',policyText:'Synthetic test policy only. This is not an SR&C policy.',evidenceText:'Synthetic recorded grant for an automated test.',allowsStory:true,allowsMedia:true}],noPeople:false,
    photos:[{id:randomUUID(),bytes:jpeg.length,width:16,height:16,sha256:digest(jpeg),alt:'A generated solid blue test square'}]};}
  async function deliver(input){
    const capture=await (await call('POST','/field/records/sync',owner,input)).json();
    const replay=await (await call('POST','/field/records/sync',owner,input)).json();assert.deepEqual(replay,capture);
    for(const p of capture.photos){
      const path='/field/records/'+capture.revisionId+'/photos/'+p.mediaId;
      await call('POST',path+'/complete',owner,{},409);
      const first=jpeg.subarray(0,Math.floor(jpeg.length/2));
      const ack=await (await call('POST',path,owner,{offset:0,chunk:first.toString('base64')})).json();assert.equal(ack.offset,first.length);
      assert.equal((await (await call('GET',path,owner)).json()).offset,first.length,'Resume from server-confirmed bytes after interruption');
      assert.equal((await (await call('POST',path,owner,{offset:0,chunk:first.toString('base64')})).json()).offset,first.length);
      await call('POST',path,owner,{offset:first.length,chunk:jpeg.subarray(first.length).toString('base64')});
      await call('POST',path+'/complete',owner,{});await call('POST',path+'/complete',owner,{});
      await call('GET',path+'/bytes',viewer,undefined,403);
      const bytes=Buffer.from(await (await call('GET',path+'/bytes',reviewer)).arrayBuffer());assert.ok(bytes.equals(jpeg));
    }
    const delivered=await (await call('POST','/field/records/'+capture.revisionId+'/delivered',owner,{})).json();assert.equal(delivered.state,capture.state==='conflict'?'conflict':'delivered');
    return capture;
  }
  const valid=body(999,'visit');
  const malformed=[
    {...valid,location:null}, {...valid,location:{...valid.location,latitude:91}},
    {...valid,location:{...valid.location,accuracy:-1}}, {...valid,date:'2026-11-31'},
    {...valid,metrics:{minutes:-1}}, {...valid,metrics:{minutes:1441}},
    {...valid,photos:[{...valid.photos[0],bytes:250001}]}, {...valid,photos:[valid.photos[0],valid.photos[0]]},
    {...valid,people:[{...valid.people[0],minor:true}]}, {...valid,people:[null]},
    {...valid,entryType:'unknown'}, {...valid,pillar:'BASIC'}
  ];
  for(const invalid of malformed)await call('POST','/field/records/sync',owner,invalid,422);
  const neverSaved=await db.query('SELECT count(*)::int AS n FROM src_course.field_entry WHERE client_uuid=$1',[valid.clientId]);
  assert.equal(neverSaved.rows[0].n,0,'Invalid payloads leave no partial entry');
  for(let i=0;i<10;i++)records.push({body:body(i)});
  records[0].body.date='2026-12-01';
  for(const row of records)row.capture=await deliver(row.body);
  const count=await db.query('SELECT count(*)::int AS n FROM src_course.field_entry WHERE client_uuid=ANY($1::uuid[])',[records.map(row=>row.body.clientId)]);assert.equal(count.rows[0].n,10);
  const revisions=await db.query('SELECT count(*)::int AS n FROM src_course.field_revision WHERE client_operation_uuid=ANY($1::uuid[])',[records.map(row=>row.body.operationId)]);assert.equal(revisions.rows[0].n,10);
  const pending=await (await call('GET','/public/field/results')).json();assert.equal(pending.serviceInstances,0);assert.equal(pending.hasServiceObservations,false);
  const programFigures = async () => (await (await call('GET', '/public/field/program-figures?preview=1')).json()).data;
  assert.deepEqual(pending.provinces, []);
  // Both rolling instances may start together. Seed once under the restricted runtime role.
  await Promise.all([initializeImpactSamples(db), initializeImpactSamples(db)]);
  const mapSamples = async (filter = '') => (await (await call('GET', '/public/field/results?preview=1&sample=impact-map' + filter)).json());
  const map = await mapSamples();
  assert.equal(map.sample, true);
  assert.equal(map.reportCount, 15);
  assert.equal(map.provinces.length, 10);
  assert.equal(map.serviceInstances, 1085);
  assert.equal(map.paidEmployees, 20);
  assert.equal(map.provinces.find(row => row.province === 'SB-CT').services, '420');
  assert.equal(map.provinces.find(row => row.province === 'SB-TE').services, '10');
  assert.ok(map.entries.every(row => row.title.startsWith('Sample ') && row.mediaId === null));
  assert.equal((await mapSamples('&province=SB-WE&pillar=EDU')).serviceInstances, 110);
  assert.equal((await mapSamples('&entryType=business_metrics')).reportCount, 2);
  assert.equal((await mapSamples('&entryType=visit')).reportCount, 0);
  assert.equal((await (await call('GET', '/public/field/results?preview=1')).json()).reportCount, 0);
  await call('GET', '/public/field/results?sample=impact-map', {}, undefined, 422);
  await call('GET', '/public/field/results?preview=1&sample=unknown', {}, undefined, 422);
  // An independent connection proves the map's counts were committed to PostgreSQL.
  const stored = await pool.query(`SELECT r.body::jsonb AS data FROM src_course.content_page p
    JOIN src_course.safe_public_content r USING(content_page_id) WHERE p.slug='@policy/impact-map-sample-v1'`);
  assert.equal(stored.rows.length, 1);
  assert.equal(stored.rows[0].data.reports.reduce((sum, row) => sum + (row.services ?? 0), 0), map.serviceInstances);
  const history = (await (await call('GET', '/public/field/history')).json()).data;
  assert.equal(history.find(row => row.metric === 'safe_water').lowerBound, true);
  assert.deepEqual(await programFigures(), { educationServices: null, basicNeedsServices: null, paidEmployees: null, totalServices: null, asOf: null, sample: false,
    educationServicesAsOf: null, basicNeedsServicesAsOf: null, paidEmployeesAsOf: null });
  const inbox=async status=>(await (await call('GET','/field/records?review='+status,reviewer)).json()).entries.map(row=>row.revisionId);
  await call('GET','/field/records?review=invalid',reviewer,undefined,422);
  for(const row of records){
    const id=row.capture.revisionId;
    await call('POST','/field/records/'+id+'/review',owner,{decision:'approved',reason:'Synthetic'},403);
    await call('POST','/field/records/'+id+'/review',reviewer,{decision:'approved',reason:'Synthetic'},422);
    for(const consent of row.capture.consents)await call('POST','/field/records/'+id+'/consents/'+consent.consentId+'/verify',reviewer,{decision:'verified',reason:'Synthetic independent evidence verification'});
    await call('POST','/field/records/'+id+'/review',reviewer,{decision:'approved',reason:'Synthetic independent approval'});
    if(row===records[0]){
      assert.ok(!(await inbox('pending')).includes(id));
      assert.ok((await inbox('approved')).includes(id));
      assert.ok(!(await inbox('published')).includes(id));
    }
    const publicCopy={title:'Synthetic public entry',summary:'Explicitly approved synthetic information.',
      province:'SB-GU',mediaId:row.capture.photos[0].mediaId,photoDescription:'Public description of a synthetic color swatch.'};
    if(row===records[0])for(const invalid of [[],42,'   ','x'.repeat(301)]){
      await call('POST','/field/records/'+id+'/release',reviewer,{...publicCopy,photoDescription:invalid},422);
    }
    const release=await (await call('POST','/field/records/'+id+'/release',reviewer,publicCopy)).json();row.release=release.releaseId;
    assert.ok((await call('GET','/public/field/photos/'+row.release)).headers.get('cache-control').includes('no-store'));
  }
  let results=await (await call('GET','/public/field/results')).json();assert.equal(results.serviceInstances,18);assert.equal(results.paidEmployees,7,'Latest business-month snapshot, not 3+7');assert.equal(results.entries.length,10);assert.equal(results.asOf,'2026-12-01');
  assert.equal(results.serviceAsOf,'2026-11-30');assert.equal(results.employeeMonth,'2026-11-01');
  await call('GET','/field/consent-photos',owner,undefined,403);
  const photoInbox = (await (await call('GET','/field/consent-photos',reviewer)).json()).photos;
  assert.ok(records.every(row=>photoInbox.some(photo=>photo.id==='field-'+row.capture.photos[0].mediaId && photo.decision==='approved')));
  assert.ok(results.entries.every(entry=>entry.photoDescription==='Public description of a synthetic color swatch.'));
  assert.ok(!JSON.stringify(results).includes('A generated solid blue test square'),'Private capture descriptions stay private');assert.ok(!JSON.stringify(results).includes('159.9'),'Private GPS never public');assert.ok(!JSON.stringify(results).includes('Synthetic subject'),'Private names never public');
  assert.deepEqual(await programFigures(), { educationServices: '18', basicNeedsServices: null, paidEmployees: '7', totalServices: '18', asOf: '2026-12-01', sample: false,
    educationServicesAsOf: '2026-11-30', basicNeedsServicesAsOf: null, paidEmployeesAsOf: '2026-11-01' });
  assert.deepEqual(results.provinces, [{ province: 'SB-GU', reports: 10, services: '18', programs: ['EDU', 'JOB'] }]);
  assert.equal(results.reportCount, 10);
  assert.equal((await mapSamples()).sample, false, 'A real publication retires samples across every province');
  assert.equal((await mapSamples('&province=SB-TE')).reportCount, 0, 'An empty province never revives samples');
  const services = await (await call('GET', '/public/field/results?pillar=EDU,JOB&entryType=people_served')).json();
  assert.equal(services.reportCount, 3);
  assert.equal(services.serviceInstances, 18);
  assert.deepEqual(services.provinces[0].programs, ['EDU']);
  assert.equal(services.hasEmployeeObservations, false);
  assert.deepEqual(services.monthly, []);
  await call('GET', '/public/field/results?entryType=invalid', {}, undefined, 422);
  await call('GET', '/public/field/results?pillar=EDU,invalid', {}, undefined, 422);
  assert.equal(results.sample, false);
  await call('GET', '/public/field/program-figures?pillar=EDU', {}, undefined, 422);
  const education=await (await call('GET','/public/field/results?pillar=EDU')).json();assert.equal(education.paidEmployees,0);assert.equal(education.monthly.length,0);assert.equal(education.serviceInstances,18);assert.equal(education.hasServiceObservations,true);assert.ok(education.entries.every(row=>row.pillar==='EDU'));
  const jobs=await (await call('GET','/public/field/results?pillar=JOB&province=SB-GU')).json();assert.equal(jobs.paidEmployees,7);assert.equal(jobs.serviceInstances,0);assert.equal(jobs.hasServiceObservations,false);assert.ok(jobs.monthly.length>0&&jobs.monthly.every(row=>row.pillar==='JOB'&&row.province==='SB-GU'));
  const emptyProvince=await (await call('GET','/public/field/results?province=SB-ML')).json();assert.equal(emptyProvince.monthly.length,0);assert.equal(emptyProvince.paidEmployees,0);assert.equal(emptyProvince.serviceInstances,0);
  await call('GET','/public/field/results?pillar=forged',{},undefined,422);
  // Rejected immutable operations may be retired, never silently rewritten or replayed.
  const rejected=body(60);rejected.people[0].date='2099-01-01';await call('POST','/field/records/sync',owner,rejected,422);
  const operation={clientId:rejected.clientId,operationId:rejected.operationId};
  await call('POST','/field/records/retire',viewer,operation,403);await call('POST','/field/records/retire',{...owner,'x-csrf-token':'forged'},operation,403);
  const retired=await (await call('POST','/field/records/retire',owner,operation)).json();assert.equal(retired.state,'cancelled');assert.deepEqual(await (await call('POST','/field/records/retire',owner,operation)).json(),retired);
  rejected.people[0].date='2026-11-30';await call('POST','/field/records/sync',owner,rejected,410);
  const corrected=await deliver({...rejected,operationId:randomUUID()});assert.equal(corrected.clientId,rejected.clientId);
  assert.equal((await db.query('SELECT count(*)::int AS n FROM src_course.field_entry WHERE client_uuid=$1',[rejected.clientId])).rows[0].n,1);
  const accepted=await (await call('POST','/field/records/retire',owner,{clientId:corrected.clientId,operationId:corrected.operationId})).json();assert.equal(accepted.state,'accepted');assert.deepEqual(accepted.receipt,corrected,'A lost metadata ACK must recover its accepted receipt rather than retire it');
  // Pending/rejected changes retain the prior approved public count.
  const change={...records[5].body,operationId:randomUUID(),baseRevisionId:records[5].capture.revisionId,metrics:{count:99,source:'Synthetic correction'}};
  const changed=await deliver(change);assert.equal((await (await call('GET','/public/field/results')).json()).serviceInstances,18);
  await call('POST','/field/records/'+changed.revisionId+'/review',reviewer,{decision:'rejected',reason:'Synthetic rejection'});
  assert.equal((await (await call('GET','/public/field/results')).json()).serviceInstances,18);
  assert.ok((await inbox('rejected')).includes(changed.revisionId));
  assert.ok(!(await inbox('pending')).includes(changed.revisionId));
  assert.ok((await inbox('published')).includes(records[5].capture.revisionId));
  assert.ok(!(await inbox('approved')).includes(records[5].capture.revisionId));
  // A newly approved correction is still private until the administrator releases it.
  const approvedBody={...change,operationId:randomUUID(),baseRevisionId:changed.revisionId};
  const approved=await deliver(approvedBody);
  for(const grant of approved.consents)await call('POST','/field/records/'+approved.revisionId+'/consents/'+grant.consentId+'/verify',reviewer,{decision:'verified',reason:'Synthetic independent proof'});
  await call('POST','/field/records/'+approved.revisionId+'/review',reviewer,{decision:'approved',reason:'Approved correction still awaiting explicit release'});
  assert.equal((await (await call('GET','/public/field/results')).json()).serviceInstances,18,'Earlier public version survives approval without release');
  assert.ok(!(await inbox('rejected')).includes(changed.revisionId));
  assert.ok((await inbox('approved')).includes(approved.revisionId));
  assert.ok((await inbox('published')).includes(records[5].capture.revisionId));
  // Two offline copies preserve both revisions, attachments and a durable choice.
  const first=await deliver({...records[0].body,operationId:randomUUID(),baseRevisionId:records[0].capture.revisionId,note:'Phone A'});
  const second=await deliver({...records[0].body,operationId:randomUUID(),baseRevisionId:records[0].capture.revisionId,note:'Phone B'});assert.equal(second.state,'conflict');
  await call('POST','/field/records/'+second.revisionId+'/review',reviewer,{decision:'approved',reason:'Not resolved'},409);
  for(const consent of first.consents)await call('POST','/field/records/'+first.revisionId+'/consents/'+consent.consentId+'/verify',reviewer,{decision:'verified',reason:'Synthetic conflict evidence'});
  const resolved=await (await call('POST','/field/records/'+second.revisionId+'/resolve',owner,{conflictId:second.conflictId,choose:'server',reason:'Keep Phone A after comparing both'})).json();
  const detail=await (await call('GET','/field/records/'+resolved.revisionId,reviewer)).json();assert.equal(detail.capture.snapshot.note,'Phone A');assert.equal(detail.conflicts.length,0);assert.ok(detail.history.length>=4);
  await call('POST','/field/records/'+resolved.revisionId+'/review',reviewer,{decision:'approved',reason:'Synthetic resolved approval'});
  const recovery=await (await call('GET','/field/records/'+second.revisionId+'/recovery',owner)).json();assert.equal(recovery.state,'resolved');assert.equal(recovery.resolution.revisionId,resolved.revisionId);assert.equal(recovery.resolution.note,'Phone A');
  await call('GET','/field/records/'+second.revisionId+'/recovery',reviewer,undefined,403);
  const nextCorrection=await deliver({...records[0].body,operationId:randomUUID(),baseRevisionId:recovery.resolution.revisionId,note:'Phone B corrected after reading staff selection'});assert.notEqual(nextCorrection.state,'conflict');
  const pendingOnly=await (await call('GET','/field/records?review=pending',reviewer)).json();assert.ok(pendingOnly.entries.every(row=>row.reviewStatus==='pending'));
  // Withdrawal is immediate on direct URLs and cannot be undone by restoring old permission.
  await call('POST','/field/records/'+records[1].capture.revisionId+'/withdraw',reviewer,{consentId:records[1].capture.consents[0].consentId,reason:'Synthetic withdrawal'});
  await call('GET','/public/field/photos/'+records[1].release,{},undefined,404);
  results=await (await call('GET','/public/field/results')).json();assert.equal(results.serviceInstances,16);
  assert.equal(results.provinces[0].services, '16');
  assert.deepEqual(await programFigures(), { educationServices: '16', basicNeedsServices: null, paidEmployees: '7', totalServices: '16', asOf: '2026-12-01', sample: false,
    educationServicesAsOf: '2026-11-30', basicNeedsServicesAsOf: null, paidEmployeesAsOf: '2026-11-01' });
  await assert.rejects(db.query('UPDATE src_course.consent SET withdrawn_at=NULL WHERE consent_id=$1',[records[1].capture.consents[0].consentId]),{code:'23514'});
  // A full multilingual consent roster exceeds the old 64 KB parser but fits the bounded contract.
  const large=body(30,'story');large.photos=[];large.people=Array.from({length:20},(_,i)=>({...large.people[0],id:randomUUID(),name:'Synthetic roster '+i,policyText:'文'.repeat(4000),evidenceText:'文'.repeat(4000)}));
  const largeSaved=await (await call('POST','/field/records/sync',owner,large)).json();assert.equal(largeSaved.consents.length,20);
  const child=body(40);child.people[0]={...child.people[0],minor:true,guardian:'Synthetic guardian',relationship:'Parent',guardianConsent:true};
  await call('POST','/field/records/sync',owner,{...child,people:[{...child.people[0],guardian:''}]},422);
  const guarded=await deliver(child);const guardianDetail=await (await call('GET','/field/records/'+guarded.revisionId,reviewer)).json();assert.equal(guardianDetail.grants[0].guardian,'Synthetic guardian');assert.equal(guardianDetail.grants[0].minor,true);
  await call('POST','/field/records/'+guarded.revisionId+'/consents/'+guarded.consents[0].consentId+'/verify',reviewer,{decision:'verified',reason:'Synthetic independent guardian proof'});
  await call('POST','/field/records/'+guarded.revisionId+'/review',reviewer,{decision:'approved',reason:'Synthetic independent child capture review'});
  const childRelease=await (await call('POST','/field/records/'+guarded.revisionId+'/release',reviewer,{title:'Synthetic guarded photo',summary:'Synthetic guardian test',province:'SB-GU',mediaId:guarded.photos[0].mediaId})).json();await call('GET','/public/field/photos/'+childRelease.releaseId);
  const restarted=app().listen(0,'127.0.0.1');t.after(()=>new Promise(resolve=>restarted.close(resolve)));await once(restarted,'listening');origin='http://127.0.0.1:'+restarted.address().port;
  assert.deepEqual(await (await call('POST','/field/records/sync',owner,records[2].body)).json(),records[2].capture);
  const restored=await (await call('GET','/field/records/'+records[2].capture.revisionId,reviewer)).json();assert.equal(restored.reviews[0].decision,'approved');
  // The oldest province must stay visible after its last detail scrolls off the first page.
  for (let i = 0; i <= 100; i++) {
    const input = { ...body(i, 'people_served'), people: [], photos: [], noPeople: true };
    input.metrics.count = i === 0 ? 0 : 1;
    const { revisionId } = await deliver(input);
    const path = '/field/records/' + revisionId;
    await call('POST', path + '/review', reviewer, { decision: 'approved', reason: 'Synthetic coverage' });
    await call('POST', path + '/release', reviewer, {
      title: 'Synthetic report', summary: '', province: i === 0 ? 'SB-ML' : 'SB-GU', mediaId: null
    });
  }
  const all = await (await call('GET', '/public/field/results?preview=1')).json();
  assert.equal(all.truncated, true);
  assert.equal(all.entries.length, 100);
  assert.ok(all.entries.every(entry => entry.province === 'SB-GU'));
  assert.deepEqual(all.provinces.find(row => row.province === 'SB-ML'), { province: 'SB-ML', reports: 1, services: '0', programs: ['EDU'] });
  assert.equal(all.serviceInstances, 116);
  assert.equal((await programFigures()).totalServices, '116');

  // Names submitted from independent offline phones resolve inside the capture transaction.
  const named = (name,pillar='BASIC') => ({...body(0,'visit'), targetId:'new', targetName:name, pillar});
  const post = async (input,status=200) => (await call('POST','/field/records/sync',owner,input,status)).json();
  for (const name of ['', '   ', 'x'.repeat(121), 5, 'Bad\nname']) await post(named(name),422);
  await post({...named('Wrong combination'),targetId:project.id},422);
  const label='Synthetic water '+suffix;
  const one=named(label),two=named('  Synthetic   WATER '+suffix+' ');
  const [firstNamed,secondNamed]=await Promise.all([post(one),post(two)]);
  assert.equal(firstNamed.snapshot.targetId,secondNamed.snapshot.targetId);
  assert.deepEqual(await post(one),firstNamed);
  assert.equal(firstNamed.reviewStatus,'pending');
  await post(named(label,'JOB'),422);
  const typedBusiness=await post({...body(0,'business_metrics'),targetId:'new',targetName:'Synthetic shop '+suffix});
  const refreshed=(await (await call('GET','/field/records/options',owner)).json()).targets;
  assert.equal(refreshed.filter(row=>row.kind==='project' && row.name.toLowerCase()===label.toLowerCase()).length,1);
  assert.ok(refreshed.some(row=>row.kind==='business' && row.id===typedBusiness.snapshot.targetId && row.pillar==='JOB'));
  assert.equal((await programFigures()).totalServices,'116');
  await db.query("UPDATE src_course.field_mfa_proof SET expires_at=verified_at+interval '1 millisecond' WHERE account_id=$1",[accountMap[users.Owner.id]]);await call('GET','/field/records/options',owner,undefined,403);await call('GET','/field/bootstrap',owner,undefined,403);

  const released = await db.query(`SELECT DISTINCT c.field_revision_id::text AS id
    FROM src_course.current_field_releases c JOIN src_course.field_entry e USING(field_entry_id)
    WHERE e.recorded_by=$1`, [accountMap[users.Owner.id]]);
  for (const row of released.rows) await call('POST', '/field/records/'+row.id+'/withdraw', reviewer, {reason:'Synthetic end-of-test withdrawal'});
  const withdrawnMap = await mapSamples();
  assert.equal(withdrawnMap.reportCount, 0);
  assert.equal(withdrawnMap.sample, false, 'Withdrawing every public report must not revive demonstration data');

});
