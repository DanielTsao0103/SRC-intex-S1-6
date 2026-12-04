import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import express from 'express';
import pg from 'pg';
import {createAccount} from './auth.mjs';
import {createAuthRouter} from './fixture-login.mjs';
import {createDatabase} from './database.mjs';
import {registerInquiries} from './inquiries.mjs';
import {registerAi,createAiService} from './ai.mjs';
import {createAiIntake} from './ai-intake.mjs';
import {readAiBudget} from './ai-budget.mjs';

test('automatic triage is transactional, recoverable, fenced and budgeted without exposing original facts',async t=>{
  assert.ok(process.env.INTEX_TEST_PGPORT,'Use a disposable PostgreSQL fixture');
  const pool=new pg.Pool({host:'127.0.0.1',port:Number(process.env.INTEX_TEST_PGPORT),database:'intex',user:'intex_app',password:'intex_ci_only',options:'-c search_path=pg_catalog,staff_auth'});
  const db=createDatabase(pool);t.after(()=>pool.end());
  const good={inquiryType:'donor',pillar:'education',likelyValue:'medium',potentialSpam:false,reason:'Interest in supporting education.'};
  const result=output=>({ok:true,output,provider:'fixture',model:'fixture/model',costUsd:0.001});
  let behavior=()=>result(good),rollback=false,acceptQueue=true;
  const calls=[];
  const provider={configured:true,provider:'fixture',model:'fixture/model',generate:async(purpose,input)=>{calls.push({purpose,input});return behavior(purpose,input);}};
  const app=express();app.set('trust proxy','loopback');let service;
  app.use('/api/v1',createAuthRouter({query:db.query,secureCookie:false,registerFeatures(router,guards){
    service=registerAi(router,guards,db,{provider,autoEnabled:true});
    registerInquiries(router,guards,db,{allowLocalHttp:true,onAccepted:async(query,source)=>{
      if(acceptQueue)await service.automatic.enqueue(query,source);if(rollback)throw Error('Synthetic rollback');
    }});
  }}));
  const server=app.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>{server.closeAllConnections();server.close();});
  const origin=`http://127.0.0.1:${server.address().port}`;
  const request=(method,path,headers={},body)=>fetch(origin+'/api/v1'+path,{method,headers:{origin,'x-forwarded-for':'198.51.100.43','content-type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)});
  const staff={};
  for(const role of ['Editor','Viewer']){
    const username='Auto'+role+randomUUID().slice(0,8),password=randomUUID();
    await createAccount(db.query,{username,password,role});
    const login=await request('POST','/session/login',{}, {username,password});const session=await login.json();
    staff[role]={cookie:login.headers.get('set-cookie').split(';')[0],'x-csrf-token':session.csrfToken};
  }
  const payload=()=>({type:'donor',name:'PRIVATE_FIXTURE_LABEL',email:randomUUID()+'@example.invalid',phone:'555-123-4567',country:'Solomon Islands',individual:true,organization:'',pillars:['Education'],support:['funding'],range:'discuss',university:'',message:'PRIVATE_FIXTURE_LABEL private-worker@example.invalid is interested in donating school supplies.',newsletter:false,consent:true,source:'#/work-with-us'});
  async function submit(){
    const body=payload(),key=randomUUID();
    const response=await request('POST','/inquiries',{'idempotency-key':key},body);
    assert.equal(response.status,201,await response.clone().text());
    const receipt=(await response.json()).data;
    const replay=await request('POST','/inquiries',{'idempotency-key':key},body);
    assert.equal((await replay.json()).data.id,receipt.id);
    return receipt.id;
  }
  const history=async id=>(await (await request('GET',`/inquiries/${id}/ai`,staff.Editor)).json()).data;
  const current=async id=>(await (await request('GET',`/inquiries/${id}/ai/triage`,staff.Editor)).json()).data;
  const worker=(options={})=>createAiIntake(db,{provider,enabled:true,draftReplies:false,...options});
  const budget=()=>db.transaction(query=>readAiBudget(query));
  const fastForward=async(ref,field)=>db.query(`UPDATE src_course.ai_run SET output_text=jsonb_set(output_text::jsonb,$2::text[],to_jsonb((clock_timestamp()-interval '1 second')::text))::text WHERE run_ref=$1`,[ref,['automation',field]]);

  await t.test('one pending job is committed with a replay-safe inquiry; two instances cannot claim its active lease',async()=>{
    const id=await submit();const queued=await history(id);
    assert.equal(queued.items.length,1);assert.equal(queued.items[0].state,'queued');assert.equal(queued.automaticEnabled,true);
    assert.equal(calls.length,0,'intake never calls the provider');
    assert.equal((await request('GET',`/inquiries/${id}/ai/triage`,staff.Viewer)).status,403);
    assert.equal((await request('GET',`/inquiries/${id}/ai/triage`)).status,401);
    let resolveCall,started;
    const began=new Promise(resolve=>{started=resolve;});
    behavior=()=>new Promise(resolve=>{resolveCall=resolve;started();});
    const first=worker().runOnce();await began;
    assert.equal(await worker().runOnce(),false);assert.equal(calls.length,1);
    const pending=await current(id);assert.equal(pending.state,'generating');
    assert.ok(!JSON.stringify(pending).includes('leaseToken'));
    resolveCall(result(good));await first;
    const ready=await current(id);assert.equal(ready.state,'ready');assert.equal(ready.requiresReview,true);
    assert.equal(ready.result.output.inquiryType,'donor');assert.equal(ready.result.suggestedOwnerQueue,'fundraising');
    const input=JSON.stringify(calls[0].input);assert.ok(!input.includes('PRIVATE_FIXTURE_LABEL'));assert.ok(!input.includes('private-worker'));assert.ok(!input.includes('555-123'));
    const original=(await db.query(`SELECT submitted_name,message FROM src_course.inquiry_revision r JOIN src_course.inquiry q USING(inquiry_id) WHERE q.inquiry_ref=$1`,[id])).rows[0];
    assert.equal(original.submitted_name,'PRIVATE_FIXTURE_LABEL');assert.ok(original.message.includes('private-worker'));
    const approval=await request('PATCH',`/ai-runs/${ready.result.id}`,staff.Editor,{action:'approve',version:ready.result.version});
    assert.equal(approval.status,200,await approval.clone().text());
    assert.equal((await current(id)).requiresReview,false);
    behavior=()=>result(good);
    const newer=await service.generate({inquiryRef:id,purpose:'triage',requestId:randomUUID()});
    assert.equal(newer.status,'draft');assert.equal((await current(id)).result.status,'approved','staff approval wins over a later unreviewed suggestion');
  });
  await t.test('a recovered lease fences late results and counts both attempts',async()=>{
    const id=await submit(),ref=(await history(id)).items[0].id;
    let resolveOld,started;
    const began=new Promise(resolve=>{started=resolve;});
    behavior=()=>new Promise(resolve=>{resolveOld=resolve;started();});
    const old=worker().runOnce();await began;await fastForward(ref,'leaseUntil');
    behavior=()=>result({...good,reason:'Recovered attempt.'});
    await worker().runOnce();resolveOld(result({...good,reason:'Late expired attempt.'}));await old;
    const saved=await current(id);assert.equal(saved.result.output.reason,'Recovered attempt.');assert.equal(saved.result.costUsd,null,'interrupted attempt cost is unknown');
    const envelope=JSON.parse((await db.query('SELECT output_text FROM src_course.ai_run WHERE run_ref=$1',[ref])).rows[0].output_text);
    assert.equal(envelope.automation.attemptCount,2);
  });
  await t.test('retryable provider failure survives a new worker; unavailable credentials preserve the queue',async()=>{
    const id=await submit(),ref=(await history(id)).items[0].id,base=calls.length;
    assert.equal(await createAiIntake(db,{enabled:true,provider:{...provider,configured:false}}).runOnce(),false);
    assert.equal((await current(id)).state,'queued');
    behavior=()=>({ok:false,error:'provider_http_503'});await worker().runOnce();
    assert.equal((await current(id)).state,'queued');
    assert.equal(await worker().runOnce(),false,'backoff must elapse before retry');
    await fastForward(ref,'nextAttemptAt');behavior=()=>result(good);await worker().runOnce();
    assert.equal((await current(id)).state,'ready');assert.equal(calls.length-base,2);
    assert.equal((await current(id)).result.costUsd,null,'failure without reported usage must not look free');
  });
  await t.test('bounded failures stop; permanent errors do not retry',async()=>{
    const id=await submit(),ref=(await history(id)).items[0].id,base=calls.length;
    behavior=()=>({ok:false,error:'provider_http_503'});
    for(let i=0;i<3;i++){if(i)await fastForward(ref,'nextAttemptAt');await worker().runOnce();}
    assert.equal(calls.length-base,3);assert.equal((await current(id)).state,'failed');assert.equal(await worker().runOnce(),false);
    const detail=await request('GET',`/inquiries/${id}`,staff.Editor);
    assert.equal(detail.status,200);
    assert.equal((await detail.json()).data.ownerStaffId,null);
    const manual=await request('POST',`/inquiries/${id}/ai`,staff.Editor,
      {purpose:'triage',requestId:randomUUID(),manual:true});
    assert.equal(manual.status,200,await manual.clone().text());
    const draft=(await manual.json()).data;
    assert.equal(draft.provider,'manual');
    assert.equal(draft.state,'ready');
    assert.equal(draft.costUsd,0);
    const review=await request('PATCH',`/ai-runs/${draft.id}`,staff.Editor,
      {action:'edit',version:draft.version,output:good,reason:'Reviewed original inquiry during outage.'});
    assert.equal(review.status,200,await review.clone().text());
    assert.equal((await history(id)).items.find(run=>run.id===draft.id).reviewHistory.length,1);
    assert.equal(calls.length-base,3,'manual review does not call the failing provider');
    const permanent=await submit();behavior=()=>({ok:false,error:'provider_http_401'});await worker().runOnce();
    assert.equal((await current(permanent)).state,'failed');assert.equal(await worker().runOnce(),false);
    behavior=()=>result(good);
  });
  await t.test('startup restores a failed two-form workflow without repeating the provider call',async()=>{
    const id=await submit();
    behavior=()=>({ok:false,error:'provider_http_503'});
    await worker({maxAttempts:1}).runOnce();
    const before=calls.length;
    assert.equal((await history(id)).items.length,1);
    await worker({draftReplies:true}).runOnce();
    const rows=(await history(id)).items;
    assert.equal(rows.filter(row=>row.template).length,1);
    assert.equal(calls.length,before);
    behavior=()=>result(good);
  });
  await t.test('a failed reply leaves one editable, approval-blocked staff template across restarts',async()=>{
    const id=await submit(),background=worker({draftReplies:true,maxAttempts:1});
    behavior=()=>result(good);await background.runOnce();
    behavior=()=>({ok:false,error:'provider_incomplete'});await background.runOnce();
    const attempts=calls.length;
    await worker({draftReplies:true}).runOnce();
    const saved=(await history(id)).items;
    assert.equal(saved.filter(row=>row.template).length,1);
    const fallback=saved.find(row=>row.template);
    assert.equal(fallback.status,'draft');assert.equal(fallback.state,'ready');
    assert.equal(fallback.provider,'manual');assert.match(fallback.output.body,/\[Answer any other/);
    assert.ok(!fallback.output.body.includes('PRIVATE_FIXTURE_LABEL'));
    assert.ok(saved.some(row=>row.status==='failed' && row.purpose==='reply_draft'));
    assert.equal((await request('PATCH',`/ai-runs/${fallback.id}`,staff.Editor,{action:'approve',version:fallback.version})).status,422);
    assert.equal(calls.length,attempts);
    behavior=()=>result(good);
  });
  await t.test('archive prevents inference and rolled-back intake leaves no orphan job',async()=>{
    const id=await submit(),before=calls.length;
    await db.query('UPDATE src_course.inquiry SET archived_at=now() WHERE inquiry_ref=$1',[id]);
    await worker().runOnce();assert.equal(calls.length,before);assert.equal((await history(id)).items[0].error,'source_changed');
    const count=Number((await db.query("SELECT count(*) FROM src_course.ai_run WHERE run_ref LIKE 'AI-AUTO-%'")).rows[0].count);
    rollback=true;
    const response=await request('POST','/inquiries',{'idempotency-key':randomUUID()},payload());
    rollback=false;assert.equal(response.status,503);
    assert.equal(Number((await db.query("SELECT count(*) FROM src_course.ai_run WHERE run_ref LIKE 'AI-AUTO-%'")).rows[0].count),count);
  });
  await t.test('rolling-release recovery uses an explicit cutover and leaves historical inquiries alone',async()=>{
    acceptQueue=false;
    const old=await submit();
    const cutover=(await db.query('SELECT clock_timestamp() AS now')).rows[0].now.toISOString();
    const missed=await submit();acceptQueue=true;
    assert.equal((await current(missed)).state,'not_requested');
    await worker({startAt:cutover}).runOnce();
    assert.equal((await current(missed)).state,'ready');assert.equal((await current(old)).state,'not_requested');
  });
  await t.test('automatic attempts and staff calls share the limit; a manual draft still works',async()=>{
    const id=await submit(),before=calls.length,used=(await budget()).total;
    assert.ok(used>=9,'retries are charged to the request allowance');
    await worker({monthlyLimit:used}).runOnce();assert.equal(calls.length,before);
    const queued=await current(id);assert.equal(queued.state,'queued');assert.equal(queued.result.error,'ai_monthly_request_limit');
    const limited=createAiService(db,{provider,monthlyLimit:used});
    await assert.rejects(()=>limited.generate({inquiryRef:id,purpose:'triage',requestId:randomUUID()}),e=>e.aiCode==='ai_monthly_request_limit');
    const manual=await limited.generate({inquiryRef:id,purpose:'triage',requestId:randomUUID(),manual:true});
    assert.equal(manual.provider,'manual');assert.equal(calls.length,before);
    await createAiIntake(db,{provider,enabled:false}).enqueue(db.query,{inquiryRevisionId:'0'});
    assert.equal(await createAiIntake(db,{provider,enabled:false}).runOnce(),false);
  });
});
