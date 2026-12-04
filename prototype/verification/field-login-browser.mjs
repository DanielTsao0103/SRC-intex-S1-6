// Local production build with synthetic staff responses. No AWS or actual accounts.
import {createRequire} from 'node:module';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {once} from 'node:events';
const require=createRequire(join(process.env.FIELD_BROWSER_TOOLS??'/private/tmp/field-completion-browser','package.json'));
const {chromium}=require('playwright-core');
const express=createRequire(new URL('../../deploy/beanstalk/package.json',import.meta.url))('express');
const app=express();
app.use(express.json());
let authenticated=false;
const user={id:'17',role:'Admin',displayName:'Synthetic test',username:'SyntheticAdmin'};
app.get('/api/v1/session',(_,res)=>res.json({authenticated,signInMethod:'cognito-app',...(authenticated?{user,csrfToken:'test'}:{})}));
app.post('/api/v1/session/challenge',(req,res)=>{
  if(req.body.step==='password' && req.body.username===user.username && req.body.password==='Synthetic fixture only')return res.json({step:'code',flow:'sample',expiresIn:600});
  authenticated=req.body.step==='code'&&req.body.code==='012345';
  res.json({step:authenticated?'complete':'password'});
});
app.get('/api/v1/field/records/options',(_,res)=>authenticated?res.json({staffId:user.id,displayName:user.displayName,actorId:'41',role:'Admin',targets:[
  {kind:'project',id:'12',name:'Test garden',pillar:'EDU'},
  {kind:'project',id:'12',name:'Test garden',pillar:'JOB'},
  {kind:'project',id:'21',name:'Test garden',pillar:'BASIC'},
  {kind:'business',id:'12',name:'Test garden',pillar:'JOB'}
],schema:2}):res.sendStatus(401));
app.get('/api/v1/field/records',(_,res)=>res.json({entries:[],next:null}));
app.use(express.static('prototype/dist'));
const server=app.listen(0,'localhost');await once(server,'listening');
const origin='http://localhost:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.FIELD_CHROME_PATH??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const context=await browser.newContext({viewport:{width:390,height:844}});
const page=await context.newPage();page.setDefaultTimeout(9000);
try {
  const cdp=await context.newCDPSession(page);
  await cdp.send('WebAuthn.enable');
  await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}});
  await page.goto(origin+'/field/');
  await page.getByLabel('Username',{exact:true}).waitFor();
  assert.equal(page.url(),origin+'/field/');
  for(const width of [320,390]){
    await page.setViewportSize({width,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  async function signIn(){
    await page.getByLabel('Username',{exact:true}).fill(user.username);
    await page.getByLabel('Password',{exact:true}).fill('Synthetic fixture only');
    await page.getByRole('button',{name:'Log in',exact:true}).click();
    await page.getByLabel('Six-digit code',{exact:true}).fill('012345');
    await page.keyboard.press('Enter');
  }
  await signIn();
  await page.waitForURL(origin+'/field/');
  const newEntry=page.getByRole('button',{name:'New entry',exact:true});
  await newEntry.waitFor();
  assert.equal(await page.locator('input[type=password]').count(),0);
  await page.reload();await newEntry.waitFor();
  authenticated=false;
  await page.goto(origin+'/#/login');
  await signIn();
  await page.getByRole('heading',{name:'Staff overview'}).waitFor();
  await page.goto(origin+'/field/');
  await newEntry.waitFor();
  assert.equal(await page.locator('input[type=password]').count(),0);
  console.log('PASS same username, password and MFA on Field and admin, admin session opens Records directly');
  await page.getByText('Enable offline screen lock').click();
  await page.getByText('Screen lock is ready for offline use.').first().waitFor();
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({latitude:-9.4,longitude:159.9,accuracy:12});
  let uploads=0;
  page.on('request',req=>{if(req.url().endsWith('/field/records/sync'))uploads++;});
  await newEntry.click();
  const target=page.getByRole('combobox',{name:'Project or business',exact:true});
  await target.waitFor();
  await page.getByText(/Location captured · device accuracy/).waitFor();
  const review=page.getByRole('button',{name:'Review before sending',exact:true});
  assert.ok(await review.isDisabled());
  await page.getByRole('button',{name:'Save draft on this device'}).click();
  await page.getByText(/Draft only. Not sent to staff/).waitFor();
  await page.getByRole('link',{name:'Review & send',exact:true}).click();
  await page.getByText('Finish in Records').click();
  await page.getByText('Unfinished draft · not sent').waitFor();
  await page.getByRole('button',{name:'Open saved entry'}).click();
  await target.waitFor();
  assert.equal(uploads,0);
  assert.deepEqual(await target.locator('option').allTextContents(),[
    'Choose a project or business','Test garden · project #12','Test garden · project #21','Test garden · business'
  ]);
  await target.selectOption('project:12');
  const pillar=page.getByRole('combobox',{name:'Pillar',exact:true});
  assert.deepEqual(await pillar.locator('option').allTextContents(),['Choose a pillar','Education','Job creation']);
  await target.selectOption('project:21');
  assert.equal(await pillar.inputValue(),'BASIC');
  console.log('PASS distinct same-name projects, shared pillars and independent business IDs');
  await page.getByRole('textbox',{name:/^Note \(optional\)/}).fill('Synthetic draft');
  await page.getByText('Saved on this device.',{exact:true}).waitFor();
  await review.click();
  await page.getByRole('button',{name:'Send to staff',exact:true}).waitFor();
  assert.equal(uploads,0,'Review is not submission');
  console.log('PASS unfinished work stays in Records and completed review does not transmit');
  await context.setOffline(true);await page.reload();
  await page.getByRole('button',{name:/with screen lock/}).click();
  await page.getByRole('link',{name:'Records',exact:true}).click();
  await page.getByText('Synthetic draft',{exact:false}).first().waitFor();
  console.log('PASS offline reopen with virtual device verification and saved draft');
} catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,450));throw e;}
finally {await browser.close();server.close();}
