// Deterministic interaction regression: shared staff MFA, not another enrollment.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {JSDOM}=require('jsdom'),{build}=require('esbuild');
const {outputFiles}=await build({stdin:{contents:`import{createRoot}from'react-dom/client';import{createElement}from'react';import{SecurityPanel}from'./prototype/src/field/complete/SecurityPanel';const root=createRoot(document.getElementById('root'));window.mount=key=>root.render(createElement(SecurityPanel,{key,onReady:async value=>{window.connected=value;}}));`,resolveDir:process.cwd(),loader:'tsx'},bundle:true,write:false,format:'iife',platform:'browser',define:{'import.meta.env':'{}'},nodePaths:[process.cwd()+'/prototype/node_modules']});
const dom=new JSDOM('<div id="root"></div>',{url:'https://fixture.invalid/#/admin/field-review',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window,d=w.document;
w.AbortController=AbortController;w.Headers=Headers;
Object.defineProperty(w,'isSecureContext',{value:true});
let scenario='ready',securityCalls=0;
w.fetch=async(url,options={})=>{
  const path=new URL(url,w.location.origin).pathname;
  assert.ok(!options.method||options.method==='GET','Connecting must not enroll or verify another authenticator');
  if(path==='/api/v1/session')return Response.json({authenticated:scenario!=='signed-out',signInMethod:'cognito-app',user:{id:'17',username:'fixture',role:'Admin'}});
  if(path==='/api/v1/field/security'){
    securityCalls++;
    if(scenario==='blocked')return Response.json({code:'field_identity_unlinked'},{status:409});
    return Response.json({enrolled:true,verified:true,method:'staff-mfa'});
  }
  assert.equal(path,'/api/v1/field/records/options');
  return Response.json({staffId:'17',actorId:'41',role:'Admin',targets:[],schema:2});
};
w.eval(outputFiles[0].text);
const settle=()=>new Promise(resolve=>setTimeout(resolve,70));
w.mount('ready');await settle();
assert.equal(w.connected?.staffId,'17','An existing staff session opens field review automatically');
assert.ok(!d.body.textContent.includes('Set up authenticator'));
assert.ok(!d.body.textContent.includes('Use existing staff sign in'));
scenario='blocked';w.connected=null;w.mount('blocked');await settle();
assert.equal(w.connected,null);
assert.match(d.body.textContent,/administrator must verify/);
assert.ok(!d.body.textContent.includes('Set up authenticator'),'A failed account check must never advance to enrollment');
const retry=[...d.querySelectorAll('button')].find(button=>button.textContent==='Retry field connection');
assert.ok(retry);scenario='ready';retry.click();await settle();assert.equal(w.connected?.staffId,'17');
scenario='signed-out';w.connected=null;const before=securityCalls;w.mount('signed-out');await settle();
assert.equal(securityCalls,before,'An expired session must not request private field data');
assert.equal(d.querySelector('a')?.getAttribute('href'),'/#/login');
assert.ok(!d.body.textContent.includes('Set up authenticator'));
dom.window.close();
console.log('PASS shared staff session opens field review automatically, errors remain retryable, signed-out staff return to the normal login, and no second authenticator is requested.');
