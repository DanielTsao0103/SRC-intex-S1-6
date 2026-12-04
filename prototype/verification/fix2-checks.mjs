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
await route('/inquiry?type=university');await click(button('Reset demo'));assert.ok(d.querySelector('.reset-notice').textContent.includes('Demo reset'));
await route('/privacy');assert.equal(d.querySelector('.reset-notice').textContent,'');const privacyDisclosure = [...d.querySelectorAll('main p')].find(p => p.textContent.startsWith('Staff demo connection:'));
assert.ok(privacyDisclosure, 'Privacy disclosure remains in main content');
assert.ok(privacyDisclosure.textContent.includes('Use fictional inputs only; nothing is sent or durably saved.'));
assert.ok(d.querySelector('h1').compareDocumentPosition(privacyDisclosure) & w.Node.DOCUMENT_POSITION_FOLLOWING, 'Disclosure follows page heading');
await route('/admin/inquiries/INQ-A');
const historyCount=()=>panel('Status and audit history').querySelectorAll('li').length;
const before=historyCount();await set(labeled('Status'),'Contacted');await set(labeled('Status'),'Closed');await set(labeled('Owner'),'Demo Editor');assert.equal(historyCount(),before);button('Update status and owner').focus();await click(button('Update status and owner'));assert.equal(historyCount(),before+1);assert.equal(d.activeElement,d.querySelector('.admin-notice'));
await route('/admin/field-review');
async function action(label){const b=button(label);b.focus();await click(b);assert.notEqual(d.activeElement,d.body,label);assert.ok(['H2','P'].includes(d.activeElement.tagName),label);}
await action('Use phone version (demo)');await action('Approve entry (demo)');await action('Propose edit (demo)');await action('Reject entry (demo)');await action('Propose edit (demo)');await action('Approve entry (demo)');
await click(button('Reset demo'));await route('/admin/field-review?status=pending');await action('Use staff version (demo)');await action('Reject entry (demo)');assert.equal(d.activeElement.getAttribute('role'),'status');assert.ok(d.activeElement.textContent.includes('FIELD-A'));
await route('/admin/consent');await action('Withdraw consent (demo)');await action('Cancel withdrawal');await action('Withdraw consent (demo)');await action('Confirm withdrawal (demo)');
const nav=button('Staff navigation');assert.equal(nav.getAttribute('aria-expanded'),'false');await click(nav);assert.equal(nav.getAttribute('aria-expanded'),'true');await click(nav);assert.equal(nav.getAttribute('aria-expanded'),'false');
assert.equal(calls.length,0);console.log('PASS fix2: prefilled Reset notice and ordinary navigation; privacy disclosure in main after h1; deliberate Update history; all conflict/review/revision/filtered removal and consent focus; nav disclosure state; zero network.');
w.close();
