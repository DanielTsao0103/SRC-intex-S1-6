// Failure-path scheduler/shared-device checks; real network/IndexedDB proof is separate.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {build} from '../node_modules/esbuild/lib/main.js';
const require=createRequire(join(process.env.FIELD_BROWSER_TOOLS??'/private/tmp/field-completion-browser','package.json'));globalThis.indexedDB=require('fake-indexeddb').indexedDB;
async function moduleFor(path){const result=await build({entryPoints:[path],bundle:true,write:false,format:'esm',platform:'browser'});return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));}
const vault=await moduleFor('prototype/src/field/complete/vault.ts'),queue=await moduleFor('prototype/src/field/complete/queue.ts');const opened=await vault.createVault('1','Synthetic scheduler','Synthetic scheduler passphrase');let requests=0;
globalThis.fetch=async url=>{requests++;if(url.endsWith('/session'))return Response.json({authenticated:true,user:{id:'1'},csrfToken:'synthetic'});if(url.endsWith('/field/records/options'))return Response.json({staffId:'1'});throw new Error('Backoff job must not start metadata or upload');};
await queue.activate(opened);
assert.equal(await queue.runQueue(),false);
assert.equal(requests,0,'Idle queue performs no network requests');
const job={id:crypto.randomUUID(),queuedAt:new Date().toISOString(),staffId:'1',recordId:crypto.randomUUID(),signature:'synthetic',payload:{},files:[],state:'failed',attempts:1,nextAt:Date.now()+60000,progress:{}};await queue.enqueue(opened,job);await assert.rejects(queue.runQueue(true),error=>error.code==='retry_pending','Supported background retry must remain pending during backoff');assert.equal(requests,2);
await queue.setBackgroundPreference(opened.staffId,false);
await queue.pause(opened);assert.equal((await vault.readStore('keys')).length,0);assert.equal((await vault.readStore('jobs')).length,0);assert.equal((await vault.loadItems(opened,'delivery:'))[0].value.id,job.id);const before=requests;await queue.runQueue(true);assert.equal(requests,before,'Locked queue makes no network request');
await queue.restoreQueue(opened);
assert.equal(await queue.backgroundPreference(opened.staffId),false,'Background opt-out survives lock and restore');
assert.equal(await queue.runQueue(true),false);
assert.equal(requests,before,'Background opt-out makes no requests');
assert.equal((await queue.jobsFor(opened))[0].id,job.id,'Unlock restores the identical operation');
await queue.pause(opened);
await queue.setBackgroundPreference(opened.staffId,true);
assert.equal(await queue.runQueue(true),false,'Changing a preference from a stale tab cannot unlock a queue');
assert.equal((await vault.readStore('keys')).length,0,'Preference updates do not create auxiliary keys');
await queue.switchAccount('2');assert.equal((await vault.readStore('keys')).length,0);assert.equal((await vault.readStore('jobs')).length,0);assert.equal((await vault.loadItems(opened,'delivery:'))[0].value.id,job.id,'Switch retains passphrase-encrypted source');await queue.runQueue(true);assert.equal(requests,before,'Switching cannot send another account’s snapshot');
console.log('PASS queue: background backoff remains retryable, lock removes auxiliary keys/jobs, exact operation survives unlock, account switch retains encrypted source and stops delivery.');

const other=await vault.createVault('2','Synthetic other','Synthetic other passphrase');await queue.activate(other);await queue.pause(opened);assert.equal((await vault.readStore('control')).find(row=>row.id==='active').staffId,'2','An older tab locking account A must not stop account B');assert.equal((await vault.readStore('keys'))[0].id,'2');console.log('PASS queue: lock is scoped atomically to the workspace owner across tabs.');

