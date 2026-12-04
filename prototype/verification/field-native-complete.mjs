// Native desktop Chrome evidence; never label this physical Android acceptance.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp,writeFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {startFieldFixture} from '../../deploy/beanstalk/verification/field-local-fixture.mjs';
import {totp} from '../../deploy/beanstalk/fieldSecurity.mjs';
const require=createRequire(join(process.env.FIELD_BROWSER_TOOLS??'/private/tmp/field-completion-browser','package.json'));
const {chromium}=require('playwright-core');
const output=process.env.FIELD_NATIVE_OUTPUT??'/private/tmp/field-native-completion';await mkdir(output,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'src-field-browser-'));
const fixture=await startFieldFixture();fixture.faults.staleShell=1;let context;
const errors=[];const recoveries={};
function decode(value){let bits=0,n=0;const out=[];for(const ch of value){n=(n<<5)|'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(ch);bits+=5;if(bits>=8){out.push((n>>>(bits-8))&255);bits-=8;}}return Buffer.from(out);}
async function launch(){context=await chromium.launchPersistentContext(profile,{executablePath:process.env.FIELD_CHROME_PATH??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,viewport:{width:390,height:844},geolocation:{latitude:-9.43,longitude:159.95,accuracy:10},permissions:['geolocation'],args:['--no-first-run','--disable-dev-shm-usage']});return context;}
async function signIn(page,name,create=true){const user=fixture.users[name];await page.getByLabel('Staff username',{exact:true}).fill(user.username);await page.getByLabel('Staff password',{exact:true}).fill(user.password);await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByRole('button',{name:'Set up authenticator',exact:true}).click();const secret=(await page.locator('code.recovery-codes').innerText()).trim();await page.getByLabel('Authenticator or recovery code',{exact:true}).fill(totp(decode(secret),Math.floor(Date.now()/30000)));await page.getByRole('button',{name:'Verify this session',exact:true}).click();await page.getByRole('heading',{name:'Save these one-use recovery codes'}).waitFor();recoveries[name]=(await page.locator('pre.recovery-codes').innerText()).trim().split('\n');await page.getByRole('button',{name:'I saved my recovery codes',exact:true}).click();if(create){await page.getByText('No saved entries in this unlocked workspace.',{exact:true}).waitFor();}}
async function unlockPage(page,name='Owner'){await page.getByRole('button',{name:/with screen lock/}).click();await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByText('Workspace: Synthetic '+name+'. Private GPS, photos and consent evidence stay permission-protected.',{exact:true}).waitFor();}
async function waitUntil(test,timeout=45000){const end=Date.now()+timeout;while(Date.now()<end){if(await test())return;await new Promise(resolve=>setTimeout(resolve,250));}throw new Error('Timed out waiting for native fixture evidence');}
try{
 await launch();let page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));await page.goto(fixture.origin.replace('127.0.0.1','localhost')+'/field/');await page.waitForURL(url=>url.pathname==='/field/');await signIn(page,'Owner');await page.getByText('App cached. Set up offline access in Settings.',{exact:false}).waitFor();assert.equal(fixture.faults.staleShellResponses,1,'Actual browser integrity check retries a stale rolling-release document');
 async function prepareAuthenticator(target){
   const cdp=await context.newCDPSession(target);
   await cdp.send('WebAuthn.enable');
   const {authenticatorId}=await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{
     protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,
     isUserVerified:true,automaticPresenceSimulation:true
   }});
   return {cdp,authenticatorId};
 }
 const originalAuthenticator=await prepareAuthenticator(page);
 await page.getByRole('button',{name:'Settings',exact:true}).click();
 await page.getByText('Enable offline screen lock').click();
 await page.getByText('Screen lock is ready for offline use.').first().waitFor();
  await page.getByRole('button',{name:'Settings',exact:true}).click();
 const synthetic=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;const ctx=canvas.getContext('2d'),image=ctx.createImageData(640,480);let seed=42;for(let i=0;i<image.data.length;i+=4){for(let c=0;c<3;c++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;image.data[i+c]=seed>>>24;}image.data[i+3]=255;}ctx.putImageData(image,0,0);return canvas.toDataURL('image/jpeg',.85).split(',')[1];});await writeFile(join(output,'synthetic-photo.jpg'),Buffer.from(synthetic,'base64'));

 const version=await context.browser().version();console.log('Native Chrome:',version);fixture.faults.offline=true;await context.setOffline(true);
 const types=['visit','people_served','business_metrics','story'];
 for(let i=0;i<10;i++){
  await page.getByRole('link',{name:'Records',exact:true}).click();await page.getByRole('button',{name:'New entry',exact:true}).click();await page.getByText(/Location captured · device accuracy/).waitFor();const type=types[i%4];
  const business=type==='business_metrics';
  if(business)await page.getByRole('combobox',{name:'Record for',exact:true}).selectOption('business');
  await page.getByLabel(business?'Business name':'Project name',{exact:true}).fill(business?'Community bakery (sample)':'School supplies (sample)');
  await page.getByRole('combobox',{name:'Pillar',exact:true}).selectOption(type==='business_metrics'?'JOB':'EDU');await page.getByLabel('Entry type',{exact:false}).selectOption(type);await page.getByLabel('Date',{exact:true}).fill('2026-11-30');
  if(type==='visit')await page.getByLabel('Visit duration in minutes (optional)',{exact:true}).fill('45');
  if(type==='people_served')await page.getByLabel('People served',{exact:true}).fill(String(i+1));
  if(type==='business_metrics'){for(const [label,value]of [['Paid employees at month end',String(i+1)],['Paid work hours','8'],['Volunteer hours','1'],['Monthly sales revenue','100.00'],['Donations received in the month','0'],['Grants received in the month','0']])await page.getByLabel(label,{exact:true}).fill(value);await page.getByLabel('Reporting month',{exact:true}).fill('2026-11');await page.getByLabel('Revenue basis',{exact:false}).selectOption('cash_collections');}
  if(['people_served','business_metrics'].includes(type))await page.getByLabel('Source and measurement scope',{exact:true}).fill('Synthetic distinct event or ledger '+i);
  await page.getByLabel(type==='story'?'Story':'Note (optional)',{exact:true}).fill('Native offline capture '+i);
  await page.getByLabel('Add photos',{exact:true}).setInputFiles(join(output,'synthetic-photo.jpg'));await page.getByLabel('Photo 1 description',{exact:true}).fill('Generated noise texture for native persistence testing');await page.getByRole('button',{name:'Add depicted person',exact:true}).click();
  for(const [label,value]of [['Person’s name','Synthetic participant '+i],['Consent giver','Synthetic giver '+i],['Consent date','2026-11-30'],['Agreed scope','Synthetic story and media permission'],['Policy or script name/version','Synthetic test policy'],['Exact policy or script wording shown','Synthetic test wording only, not an SR&C policy.'],['Recorded evidence of the grant','A synthetic grant for an automated browser test.']])await page.getByLabel(label,{exact:true}).fill(value);
  await page.getByLabel('Consent recorded',{exact:true}).check();await page.getByLabel('Permission includes public story/summary',{exact:true}).check();await page.getByLabel('Permission includes public photo use',{exact:true}).check();
  await page.getByRole('button',{name:'Save and queue',exact:true}).click();const card=page.locator('li').filter({hasText:'Native offline capture '+i});await card.getByText('Queued on this device',{exact:true}).waitFor();
  console.log('Native offline entry queued:',i+1);
 }
 assert.equal((await fixture.database.query('SELECT count(*)::int AS n FROM src_course.field_entry WHERE recorded_by=$1',[fixture.users.Owner.actorId])).rows[0].n,0,'Nothing delivered while offline');
 await page.screenshot({path:join(output,'offline-queue-390.png'),fullPage:true});
 // Keep the synthetic device credential across a full browser close, as a physical authenticator would.
 const {credentials}=await originalAuthenticator.cdp.send('WebAuthn.getCredentials',{authenticatorId:originalAuthenticator.authenticatorId});
 assert.equal(credentials.length,1);
 await context.close();
 await launch();
 await context.setOffline(true);
 page=await context.newPage();
 page.on('pageerror',error=>errors.push(error.message));
 const reopenedAuthenticator=await prepareAuthenticator(page);
 await reopenedAuthenticator.cdp.send('WebAuthn.addCredential',{authenticatorId:reopenedAuthenticator.authenticatorId,credential:credentials[0]});
 await page.goto(fixture.origin.replace('127.0.0.1','localhost')+'/field/');
 await unlockPage(page);await page.getByRole('link',{name:'Records',exact:true}).click();await page.getByRole('button',{name:'Open saved entry',exact:true}).first().waitFor();assert.equal(await page.getByRole('button',{name:'Open saved entry',exact:true}).count(),10);
 await waitUntil(async () => (await page.getByText('Queued on this device', {exact:true}).count()) === 10);
 assert.equal(await page.getByRole('link', {name:'Review & send', exact:true}).getAttribute('aria-description'), '10 awaiting delivery');
 assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Records fit a 390px viewport');
 await page.screenshot({path:join(output,'offline-records-390.png')});
 // Reopen each persisted file through the actual UI and browser image decoder.
 for(let i=0;i<10;i++){const card=page.locator('li').filter({hasText:'Native offline capture '+i}).filter({has:page.getByRole('button',{name:'Open saved entry',exact:true})});await card.getByRole('button',{name:'Open saved entry',exact:true}).click();await page.locator('img.photo-preview').waitFor();await waitUntil(()=>page.locator('img.photo-preview').evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0)));await page.getByRole('link',{name:'Records',exact:true}).click();}
 console.log('Native offline close/reopen: all ten photo files decoded offline.');
 fixture.faults.offline=false;fixture.faults.dropMetadata=true;fixture.faults.dropChunk=true;await context.setOffline(false);await page.getByRole('link',{name:'Review & send',exact:true}).click();
 await waitUntil(async()=>{const {rows:[row]}=await fixture.database.query(`SELECT count(*)::int AS n FROM src_course.field_entry e JOIN src_course.field_revision r USING(field_entry_id) JOIN src_course.request_receipt p ON p.scope='field-delivered' AND p.request_key=r.field_revision_id::text WHERE e.recorded_by=$1`,[fixture.users.Owner.actorId]);return row.n===10;},Number(process.env.FIELD_NATIVE_DELIVERY_TIMEOUT_MS??90000));
 const {rows:[counts]}=await fixture.database.query(`SELECT count(DISTINCT e.field_entry_id)::int AS entries,count(DISTINCT r.field_revision_id)::int AS revisions,count(DISTINCT f.media_asset_id)::int AS photos FROM src_course.field_entry e JOIN src_course.field_revision r USING(field_entry_id) JOIN src_course.field_media f USING(field_revision_id) WHERE e.recorded_by=$1`,[fixture.users.Owner.actorId]);assert.deepEqual(counts,{entries:10,revisions:10,photos:10});assert.equal(fixture.faults.droppedMetadata,1);assert.equal(fixture.faults.droppedChunks,1);console.log('Native reconnect/lost acknowledgments:',counts);
 await page.screenshot({path:join(output,'delivered-queue-390.png'),fullPage:true});
 await page.getByRole('link', {name:'Records', exact:true}).click();
 const sentRecords=page.locator('details.sent-records');
 await sentRecords.getByText('Sent (10)',{exact:true}).waitFor();
 assert.equal(await sentRecords.evaluate(el=>el.open),false);
 await sentRecords.getByText('Sent (10)',{exact:true}).click();
 await waitUntil(async () => (await page.getByText('Last send confirmed', {exact:true}).count()) === 10);
 assert.equal(await page.getByRole('link', {name:'Review & send', exact:true}).getAttribute('aria-description'), null);
 await page.getByText('Review entry details', {exact:true}).first().click();
 await page.getByText('Last delivery receipt', {exact:true}).first().waitFor();
 await page.screenshot({path:join(output,'delivered-records-390.png')});
 const raw=await page.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('src-field-vault-v2',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});const rows=await new Promise((resolve,reject)=>{const tx=db.transaction('items'),r=tx.objectStore('items').getAll();tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error);});db.close();return JSON.stringify(rows);});assert.ok(!raw.includes('Synthetic participant'));assert.ok(!raw.includes('Native offline capture'));assert.ok(!raw.includes('159.95'));
 // Verify the exact captures through the real main admin page in an independent staff session.
 // The release admin UI only accepts the hosted provider. The synthetic reviewer
 // signs in with real fixture MFA in a separate browser and the fixture still enforces
 // server permissions. Adapt only the provider label for the admin screen.
 const reviewer=await chromium.launch({executablePath:process.env.FIELD_CHROME_PATH??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try {
 page=await reviewer.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(fixture.origin+'/field/');
 await signIn(page,'Reviewer');
 await page.route('**/api/v1/session',async route=>{
   const response=await route.fetch(),value=await response.json();
   assert.equal(value.user?.id,fixture.users.Reviewer.staffId);
   await route.fulfill({response,json:{...value,signInMethod:'cognito-app'}});
 });
 await page.goto(fixture.origin+'/index.html#/admin/field-review');
 await page.getByRole('heading',{name:'Field review',exact:true}).waitFor();
 const review=page.getByRole('region',{name:'Connected staff field review',exact:true});
 const picker=review.getByRole('combobox',{name:'Field entry'});
 const expectedIds=(await fixture.database.query('SELECT field_entry_id::text AS id FROM src_course.field_entry WHERE recorded_by=$1',[fixture.users.Owner.actorId])).rows.map(row=>row.id);
 await waitUntil(async()=>await picker.locator('option').count()>=expectedIds.length);
 const choices=await picker.locator('option').evaluateAll(options=>options.map(option=>[option.textContent.trim().split(' · ')[0],option.value]));
 const revisionsByEntry=new Map(choices);
 for(const id of expectedIds)assert.ok(revisionsByEntry.get(id),'Main admin page is missing capture '+id);
 await picker.selectOption(revisionsByEntry.get(expectedIds[0]));
 await review.getByRole('heading',{name:new RegExp('^Entry '+expectedIds[0]+', revision ')}).waitFor();
 await review.getByRole('button',{name:/^Inspect photo /}).first().click();await review.locator('img.photo-preview').waitFor();await waitUntil(()=>review.locator('img.photo-preview').evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0)));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'A decoded review photo fits the phone viewport');
 await page.screenshot({path:join(output,'main-admin-evidence-390.png'),fullPage:true});
 // Exercise actual staff decisions, the filtered API and durable PostgreSQL records.
 const decisionReason=review.getByRole('textbox',{name:'Decision or correction reason'});
 const button=name=>review.getByRole('button',{name,exact:true});
 const pendingIds=choices.filter(([id])=>expectedIds.includes(id));
 const [[acceptedId,acceptedRevision],[returnedId,returnedRevision],[nextId]]=pendingIds;
 await picker.selectOption(acceptedRevision);
 await review.getByRole('heading',{name:'Entry '+acceptedId+', revision 1'}).waitFor();
 assert.ok(await button('Approve entry').isDisabled());
 await decisionReason.fill('Synthetic verified consent');
 await button('Verify this grant').click();
 await waitUntil(()=>button('Approve entry').isEnabled());
 await decisionReason.fill('Synthetic verified report');
 await button('Approve entry').click();
 await review.getByRole('heading',{name:'Entry '+returnedId+', revision 1'}).waitFor();
 assert.equal(await decisionReason.inputValue(),'');
 await decisionReason.fill('Synthetic date correction');
 await button('Reject entry for correction').click();
 await review.getByRole('heading',{name:'Entry '+nextId+', revision 1'}).waitFor();
 await page.reload();
 await button('Approved').click();
 await picker.selectOption(acceptedRevision);
 await review.getByText(/Synthetic verified report/).waitFor();
 await button('Needs correction').click();
 await picker.selectOption(returnedRevision);
 await review.getByText(/Synthetic date correction/).waitFor();
 const decisions=await fixture.database.query('SELECT decision,reason FROM src_course.field_review WHERE field_revision_id IN ($1,$2) ORDER BY decision',[acceptedRevision,returnedRevision]);
 assert.deepEqual(decisions.rows,[{decision:'approved',reason:'Synthetic verified report'},{decision:'rejected',reason:'Synthetic date correction'}]);
 assert.deepEqual(errors,[]);await writeFile(join(output,'native-result.json'),JSON.stringify({scope:'desktop Chrome, synthetic data and admin provider label, virtual authenticator offline browser close and reopen; physical Android remains pending',version,counts,droppedMetadata:fixture.faults.droppedMetadata,droppedChunk:fixture.faults.droppedChunks,offlinePhotoReopen:10,encryptedAtRest:true,staleShellResponses:fixture.faults.staleShellResponses,mainAdminExactEntries:10,independentStaffPhotoInspection:true,screenshots:['offline-queue-390.png','delivered-queue-390.png','offline-records-390.png','delivered-records-390.png']},null,2));
 } finally {await reviewer.close();}
 console.log('PASS native browser capture/IDB/offline/reopen/resume proof.');
}catch(error){if(context){const p=context.pages().at(-1);if(p){await p.screenshot({path:join(output,'failure.png'),fullPage:true});await writeFile(join(output,'failure.html'),await p.content());}}throw error;}finally{if(context)await context.close();await fixture.close();}
