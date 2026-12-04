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
let targetLimit=1;
app.get('/api/v1/field/records/options',(_,res)=>authenticated?res.json({staffId:user.id,displayName:user.displayName,actorId:'41',role:'Admin',targets:[
  {kind:'project',id:'12',name:'Test garden',pillar:'EDU'},
  {kind:'project',id:'12',name:'Test garden',pillar:'JOB'},
  {kind:'project',id:'21',name:'Test garden',pillar:'BASIC'},
  {kind:'business',id:'12',name:'Test garden',pillar:'JOB'}
].slice(0,targetLimit),schema:2}):res.sendStatus(401));
app.get('/api/v1/field/records',(_,res)=>res.json({entries:[],next:null}));
const synced=[];
app.post('/api/v1/field/records/sync',(req,res)=>{
  synced.push(req.body);
  res.json({clientId:req.body.clientId,operationId:req.body.operationId,revisionId:'1',entryId:'1',photos:[],state:'pending',reviewStatus:'pending',version:1});
});
app.post('/api/v1/field/records/1/delivered',(_,res)=>res.json({revisionId:'1',state:'delivered',deliveredAt:new Date().toISOString()}));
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
  const localSession='**/api/v1/session';
  await page.route(localSession,route=>route.fulfill({json:{authenticated:false}}));
  await page.goto(origin+'/field/');
  await page.getByRole('heading',{name:'Local preview · test accounts only'}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Open live Field'}).getAttribute('href'),'https://solomonriseandcare.1-06.is404.net/field/');
  await page.unroute(localSession);
  console.log('PASS preview identifies test accounts and links to the live field site');
  await page.goto(origin+'/index.html#/field');
  await page.waitForURL(url=>url.pathname==='/field/');
  await page.getByLabel('Username',{exact:true}).waitFor();
  assert.equal(page.url(),origin+'/field/#/field');
  assert.equal(await page.getByText('Open live Field').count(),0);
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
  await page.setViewportSize({width:320,height:568});
  await signIn();
  await page.waitForURL(origin+'/field/#/field');
  const newEntry=page.getByRole('button',{name:'New entry',exact:true});
  await newEntry.waitFor();
  await page.waitForFunction(()=>document.activeElement===document.querySelector('main h1') && window.scrollY===0);
  assert.ok(await newEntry.evaluate(node=>node.getBoundingClientRect().bottom<=innerHeight),'New entry is visible after sign-in on a small phone');
  await page.setViewportSize({width:390,height:844});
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
  const settings=page.getByRole('button',{name:'Settings',exact:true});
  const panel=page.getByRole('region',{name:'Settings',exact:true});
  assert.equal(await settings.getAttribute('aria-expanded'),'false');
  assert.equal(await page.getByRole('button',{name:/Download encrypted backup|Sign out and pause delivery/}).count(),0);
  for(const width of [320,390,1024]){
    await page.setViewportSize({width,height:700});
    await settings.press('Enter');
    await panel.waitFor();
    assert.equal(await panel.getByRole('button',{name:'Sign out and pause delivery'}).count(),1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await panel.getByRole('button',{name:'Download encrypted backup'}).press('Escape');
    assert.equal(await settings.evaluate(el=>el===document.activeElement),true);
    assert.equal(await panel.isVisible(),false);
  }
  await page.setViewportSize({width:390,height:844});
  await settings.click();
  await page.getByText('Enable offline screen lock').click();
  await page.getByText('Screen lock is ready for offline use.').first().waitFor();
  await page.getByRole('button',{name:'Settings',exact:true}).click();
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({latitude:-9.4,longitude:159.9,accuracy:12});
  let uploads=0;
  page.on('request',req=>{if(req.url().endsWith('/field/records/sync'))uploads++;});
  await newEntry.click();
  const target=page.getByRole('combobox',{name:'Project or business',exact:true});
  await target.waitFor();
  await page.getByText(/Location captured · device accuracy/).waitFor();
  assert.equal(await target.locator('option').count(),2);
  await target.selectOption('project:12');
  await page.getByText('Only one pillar is assigned to this project.').waitFor();
  await context.setOffline(true);
  targetLimit=4;
  await context.setOffline(false);
  await page.waitForFunction(()=>document.querySelector('#entry-project')?.options.length===4);
  assert.equal(await target.inputValue(),'project:12');
  assert.equal(await page.locator('#entry-pillar').inputValue(),'EDU');
  await settings.click();
  const refreshList=panel.getByRole('button',{name:'Refresh projects and businesses'});
  targetLimit=1;
  await refreshList.click();
  await page.waitForFunction(()=>document.querySelector('#entry-project')?.options.length===2);
  targetLimit=4;
  await refreshList.click();
  await page.waitForFunction(()=>document.querySelector('#entry-project')?.options.length===4);
  await settings.click();
  await page.getByRole('button',{name:'Save to edit later'}).click();
  await page.getByText(/Save confirmed at/).waitFor();
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button',{name:/with screen lock/}).click();
  await page.getByRole("link",{name:"Records",exact:true}).click();
  await page.getByRole('button',{name:'Open saved entry'}).click();
  await target.waitFor();
  assert.equal(await target.locator('option').count(),4);
  assert.equal(await target.inputValue(),'project:12');
  await context.setOffline(false);
  await page.getByRole('link',{name:'Records',exact:true}).click();
  await page.getByRole('button',{name:'Move to Trash'}).click();
  await newEntry.click();
  await page.getByText(/Location captured · device accuracy/).waitFor();
  console.log('PASS one cached project expands on reconnect, refresh preserves selection and offline reopen retains all choices');
  // Leave the entry untouched through the autosave delay, then check Records.
  await page.waitForTimeout(1500);
  await page.getByRole('heading',{name:'New field entry',exact:true}).waitFor();
  await page.getByRole('link',{name:'Records',exact:true}).click();
  await page.getByRole('heading',{name:'Saved entries (0)',exact:true}).waitFor();
  await newEntry.click();
  await page.getByText(/Location captured · device accuracy/).waitFor();
  console.log('PASS first screen visible and no blank draft after automatic GPS');
  const queueButton=page.getByRole('button',{name:'Save and queue',exact:true});
  assert.ok(await queueButton.isDisabled());
  await page.getByRole('button',{name:'Save to edit later'}).click();
  await page.getByText(/This draft stays on this device/).waitFor();
  await page.locator('.field-feedback').getByRole('link',{name:'Back to Records'}).click();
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
  await page.getByRole('button',{name:'Save to edit later'}).click();
  await page.getByText(/Save confirmed at/).waitFor();
  assert.equal(uploads,0);
  await page.setViewportSize({width:320,height:700});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.mouse.move(0,0); // Sample resting colors, outside the button hover area.
  const buttons=await page.locator('.entry-save-actions button').evaluateAll(nodes=>nodes.map(n=>[n.textContent.trim(),getComputedStyle(n).backgroundColor]));
  assert.deepEqual(buttons,[['Save and queue','rgb(23, 75, 150)'],['Save to edit later','rgb(255, 255, 255)']]);
  await context.setOffline(true);
  await settings.click();
  await panel.getByRole('button',{name:'Lock and pause delivery'}).waitFor();
  await settings.click();
  console.log('PASS Settings closed by default, online/offline actions, keyboard focus and 320/390/1024px reflow');
  await page.getByRole('textbox',{name:/^Note \(optional\)/}).fill('Synthetic draft latest');
  await queueButton.click();
  await page.getByText('Queued offline.',{exact:true}).waitFor();
  assert.equal(uploads,0);
  assert.ok(await page.getByRole('button',{name:'Check delivery now'}).isDisabled());
  await page.reload();
  await page.getByRole('button',{name:/with screen lock/}).click();
  await page.getByRole('link',{name:'Records',exact:true}).click();
  await page.getByText('Synthetic draft',{exact:false}).first().waitFor();
  await page.getByRole('link',{name:'Review & send',exact:true}).click();
  await context.setOffline(false);
  await page.getByText('Sent to staff.',{exact:true}).waitFor({timeout:18000});
  assert.equal(synced.length,1);
  assert.equal(synced[0].note,'Synthetic draft latest');
  console.log('PASS edit later stays local, one-click offline queue sends the latest edit once after reload and reconnect');
  await page.getByRole('link',{name:'Records',exact:true}).click();
  await newEntry.click();
  await target.selectOption('project:21');
  await page.getByText(/Location captured · device accuracy/).waitFor();
  await page.getByRole('combobox',{name:'Entry type',exact:true}).selectOption('people_served');
  const issues=page.locator('#entry-requirements');
  await issues.getByRole('button',{name:/People served/i}).click();
  assert.ok(await page.locator('input[name=count]').evaluate(node=>node===document.activeElement));
  await page.keyboard.type('7');
  await issues.getByRole('button',{name:/Source and measurement scope/i}).click();
  assert.ok(await page.locator('#entry-source').evaluate(node=>node===document.activeElement));
  await page.keyboard.type('Synthetic visit log');
  await page.getByRole('textbox',{name:/^Note \(optional\)/}).fill('Online entry');
  await queueButton.click();
  await page.locator('li').filter({hasText:'Online entry'}).getByText('Sent to staff.',{exact:true}).waitFor({timeout:18000});
  const card=page.locator('.saved-records > li').filter({hasText:'Online entry'});
  await card.getByText('Review entry details',{exact:true}).click();
  const details=card.locator('dl');
  for (const text of ['People served','7','Basic human needs','Synthetic visit log']) {
    await details.getByText(text,{exact:true}).waitFor();
  }
  console.log('PASS validation links focus count/source and saved details show the submitted values');
  assert.deepEqual(synced.map(entry=>entry.note),['Synthetic draft latest','Online entry']);
  await card.getByRole('button',{name:'Edit saved entry'}).click();
  await page.getByLabel('People served',{exact:true}).fill('8');
  await page.getByRole('button',{name:'Save to edit later'}).click();
  await page.locator('.field-feedback').getByRole('link',{name:'Back to Records'}).click();
  await card.getByText(/Earlier version sent to staff/i).first().waitFor();
  await card.getByText(/These edits are only on this device/i).first().waitFor();
  assert.equal(synced.length,2);
  assert.equal(synced[1].metrics.count,7);
  console.log('PASS earlier submitted count stays separate from newer local edits');
  console.log('PASS blue primary and white secondary at 320px, online save and queue sends immediately');
} catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,450));throw e;}
finally {await browser.close();server.close();}
