// Compatibility with the team's fictional-only practice; never real-data acceptance.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdtemp,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {readPair} from '../../deploy/beanstalk/field-training.mjs';
import {startFieldFixture} from '../../deploy/beanstalk/verification/field-local-fixture.mjs';
const require=createRequire(join(process.env.FIELD_BROWSER_TOOLS??'/private/tmp/field-completion-browser','package.json')),{chromium}=require('playwright-core');const fixture=await startFieldFixture({operational:false,training:true});const profile=await mkdtemp(join(tmpdir(),'src-training-'));let context;const output='/private/tmp/field-training-completion';await mkdir(output,{recursive:true});
async function launch(){context=await chromium.launchPersistentContext(profile,{executablePath:process.env.FIELD_CHROME_PATH??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,viewport:{width:390,height:844}});await context.addInitScript(()=>{globalThis.trainingGpsCalls=0;navigator.geolocation.getCurrentPosition=()=>{globalThis.trainingGpsCalls++;throw Error('Training must never request GPS');};});return context;}
async function login(page,name){const u=fixture.users[name];return page.evaluate(async u=>{const r=await fetch('/api/v1/session/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u.username,password:u.password})});if(!r.ok)throw Error('Synthetic login failed');return r.json();},u);}
try{
 await launch();let page=await context.newPage();await page.goto(fixture.origin+'/field/?training=1');await page.getByRole('heading',{name:'Fictional text-visit practice',exact:true}).waitFor();const admin=await login(page,'Reviewer');const setup=await page.evaluate(async args=>{const r=await fetch('/api/v1/field-training',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':args.csrfToken,'X-Field-Staff-Id':args.adminId},body:JSON.stringify({recorderId:args.recorderId,reviewerId:args.reviewerId})});return {status:r.status,body:await r.json()};},{csrfToken:admin.csrfToken,adminId:fixture.users.Reviewer.staffId,recorderId:fixture.users.Owner.staffId,reviewerId:fixture.users.Other.staffId});assert.equal(setup.status,200,JSON.stringify(setup));
 await login(page,'Owner');await page.getByRole('button',{name:'Check database connection',exact:true}).click();await page.getByRole('button',{name:'Queue training visit',exact:true}).click();await page.getByText('Saved fictional visits on this device: 1',{exact:true}).waitFor();await page.getByRole('button',{name:'Send training visit',exact:true}).click();await page.getByText(/Server receipt saved/).waitFor();await page.getByText('Practice shell ready to open offline.',{exact:true}).waitFor();assert.equal(await page.locator('input[type=file]').count(),0);assert.equal(await page.evaluate(()=>globalThis.trainingGpsCalls),0);await context.close();
 await launch();await context.setOffline(true);page=await context.newPage();await page.goto(fixture.origin+'/field/?training=1');await page.getByText('Saved fictional visits on this device: 1',{exact:true}).waitFor();await context.setOffline(false);await login(page,'Other');
 // Use the real fixture session and its permissions. Only the release UI’s provider label is simulated.
 await page.route('**/api/v1/session',async route=>{
   const response=await route.fetch();
   const value=await response.json();
   assert.equal(value.user?.id,fixture.users.Other.staffId);
   await route.fulfill({response,json:{...value,signInMethod:'cognito-app'}});
 });
 await page.reload();await page.getByRole('button',{name:'Refresh visits',exact:true}).waitFor();await page.getByLabel('Review reason',{exact:true}).fill('Synthetic independent training review');await page.getByRole('button',{name:'Approve saved visit',exact:true}).click();await page.getByText(/This decision is private/).waitFor();
 const pair=await readPair(fixture.database.query);
 assert.equal(pair.recorderId,fixture.users.Owner.staffId);
 const {rows:[counts]}=await fixture.database.query(`SELECT count(DISTINCT e.field_entry_id)::int entries,count(DISTINCT q.field_revision_id)::int reviews,count(DISTINCT published.field_public_release_id)::int releases FROM src_course.field_entry e JOIN src_course.field_revision r USING(field_entry_id) LEFT JOIN src_course.field_review q USING(field_revision_id) LEFT JOIN src_course.field_public_release published USING(field_revision_id) WHERE e.entry_ref LIKE 'field-training:%' AND e.recorded_by=$1`,[pair.recorder]);assert.deepEqual(counts,{entries:1,reviews:1,releases:0});assert.equal(await page.evaluate(()=>globalThis.trainingGpsCalls),0);assert.equal((await page.evaluate(async()=>fetch('/api/v1/public/field/results').then(r=>r.status))),503);await writeFile(join(output,'training-result.json'),JSON.stringify({scope:'Synthetic text practice only; not operational/Android acceptance',counts,offlineReopen:true,gpsCalls:0,cameraInputs:0,operationalPublicDisabled:true},null,2));console.log('PASS synthetic practice: paired recorder, offline reopen, separate reviewer, one entry/review, zero releases/GPS/camera; operational API stays off.');
}finally{if(context)await context.close();await fixture.close();}
