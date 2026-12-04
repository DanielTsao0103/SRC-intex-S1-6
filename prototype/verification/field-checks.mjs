// Field workflow regression against built React handlers; DOM simulation, not browser evidence.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const asset = readdirSync('prototype/dist/assets').find(n => n.endsWith('.js'));
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {url:'http://localhost/#/',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window,d=w.document; const calls=[]; w.scrollTo=()=>{};
w.matchMedia ??= media => ({ media, matches: false }); // jsdom has no CSS media queries.
// jsdom has no layout or native scrolling; rendered checks run separately.
w.HTMLElement.prototype.scrollIntoView = () => {};
w.fetch=(...args)=>{calls.push(args);throw Error('Forbidden network')};
w.XMLHttpRequest=class {constructor(){calls.push('XHR');throw Error('Forbidden XHR')}};
for (const key of ['localStorage','sessionStorage','indexedDB']) Object.defineProperty(w,key,{get(){throw Error(`Forbidden ${key}`)}});
w.eval(readFileSync(`prototype/dist/assets/${asset}`,'utf8'));
const settle=()=>new Promise(r=>setTimeout(r,30));
const text=()=>d.body.textContent;
const button=(label,root=d)=>[...root.querySelectorAll('button')].find(e=>e.textContent===label);
const labeled=(label)=>[...d.querySelectorAll('input,select,textarea')].find(e=>[...e.labels||[]].some(l=>l.textContent.startsWith(label)));
async function route(path){w.location.hash=path;await settle();assert.equal(d.activeElement,d.querySelector('h1'),'route focus '+path);}
async function click(el){assert.ok(el);assert.ok(!el.disabled,el.textContent+' disabled');el.click();await settle();}
async function set(el,value){assert.ok(el);const proto=el.tagName==='SELECT'?w.HTMLSelectElement.prototype:el.tagName==='TEXTAREA'?w.HTMLTextAreaElement.prototype:w.HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,value);el.dispatchEvent(new w.Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));await settle();}
const panel=(title)=>[...d.querySelectorAll('.admin-panel')].find(p=>p.querySelector('h2')?.textContent===title);
await settle();
const field=(id)=>d.getElementById(id);
const cards=()=>[...d.querySelectorAll('.field-record')];
const waitSend=()=>new Promise(resolve=>setTimeout(resolve,1100));
for(const path of ['/field','/field/queue','/field/new','/field/missing']){
 await route(path);assert.equal(d.querySelectorAll('h1').length,1);assert.ok(text().includes('Signed in as Demo Field Officer (simulated)'));assert.ok(text().includes('Shared-phone notice:'));assert.ok(text().includes('sign-out never silently deletes or exposes unsynced drafts'));
 for(const el of d.querySelectorAll('input,select,textarea'))assert.ok(el.labels.length,'unlabeled '+el.id);
}
await route('/field/new');
for(const id of ['field-project','field-pillar','field-type','field-date','field-location','field-hours','field-photos','field-note','field-recorder','field-review-status'])assert.ok(field(id),id);
assert.equal(field('field-photos').disabled,true);assert.ok(field('field-location').value.includes('never reads your real location'));assert.equal(field('field-recorder').readOnly,true);assert.equal(field('field-review-status').readOnly,true);
await click(button('Push to Queue'));assert.equal(d.activeElement,d.querySelector('.error-summary'));assert.equal(d.querySelectorAll('.error-summary li').length,2);
await set(field('field-project'),'Fictional business C');await set(field('field-pillar'),'Job creation');await set(field('field-type'),'business metrics');await click(button('Push to Queue'));assert.equal(d.querySelectorAll('.error-summary li').length,5);
await set(field('field-employees'),'-1');await set(field('field-hours'),'2.5');await set(field('field-monthlyRevenue'),'100');await click(button('Push to Queue'));assert.ok(d.querySelector('.error-summary').textContent.includes('whole number'));
await set(field('field-employees'),'3');await set(field('field-currency'),'SBD');await set(field('field-period'),'2026-11');await set(field('field-note'),'Fictional business note');
await route('/field');await route('/field/new');assert.equal(field('field-note').value,'Fictional business note');
await click(button('Push to Queue'));assert.equal(w.location.hash,'#/field');assert.equal(cards().length,5);assert.ok(text().includes('Saved on this phone (simulated — nothing is stored)'));const businessId=cards().at(-1).querySelector('.field-record-id').textContent;assert.match(businessId,/FIELD-[0-9a-f-]{36}/);assert.ok(cards().at(-1).textContent.includes('SBD / 2026-11'));
await route('/field/queue');assert.equal(cards().length,2);await click(labeled('Simulated network:'));await click(button('Send queued records'));assert.ok(text().includes('Waiting for connection'));assert.ok(cards().every(card=>card.textContent.includes('Queued (simulated)')));
await click(labeled('Simulated network:'));await click(labeled('Simulate a failed send'));await click(button('Send queued records'));assert.ok(cards().every(card=>card.textContent.includes('Syncing (simulated)')));await waitSend();assert.ok(cards().every(card=>card.textContent.includes('Failed (simulated)')));assert.equal(d.querySelectorAll('button[aria-label^="Retry"]').length,2);
await click(labeled('Simulate a failed send'));await click(d.querySelector(`button[aria-label="Retry ${businessId} (simulated)"]`));assert.equal(d.activeElement,d.querySelector('.field-notice'));await waitSend();assert.equal(cards().length,1);await click(button('Send queued records'));await waitSend();assert.equal(cards().length,0);
await route('/admin/field-review');let business=[...d.querySelectorAll('.admin-panel')].find(el=>el.querySelector('h2')?.textContent.includes(businessId));assert.ok(business);assert.ok(business.querySelector('.status-badge').textContent.includes('Review: Pending'));await click(button('Approve entry (demo)',business));assert.ok(business.querySelector('.status-badge').textContent.includes('Review: Approved'));
console.log('PASS business metrics/currency/month, error summary/inline, in-memory drafts, queued ID, offline hold, syncing/failure/retry and pending staff approval.');
await route('/field/new');await set(field('field-project'),'Fictional project A');await set(field('field-pillar'),'Education');await set(field('field-type'),'story');assert.equal(field('field-employees'),null);assert.equal(field('field-currency'),null);
await click(button('Push to Queue'));assert.equal(d.querySelectorAll('.error-summary li').length,2);await set(field('person-first'),'Fictional person A');await click(field('consent-first'));await click(button('Add another person'));assert.ok(d.activeElement.id.startsWith('person-'));await click(button('Push to Queue'));assert.equal(d.querySelectorAll('.error-summary li').length,2);await click(button('Remove person 2'));assert.equal(d.activeElement,field('person-first'));await click(button('Add another person'));await click(button('Add another person'));await click(button('Remove person 2'));await click(button('Remove person 2'));assert.equal(d.activeElement,field('person-first'));
await click(labeled('This fictional person is a minor'));await click(button('Push to Queue'));assert.ok(d.querySelector('.error-summary').textContent.includes('guardian consent'));await click(field('guardian-first'));await click(button('Push to Queue'));assert.equal(w.location.hash,'#/field');const storyId=cards().at(-1).querySelector('.field-record-id').textContent;assert.notEqual(storyId,businessId);
await route('/field/queue');await click(button('Send queued records'));await waitSend();await route('/admin/field-review');const story=[...d.querySelectorAll('.admin-panel')].find(el=>el.querySelector('h2')?.textContent.includes(storyId));assert.ok(story.textContent.includes('guardian consent'));await click(button('Reject entry (demo)',story));assert.ok(story.querySelector('.status-badge').textContent.includes('Review: Rejected'));
await route('/field/new');await set(field('field-project'),'Fictional project A');await set(field('field-pillar'),'Education');await set(field('field-type'),'people served');await set(field('field-peopleServed'),'1.5');await click(button('Push to Queue'));assert.ok(d.querySelector('.error-summary').textContent.includes('whole number'));await set(field('field-peopleServed'),'0');await click(button('Push to Queue'));assert.equal(w.location.hash,'#/field');
await route('/field/new');await set(field('field-project'),'Fictional project A');await set(field('field-pillar'),'Education');await click(button('Push to Queue'));assert.equal(w.location.hash,'#/field');
console.log('PASS story requires every name/consent, optional minor guardian gate, add/remove focus, conditional metrics, zero counts, visit hours optional, staff rejection.');
await route('/field/queue');await click(button('Send queued records'));await click(labeled('Simulated network:'));await waitSend();assert.ok(cards().every(card=>card.textContent.includes('Queued (simulated)')));await click(labeled('Simulated network:'));await click(button('Send queued records'));await click(button('Reset demo'));await waitSend();assert.equal(cards().length,1);assert.ok(cards()[0].textContent.includes('Queued (simulated)'));assert.equal(d.querySelector('.field-notice').textContent,'');assert.equal(labeled('Simulate a failed send').checked,false);assert.equal(labeled('Simulated network:').checked,true);
await route('/field/new');assert.equal(field('field-project').value,'');assert.equal(field('field-note').value,'');await route('/field');assert.equal(cards().length,4);assert.equal(new Set(cards().map(card=>card.querySelector('.field-record-id').textContent)).size,4);
assert.equal(calls.length,0);console.log('PASS disconnect during send, Reset cancels active timer and restores all fixtures/inputs/toggles; no duplicate records or network/storage calls.');
console.log('LIMIT: DOM simulation only; browser widths, native keyboard, screen reader and actual transfer/timing are not tested.');w.close();