// Two captures may queue together from separate tabs on their first connection.
const concurrent=await vault.createVault('3','Synthetic concurrent','Synthetic concurrent passphrase');
const pendingA={...job,id:crypto.randomUUID(),staffId:'3',recordId:crypto.randomUUID()},pendingB={...job,id:crypto.randomUUID(),staffId:'3',recordId:crypto.randomUUID()};
await Promise.all([queue.enqueue(concurrent,pendingA),queue.enqueue(concurrent,pendingB)]);
assert.equal((await queue.jobsFor(concurrent)).length,2);await queue.pause(concurrent);await queue.restoreQueue(concurrent);assert.equal((await queue.jobsFor(concurrent)).length,2);
console.log('PASS concurrent queue initialization: both immutable snapshots use the winning auxiliary key and survive lock/restore.');
const model=await moduleFor('prototype/src/field/complete/model.ts'),draft={...model.newDraft(),target:'project:1:EDU',location:{status:'captured',latitude:-9.4,longitude:159.9,accuracy:10,capturedAt:new Date().toISOString()}},record={id:crypto.randomUUID(),clientId:crypto.randomUUID(),draft,savedAt:new Date().toISOString(),status:'draft',baseRevisionId:null},options={staffId:'3',actorId:'3',role:'Editor',displayName:'Synthetic',schema:2,targets:[{kind:'project',id:'1',name:'Synthetic',pillar:'EDU'}],refreshedAt:new Date().toISOString()};
const captured=await queue.makeJob(record,options),receipt={clientId:record.clientId,operationId:captured.id,entryId:'1',revisionId:'11',state:'conflict',reviewStatus:'pending',photos:[],version:2,conflictId:crypto.randomUUID()};
await queue.enqueue(concurrent,{...captured,state:'conflict',receipt});
globalThis.fetch=async url=>{if(url.endsWith('/recovery'))return Response.json({clientId:record.clientId,state:'resolved',resolution:{revisionId:'13',choose:'server',note:'Synthetic selected version'}});throw new Error('Unexpected recovery call');};
await queue.adoptResolution(concurrent,{...captured,state:'conflict',receipt});let recovered=(await queue.jobsFor(concurrent)).find(row=>row.id===captured.id);assert.equal(recovered.state,'resolved');assert.deepEqual(recovered.receipt,receipt);assert.equal((await queue.makeJob(record,options,recovered)).payload.baseRevisionId,'13');await queue.pause(concurrent);await queue.restoreQueue(concurrent);assert.equal((await queue.jobsFor(concurrent)).find(row=>row.id===captured.id).state,'resolved');
const rejected=await queue.makeJob({...record,id:crypto.randomUUID(),clientId:crypto.randomUUID()},options);await queue.enqueue(concurrent,{...rejected,state:'blocked',failureStatus:422});
globalThis.fetch=async url=>url.endsWith('/session')?Response.json({authenticated:true,user:{id:'3'},csrfToken:'synthetic'}):Response.json({state:'cancelled',clientId:rejected.payload.clientId,operationId:rejected.id});
assert.equal(await queue.retireRejected(concurrent,{...rejected,state:'blocked'}),true);recovered=(await queue.jobsFor(concurrent)).find(row=>row.id===rejected.id);assert.equal(recovered.state,'cancelled');assert.deepEqual(recovered.payload,rejected.payload);const revised=await queue.makeJob({...record,id:rejected.recordId,clientId:rejected.payload.clientId},options,recovered);assert.notEqual(revised.id,rejected.id);assert.equal(revised.payload.clientId,rejected.payload.clientId);
console.log('PASS queue correction: server-selected conflict base survives restore; cancelled immutable rejection retained with distinct correction operation and same client ID.');

