import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const {outputText}=ts.transpileModule(readFileSync(new URL('../src/field/connection.ts',import.meta.url),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
const {sendVisit,readJobs,visitPayload}=await import('data:text/javascript;base64,'+Buffer.from(outputText).toString('base64'));
const rows=new Map();let failWrite=false;let posts=0;let loseAck=false;let user='101';const deliveries=new Map();
globalThis.indexedDB={open(){
  const request={result:{close(){},transaction(){const writes=new Map();let cancelled=false;const tx={abort(){cancelled=true;queueMicrotask(()=>tx.onabort());},objectStore(){return {
    get(key){const get={result:structuredClone(rows.get(key))};queueMicrotask(()=>get.onsuccess());return get;},
    getAll(){return {result:[...rows.values()].map(item=>structuredClone(item))};},
    put(item){writes.set(item.recordId,structuredClone(item));}
  };}};
  setTimeout(()=>{if(cancelled)return;if(failWrite&&writes.size){failWrite=false;tx.error=new Error('Quota');tx.onabort();return;}for(const [key,item]of writes)rows.set(key,item);tx.oncomplete();},0);return tx;}}};
  queueMicrotask(()=>request.onsuccess());return request;
}};
let trainingRole;
const target={kind:'project',id:'11',name:'Synthetic',pillar:'EDU'};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json'}});
globalThis.fetch=async(path,options)=>{
  assert.equal(options.cache,'no-store');assert.equal(options.credentials,'same-origin');
  if(path==='/api/v1/field/bootstrap')return json({staffId:user,actorId:'501',trainingRole,targets:[target],supportedTypes:['visit'],mediaSupported:false});
  if(path==='/api/v1/session')return json({authenticated:true,user:{id:user},csrfToken:'test-csrf'});
  assert.equal(path,'/api/v1/field-entries/sync');posts++;
  const body=JSON.parse(options.body);assert.equal(options.headers['X-CSRF-Token'],'test-csrf');assert.equal(options.headers['X-Field-Staff-Id'],user);
  assert.ok([...rows.values()].some(job=>job.payload.operationId===body.operationId),'Persist operation before network write');
  let receipt=deliveries.get(body.operationId);
  if(!receipt){receipt={clientId:body.clientId,operationId:body.operationId,entryId:'20',revisionId:String(30+deliveries.size),version:deliveries.size+1,reviewStatus:'pending'};deliveries.set(body.operationId,receipt);}
  if(loseAck){loseAck=false;throw new Error('Lost response after commit');}
  return json(receipt);
};
const record={id:crypto.randomUUID(),status:'queued',schemaVersion:1,savedAt:new Date().toISOString(),data:{entryType:'visit',project:'Practice label',pillar:'Education',hours:'0.75',date:'2026-12-01',note:'Synthetic visit',consents:[]},location:{status:'captured',latitude:-9.4,longitude:159.9,accuracy:10,capturedAt:new Date().toISOString()},photos:[]};
assert.equal(visitPayload(record,target,crypto.randomUUID(),null).minutes,45);
assert.throws(()=>visitPayload({...record,photos:[{}]},target,crypto.randomUUID(),null));
assert.throws(()=>visitPayload({...record,data:{...record.data,hours:'0.001'}},target,crypto.randomUUID(),null));
failWrite=true;await assert.rejects(sendVisit(record,target));assert.equal(posts,0,'Never send if pending snapshot cannot commit');
loseAck=true;await assert.rejects(sendVisit(record,target));assert.equal(deliveries.size,1);let jobs=await readJobs();assert.equal(jobs.length,1);assert.ok(!jobs[0].receipt);
const originalOperation=jobs[0].payload.operationId;
const edited={...record,data:{...record.data,note:'Newer local edit'}};
let job=await sendVisit(edited,target);assert.equal(job.payload.operationId,originalOperation);assert.equal(job.payload.note,'Synthetic visit','Retry old pending snapshot before delivering new edits');assert.ok(job.receipt);assert.equal(deliveries.size,1);
job=await sendVisit(edited,target);assert.equal(job.payload.baseRevisionId,'30');assert.equal(job.payload.note,'Newer local edit');assert.equal(deliveries.size,2);
const before=posts;await sendVisit(edited,target);assert.equal(posts,before,'Do not redeliver an unchanged acknowledged capture');
user='102';await assert.rejects(sendVisit(edited,target),/another staff login/);assert.equal(posts,before);
user='101';
const training = { ...record, id: crypto.randomUUID(), training: { staffId: user, projectId: target.id },
  data: { ...record.data, note: '[Training] Education practice visit' },
  location: { ...record.location, latitude: 0, longitude: 0, accuracy: 0 } };
await assert.rejects(sendVisit(training, target), /original recorder/);
trainingRole = 'reviewer';
await assert.rejects(sendVisit(training, target), /original recorder/);
trainingRole = 'recorder';
await assert.rejects(sendVisit(record, target), /original recorder/);
await assert.rejects(sendVisit({ ...training, location: record.location }, target), /fictional location/);
await assert.rejects(sendVisit(training, { ...target, id: '12' }), /assigned Education/);
assert.equal(posts, before);
loseAck = true;
await assert.rejects(sendVisit(training, target));
const pending = (await readJobs()).find(item => item.recordId === training.id);
assert.equal(pending.payload.latitude, 0);
assert.equal(pending.payload.longitude, 0);
assert.equal(pending.payload.pillar, 'EDU');
trainingRole = undefined;
await assert.rejects(sendVisit(training, target), /original recorder/);
trainingRole = 'recorder';
const delivered = await sendVisit(training, target);
assert.equal(delivered.payload.operationId, pending.payload.operationId);
assert.ok(delivered.receipt);
assert.equal(deliveries.size, 3, 'Practice retry must reuse the original operation');
trainingRole = undefined;
globalThis.fetch=async()=>new Response('<html>Static host</html>',{status:404,headers:{'content-type':'text/html'}});await assert.rejects(sendVisit(edited,target));assert.equal((await readJobs())[0].receipt.revisionId,'31','Static-host/auth/network failures retain the receipt');
let closedAfterBlock=0;globalThis.indexedDB={open(){const request={result:{close(){closedAfterBlock++;}}};queueMicrotask(()=>{request.onblocked();queueMicrotask(()=>request.onsuccess());});return request;}};
await assert.rejects(readJobs(),/Close other field tabs/);await new Promise(resolve=>setImmediate(resolve));assert.equal(closedAfterBlock,1);
console.log('PASS client connection: write-before-send, failed storage, lost acknowledgment/reopen, stable retry, edit revision, duplicate prevention, account switch, training isolation and retry, unsupported capture and static-host recovery. API authorization/persistence is tested separately against PostgreSQL.');
