// Isolated localhost measurements; desktop emulation is not Android acceptance.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {totp} from '../../deploy/beanstalk/fieldSecurity.mjs';
import {startFieldFixture} from '../../deploy/beanstalk/verification/field-local-fixture.mjs';
const root=process.env.FIELD_BROWSER_TOOLS??'/private/tmp/field-completion-browser',require=createRequire(join(root,'package.json'));
const puppeteer=require('puppeteer-core');const {startFlow}=await import(pathToFileURL(join(root,'node_modules/lighthouse/core/index.js')));
const output='/private/tmp/field-quality-completion';await mkdir(output,{recursive:true});const fixture=await startFieldFixture();const browser=await puppeteer.launch({executablePath:process.env.FIELD_CHROME_PATH??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const page=await browser.newPage();await page.setViewport({width:390,height:844,deviceScaleFactor:1});const client=await page.createCDPSession();await client.send('Network.enable');await client.send('Network.setCacheDisabled',{cacheDisabled:true});await client.send('Network.emulateNetworkConditions',{offline:false,latency:400,downloadThroughput:500000/8,uploadThroughput:500000/8,connectionType:'cellular3g'});
 // Use the hosted sign-in mode for the first screen, then the disposable fixture for data entry.
 await page.setRequestInterception(true);
 const simulateStaff=req=>req.url().endsWith('/api/v1/session')
   ? req.respond({status:200,contentType:'application/json',body:JSON.stringify({authenticated:false,signInMethod:'cognito-app'})})
   : req.continue();
 page.on('request',simulateStaff);
 const loads=[],pending=new Set();let bytes=0;client.on('Network.requestWillBeSent',event=>pending.add(event.requestId));client.on('Network.loadingFinished',event=>{bytes+=event.encodedDataLength;pending.delete(event.requestId);});const start=Date.now();await page.goto(fixture.origin+'/field/',{waitUntil:'domcontentloaded'});await page.waitForSelector('input[autocomplete="username"]');const readable=Date.now()-start;await page.waitForFunction(()=>document.body.textContent.includes('App cached. Enable screen lock to reopen offline.'));await new Promise(resolve=>setTimeout(resolve,1000));loads.push({screen:'field initial sign-in',profile:'500 kbit/s down/up, 400 ms request latency, cold browser cache, desktop CPU',readableMs:readable,encodedPageBytes:bytes});assert.ok(bytes<1000000);assert.ok(readable<=5000,`Readable content exceeded 5 seconds: ${readable}`);
 await client.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 const flow=await startFlow(page,{name:'SR&C field local accessibility',flags:{onlyCategories:['accessibility'],formFactor:'mobile',screenEmulation:{mobile:true,width:390,height:844,deviceScaleFactor:1,disabled:true}}});await flow.snapshot({name:'Field sign-in'});await page.setRequestInterception(false);page.off('request',simulateStaff);await page.evaluate(()=>location.hash='/field/results');await page.waitForSelector('.field-public-results svg');await flow.snapshot({name:'Public reviewed results'});

 // Authenticate only synthetic fixture identities; no live account or browser profile is used.
 await page.evaluate(()=>location.hash='/field');
 const user=fixture.users.Reviewer;
 const enrollment=await page.evaluate(async user=>{const login=await (await fetch('/api/v1/session/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:user.username,password:user.password})})).json();const headers={'Content-Type':'application/json','X-CSRF-Token':login.csrfToken,'X-Field-Staff-Id':user.staffId};const r=await fetch('/api/v1/field/security/enroll',{method:'POST',headers,body:'{}'});if(!r.ok)throw new Error('Synthetic enrollment failed');return {data:await r.json(),headers};},user);
 let n=0,bits=0,secret=[];for(const ch of enrollment.data.secret){n=(n<<5)|'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(ch);bits+=5;if(bits>=8){secret.push((n>>>(bits-8))&255);bits-=8;}}
 await page.evaluate(async args=>{const r=await fetch('/api/v1/field/security/verify',{method:'POST',headers:args.headers,body:JSON.stringify({code:args.code})});if(!r.ok)throw new Error('Synthetic MFA failed');}, {headers:enrollment.headers,code:totp(Buffer.from(secret),Math.floor(Date.now()/30000))});
 async function clickButton(name){await page.waitForFunction(name=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()===name&&!b.disabled),{},name);await page.evaluate(name=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===name).click(),name);}
 await clickButton('Use existing staff sign in');await page.waitForFunction(()=>document.body.textContent.includes('No saved entries in this unlocked workspace.'));await flow.snapshot({name:'Unlocked records'});
 await page.click('.settings-toggle');
 await page.waitForSelector('#field-settings',{visible:true});
 await flow.snapshot({name:'Expanded Field settings'});
 await page.click('.settings-toggle');
 await clickButton('New entry');await page.waitForSelector('select');await flow.snapshot({name:'Private entry form'});
 await page.type('.field-entry textarea','Synthetic draft for accessibility checks');
 await page.waitForFunction(()=>document.body.textContent.includes('Saved on this device.'));await page.evaluate(()=>location.hash='/field/queue');await flow.snapshot({name:'Delivery queue'});
 await page.evaluate(()=>location.hash='/field/review');await page.waitForSelector('[aria-label="Connected staff field review"]');await new Promise(resolve=>setTimeout(resolve,500));await flow.snapshot({name:'Connected staff review'});
 const result=await flow.createFlowResult();await writeFile(join(output,'accessibility.json'),JSON.stringify(result,null,2));const scores=result.steps.map(step=>({name:step.name,score:step.lhr.categories.accessibility.score*100,failures:Object.entries(step.lhr.audits).filter(([,a])=>a.score!==null&&a.score<1&&a.details?.items?.length).map(([id,a])=>({id,items:a.details.items}))}));
 await page.setViewport({width:320,height:568,deviceScaleFactor:1});
 const keyboardPage=await browser.newPage();
 await keyboardPage.setViewport({width:320,height:568,deviceScaleFactor:1});
 await keyboardPage.goto(fixture.origin+'/field/',{waitUntil:'domcontentloaded'});
 await keyboardPage.waitForSelector('a.skip');
 await keyboardPage.bringToFront();
 await keyboardPage.keyboard.press('Tab');
 assert.equal(await keyboardPage.evaluate(()=>document.activeElement.textContent.trim()),'Skip to main content');
 await keyboardPage.keyboard.press('Enter');
 assert.equal(await keyboardPage.evaluate(()=>document.activeElement.id),'main');
 await keyboardPage.close();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'320 px horizontal overflow');await page.screenshot({path:join(output,'public-320.png'),fullPage:true});

 const cookies=await page.browserContext().cookies();
 async function staffMethod(intercepted,sessionCookies){
   if(new URL(intercepted.url()).pathname!=='/api/v1/session')return intercepted.continue();
   const response=await fetch(intercepted.url(),{headers:{...intercepted.headers(),cookie:sessionCookies.map(cookie=>cookie.name+'='+cookie.value).join('; ')}});
   const body=await response.json();
   return intercepted.respond({status:response.status,contentType:'application/json',
     body:JSON.stringify({...body,signInMethod:'cognito-app'})});
 }
 for(const route of ['/login?return=field','/impact','/admin/field-review','/pillars/education','/pillars/basic-needs','/pillars/job-creation']){
  const isolated=await browser.createBrowserContext(),screen=await isolated.newPage();if(!route.startsWith('/login'))await screen.setCookie(...cookies);if(route.startsWith('/admin/')||route.startsWith('/login')){await screen.setRequestInterception(true);screen.on('request',request=>staffMethod(request,route.startsWith('/admin/')?cookies:[]));}await screen.setViewport({width:390,height:844,deviceScaleFactor:1});const connection=await screen.createCDPSession();await connection.send('Network.enable');await connection.send('Network.setCacheDisabled',{cacheDisabled:true});await connection.send('Network.emulateNetworkConditions',{offline:false,latency:400,downloadThroughput:500000/8,uploadThroughput:500000/8,connectionType:'cellular3g'});let encoded=0;connection.on('Network.loadingFinished',event=>encoded+=event.encodedDataLength);const began=Date.now();await screen.goto(fixture.origin+'/index.html#'+route,{waitUntil:'domcontentloaded'});await screen.waitForSelector(route.startsWith('/login')?'input[autocomplete="username"]':'h1');const readableMs=Date.now()-began;await screen.waitForNetworkIdle({idleTime:500,timeout:45000});const heading=await screen.$eval('h1',node=>node.textContent);if(route==='/admin/field-review')assert.equal(heading,'Field review','Time the actual authorized review screen');loads.push({screen:route,heading,profile:'500 kbit/s down/up, 400 ms request latency, cold isolated browser cache, synthetic session, desktop CPU',readableMs,encodedPageBytes:encoded});await isolated.close();
 }
 await writeFile(join(output,'quality-result.json'),JSON.stringify({browser:await browser.version(),loads,scores,scope:'Local desktop Chrome; no physical Android, production TLS/network, manual WCAG or deployed proof.'},null,2));console.log(JSON.stringify({loads,scores},null,2));for(const load of loads){assert.ok(load.encodedPageBytes<1000000,`${load.screen}: first-load bytes ${load.encodedPageBytes}`);assert.ok(load.readableMs<=5000,`${load.screen}: readable time ${load.readableMs}`);}for(const score of scores)assert.ok(score.score>=90,`${score.name}: accessibility ${score.score}`);
}catch(error){
 const tabs=await browser.pages();
 await writeFile(join(output,'quality-failure.txt'),await tabs.at(-1)?.evaluate(()=>document.body.innerText)??'No browser page');
 throw error;
}finally{await browser.close();await fixture.close();}