const {providerLogoutDestination}=await moduleFor('prototype/src/field/complete/logout.ts'),origin='https://field.example.invalid',valid='https://synthetic.auth.us-west-1.amazoncognito.com/logout?'+new URLSearchParams({client_id:'synthetic',logout_uri:origin+'/'});assert.equal(providerLogoutDestination(valid,origin),valid);for(const bad of ['javascript:alert(1)','#/login',valid.replace('https:','http:'),valid.replace('amazoncognito.com','amazoncognito.com.evil.invalid'),valid.replace('/logout?','/oauth2/authorize?'),valid.replace('field.example.invalid','evil.invalid')])assert.equal(providerLogoutDestination(bad,origin),null);
console.log('PASS field provider logout: absolute expected HTTPS Cognito destination accepted, unsafe origins/schemes/paths rejected.');

const {validateCapture}=await import('../../deploy/beanstalk/fieldPayload.mjs');
const visit=(await queue.makeJob({...record,draft:{...draft,note:'',photos:[]}},options)).payload;
assert.doesNotThrow(()=>validateCapture(visit),'Notes and photos are optional on a visit');
for (const pillar of ['EDU','BASIC','JOB']) {
  const custom={...draft,target:'project:new:'+pillar,targetName:'  Sample   project  '};
  const named=await queue.makeJob({...record,draft:custom},{...options,targets:[]});
  assert.equal(validateCapture(named.payload).targetName,'Sample project');
  assert.equal(named.payload.pillar,pillar);
  assert.equal(named.payload.targetId,'new');
}
for (const targetName of ['', ' ', 'x'.repeat(121)]) {
  await assert.rejects(queue.makeJob({...record,draft:{...draft,target:'project:new:JOB',targetName}},options));
}
console.log('PASS typed offline projects use all three pillars even with an empty saved list.');
for(const change of [
  {target:''},{target:'project:1:'},{entryType:''},{date:''},{date:'2999-01-01'},
  {location:{status:'unresolved'}},{location:{...draft.location,latitude:NaN}},
  {entryType:'people_served'},{entryType:'business_metrics'},{entryType:'story',note:'Example'},
  {photos:[{id:'test'}],photoAlts:{test:'Example'}}
])await assert.rejects(queue.makeJob({...record,draft:{...draft,...change}},options));
for(const change of [
  {targetId:''},{pillar:''},{entryType:''},{date:''},{location:{}},
  {entryType:'people_served',metrics:{}},{entryType:'business_metrics',metrics:{}},
  {entryType:'story',note:'Example',metrics:{}},{noPeople:false,people:[]}
])assert.throws(()=>validateCapture({...visit,...change}),error=>error.status===422);
console.log('PASS incomplete entries blocked in queue and server validation, optional visit note and photo omitted.');

const {recordGroup}=await moduleFor('prototype/src/field/complete/model.ts');
const sentRecord={...record,status:'queued',queuedOperationId:'op'};
const confirmed={id:'op',state:'delivered',receipt:{clientId:record.clientId,revisionId:'1'},delivery:{state:'delivered',revisionId:'1'}};
assert.equal(recordGroup(sentRecord,confirmed,'pending',false),'sent');
assert.equal(recordGroup({...sentRecord,queuedOperationId:undefined},confirmed,'approved',false),'sent','Previously saved receipts remain available');
assert.equal(recordGroup({...sentRecord,status:'draft'},confirmed,'approved',false),'drafts');
assert.equal(recordGroup(sentRecord,confirmed,'rejected',false),'attention');
assert.equal(recordGroup(sentRecord,confirmed,'pending',true),'attention');
assert.equal(recordGroup({...sentRecord,conflictOf:'another'},confirmed,'pending',false),'attention');
for(const changed of [{id:'earlier'},{receipt:undefined},{delivery:undefined},{delivery:{state:'delivered',revisionId:'2'}},{state:'failed'},{state:'blocked'},{state:'conflict'}])
  assert.equal(recordGroup(sentRecord,{...confirmed,...changed},'pending',false),'attention');
for(const state of ['queued','syncing'])assert.equal(recordGroup(sentRecord,{...confirmed,state},undefined,false),'waiting');
console.log('PASS only confirmed current deliveries collapse. Draft changes, failures, conflicts and rejected entries stay visible.');
