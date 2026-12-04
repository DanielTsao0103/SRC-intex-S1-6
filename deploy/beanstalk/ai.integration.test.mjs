import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import express from 'express';
import pg from 'pg';
import {createAccount} from './auth.mjs';
import {createAuthRouter} from './fixture-login.mjs';
import {createDatabase} from './database.mjs';
import {startInquiryMail} from './inquiry-mail.mjs';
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
  // This test client has a separate synthetic address from the CRUD suite.
  app.set('trust proxy', 'loopback');
  const captures=[];
  const mail={mode:'capture',origin:'https://example.invalid',secret:randomUUID(),staffEmail:'staff@example.invalid',
    send:async message=>{captures.push(message);return {state:'captured'};}};
  let worker,automatic,autoEnabled=false;
  app.use('/api/v1',createAuthRouter({query:db.query,secureCookie:false,registerFeatures(router,auth){worker=registerInquiries(router,auth,db,{allowLocalHttp:true,mail,
    onAccepted:(query,source)=>autoEnabled && automatic.enqueue(query,source)});
    automatic=registerAi(router,auth,db,{provider,autoEnabled:true}).automatic;}}));
  const server=app.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>{server.closeAllConnections();server.close();});
  const origin=`http://127.0.0.1:${server.address().port}`;
  const request=(method,path,user={},body)=>fetch(origin+'/api/v1'+path,{method,headers:{origin,'content-type':'application/json','x-forwarded-for':'198.51.100.52',...user},body:body===undefined?undefined:JSON.stringify(body)});
  // Advance two independent workers explicitly to exercise changes between queue and handoff.
  await worker.stop();
  const tx=work=>db.transaction(async query=>{await query('SET LOCAL search_path=pg_catalog,src_course');return work(query);});
  const drain=async (transport=mail)=>{
    const workers=[startInquiryMail(tx,transport),startInquiryMail(tx,transport)];
    try {
      for(let tries=0;tries<150;tries++){
        await new Promise(resolve=>setTimeout(resolve,15));
        const result=await db.query("SELECT 1 FROM src_course.email_outbox WHERE status IN ('queued','dispatching') AND recipient_email LIKE '%@example.invalid'");
        if(!result.rowCount)return;
      }
      assert.fail('Queue did not drain');
    }finally{await Promise.all(workers.map(w=>w.stop()));}
  };
  const users={};
  for(const role of ['Admin','Editor','Viewer']){
    const username='Ai'+role+randomUUID().slice(0,8),password=randomUUID();
    assert.equal((await createAccount(db.query,{username,password,role})).ok,true);
    const login=await request('POST','/session/login',{}, {username,password});const data=await login.json();
    users[role]={cookie:login.headers.get('set-cookie').split(';')[0],'x-csrf-token':data.csrfToken};
  }
  const payload={type:'donor',name:'PRIVATE_FIXTURE_NAME',email:'private-fixture@example.invalid',phone:'555-123-4567',country:'Solomon Islands',individual:true,organization:'',pillars:['Education'],support:['funding'],range:'discuss',university:'',message:'PRIVATE_FIXTURE_NAME would like to donate toward school supplies.',newsletter:false,consent:true,source:'#/work-with-us'};
  payload.email=randomUUID()+'@example.invalid';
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
  const preview=(body,user=users.Editor)=>request('POST','/mail/preview',user,body);
  const queue=(body,user=users.Editor)=>request('POST','/mail/queue',user,body);
  const choice={run:draft.id,version:draft.version};
  assert.equal((await preview(choice)).status,409);
  assert.equal((await queue(choice)).status,409);
  assert.equal((await preview(choice,users.Viewer)).status,403);
  assert.equal((await preview(choice,{cookie:users.Editor.cookie})).status,403);
  const approvedReply=await request('PATCH',`/ai-runs/${draft.id}`,users.Editor,{action:'approve',version:draft.version});
  choice.version=(await approvedReply.json()).data.version;
  assert.equal((await preview({...choice,recipient:'other@example.invalid'})).status,422);
  const proofResponse=await preview(choice);
  assert.equal(proofResponse.status,200,await proofResponse.clone().text());
  const proof=(await proofResponse.json()).data;
  assert.equal(proof.recipient,payload.email);
  assert.equal(proof.subject,'Thank you');
  assert.ok(proof.text.startsWith('Thank you for your interest')&&!proof.text.includes('costUsd'));
  assert.equal((await queue({...choice,proof:'changed'})).status,409);
  const saves=await Promise.all([queue({...choice,proof:proof.proof}),queue({...choice,proof:proof.proof})]);
  for (const save of saves) assert.equal(save.status,200,await save.clone().text());
  assert.deepEqual((await Promise.all(saves.map(async r=>(await r.json()).data.duplicate))).sort(),[false,true]);
  const detail=async()=> (await (await request('GET','/inquiries/'+id,users.Editor)).json()).data;
  assert.equal((await detail()).responseRecordedAt,null);
  await drain();
  assert.equal((await detail()).responseRecordedAt,null,'capture cannot clear the reminder');
  const replies=captures.filter(m=>m.to===payload.email&&m.subject==='Thank you');
  assert.equal(replies.length,1);
  assert.equal(replies[0].to,payload.email);
  const preferenceToken=replies[0].text.match(/email-preferences\?token=([0-9a-f]{64})/)[1];
  assert.equal(replies[0].text,proof.text.replace('[private link]',preferenceToken));
  const workspace=await request('GET','/mail/workspace?inquiry='+id,users.Editor);
  assert.equal(workspace.status,200);
  assert.equal((await workspace.json()).data.history.find(m=>m.subject==='Thank you').events[0].state,'captured');
  assert.equal((await request('GET','/mail/workspace',users.Editor)).status,403);
  const makeReply=async()=>{
    const another=(await (await request('POST',path,users.Editor,{purpose:'reply_draft',requestId:randomUUID()})).json()).data;
    const approved=await request('PATCH','/ai-runs/'+another.id,users.Editor,{action:'approve',version:another.version});
    const item={run:another.id,version:(await approved.json()).data.version};
    const response=await preview(item);
    assert.equal(response.status,200);
    return {...item,proof:(await response.json()).data.proof};
  };
  const accepted=await makeReply();
  assert.equal((await queue(accepted)).status,200);
  await drain({...mail,send:async()=>({state:'accepted',messageId:randomUUID()})});
  const firstReply = await detail();
  assert.ok(firstReply.responseRecordedAt,'provider acceptance records a staff response');
  assert.equal(firstReply.status,'Contacted');
  const editorInbox=await request('GET','/inquiries?q='+id,users.Editor);
  assert.equal((await editorInbox.json()).data.items[0].responseRecordedAt,firstReply.responseRecordedAt);
  assert.equal((await request('GET',`/ai-runs/${draft.id}/approved-copy`,users.Editor)).status,200);
  failNext=true;const failed=(await (await request('POST',path,users.Editor,{purpose:'reply_draft',requestId:randomUUID()})).json()).data;assert.equal(failed.status,'failed');
  const manual=(await (await request('POST',path,users.Editor,{purpose:'reply_draft',requestId:randomUUID(),manual:true})).json()).data;assert.equal(manual.provider,'manual');assert.equal(manual.status,'draft');
  const read=await request('GET','/inquiries/'+id,users.Admin);
  const adminUsername=(await (await request('GET','/session',users.Admin)).json()).user.username;
  const assignedStaff=(await read.clone().json()).data.owners.find(entry=>entry.name===adminUsername);
  const assigned=await request('PATCH','/inquiries/'+id,{...users.Admin,'if-match':read.headers.get('etag')},{ownerStaffId:assignedStaff.id});
  assert.equal(assigned.status,200);
  assert.equal((await request('GET',path+'/triage',users.Editor)).status,404);
  assert.deepEqual((await (await request('GET',path,users.Editor)).json()).data.items,[]);
  assert.equal((await request('POST',path,users.Editor,{purpose:'triage',requestId:randomUUID()})).status,404);
  assert.equal((await request('PATCH','/ai-runs/'+manual.id,users.Editor,{version:manual.version,action:'approve'})).status,404);
  assert.equal((await request('GET','/ai-runs/'+draft.id+'/approved-copy',users.Editor)).status,409);
  assert.equal((await preview(accepted)).status,409);
  assert.equal((await queue(accepted)).status,409);
  const restrictedMail=(await (await request('GET','/mail/workspace?inquiry='+id,users.Editor)).json()).data;
  assert.deepEqual(restrictedMail.history,[]);
  assert.deepEqual(restrictedMail.drafts,[]);
  assert.equal((await request('PATCH','/inquiries/'+id,{...users.Admin,'if-match':assigned.headers.get('etag')},{ownerStaffId:null})).status,200);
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
  const subscriber=randomUUID()+'@example.invalid';
  const grant=(await tx(query=>query(`INSERT INTO src_course.communication_preference_event
    (request_ref,recipient_email,purpose,action,occurred_at,received_at,source,evidence_version_id)
    SELECT $1,$2,'newsletter','grant',now(),now(),'synthetic consent',evidence_version_id
    FROM src_course.current_communication_permission WHERE recipient_email=$3 AND purpose='inquiry_followup'
    RETURNING communication_preference_event_id AS id`,[randomUUID(),subscriber,payload.email]))).rows[0];
  const recipient={run:donor.id,version:donor.version+1,subscriber:grant.id};
  assert.equal((await preview(recipient)).status,403);
  const donorPreview=await preview(recipient,users.Admin);
  assert.equal(donorPreview.status,200,await donorPreview.clone().text());
  const newsletter=(await donorPreview.json()).data;
  assert.equal(newsletter.recipient,subscriber);
  assert.ok(newsletter.text.includes('7 service instances')&&newsletter.text.includes('/#/impact?source='+fixture.release));
  assert.equal((await queue({...recipient,proof:newsletter.proof},users.Admin)).status,200);
  await drain();
  const donorMessage=captures.find(m=>m.to===subscriber);
  assert.match(donorMessage.text,/7 service instances/);
  assert.ok(donorMessage.text.includes('/#/impact?source='+fixture.release));
  assert.ok(!donorMessage.text.includes('costUsd'));
  const pending=await makeReply();
  assert.equal((await queue(pending)).status,200);
  await tx(query=>query(`WITH changed AS (INSERT INTO src_course.inquiry_revision(inquiry_id,version_no,inquiry_type_code,
    submitted_name,submitted_email,country_code,region,giving_range,message,source_page,contact_consent_at,created_at)
    SELECT inquiry_id,2,inquiry_type_code,submitted_name,submitted_email,country_code,region,giving_range,
      'New information',source_page,now(),now() FROM src_course.inquiry_revision JOIN src_course.inquiry USING(inquiry_id)
      WHERE inquiry_ref=$1 AND version_no=1 RETURNING inquiry_revision_id),
      support AS (INSERT INTO src_course.inquiry_support SELECT inquiry_revision_id,'FUND' FROM changed)
      INSERT INTO src_course.inquiry_pillar SELECT inquiry_revision_id,'EDU' FROM changed`,[id]));
  assert.equal((await preview(pending)).status,409,'newer revision blocks preview');
  const more=(await (await request('POST','/donor-drafts',users.Admin,{month:'2026-12',requestId:randomUUID()})).json()).data;
  const reviewed=await request('PATCH','/ai-runs/'+more.id,users.Admin,{action:'approve',version:more.version});
  const second={run:more.id,version:(await reviewed.json()).data.version,subscriber:grant.id};
  const extraProof=await preview(second,users.Admin);
  assert.equal((await queue({...second,proof:(await extraProof.json()).data.proof},users.Admin)).status,200);
  await owner.query("SET search_path=pg_catalog,src_course");
  await owner.query('INSERT INTO src_course.field_public_release(release_ref,field_revision_id,version_no,actor_account_id) VALUES($1,$2,2,$3)',[randomUUID(),fixture.revision,fixture.reviewer]);
  assert.equal((await request('GET',`/ai-runs/${donor.id}/approved-copy`,users.Admin)).status,409,'withdrawal prevents copying an old approved update');
  assert.equal((await request('GET',`/ai/sources/${fixture.release}`)).status,404,'withdrawn source is not public');
  assert.equal((await preview(recipient,users.Admin)).status,409);
  await drain();
  assert.equal(captures.filter(m=>m.to===subscriber).length,1,'withdrawn figures block queued delivery');
  assert.equal(captures.filter(m=>m.to===payload.email&&m.subject==='Thank you').length,1,'changed inquiry blocks queued reply');
  const statuses=(await db.query(`SELECT status FROM src_course.email_outbox WHERE recipient_email IN ($1,$2)
    AND status='suppressed'`,[subscriber,payload.email])).rows;
  assert.equal(statuses.length,2);
  const withdraw=()=>request('POST','/email-preferences/withdraw',{}, {token:preferenceToken,purpose:'inquiry_followup'});
  assert.equal((await withdraw()).status,200);
  assert.equal((await withdraw()).status,200);
  assert.equal((await request('POST','/inquiries',{'idempotency-key':randomUUID()},payload)).status,201);
  const permissions=await db.query('SELECT purpose,action FROM src_course.current_communication_permission WHERE recipient_email=$1',[payload.email]);
  assert.deepEqual(permissions.rows,[{purpose:'inquiry_followup',action:'withdraw'}]);
  await drain();
  assert.equal(captures.filter(m=>m.to===payload.email&&m.html).length,1,'guest resubmission preserves withdrawal');
  await db.query('UPDATE src_course.inquiry SET archived_at=now() WHERE inquiry_ref=$1',[id]);
  await t.test('an optional form replaces the approval and only explicit Send delivers a second message', async()=>{
    autoEnabled=true;
    const email=randomUUID()+'@example.invalid';
    const submitted=await request('POST','/inquiries',{'idempotency-key':randomUUID()},{...payload,email});
    assert.equal(submitted.status,201);
    const inquiry=(await submitted.json()).data.id;
    const inbox=()=>captures.filter(m=>m.to===email);
    await drain();
    assert.equal(inbox().length,1);
    assert.equal(inbox()[0].subject,'Inquiry confirmation | SR&C received your inquiry');
    assert.match(inbox()[0].text,/form is optional/);
    const token=inbox()[0].text.match(/partnership\?key=([\w-]{43})/)[1];
    const drafts=async()=>{
      const res=await request('GET','/mail/replies',users.Editor);
      assert.equal(res.status,200,await res.clone().text());
      return (await res.json()).data.items.filter(entry=>entry.inquiry===inquiry);
    };
    assert.equal((await request('GET','/mail/replies')).status,401);
    assert.equal((await request('GET','/mail/replies',users.Viewer)).status,403);
    assert.equal((await request('GET','/mail/replies?before=bad',users.Editor)).status,422);
    const approve=async draft=>{
      const res=await request('PATCH','/ai-runs/'+draft.id,users.Editor,{version:draft.version,action:'approve'});
      assert.equal(res.status,200,await res.clone().text());
      const choice={run:draft.id,version:(await res.json()).data.version};
      const proof=await preview(choice);
      assert.equal(proof.status,200,await proof.clone().text());
      return {...choice,proof:(await proof.json()).data.proof};
    };
    const process=async()=>{assert.ok(await automatic.runOnce());assert.ok(await automatic.runOnce());};
    await process();
    const [initial]=await drafts();
    assert.ok(initial.draft.automatic && !initial.draft.withDetails);
    assert.equal(initial.draft.status,'draft');
    assert.equal(initial.triage.inquiryType,'donor');
    assert.equal((await queue({run:initial.draft.id,version:initial.draft.version})).status,409);
    const old=await approve(initial.draft);
    await drain();assert.equal(inbox().length,1,'approval never sends');
    const follow=()=>request('POST','/inquiry-partnership',{}, {token,answers:{
      participant:'person',goal:'PRIVATE_FOLLOWUP mentoring',timing:'Next semester',
      givingQuestions:'PRIVATE_QUESTION how much does it cost?',nextStep:'Send more information'}});
    assert.equal((await follow()).status,200);
    assert.equal((await (await follow()).json()).data.alreadySaved,true);
    assert.equal((await queue(old)).status,409,'a preview from before the form is no longer valid');
    assert.equal((await request('GET','/ai-runs/'+old.run+'/approved-copy',users.Editor)).status,409);
    assert.equal((await drafts()).length,0);
    await process();
    assert.equal(await automatic.runOnce(),false,'replaying the form did not queue extra work');
    const refreshed=await drafts();assert.equal(refreshed.length,1);
    const [entry]=refreshed;
    assert.equal(entry.email,email);assert.equal(entry.details.goal,'PRIVATE_FOLLOWUP mentoring');
    assert.ok(entry.draft.withDetails);assert.notEqual(entry.draft.id,old.run);
    const input=projections.at(-1);
    assert.ok(input.signals.volunteering && input.signals.asksAboutCosts && input.signals.giving);
    assert.equal(input.triage.inquiryType,'donor');
    assert.equal(input.partnership.choices.nextStep,'Send more information');
    assert.ok(!JSON.stringify(input).includes('PRIVATE_')&&!JSON.stringify(input).includes(email));
    const edited=await request('PATCH','/ai-runs/'+entry.draft.id,users.Editor,{version:entry.draft.version,
      action:'edit',reason:'Address both requests',output:{subject:'Your questions',body:'Reviewed information about giving and mentoring.'}});
    assert.equal(edited.status,200);
    const latest=await approve((await edited.json()).data);
    await drain();assert.equal(inbox().length,1);
    assert.equal((await queue({...latest,recipient:'different@example.invalid'})).status,422);
    const both=await Promise.all([queue(latest),queue(latest)]);
    assert.deepEqual(await Promise.all(both.map(r=>r.status)),[200,200]);
    await drain();assert.equal(inbox().length,2);
    assert.match(inbox()[1].text,/Reviewed information about giving and mentoring/);
    assert.equal((await drafts()).length,0);
  });
  await t.test('a past gift is admin-only, persisted once and triaged without donor answers or a receipt', async () => {
    const email = randomUUID() + '@example.invalid';
    const ledgerSize = async () => (await db.query('SELECT count(*) FROM src_course.donation')).rows[0].count;
    const before = await ledgerSize();
    const submitted = await request('POST', '/inquiries', { 'idempotency-key': randomUUID() }, { ...payload, email, range: 'receipt' });
    assert.equal(submitted.status, 201);
    const ref = (await submitted.json()).data.id;
    await drain();
    const inbox = () => captures.filter(m => m.to === email);
    const message = inbox()[0];
    for (const part of [message.text, message.html]) {
      assert.match(part, /review/);
      assert.match(part, /not a donation receipt/);
    }
    const token = message.text.match(/partnership\?key=([\w-]{43})/)[1];
    const follow = answers => request('POST', '/inquiry-partnership', {}, { token, answers });
    assert.equal((await (await follow()).json()).data.reportGift, true);
    const process = async () => { assert.ok(await automatic.runOnce()); assert.ok(await automatic.runOnce()); };
    await process();
    assert.ok(projections.at(-1).signals.receiptReview && !projections.at(-1).signals.giftReported);
    const gift = {
      giftDonor: 'Organization', giftName: 'PRIVATE_ORGANIZATION', giftTaxCountry: 'US',
      giftDelivery: 'Postal mail', giftStreet: 'PRIVATE_STREET', giftCity: 'PRIVATE_CITY', giftCountry: 'SB',
      giftKind: 'Money and property', giftCurrency: 'USD', giftAmount: '315.20', giftDate: '2025-02-14',
      giftRecipient: 'PRIVATE_RECIPIENT', giftChannel: 'Other platform', giftIntermediary: 'PRIVATE_PLATFORM',
      giftReference: 'PRIVATE_REFERENCE', giftDescription: 'PRIVATE_PROPERTY', giftLocation: 'PRIVATE_SITE',
      giftBenefit: 'Yes', giftBenefitDetails: 'PRIVATE_BENEFIT', giftRestriction: 'Yes', giftPurpose: 'PRIVATE_PURPOSE',
      giftPriorReceipt: 'Yes', giftIssuer: 'PRIVATE_ISSUER', giftRequest: 'Copy or correction', giftReversal: 'Unsure',
    };
    const answers = { participant: 'person', reportGift: true, ...gift };
    for (const invalid of [{ giftAmount: '0' }, { giftKind: ' Money ' }, { giftLocation: '' }, { giftBenefitDetails: '' },
      { giftRestriction: ' Yes ' }, { giftDate: '2024-02-31' }, { giftIssuer: ' ' }, { giftCountry: 'XY' },
      { reportGift: false }, { giftDelivery: 'Original inquiry email' }, { giftValuation: '100' }, { giftTaxId: 'forbidden' }]) {
      assert.equal((await follow({ ...answers, ...invalid })).status, 422, JSON.stringify(invalid));
    }
    const saved = await Promise.all([follow(answers), follow(answers)]);
    const results = await Promise.all(saved.map(async res => (await res.json()).data));
    assert.deepEqual(results.map(r => r.alreadySaved).sort(), [false, true]);
    assert.deepEqual((await (await follow()).json()).data, { complete: true, alreadySaved: true });
    const detail = async user => (await (await request('GET', '/inquiries/' + ref, user)).json()).data;
    const admin = await detail(users.Admin);
    assert.deepEqual(admin.partnership.gift, gift);
    assert.equal(admin.original.range, 'receipt');
    const editor = await detail(users.Editor);
    assert.ok(editor.partnership.reportedGift && !editor.partnership.gift);
    assert.ok(!(await detail(users.Viewer)).partnership);
    await process();
    assert.equal(await automatic.runOnce(), false);
    const replies = (await (await request('GET', '/mail/replies', users.Editor)).json()).data.items;
    assert.ok(replies.some(row => row.inquiry === ref && row.draft.withDetails));
    for (const input of projections.slice(-2)) assert.ok(input.signals.receiptReview && input.signals.giftReported);
    for (const object of [editor, replies, projections.slice(-2), inbox(), results]) {
      assert.doesNotMatch(JSON.stringify(object), /PRIVATE_(ORGANIZATION|STREET|CITY|RECIPIENT|PLATFORM|REFERENCE|PROPERTY|SITE|BENEFIT|PURPOSE|ISSUER)|315\.20|2025-02-14/);
    }
    await drain();
    assert.equal(inbox().length, 1);
    assert.equal(await ledgerSize(), before);
  });
  // Archive also prevents copying the old reply.
  assert.equal((await request('GET',`/ai-runs/${draft.id}/approved-copy`,users.Editor)).status,409);
});
