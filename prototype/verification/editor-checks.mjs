// End-to-end DOM simulation of the local editor contract; pointer geometry is browser-checked.
import assert from 'node:assert/strict';
import { displayedSection, initialEditor } from '../src/editor/model.ts';
import { createRequire } from 'node:module';
import { readFileSync,readdirSync } from 'node:fs';
const {JSDOM}=createRequire(import.meta.url)('jsdom');
const asset=readdirSync('prototype/dist/assets').find(name=>name.endsWith('.js'));
const dom=new JSDOM('<div id="root"></div>',{url:'http://localhost/#/admin/content',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window,d=w.document;w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
w.matchMedia ??= media => ({ media, matches: false }); // jsdom has no CSS media queries.
w.fetch=()=>{throw Error('No network permitted');};
for(const key of ['localStorage','sessionStorage','indexedDB'])Object.defineProperty(w,key,{get(){throw Error('No persistence permitted');}});
w.eval(readFileSync(`prototype/dist/assets/${asset}`,'utf8'));
const settle=()=>new Promise(r=>setTimeout(r,30));
const button=(name)=>[...d.querySelectorAll('button')].find(el=>el.textContent.trim()===name);
const field=(name)=>[...d.querySelectorAll('input,select,textarea')].find(el=>[...el.labels||[]].some(l=>l.textContent.startsWith(name)));
const outline=()=>[...d.querySelectorAll('.section-outline button')].map(b=>b.textContent.trim().replace(/^[◈⠿]/,''));
async function click(el){assert.ok(el);assert.ok(!el.disabled,el.textContent);el.click();await settle();}
async function route(hash){w.location.hash=hash;await settle();}
async function set(name,value){const el=field(name);assert.ok(el,name);const proto=el.tagName==='SELECT'?w.HTMLSelectElement.prototype:el.tagName==='TEXTAREA'?w.HTMLTextAreaElement.prototype:w.HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,value);el.dispatchEvent(new w.Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));await settle();}
await settle();
assert.ok(button('Move down').disabled);assert.ok(button('Remove section').disabled);
await set('Headline draft','Synthetic editor headline');assert.ok(button('Publish (demo)').disabled);
await route('/');assert.equal(d.querySelector('h1').textContent,'Rising Together, Caring Forever');
await route('/admin/content');assert.equal(field('Headline draft').value,'Synthetic editor headline');
await click(button('Undo'));assert.equal(field('Headline draft').value,'Rising Together, Caring Forever');
await click(button('Redo'));assert.equal(field('Headline draft').value,'Synthetic editor headline');
await click(button('Save draft'));await route('/');assert.equal(d.querySelector('h1').textContent,'Rising Together, Caring Forever');
await route('/admin/content');await click(button('Publish (demo)'));await route('/');assert.equal(d.querySelector('h1').textContent,'Synthetic editor headline');
console.log('PASS drafts survive navigation, stay unpublished until save/publish, undo/redo and hero protection.');
await route('/admin/content');const originalSections=outline().length;await click(button('+ Add section'));await click(button('Call to action +'));
await set('Heading','Synthetic invitation');await set('Button label','Explore volunteering');await set('Button destination','#/volunteer');
const added=outline()[1];assert.ok(added.includes('Call to action'));
await click(button('Move down'));assert.equal(outline()[2],added);
await click(button('Move up'));assert.equal(outline()[1],added);
await click(button('Duplicate'));assert.equal(outline().length,originalSections+2);
await click(button('Remove section'));assert.equal(outline().length,originalSections+1);
await click(button('Undo'));assert.equal(outline().length,originalSections+2);
await click(button('Redo'));assert.equal(outline().length,originalSections+1);
await click(button('Hide section'));await click(button('Save draft'));await click(button('Publish (demo)'));
await route('/');assert.ok(!d.querySelector('.cms-added'));
await route('/admin/content');await click([...d.querySelectorAll('.section-outline button')].find(b=>b.textContent.includes('Call to action')));await click(button('Show section'));
await set('Color theme','blue');await set('Section spacing','compact');
await click(button('Save draft'));await click(button('Publish (demo)'));await route('/');
const cta=d.querySelector('.cms-added');assert.ok(cta.textContent.includes('Synthetic invitation'));assert.equal(cta.querySelector('a').hash,'#/volunteer');assert.ok(cta.parentElement.classList.contains('cms-tone-blue'));
console.log('PASS add/reorder/duplicate/remove, undo deletion, hide/show and styled CTA publication.');
await route('/admin/content');await set('Headline draft','');assert.ok(button('Save draft').disabled);assert.ok(button('Publish (demo)').disabled);assert.ok(d.querySelector('.editor-validation').textContent.includes('add a heading'));
await click(button('Undo'));await click(button('Restore revision 1 to draft'));await click(button('Save draft'));await click(button('Publish (demo)'));await route('/');assert.equal(d.querySelector('h1').textContent,'Rising Together, Caring Forever');assert.equal(d.querySelectorAll('.cms-added').length,0);
console.log('PASS empty-heading validation and whole-page revision restore with no automatic publication.');
await route('/admin/content');await set('Page','donor');await set('Heading','Synthetic donor heading');
await click(d.querySelector('button[aria-label="Use Marovo Lagoon"]'));await click(button('Save draft'));await click(button('Publish (demo)'));await route('/work-with-us');assert.equal(d.querySelector('h1').textContent,'Synthetic donor heading');assert.ok(d.querySelector('.journey-hero-photo img').src.includes('palm-island'));assert.ok(d.querySelector('.journey-hero-photo').textContent.includes('Xplore Dive'));
await route('/volunteer');assert.ok(d.querySelector('h1').textContent.includes('Your time.'));await route('/');assert.equal(d.querySelector('h1').textContent,'Rising Together, Caring Forever');
console.log('PASS donor page isolation, real image swap and locked credit; other public pages remain unchanged.');
await route('/admin/content');await set('View as','Viewer');assert.equal(d.querySelectorAll('.admin-workspace button:not(:disabled):not([data-view-only]):not([data-view-only] button)').length,0);assert.ok(field('Headline draft').readOnly);
await set('View as','Editor');await set('Headline draft','<img src=x onerror=alert(1)>');await click(button('Save draft'));await click(button('Publish (demo)'));await route('/');assert.equal(d.querySelector('h1').textContent,'<img src=x onerror=alert(1)>');assert.equal(d.querySelectorAll('h1 img').length,0);
await route('/admin/content');await click(button('Reset demo'));assert.equal(field('Headline draft').value,'Rising Together, Caring Forever');assert.equal(outline().length,originalSections);await route('/work-with-us');assert.ok(d.querySelector('h1').textContent.includes('Help families'));
console.log('PASS Viewer read-only, Editor publication, literal text rendering, Reset across all pages and no storage/network calls.');

