// Deterministic React interaction test, not a native-browser/visual audit.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
const require=createRequire(import.meta.url);
const {JSDOM}=require('jsdom'),{build}=require('esbuild');
const script=await build({stdin:{contents:`import{createRoot}from'react-dom/client';import{createElement}from'react';import{refreshSession}from'./prototype/src/data/authApi';import{AiInquiryPanel}from'./prototype/src/routes/admin/AiReview';import{ReplyQueue}from'./prototype/src/routes/admin/ReplyQueue';void(async()=>{await refreshSession();const root=createRoot(document.getElementById('root'));window.showReplies=()=>root.render(createElement(ReplyQueue,{mode:'ses'}));root.render(createElement(AiInquiryPanel,{id:'INQ-test',suggestedOwner:'Synthetic editor'}));})();`,resolveDir:process.cwd(),loader:'tsx'},bundle:true,loader:{'.css':'empty'},write:false,format:'iife',platform:'browser',define:{'import.meta.env':'{}'},nodePaths:[process.cwd()+'/prototype/node_modules']});
const dom=new JSDOM('<div id="root"></div>',{url:'https://fixture.invalid/#/admin/inquiries/INQ-test',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window,d=w.document;w.Headers=Headers;w.AbortController=AbortController;w.crypto.randomUUID=randomUUID;
let previews=0,sends=0;
const email='review@example.test';
let rows=[],generated=0,approvedCopies=0,clipboard='';
Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async text=>{clipboard=text;}}});
w.fetch=async(url,options={})=>{
  const path=new URL(url,w.location.origin).pathname,body=options.body?JSON.parse(options.body):null;
  if(path==='/api/v1/session')return Response.json({authenticated:true,signInMethod:'cognito-app',csrfToken:'fixture-csrf',user:{id:'1',role:'Editor',username:'fixture',displayName:'Synthetic editor'}});
  if(options.method==='GET'&&path.endsWith('/ai'))return Response.json({data:{items:rows,configured:true}});
  if(path.endsWith('/mail/replies'))return Response.json({data:{items:[{inquiry:'INQ-test',name:'Test reviewer',email,
    message:'Can I help with tutoring?',details:{participant:'Individual',goal:'Reading sessions',timing:'In spring',answers:[{label:'Availability',answer:'Weekends'}]},
    triage:{inquiryType:'volunteer/mentor',reason:'Education interest'},draft:rows[0]}],next:null}});
  if(path.endsWith('/mail/preview')||path.endsWith('/mail/queue')){
    assert.equal(options.method,'POST');assert.equal(rows[0].status,'approved');
    assert.equal(new Headers(options.headers).get('X-CSRF-Token'),'fixture-csrf');
    const send=path.endsWith('/queue');
    assert.deepEqual(body,{run:rows[0].id,version:rows[0].version,...(send&&{proof:'reviewed'})});
    if(send){sends++;return Response.json({data:{duplicate:false}});}
    previews++;return Response.json({data:{recipient:email,subject:rows[0].output.subject,text:rows[0].output.body,proof:'reviewed'}});
  }
  if(options.method==='POST'){
    assert.deepEqual(Object.keys(body).sort(),['manual','month','purpose','requestId']);assert.equal(new Headers(options.headers).get('X-CSRF-Token'),'fixture-csrf');generated++;
    const row={id:'AI-'+generated,purpose:body.purpose,status:'draft',version:2,state:'ready',provider:'fixture',model:'fixture',createdAt:new Date().toISOString(),costUsd:0,reviewHistory:[],sources:[],suggestedOwnerQueue:'fundraising',
      output:body.purpose==='triage'?{inquiryType:'donor',pillar:'education',likelyValue:'medium',potentialSpam:false,reason:'Interest in education.'}:{subject:'Hello',body:'Thank you for your interest.'}};
    rows=[row,...rows];return Response.json({data:row});
  }
  const row=rows.find(row=>path.includes(row.id));assert.ok(row,path);
  if(path.endsWith('/approved-copy')){approvedCopies++;assert.equal(row.status,'approved');return Response.json({data:row});}
  assert.equal(options.method,'PATCH');assert.equal(body.version,row.version);
  const updated={...row,version:row.version+1,status:body.action==='approve'?'approved':body.action==='reject'?'rejected':'draft',...(body.action==='edit'?{output:body.output,reviewHistory:[{reason:body.reason,at:new Date().toISOString()}]}:{})};
  rows=rows.map(item=>item.id===row.id?updated:item);return Response.json({data:updated});
};
const settle=()=>new Promise(resolve=>setTimeout(resolve,40));
const button=(text,root=d)=>[...root.querySelectorAll('button')].find(el=>el.textContent===text);
const field=label=>[...d.querySelectorAll('select,textarea,input')].find(el=>[...el.labels??[]].some(l=>l.textContent===label));
async function click(text,root=d){
  const deadline=Date.now()+2_000;
  let el=button(text,root);
  while((!el||el.disabled)&&Date.now()<deadline){await settle();el=button(text,root);}
  assert.ok(el&&!el.disabled,text);
  el.click();
  await settle();
}
async function set(el,value){Object.getOwnPropertyDescriptor(el.tagName==='SELECT'?w.HTMLSelectElement.prototype:el.tagName==='TEXTAREA'?w.HTMLTextAreaElement.prototype:w.HTMLInputElement.prototype,'value').set.call(el,value);el.dispatchEvent(new w.Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));await settle();}
try{
  w.eval(script.outputFiles[0].text);await settle();assert.equal(generated,0);
  await click('Generate triage');assert.equal(generated,1);assert.ok(d.body.textContent.includes('Suggested queue: fundraising'));assert.ok(d.body.textContent.includes('Suggested owner: Synthetic editor'));
  await set(field('Suggested category'),'other');assert.ok(button('Approve triage').disabled);
  await set(field('Reason for correction'),'Staff reviewed the ambiguous intent.');await click('Save correction');
  await click('Approve triage');assert.ok(d.body.textContent.includes('Inquiry triage · approved'));
  assert.equal(button('Save correction'),undefined);
  await click('Generate reply draft');await click('Approve draft');await click('Copy approved draft');
  assert.equal(approvedCopies,1);assert.ok(clipboard.includes('Thank you for your interest.'));
  assert.equal(generated,2);console.log('PASS AI opt-in generation, minimal payload, CSRF, saved correction, approval freeze and fresh approved-copy validation.');
  rows=[{...rows[0],id:'AI-queue',template:true,status:'draft',output:{subject:'Tutoring',body:'[Confirm availability]'}}];
  w.showReplies();await settle();await settle();
  assert.match(d.body.textContent,/Needs staff input/);
  d.querySelector('.reply-summary').click();await settle();
  assert.match(d.body.textContent,/local template/);
  for(const text of ['Can I help with tutoring?', 'Weekends','Reading sessions','Education interest'])assert.ok(d.body.textContent.includes(text),text);
  assert.ok(button('Approve draft').disabled);
  await set(field('Draft text'),'Thanks for offering to tutor on weekends.');
  await set(field('Reason for correction'),'Reviewed availability.');await click('Save correction');
  await click('Approve draft');assert.equal(previews,0);assert.equal(sends,0);
  await click('Preview approved reply');assert.equal(previews,1);assert.equal(sends,0);
  assert.ok(d.querySelector('.mail-proof').textContent.includes('Thanks for offering to tutor on weekends.'));
  await click('Send reply to '+email);assert.equal(sends,1);assert.equal(d.querySelector('.reply-summary'),null);
  console.log('PASS Both forms, triage, required edits, approval, exact preview and explicit Send to original recipient.');
}finally{w.close();}
