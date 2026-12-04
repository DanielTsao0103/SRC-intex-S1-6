// Disposable localhost-only browser fixture. Never imported by the release server.
import express from 'express';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {brotliCompressSync,constants} from 'node:zlib';
import {releasePage} from '../release-page.mjs';
import {registerWebsiteEntry,registerFieldAssets} from '../website-entry.mjs';
import {registerEditor} from '../editor.mjs';
import {compressedBuildFiles} from '../staticFiles.mjs';
import pg from 'pg';
import {once} from 'node:events';
import {randomBytes,randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createAccount} from '../auth.mjs';
import {createAuthRouter} from '../fixture-login.mjs';
import {createDatabase} from '../database.mjs';
import {registerField} from '../field.mjs';
import {registerInquiries} from '../inquiries.mjs';
export async function startFieldFixture({operational=true,training=false}={}){
 if(process.env.INTEX_FIELD_BROWSER_FIXTURE!=='yes')throw new Error('Explicit disposable browser-fixture opt-in required');
 const port=Number(process.env.INTEX_TEST_PGPORT);if(!Number.isInteger(port)||port<1025||port>65535)throw new Error('Disposable localhost PostgreSQL port required');
 const pool=new pg.Pool({host:'127.0.0.1',port,database:'intex',user:'intex_app',password:'intex_ci_only',options:'-c search_path=pg_catalog,staff_auth'}),database=createDatabase(pool),accountMap={},users={};
 const suffix=randomUUID().slice(0,7),sealKey=randomBytes(32);
 for(const [name,role]of [['Owner','Editor'],['Reviewer','Admin'],['Other','Editor']]){
  const password=randomUUID();const result=await createAccount(database.query,{username:(name==='Owner'?'training.recorder.':name==='Other'?'training.reviewer.':'BrowserReviewer')+suffix,password,role,displayName:'Synthetic '+name});if(!result.ok)throw new Error('Fixture account failed');
  const staffId=result.account.id;
  await database.transaction(async query=>{const {rows:[person]}=await query('INSERT INTO src_course.person(person_ref,full_name,created_at) VALUES($1,$2,now()) RETURNING person_id',[randomUUID(),'Synthetic '+name]);const {rows:[account]}=await query('INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at) VALUES($1,$2,$3,now()) RETURNING account_id::text AS id',[person.person_id,randomUUID(),name.toLowerCase()+suffix+'@example.invalid']);accountMap[staffId]=account.id;await query('INSERT INTO src_course.account_access_role(account_id,role_code,granted_at) VALUES($1,$2,now())',[account.id,role.toLowerCase()]);});
  users[name]={username:result.account.username,password,staffId,actorId:accountMap[staffId]};
 }
 // This disposable database can outlive several preview windows. Reuse its samples.
 const {project,business}=await database.transaction(async query=>{
  await query("INSERT INTO src_course.project(project_ref,name,description,status) VALUES('field-preview-project','School supplies (sample)','Synthetic only','active') ON CONFLICT (project_ref) DO NOTHING");
  await query("INSERT INTO src_course.business(business_ref,name,activity,ownership_state) VALUES('field-preview-business','Community bakery (sample)','Synthetic only','unknown') ON CONFLICT (business_ref) DO NOTHING");
  const {rows:[project]}=await query("SELECT project_id::text AS id FROM src_course.project WHERE project_ref='field-preview-project'");
  const {rows:[business]}=await query("SELECT business_id::text AS id FROM src_course.business WHERE business_ref='field-preview-business'");
  await query("INSERT INTO src_course.project_pillar(project_id,pillar_code) VALUES($1,'EDU') ON CONFLICT DO NOTHING",[project.id]);
  await query("INSERT INTO src_course.business_pillar(business_id,pillar_code) VALUES($1,'JOB') ON CONFLICT DO NOTHING",[business.id]);
  return {project,business};
 });
 const faults={staleShell:0,staleShellResponses:0,offline:false,dropMetadata:false,dropChunk:false,droppedMetadata:0,droppedChunks:0};
 const app=express();
 // Only the local demonstration uses these two examples. Leave past test records intact.
 app.get('/api/v1/field/records/options',(_req,res,next)=>{
  const send=res.json.bind(res);
  res.json=value=>Array.isArray(value?.targets) ? send({...value,targets:value.targets.filter(
   target=>target.kind==='project'?target.id===project.id:target.id===business.id
  )}) : send(value);
  next();
 });
 app.use((req,res,next)=>{if(req.method==='GET'&&req.path==='/field/index.html'&&faults.staleShell>0){faults.staleShell--;faults.staleShellResponses++;return res.type('html').send('<!doctype html><title>Synthetic stale field release</title>');}if(faults.offline&&req.path.startsWith('/api/'))return res.status(503).json({status:'error',code:'unavailable'});if(req.method==='POST'&&req.path==='/api/v1/field/records/sync'&&faults.dropMetadata){const send=res.json.bind(res);res.json=value=>{if(value?.revisionId){faults.dropMetadata=false;faults.droppedMetadata++;res.destroy();return res;}return send(value);};}else if(req.method==='POST'&&/^\/api\/v1\/field\/records\/\d+\/photos\/\d+$/.test(req.path)&&faults.dropChunk){const send=res.json.bind(res);res.json=value=>{if(value?.offset>0){faults.dropChunk=false;faults.droppedChunks++;res.destroy();return res;}return send(value);};}next();});
 app.use('/api/v1',createAuthRouter({query:database.query,secureCookie:false,registerFeatures:(router,auth)=>{registerField(router,auth,database,{enabled:operational,trainingEnabled:training,accountMap,security:{sealKey}});registerInquiries(router,auth,database);registerEditor(router,auth,database);}}));app.use('/api',(_req,res)=>res.status(404).json({code:'not_found'}));const dist=new URL('../../../prototype/dist/',import.meta.url),html=Buffer.from(releasePage(readFileSync(new URL('index.html',dist),'utf8'),file=>readFileSync(new URL('assets/'+file,dist),'utf8'))),packedDirectory=mkdtempSync(join(tmpdir(),'src-field-packed-')),packedFile=join(packedDirectory,'website.br');writeFileSync(packedFile,brotliCompressSync(html,{params:{[constants.BROTLI_PARAM_QUALITY]:11}}));registerWebsiteEntry(app,html,packedFile);registerFieldAssets(app,fileURLToPath(new URL('field/assets/',dist)));app.use(compressedBuildFiles(fileURLToPath(new URL('../../../prototype/dist/',import.meta.url))));app.use(express.static(fileURLToPath(new URL('../../../prototype/dist/',import.meta.url))));
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');return {origin:'http://127.0.0.1:'+server.address().port,users,project,business,database,faults,close:async()=>{await new Promise(resolve=>server.close(resolve));await pool.end();rmSync(packedDirectory,{recursive:true,force:true});}};
}
