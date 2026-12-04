// Native-browser storage-failure proof on synthetic, disposable accounts.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {startFieldFixture} from '../../deploy/beanstalk/verification/field-local-fixture.mjs';
import {totp} from '../../deploy/beanstalk/fieldSecurity.mjs';
const require=createRequire(join(process.env.FIELD_BROWSER_TOOLS??'/private/tmp/field-completion-browser','package.json')),{chromium}=require('playwright-core');
const fixture=await startFieldFixture(),browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),context=await browser.newContext({viewport:{width:390,height:844},geolocation:{latitude:-9.4,longitude:159.9,accuracy:10},permissions:['geolocation']}),page=await context.newPage();
function decode(value){let bits=0,n=0;const out=[];for(const c of value){n=(n<<5)|'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c);bits+=5;if(bits>=8){out.push((n>>>(bits-8))&255);bits-=8;}}return Buffer.from(out);}
let downloads=0;page.on('download',()=>downloads++);
try{
 await page.goto(fixture.origin+'/field/');await page.getByLabel('Staff username',{exact:true}).fill(fixture.users.Owner.username);await page.getByLabel('Staff password',{exact:true}).fill(fixture.users.Owner.password);await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByRole('button',{name:'Set up authenticator',exact:true}).click();const secret=await page.locator('code.recovery-codes').innerText();await page.getByLabel('Authenticator or recovery code',{exact:true}).fill(totp(decode(secret.trim()),Math.floor(Date.now()/30000)));await page.getByRole('button',{name:'Verify this session',exact:true}).click();await page.getByRole('button',{name:'I saved my recovery codes',exact:true}).click();await page.getByText('No saved entries in this unlocked workspace.',{exact:true}).waitFor();await page.getByRole('button',{name:'New entry',exact:true}).click();await page.getByRole('textbox',{name:/^Note \(optional\)/}).fill('Synthetic durable original');await page.getByText('Saved on this device.',{exact:true}).waitFor();
 const note=page.getByRole('textbox',{name:/^Note \(optional\)/});
 await page.getByRole('link',{name:'Records',exact:true}).click();
 await page.evaluate(()=>{
   window.finishLocation=[];
   navigator.geolocation.getCurrentPosition=success=>window.finishLocation.push(success);
 });
 await page.getByRole('button',{name:'New entry',exact:true}).click();
 await page.waitForFunction(()=>window.finishLocation.length===1);
 await note.fill('Synthetic separate draft');
 await page.getByText('Saved on this device.',{exact:true}).waitFor();
 await page.getByRole('link',{name:'Records',exact:true}).click();
 await page.locator('li').filter({hasText:'Synthetic durable original'}).getByRole('button',{name:'Open saved entry',exact:true}).click();
 await page.evaluate(()=>window.finishLocation[0]({
   coords:{latitude:-8,longitude:158,accuracy:999},timestamp:Date.now()
 }));
 assert.equal(await note.inputValue(),'Synthetic durable original','Late GPS cannot replace a different open draft');
 assert.equal(await page.getByText(/accuracy ±999/).count(),0,'Late GPS cannot change the open draft location');
 await page.evaluate(()=>{
   const decodeBitmap=window.createImageBitmap;
   window.createImageBitmap=(...args)=>new Promise(resolve=>{
     window.finishPhoto=()=>resolve(decodeBitmap(...args));
   });
 });
 const jpeg=Buffer.from(await readFile(new URL('../../deploy/beanstalk/fixtures/field-photo.base64',import.meta.url),'utf8'),'base64');
 await page.getByLabel('Add photos',{exact:true}).setInputFiles({name:'synthetic.jpg',mimeType:'image/jpeg',buffer:jpeg});
 await page.waitForFunction(()=>Boolean(window.finishPhoto));
 await page.getByRole('button',{name:'Settings',exact:true}).click();
 assert.equal(await page.getByRole('button',{name:'Download encrypted backup',exact:true}).isDisabled(),true);
 await page.getByRole('button',{name:'Settings',exact:true}).click();
 await page.getByRole('link',{name:'Records',exact:true}).click();
 await page.getByText('Wait for the photo to finish processing before leaving this entry.').waitFor();
 await page.evaluate(()=>location.hash='/field/results');
 await page.waitForURL('**/#/field/new');
 assert.equal(await note.isVisible(),true,'Changing the hash also preserves the active photo entry');
 await page.evaluate(()=>window.finishPhoto());
 await page.getByLabel('Photo 1 description',{exact:true}).waitFor();
 await page.getByText('Saved on this device.',{exact:true}).waitFor();
 await page.evaluate(()=>{window.syntheticQuota=true;for(const key of ['put','add']){const original=IDBObjectStore.prototype[key];IDBObjectStore.prototype[key]=function(...args){if(window.syntheticQuota&&this.name==='items')throw new DOMException('Synthetic quota injection','QuotaExceededError');return original.apply(this,args);};}});
 await page.getByRole('textbox',{name:/^Note \(optional\)/}).fill('Synthetic newest unsaved edit');
 await page.getByRole('button',{name:'Save to edit later'}).click();
 await page.getByText(/Save failed. Keep this tab open/).waitFor();
 assert.equal(await note.inputValue(),'Synthetic newest unsaved edit');
 assert.match(page.url(),/#\/field\/new$/);
 await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Download encrypted backup',exact:true}).click();await page.getByText('Backup stopped: the newest edits are not saved. Keep this tab open and retry saving.',{exact:true}).waitFor();assert.equal(downloads,0,'No misleading old backup downloaded');
 await page.getByRole('button',{name:'Sign out and pause delivery',exact:true}).click();await page.getByRole('heading',{name:'Workspace hidden on this shared device'}).waitFor();await page.getByText('Unsaved changes remain in this tab. Keep it open, unlock and retry saving before closing or backing up. Delivery is paused.',{exact:true}).waitFor();
 const warned=await page.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented;});assert.equal(warned,true,'Unsaved close guard survives failed lock');
 // Free device space before recovery: successful re-entry also persists the refreshed project catalog.
 await page.evaluate(()=>window.syntheticQuota=false);
 await page.getByRole('button',{name:'Continue with staff sign-in',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:/^Note \(optional\)/}).inputValue(),'Synthetic newest unsaved edit');await page.getByRole('button',{name:'Save to edit later',exact:true}).click();await page.getByText('Saved on this device.',{exact:true}).waitFor();await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Download encrypted backup',exact:true}).click();await page.getByText('Encrypted backup prepared. See Settings for your recovery code.',{exact:true}).waitFor();assert.equal(downloads,1);
 await page.reload();await page.getByRole('button',{name:'Use existing staff sign in',exact:true}).click();await page.getByRole('link',{name:'Records',exact:true}).click();await page.locator('li').filter({hasText:'Synthetic newest unsaved edit'}).getByRole('button',{name:'Open saved entry',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:/^Note \(optional\)/}).inputValue(),'Synthetic newest unsaved edit');
 const sessionPath='**/api/v1/session';
 await page.route(sessionPath,route=>route.abort());
  await page.getByRole('button',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Sign out and pause delivery',exact:true}).click();
 await page.getByText(/Workspace locked. Online sign-out could not be confirmed/).waitFor();
 assert.equal(await note.count(),0,'Offline network interruption during sign-out hides the private draft');
 await page.getByRole('button',{name:'Sign in to Field',exact:true}).waitFor();
 await page.unroute(sessionPath);
 await page.reload();
 await page.getByRole('button',{name:'Use existing staff sign in',exact:true}).click();
 const provider='https://synthetic-field.auth.us-west-1.amazoncognito.com/logout?'+new URLSearchParams({client_id:'synthetic',logout_uri:fixture.origin+'/'});let providerNavigation=false;
 await page.route('https://synthetic-field.auth.us-west-1.amazoncognito.com/**',async route=>{providerNavigation=true;await route.fulfill({status:200,contentType:'text/html',body:'Synthetic intercepted provider logout'});});
 await page.route('**/api/v1/session/logout',async route=>{const actual=await route.fetch();assert.equal(actual.status(),200);await route.fulfill({json:{authenticated:false,signInMethod:'cognito',redirectTo:provider}});});
  await page.getByRole('button',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Sign out and pause delivery',exact:true}).click();await page.waitForURL(url=>url.hostname==='synthetic-field.auth.us-west-1.amazoncognito.com');assert.equal(providerNavigation,true);
 await mkdir('/private/tmp/field-recovery-completion',{recursive:true});await writeFile('/private/tmp/field-recovery-completion/result.json',JSON.stringify({browser:browser.version(),lateGpsIsolated:true,photoProcessingProtected:true,localLockOnRemoteFailure:true,quotaInjection:true,backupBlocked:true,hiddenOnFailedLock:true,unloadWarningPreserved:true,recoveredEditDurableAfterReload:true,syntheticOnly:true,absoluteProviderLogoutFollowed:true},null,2));console.log('PASS native recovery: quota failure blocks misleading backup, failed lock hides private workspace and retains unload warning, unlock retains newest edit, recovered save/backup/reload preserve it.');
}catch(error){await mkdir('/private/tmp/field-recovery-completion',{recursive:true});await page.screenshot({path:'/private/tmp/field-recovery-completion/failure.png',fullPage:true}).catch(()=>{});await writeFile('/private/tmp/field-recovery-completion/failure.txt',await page.locator('body').innerText());throw error;}finally{await browser.close();await fixture.close();}
