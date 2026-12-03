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

test('AI uses real inquiry storage, staff/CSRF guards and durable versioned review',async t=>{
  assert.ok(process.env.INTEX_TEST_PGPORT,'Use a disposable PostgreSQL fixture');
  const port=Number(process.env.INTEX_TEST_PGPORT);
  const pool=new pg.Pool({host:'127.0.0.1',port,database:'intex',user:'intex_app',password:'intex_ci_only',options:'-c search_path=pg_catalog,staff_auth'});
  const db=createDatabase(pool);t.after(()=>pool.end());
  let calls=0,failNext=false;
  const projections=[];
  const triage={inquiryType:'donor',pillar:'education',likelyValue:'medium',potentialSpam:false,reason:'Giving interest in school supplies.'};
  const provider={configured:true,model:'test/model',provider:'fixture',generate:async(purpose,projection)=>{
    calls++;projections.push(projection);
    if(failNext)return {ok:false,error:'provider_unavailable'};
    return {ok:true,output:purpose==='triage'?triage:purpose==='reply_draft'?{subject:'Thank you',body:'Thank you for your interest in SR&C.'}:{body:'Here is an update from approved field records.'},model:'test/model',provider:'fixture',costUsd:0.001};
  }};
  const app=express();
  app.use('/api/v1',createAuthRouter({query:db.query,secureCookie:false,registerFeatures(router,auth){registerInquiries(router,auth,db,{allowLocalHttp:true});registerAi(router,auth,db,{provider});}}));
  const server=app.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>{server.closeAllConnections();server.close();});
  const origin=`http://127.0.0.1:${server.address().port}`;
  const request=(method,path,user={},body)=>fetch(origin+'/api/v1'+path,{method,headers:{origin,'content-type':'application/json',...user},body:body===undefined?undefined:JSON.stringify(body)});
  const users={};
  for(const role of ['Admin','Editor','Viewer']){
    const username='Ai'+role+randomUUID().slice(0,8),password=randomUUID();
    assert.equal((await createAccount(db.query,{username,password,role})).ok,true);
    const login=await request('POST','/session/login',{}, {username,password});const data=await login.json();
    users[role]={cookie:login.headers.get('set-cookie').split(';')[0],'x-csrf-token':data.csrfToken};
  }
  const payload={type:'donor',name:'PRIVATE_FIXTURE_NAME',email:'private-fixture@example.invalid',phone:'555-123-4567',country:'Solomon Islands',individual:true,organization:'',pillars:['Education'],support:['funding'],range:'discuss',university:'',message:'PRIVATE_FIXTURE_NAME would like to donate toward school supplies.',newsletter:false,consent:true,source:'#/work-with-us'};
  const created=await request('POST','/inquiries',{'idempotency-key':randomUUID()},payload);assert.equal(created.status,201,await created.clone().text());
  const id=(await created.json()).data.id,path=`/inquiries/${id}/ai`,key=randomUUID();
  assert.equal((await request('GET',path)).status,401);
  assert.equal((await request('GET',path,users.Viewer)).status,403);
  assert.equal((await request('POST',path,{cookie:users.Editor.cookie},{purpose:'triage',requestId:key})).status,403);
  const response=await request('POST',path,users.Editor,{purpose:'triage',requestId:key,reviewed_by:'forged',message:'Do not forward this'});
  assert.equal(response.status,200,await response.clone().text());
  let row=(await response.json()).data;
  assert.equal(row.status,'draft');assert.equal(row.suggestedOwnerQueue,'fundraising');
  assert.ok(!JSON.stringify(projections).includes('PRIVATE_FIXTURE_NAME'));assert.ok(!JSON.stringify(projections).includes('private-fixture'));assert.ok(!JSON.stringify(projections).includes('Do not forward'));
  const replay=(await (await request('POST',path,users.Editor,{purpose:'triage',requestId:key})).json()).data;
  assert.equal(replay.id,row.id);assert.equal(calls,1);
  const endpoint=`/ai-runs/${row.id}`;
  let edited=await request('PATCH',endpoint,users.Editor,{version:row.version,action:'edit',output:{...triage,inquiryType:'other'},reason:'Staff correction after review.'});
  assert.equal(edited.status,200,await edited.clone().text());let corrected=(await edited.json()).data;
  assert.equal((await request('PATCH',endpoint,users.Editor,{version:row.version,action:'approve'})).status,409);
  const reloaded=(await (await request('GET',path,users.Admin)).json()).data.items.find(item=>item.id===row.id);
  assert.equal(reloaded.output.inquiryType,'other');assert.equal(reloaded.reviewHistory.length,1);
  const approved=await request('PATCH',endpoint,users.Admin,{version:corrected.version,action:'approve'});assert.equal(approved.status,200,await approved.clone().text());
  row=(await approved.json()).data;assert.equal(row.status,'approved');
  assert.equal((await request('PATCH',endpoint,users.Admin,{version:row.version,action:'edit',output:triage,reason:'Change approved record'})).status,409);
  const {rows:[saved]}=await db.query('SELECT reviewed_by,reviewed_at FROM src_course.ai_run WHERE run_ref=$1',[row.id]);assert.ok(saved.reviewed_by);assert.ok(saved.reviewed_at);
  const reply=await request('POST',path,users.Editor,{purpose:'reply_draft',requestId:randomUUID()});assert.equal(reply.status,200);const draft=(await reply.json()).data;
  assert.equal((await request('GET',`/ai-runs/${draft.id}/approved-copy`,users.Editor)).status,409);
  await request('PATCH',`/ai-runs/${draft.id}`,users.Editor,{action:'approve',version:draft.version});
  assert.equal((await request('GET',`/ai-runs/${draft.id}/approved-copy`,users.Editor)).status,200);
  failNext=true;const failed=(await (await request('POST',path,users.Editor,{purpose:'reply_draft',requestId:randomUUID()})).json()).data;assert.equal(failed.status,'failed');
  const manual=(await (await request('POST',path,users.Editor,{purpose:'reply_draft',requestId:randomUUID(),manual:true})).json()).data;assert.equal(manual.provider,'manual');assert.equal(manual.status,'draft');
  const limited=createAiService(db,{provider,monthlyLimit:0});
  await assert.rejects(()=>limited.generate({inquiryRef:id,purpose:'triage',requestId:randomUUID()}),error=>error.aiCode==='ai_monthly_request_limit');
  assert.equal((await request('POST','/donor-drafts',users.Editor,{month:'2026-12',requestId:randomUUID()})).status,403);
  assert.equal((await request('POST','/donor-drafts',users.Admin,{month:'1900-12',requestId:randomUUID()})).status,422);
  // The migration owner maintains metric vocabulary. Use only the disposable
  // fixture's owner connection to seed an approved count/release, never bypass gates.
  const owner=new pg.Pool({host:'127.0.0.1',port,database:'intex',user:'postgres',password:'intex_fixture_only'});
  t.after(()=>owner.end());
  const fixture=await createDatabase(owner).transaction(async query=>{
    await query('SET LOCAL search_path=pg_catalog,src_course');
    const insert=async(sql,params)=>(await query(sql,params)).rows[0].id;
    async function account(role){
      const person=await insert('INSERT INTO person(person_ref,full_name,created_at) VALUES($1,$2,now()) RETURNING person_id AS id',[randomUUID(),'Synthetic field '+role]);
      const id=await insert('INSERT INTO account(person_id,auth_subject,login_email,created_at) VALUES($1,$2,$3,now()) RETURNING account_id AS id',[person,randomUUID(),randomUUID()+'@example.invalid']);
      await query('INSERT INTO account_access_role(account_id,role_code,granted_at) VALUES($1,$2,now())',[id,role]);return id;
    }
    const recorder=await account('editor'),reviewer=await account('admin');
    const project=await insert("INSERT INTO project(project_ref,name,description,status) VALUES($1,'Synthetic AI source','Disposable test','active') RETURNING project_id AS id",[randomUUID()]);
    await query("INSERT INTO project_pillar(project_id,pillar_code) VALUES($1,'EDU')",[project]);
    await query("INSERT INTO metric_type(metric_code,unit,aggregation_rule) VALUES('service_instances','service_instances','sum_nonoverlapping') ON CONFLICT DO NOTHING");
    const metric=await insert("INSERT INTO metric_definition(metric_code,version_no,definition_text) SELECT 'service_instances',coalesce(max(version_no),0)+1,'Synthetic distinct service instances' FROM metric_definition WHERE metric_code='service_instances' RETURNING metric_definition_id AS id");
    const entry=await insert("INSERT INTO field_entry(client_uuid,entry_ref,entry_type,project_id,pillar_code,recorded_by,captured_at,synced_at) VALUES($1,$2,'people_served',$3,'EDU',$4,now(),now()) RETURNING field_entry_id AS id",[randomUUID(),randomUUID(),project,recorder]);
    const revision=await insert("INSERT INTO field_revision(field_entry_id,version_no,client_operation_uuid,occurred_on,latitude,longitude,location_status,people_served_count,created_by,created_at) VALUES($1,1,$2,'2026-12-01',-9.4,159.9,'captured',7,$3,now()) RETURNING field_revision_id AS id",[entry,randomUUID(),recorder]);
    await query("INSERT INTO field_count_context(field_revision_id,metric_definition_id,source_reference) VALUES($1,$2,'Synthetic approved count')",[revision,metric]);
    await query("INSERT INTO field_review(field_revision_id,decision,reviewed_by,reviewed_at,reason) VALUES($1,'approved',$2,now(),'Independent synthetic review')",[revision,reviewer]);
    const release=randomUUID();
    await query("INSERT INTO field_public_release(release_ref,field_revision_id,version_no,actor_account_id,province_code,public_title) VALUES($1,$2,1,$3,'SB-GU','Synthetic approved education source')",[release,revision,reviewer]);
    return {revision,reviewer,release};
  });
  failNext=false;
  const donorResponse=await request('POST','/donor-drafts',users.Admin,{month:'2026-12',requestId:randomUUID()});
  assert.equal(donorResponse.status,200,await donorResponse.clone().text());
  const donor=(await donorResponse.json()).data;
  assert.ok(donor.sources.some(source=>source.releaseId===fixture.release));assert.match(donor.sources.find(source=>source.releaseId===fixture.release).figure,/7 service instances/);
  assert.ok(!JSON.stringify(projections.at(-1)).includes('7 service instances'),'model does not calculate or rewrite source figures');
  assert.equal((await request('PATCH',`/ai-runs/${donor.id}`,users.Admin,{version:donor.version,action:'approve'})).status,200);
  assert.equal((await request('GET',`/ai-runs/${donor.id}/approved-copy`,users.Admin)).status,200);
  await owner.query("SET search_path=pg_catalog,src_course");
  await owner.query('INSERT INTO src_course.field_public_release(release_ref,field_revision_id,version_no,actor_account_id) VALUES($1,$2,2,$3)',[randomUUID(),fixture.revision,fixture.reviewer]);
  assert.equal((await request('GET',`/ai-runs/${donor.id}/approved-copy`,users.Admin)).status,409,'withdrawal prevents copying an old approved update');
  assert.equal((await request('GET',`/ai/sources/${fixture.release}`)).status,404,'withdrawn source is not public');
  // Archive is a deterministic source revocation and must block copying old replies.
  await db.query('UPDATE src_course.inquiry SET archived_at=now() WHERE inquiry_ref=$1',[id]);
  assert.equal((await request('GET',`/ai-runs/${draft.id}/approved-copy`,users.Editor)).status,409);
});
