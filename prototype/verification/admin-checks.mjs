// Slice-2 regression adapted for the explicit A9 Update action and one combined history event.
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
const routes=['/admin','/admin/home','/admin/inquiries','/admin/inquiries/INQ-B','/admin/field-review','/admin/content','/admin/consent','/admin/email','/admin/employees','/admin/dashboard','/admin/settings','/admin/missing'];
for(const path of routes){await route(path);assert.equal(d.querySelectorAll('h1').length,1);const nav = d.querySelector('nav[aria-label="Admin navigation"]');
  assert.equal(nav.querySelectorAll('a').length, 9);
  assert.equal(nav.querySelector('a[href="#/admin/startups"]'), null, 'The offline demo has no signed-in Admin or Editor. The connected browser check covers Startups.');
  for(const c of d.querySelectorAll('input,select,textarea'))assert.ok(c.labels.length);for(const table of d.querySelectorAll('table')){assert.ok(table.caption);assert.ok(table.querySelector('th[scope="col"]'));}assert.ok(text().includes('Illustration only — not access control.'));}
assert.ok(text().includes('Page not found'));assert.equal(d.querySelectorAll('input[type="password"]').length,0);
await route('/admin');await click(button('Enter staff demo'));assert.equal(w.location.hash,'#/admin/home');
console.log('PASS routes/sidebar, semantic tables and controls, 404, route heading focus, entry button.');
const count=label=>panel(label).querySelector('.admin-count').textContent;
assert.equal(count('New donor / funder inquiries'),'2 demo data');assert.equal(count('Overdue inquiries'),'2 demo data');
await click([...d.querySelectorAll('a')].find(a=>a.textContent==='New donor / funder inquiries'));assert.equal(d.querySelectorAll('tbody tr').length,2);
await route('/admin/inquiries/INQ-B');assert.ok(text().includes('Repeat contact:'));assert.ok(text().includes('Overdue'));
const originalSubmission=d.querySelector('details.inquiry-original');
assert.ok(originalSubmission.open);
assert.ok(originalSubmission.compareDocumentPosition(labeled('Status')) & w.Node.DOCUMENT_POSITION_FOLLOWING);
await set(labeled('Status'),'Contacted');await set(labeled('Owner'),'Demo Editor');await click(button('Update status and owner')); 
await set(labeled('New note'),'Synthetic follow-up note');await click(button('Add note (demo)'));assert.ok(text().includes('Synthetic follow-up note'));
await set(labeled('Additional contact name'),'Extra fictional contact');await set(labeled('Additional contact email'),'additional@example.com');await set(labeled('Additional contact phone'),'demo-only');await click(button('Add contact (demo)'));assert.ok(text().includes('Additional contact added'));
await click(button('Accept suggestion (demo)'));assert.ok(text().includes('Demo triage accepted'));
await set(labeled('Override type'),'business');await set(labeled('Override likely value'),'High');await set(labeled('Override rationale'),'Staff demo override rationale');await click(button('Override suggestion (demo)'));assert.ok(text().includes('Demo triage overridden'));assert.ok(text().includes('Recorded triage: Business or NGO partner, Education, High'));
await set(labeled('Reply draft'),'Fictional approved reply');await click(button('Approve reply (demo — nothing is sent)'));assert.ok(text().includes('Overdue cleared'));assert.equal([...d.querySelectorAll('.status-badge')].filter(e=>e.textContent==='Overdue').length,0);
assert.ok(panel('Status and audit history').querySelectorAll('time').length>=7);
await route('/admin/home');assert.equal(count('New donor / funder inquiries'),'1 demo data');assert.equal(count('Overdue inquiries'),'1 demo data');
console.log('PASS computed metrics, filtered links, normalized repeat contact, status/owner/notes/contact/triage/reply histories and overdue cleared.');
await route('/admin/inquiries');assert.ok(text().includes('Possible spam'));assert.ok(button('Export CSV').disabled);
const replyColumn=[...d.querySelectorAll('th')].findIndex(cell=>cell.textContent==='Replied');
assert.ok(replyColumn>=0);
const demoRows=[...d.querySelectorAll('tbody tr')];
const repliedCell=demoRows.find(row=>row.cells[0].textContent==='INQ-B').cells[replyColumn];
assert.match(repliedCell.textContent,/^Yes/);
assert.ok(repliedCell.querySelector('time').dateTime);
assert.ok(demoRows.some(row=>row.cells[replyColumn].textContent==='No'));
await set(labeled('Filter by type'),'funder');assert.equal(d.querySelectorAll('tbody tr').length,1);
await set(labeled('Filter by status'),'Closed');assert.equal(d.querySelectorAll('tbody tr').length,0);assert.ok(text().includes('No inquiries match'));
await set(labeled('Filter by status'),'');await set(labeled('Filter by type'),'');await set(labeled('Filter by pillar'),'Job creation');assert.equal(d.querySelectorAll('tbody tr').length,0);await set(labeled('Filter by pillar'),'');
await set(labeled('Filter by owner'),'Demo Editor');assert.equal(d.querySelectorAll('tbody tr').length,1);await set(labeled('Filter by owner'),'');await set(labeled('View as'),'Editor');assert.equal(button('Export CSV'),undefined);assert.ok(text().includes('Editor cannot export'));
await set(labeled('View as'),'Viewer');await route('/admin/inquiries/INQ-B');assert.ok(panel('Receipt and reply'));assert.ok(panel('Receipt and reply').querySelectorAll('dt').length === 3);assert.ok(!text().includes('REPEAT@'));assert.ok(!text().includes('additional@example.com'));assert.equal(d.querySelector('.inquiry-original'),null);assert.equal(button('Add note (demo)'),undefined);assert.equal(labeled('Status'),undefined);assert.equal(labeled('Reply draft'),undefined);
for(const path of ['/admin/field-review','/admin/content','/admin/consent']){await route(path);assert.equal(d.querySelectorAll('.admin-workspace button:not(:disabled):not([data-view-only]):not([data-view-only] button)').length,0);}
await route('/admin/settings');assert.ok(labeled('Enable proposed mentorship').disabled);await set(labeled('View as'),'Admin');
console.log('PASS illustrative Admin/Editor/Viewer controls and narrow Viewer receipt and reply details; Viewer has no editing actions.');
await route('/admin/field-review');assert.ok(button('Approve entry (demo)').disabled);await click(button('Use phone version (demo)'));assert.ok(text().includes('Preserved conflict versions'));assert.ok(text().includes('follow-up was scheduled.'));await click(button('Approve entry (demo)'));
const approved=panel('FIELD-A · Fictional project A');await set(approved.querySelector('textarea'),'Proposed revision note');await click(button('Propose edit (demo)',approved));assert.ok(panel('FIELD-A · Fictional project A').textContent.includes('Pending revision'));assert.ok(panel('FIELD-A · Fictional project A').textContent.includes('visit needs follow-up.'));await click(button('Reject entry (demo)',panel('FIELD-A · Fictional project A')));assert.ok(text().includes('Pending revision rejected; approved version retained'));
await set(panel('FIELD-A · Fictional project A').querySelector('textarea'),'Approved replacement note');await click(button('Propose edit (demo)',panel('FIELD-A · Fictional project A')));await click(button('Approve entry (demo)',panel('FIELD-A · Fictional project A')));assert.ok(panel('FIELD-A · Fictional project A').textContent.includes('Approved replacement note'));
console.log('PASS conflict comparison/explicit choice/archive, approve/reject, pending revision preserves approved version until review.');
await route('/admin/content');await set(labeled('Headline draft'),'Synthetic headline for testing');await route('/');assert.equal(d.querySelector('h1').textContent,'Rising Together, Caring Forever');await route('/admin/content');await click(button('Save draft'));await route('/');assert.equal(d.querySelector('h1').textContent,'Rising Together, Caring Forever');await route('/admin/content');await click(button('Publish (demo)'));await route('/');assert.equal(d.querySelector('h1').textContent,'Synthetic headline for testing');
await route('/admin/consent');assert.ok(text().includes('cannot be published: minor missing guardian consent'));await click(button('Withdraw consent (demo)'));await click(button('Confirm withdrawal (demo)'));assert.ok(text().includes('hidden from public pages (demo)'));
await route('/admin/content');await click(button('Restore revision 1 to draft'));await click(button('Save draft'));await click(button('Publish (demo)'));await route('/admin/consent');assert.ok(text().includes('Withdrawn'));
await route('/admin/settings');await click(labeled('Enable proposed mentorship'));await route('/mentorship');assert.ok(text().includes('Mentoring is part of SR&C’s education work'));await route('/admin/settings');await click(labeled('Enable proposed mentorship'));await route('/mentorship');assert.ok(text().includes('Volunteer and mentor roles'));
console.log('PASS private drafts, save/publish/Home, restore-to-draft, withdrawn consent retained, minor flag, mentorship on/off.');
await route('/inquiry?type=donor');await click(button('Autofill the entry'));await click(d.getElementById('consent'));await click(button('Preview demo confirmation'));await route('/admin/home');assert.equal(count('New donor / funder inquiries'),'2 demo data');await route('/admin/inquiries');const sessionLink=[...d.querySelectorAll('tbody a')].find(a=>a.textContent.startsWith('INQ-SESSION'));await click(sessionLink);assert.ok(text().includes('Demo Person (fictional)'));assert.ok(text().includes('demo.person@example.com'));assert.ok(text().includes('[Demo] How can I donate toward school supplies?'));
await click(button('Reset demo'));assert.ok(text().includes('Inquiry not found'));await route('/admin/home');assert.equal(count('New donor / funder inquiries'),'2 demo data');assert.equal(count('Overdue inquiries'),'2 demo data');await route('/admin/consent');assert.ok(!text().includes('hidden from public pages (demo)'));await route('/');assert.equal(d.querySelector('h1').textContent,'Rising Together, Caring Forever');
assert.deepEqual(calls.filter(args=>!(typeof args[0]==='string'&&args[0]==='/api/v1/session'&&(args[1]?.method??'GET')==='GET')),[]);console.log('PASS public submission bridge with full original fields, shared counts, reset restores fixtures/content/consent; no network/storage calls in exercised DOM flows.');
console.log('LIMIT: jsdom is not browser rendering, manual keyboard, Lighthouse or real-device evidence.');w.close();