const priorities = initialEditor().donor.draft.sections.find(section => section.slot === 'priorities');
const legacy = { ...priorities, title: 'Three connected\npriorities.', body: 'Each one helps families stand on their own.' };
assert.deepEqual(displayedSection(legacy), priorities);
const elements = { 'work-paths-heading': { text: 'Earlier canvas edit' } };
assert.equal(displayedSection({ ...legacy, elements }).title, 'Earlier canvas edit');
assert.equal(displayedSection({ ...legacy, elements, title: 'Later inspector edit' }).title, 'Later inspector edit');
assert.equal(displayedSection({ ...legacy, title: undefined }).title, undefined);

// JSDOM does not load srcDoc. Trigger the normal iframe preparation before
// exercising the preview, the inspector and visitor view in the same session.
await route('/admin/content');
const frame = d.querySelector('iframe[title="Website preview"]');
frame.contentWindow.scrollTo = () => {};
frame.dispatchEvent(new w.Event('load'));
await settle();
const canvas = frame.contentDocument;
const target = id => canvas.querySelector(`[data-edit-id="${id}"]`);
async function edit(id, expected, next) {
  await click(target(id));
  assert.equal(field('Element text')?.value, expected, id);
  await set('Element text', next);
  assert.ok(target(id).textContent.includes(next), id);
}
await edit('accountability-kicker', 'Results and accountability', 'A synthetic masthead');
assert.equal(canvas.querySelector('h1').textContent, 'Rising Together, Caring Forever');
const question = target('faq-about-question');
await click(question.querySelector('summary [aria-hidden]'));
assert.equal(question.open, false, 'The icon selects the whole FAQ without opening it');
assert.equal(field('Element text').value, 'What is SR&C?');
assert.equal(field('Answer text').value, question.querySelector('p').textContent);
await set('Answer text', 'A synthetic answer');
assert.equal(question.querySelector('p').textContent, 'A synthetic answer');
await edit('social-heading', 'Follow along', 'Follow the work');
await edit('social-instagram-action', 'Instagram', 'Photo updates');
assert.equal(canvas.querySelector('.social-demo[open]'), null);
await edit('donate-action', 'Donate', 'Support a family');
assert.equal(target('donate-action').getAttribute('href'), '#/work-with-us');
assert.equal(target('donate-action').querySelector('[aria-hidden="true"]').textContent, '→');
await click(target('field-image'));
assert.equal(canvas.querySelector('.canvas-transform'), null, 'Choosing a photo must not start a drag');
await set('Page', 'donor');
await edit('choose-path-action', 'Choose your path', 'Show the options');
assert.equal(target('choose-path-action').tagName, 'BUTTON');
assert.equal(target('choose-path-action').querySelector('[aria-hidden="true"]').textContent, '↓');
await edit('work-paths-heading', 'Three ways to work with SR&C.', 'Three partnerships');
assert.equal(field('Heading'), undefined, 'Only one copy of the selected heading should be editable');
await click(button('Section'));
assert.equal(field('Heading').value, 'Three partnerships');
await set('Supporting text', 'A synthetic introduction');
assert.equal(target('work-paths-description').textContent, 'A synthetic introduction');
await edit('work-path-donor-extra', 'Representing an institutional funder?', 'For institutions');
assert.equal(target('work-path-donor-extra').getAttribute('href'), '#/inquiry?type=funder');
for (const [page, id] of [['about','about-accountability-action'], ['university','university-inquiry-action'],
  ['businesses','business-inquiry-action'], ['mission-video','mission-about-action'],
  ['education','pillar-education-support'], ['needs','pillar-basic-needs-support'], ['jobs','pillar-job-creation-support']]) {
  await set('Page', page);
  const action = target(id);
  assert.ok(action?.getAttribute('href'), id);
  await click(action);
  assert.equal(field('Link destination')?.value, action.getAttribute('href'));
  assert.equal(canvas.querySelector('.story-results [data-edit-id], .sample-note [data-edit-id], .needed [data-edit-id]'), null);
  if (!['businesses','university'].includes(page)) assert.equal(target('field-image').dataset.editKind, 'image');
}
await set('Page','contact');
await edit('contact-volunteer-action','Open the inquiry form','Introduce yourself');
assert.equal(target('contact-volunteer-action').closest('a').getAttribute('href'), '#/inquiry?type=volunteer%2Fmentor');
await click(button('Save draft'));
await click(button('Publish (demo)'));
await route('/contact');
assert.equal(d.querySelector('[data-edit-id="contact-volunteer-action"]').textContent, 'Introduce yourself ↗');
assert.equal(d.querySelector('[data-edit-id="contact-donor-action"]').textContent, 'Open the inquiry form ↗');
console.log('PASS canvas label editing, fixed arrows, in-page action, image selection, field bindings, static-page links and independent contact cards.');
console.log('LIMIT: prototype state guards are not server authorization; browser test covers iframe selection/rendering.');w.close();
