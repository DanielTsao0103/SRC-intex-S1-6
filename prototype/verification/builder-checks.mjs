// Independent negative-path checks against source contracts and the built public application.
// Run from the repository root after `npm --prefix prototype run build`.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(resolve('prototype/package.json'));
const { build } = require('esbuild');
const temporary = mkdtempSync(join(tmpdir(), 'src-builder-qa-'));
const sourceBundle = join(temporary, 'contracts.mjs');
await build({ stdin: { contents: "export * from './src/editor/actions'; export * from './src/editor/model'; export * from './src/demo/state';", resolveDir: resolve('prototype'), loader: 'ts' }, outfile: sourceBundle, bundle: true, platform: 'node', format: 'esm', logLevel: 'silent' });
const api = await import(pathToFileURL(sourceBundle).href);
const clone = value => structuredClone(value);
const page = id => api.getDemoState().editor[id];
const changeTitle = (id, title) => api.changePage(id, doc => ({ ...doc, sections: doc.sections.map((section, index) => index ? section : { ...section, title }) }));
const publish = id => { api.savePage(id); api.publishPage(id); };
const command = value => api.applyAutomation({ expectedVersion: api.draftVersion(), ...value });

try {
  assert.equal(Object.keys(api.getDemoState().editor).length, 15);
  for (const item of Object.values(api.getDemoState().editor)) assert.deepEqual(api.validatePage(item.draft), [], item.id);
  const initial = api.exportDrafts();
  const mutations = [
    v => { v.pages.home.document.sections = null; },
    v => { v.pages.home.document.sections[0] = null; },
    v => { v.pages.home.document.sections[0].fields = 'title'; },
    v => { v.pages.home.document.sections[0].fields = []; },
    v => { v.pages.home.document.sections[0].slot = 'unregistered'; },
    v => { v.pages.home.document.sections[0].kind = 'script'; },
    v => { v.pages.home.document.sections[0].title = {}; },
    v => { v.pages.home.document.sections[0].id = '__proto__'; },
    v => { v.pages.home.document.sections[1].id = 'hero'; },
    v => { v.pages.home.document.sections[1].hidden = true; v.pages.home.document.sections[1].image = 'unapproved'; },
    v => { v.pages.home.document.sections[1].hidden = true; v.pages.home.document.sections[1].href = 'javascript:alert(1)'; },
    v => { v.pages.home.document.sections[0].elements = JSON.parse('{"constructor":{"text":"bad"}}'); },
    v => { v.pages.home.document.sections[0].elements = { sample: { href: 'data:text/html,hello' } }; },
    v => { v.pages.home.document.sections[0].responsive = { mobile: { headingSize: Infinity } }; },
    v => { v.pages.home.document.sections[0].responsive = { desktop: { paddingTop: -1 } }; },
    v => { v.pages.home.document.sections[0].responsive = { desktop: { constructor: 10 } }; },
    v => { v.pages.home.document.sections[0].responsive = { smartwatch: { headingSize: 24 } }; },
    v => { v.pages.home.document.meta = { label: 'x', slug: '/admin', archived: false }; },
    v => { v.pages.home.document.meta.slug = '/another-home'; },
    v => { v.pages.home.document.meta.archived = true; },
    v => { v.pages.home.document.template = 'donor'; },
    v => { v.pages.home.custom = true; },
    v => { v.pages.home.document.meta.slug = '/about'; },
    v => { v.pages.toString = v.pages.home; },
    v => { v.site.actionHref = 'https://'; },
    v => { v.site.navigation[0].href = 'https://example.org/\u0000'; },
    v => { v.site.navigation[0].href = 'https://user:secret@example.org'; },
    v => { v.site.style = 'position:fixed'; },
    v => { v.schema = 99; },
  ];
  for (const [index, mutation] of mutations.entries()) {
    const invalid = clone(initial); mutation(invalid);
    const before = api.getDemoState();
    assert.equal(api.importDrafts(invalid).ok, false, `Malformed backup case ${index}`);
    assert.equal(api.getDemoState(), before, `Rejected backup case ${index} mutated state`);
  }
  for (const invalid of [null, [], 3, {}, { schema: 1 }, { schema: 1, site: initial.site, pages: { home: [] } }]) {
    assert.equal(api.importDrafts(invalid).ok, false);
  }
  console.log(`PASS ${mutations.length + 6} malformed backups reject atomically, including hidden content, schema, slots, URLs and reserved identifiers.`);

  const accepted = clone(initial); accepted.pages.home.document.sections[0].title = 'A careful imported draft';
  assert.equal(api.importDrafts(accepted).ok, true);
  assert.equal(page('home').published.sections[0].title, initial.pages.home.document.sections[0].title);
  accepted.pages.home.document.sections[0].title = 'Caller mutation';
  assert.equal(page('home').draft.sections[0].title, 'A careful imported draft');
  const snapshot = api.exportDrafts(); snapshot.pages.home.document.sections[0].title = 'Export mutation';
  assert.equal(page('home').draft.sections[0].title, 'A careful imported draft');
  api.travelPage('home', 'undo'); assert.equal(page('home').draft.sections[0].title, initial.pages.home.document.sections[0].title);
  api.travelPage('home', 'redo'); assert.equal(page('home').draft.sections[0].title, 'A careful imported draft');
  assert.equal('inquiries' in api.automationSnapshot(), false);
  assert.equal('fieldEntries' in api.exportDrafts(), false);
  console.log('PASS import/export copies cannot mutate published revisions or caller-owned snapshots; imports support undo/redo and exclude staff records.');

  api.resetDemoState();
  api.updateDemo(state => ({ ...state, editor: { ...state.editor,
    home: { ...state.editor.home, version: 4, linked: true },
    about: { ...state.editor.about, version: 7, linked: false },
  } }));
  assert.equal(api.createPage('Linked copy', '/linked-copy', 'home'), null);
  const firstCopy = api.createPage('First copy', '/first-copy', 'about');
  const secondCopy = api.createPage('Second copy', '/second-copy', firstCopy);
  assert.deepEqual(page(firstCopy).copySource, { id: 'about', version: 7 });
  assert.deepEqual(page(secondCopy).copySource, page(firstCopy).copySource);
  console.log('PASS linked pages stay read-only and nested copies retain their source through the first save.');

  api.resetDemoState();
  const created = api.createPage('Community learning', '/community-learning'); assert.ok(created);
  assert.equal(page(created).publishedRevision, 0);
  changeTitle(created, 'A new community chapter'); api.publishPage(created); assert.equal(page(created).publishedRevision, 0);
  publish(created); assert.equal(page(created).published.sections[0].title, 'A new community chapter');
  api.changePage(created, doc => ({ ...doc, meta: { ...doc.meta, slug: '/learning-together' } }));
  assert.equal(page(created).aliases?.length || 0, 0);
  assert.equal(page(created).published.meta.slug, '/community-learning');
  publish(created); assert.ok(page(created).aliases.includes('/community-learning'));
  assert.equal(api.createPage('Alias collision', '/community-learning'), null);
  const aliasConflict = api.exportDrafts();
  aliasConflict.pages['alias-collision'] = { custom: true, document: { ...clone(page(created).draft), meta: { label: 'Collision', slug: '/community-learning', archived: false } } };
  const beforeAliasImport = api.getDemoState(); assert.equal(api.importDrafts(aliasConflict).ok, false); assert.equal(api.getDemoState(), beforeAliasImport);
  const draftAddress = api.createPage('Unpublished address', '/draft-address'); assert.ok(draftAddress);
  api.changePage(draftAddress, doc => ({ ...doc, meta: { ...doc.meta, slug: '/first-public-address' } })); publish(draftAddress);
  assert.ok(!page(draftAddress).aliases.includes('/draft-address'));
  const duplicate = api.createPage('Copied story', '/copied-story', 'home'); assert.ok(duplicate);
  assert.equal(page(duplicate).publishedRevision, 0); assert.equal(page(duplicate).draft.template, 'home');
  changeTitle(duplicate, 'Copied headline'); assert.notEqual(page('home').draft.sections[0].title, 'Copied headline');
  assert.equal(api.createPage('Collision', '/about'), null);
  for (const slug of ['/admin', '/field', '/inquiry', '/mentorship', '/', '/bad/address', '/our-work',
    '/get-involved', '/staff', '/account', '/me', '/login', '/register']) {
    assert.equal(api.createPage('Reserved', slug), null, slug);
  }
  assert.equal(api.deletePage(created), false);
  api.changePage(created, doc => ({ ...doc, meta: { ...doc.meta, archived: true } }));
  assert.equal(page(created).published.meta.archived, false);
  publish(created); assert.equal(page(created).published.meta.archived, true);
  api.changePage(created, doc => ({ ...doc, meta: { ...doc.meta, archived: false } })); publish(created);
  assert.equal(page(created).published.meta.archived, false);
  assert.equal(api.deletePage('home'), false);
  assert.equal(api.deletePage(duplicate), true);
  const recoverable = api.exportDrafts();
  api.changePage(created, doc => ({ ...doc, meta: { ...doc.meta, archived: true } })); publish(created);
  assert.equal(api.deletePage(created), true); assert.equal(page(created), undefined);
  assert.equal(api.importDrafts(recoverable).ok, true); assert.equal(page(created).publishedRevision, 0);
  assert.equal(page(created).draft.sections[0].title, 'A new community chapter');
  assert.doesNotThrow(() => { api.travelPage('missing', 'undo'); api.savePage('constructor'); api.publishPage('missing'); });
  console.log('PASS page creation, duplicate isolation, reserved/duplicate addresses, save-before-publish, reversible archiving and live-page deletion guards.');

  api.resetDemoState();
  const stale = api.draftVersion();
  assert.equal(command({ operation: 'set_section', pageId: 'home', sectionId: 'hero', patch: { title: 'AI draft headline' } }).ok, true);
  assert.equal(page('home').published.sections[0].title, initial.pages.home.document.sections[0].title);
  assert.equal(api.applyAutomation({ expectedVersion: stale, operation: 'set_section', pageId: 'home', sectionId: 'hero', patch: { title: 'Stale overwrite' } }).ok, false);
  api.travelPage('home', 'undo'); assert.notEqual(api.draftVersion(), stale);
  api.resetDemoState(); assert.notEqual(api.draftVersion(), stale);
  assert.equal(api.applyAutomation({ expectedVersion: stale, operation: 'create_page', label: 'Stale', slug: '/stale' }).ok, false);
  for (const bad of [
    { operation: 'publish_page', pageId: 'home', sectionId: 'hero' },
    { operation: 'remove_section', pageId: 'home', sectionId: 'hero' },
    { operation: 'set_section', pageId: 'home', sectionId: 'hero', patch: { title: {} } },
    { operation: 'set_section', pageId: 'home', sectionId: 'hero', patch: { responsive: { mobile: { headingSize: NaN } } } },
    { operation: 'set_element', pageId: 'home', sectionId: 'hero', elementId: '__proto__', patch: { text: 'Bad' } },
    { operation: 'set_element', pageId: 'home', sectionId: 'hero', elementId: 'hero-action', patch: { href: 'javascript:alert(1)' } },
    { operation: 'set_site', patch: { html: '<script>bad</script>' } },
    { operation: 'add_section', pageId: 'home', index: 1, section: null },
    { operation: 'move_section', pageId: 'home', sectionId: 'intro', index: 0 },
  ]) {
    const before = api.getDemoState(); assert.equal(command(bad).ok, false, bad.operation); assert.equal(api.getDemoState(), before);
  }
  assert.equal(command({ operation: 'set_section', pageId: 'home', sectionId: 'hero', patch: { responsive: { desktop: { headingSize: 64 }, mobile: { headingSize: 32, align: 'center' } } } }).ok, true);
  assert.equal(page('home').draft.sections[0].responsive.desktop.headingSize, 64);
  assert.equal(page('home').published.sections[0].responsive, undefined);
  const globalBefore = clone(api.getDemoState().site.published);
  api.changeSite({ brand: 'Community prototype' }); assert.equal(api.publishSite(), false);
  assert.deepEqual(api.getDemoState().site.published, globalBefore);
  assert.equal(api.saveSite(), true); assert.deepEqual(api.getDemoState().site.published, globalBefore);
  assert.equal(api.publishSite(), true); assert.equal(api.getDemoState().site.published.brand, 'Community prototype');
  api.updateDemo(state => ({ ...state, role: 'Viewer' }));
  const viewerState = api.getDemoState();
  changeTitle('home', 'Viewer edit'); api.travelPage('home', 'undo'); api.savePage('home'); api.publishPage('home'); api.changeSite({ brand: 'Viewer' });
  assert.equal(api.createPage('Viewer', '/viewer'), null); assert.equal(api.importDrafts(initial).ok, false);
  assert.equal(api.saveSite(), false); assert.equal(api.publishSite(), false);
  assert.equal(command({ operation: 'set_site', patch: { brand: 'Viewer' } }).ok, false);
  assert.equal(api.getDemoState(), viewerState);
  api.resetDemoState(); assert.deepEqual(api.exportDrafts(), initial);
  console.log('PASS stale AI versions across edits/undo/reset, invalid commands, responsive draft isolation, global publication and Viewer mutation guards.');
} finally { rmSync(temporary, { recursive: true, force: true }); }

const { JSDOM } = createRequire(import.meta.url)('jsdom');
const asset = readdirSync('prototype/dist/assets').find(name => name.endsWith('.js'));
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/#/admin/content', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, d = w.document;
w.matchMedia ??= media => ({ media, matches: false }); // jsdom has no CSS media queries.
w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {};
// Preserve browser-realm objects: validation intentionally rejects custom prototypes.
w.structuredClone = value => w.JSON.parse(w.JSON.stringify(value));
w.fetch = () => { throw Error('Unexpected network: bridge must stay disconnected by default'); };
for (const key of ['localStorage', 'sessionStorage', 'indexedDB']) Object.defineProperty(w, key, { get() { throw Error('Unexpected persistence'); } });
const settle = () => new Promise(resolve => setTimeout(resolve, 30));
const button = name => [...d.querySelectorAll('button')].find(el => el.textContent.trim() === name);
const field = name => [...d.querySelectorAll('input,select,textarea')].find(el => el.getAttribute('aria-label') === name || [...el.labels || []].some(label => label.textContent.startsWith(name)));
async function click(element) { assert.ok(element, 'Control exists'); assert.ok(!element.disabled, element.textContent); element.click(); await settle(); }
async function route(hash) { w.location.hash = hash; await settle(); }
async function set(name, value) {
  const element = field(name); assert.ok(element, name);
  const prototype = element.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : element.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
  element.dispatchEvent(new w.Event(element.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); await settle();
}
try {
  w.eval(readFileSync(`prototype/dist/assets/${asset}`, 'utf8')); await settle();
  assert.equal(field('Page').options.length, 15);
  for (const address of ['/', '/about', '/work-with-us', '/volunteer', '/pillars/education', '/pillars/basic-needs', '/pillars/job-creation', '/businesses', '/impact', '/mission-video', '/privacy', '/contact']) {
    await route(address);
    assert.ok(d.querySelector('h1'), `${address} has a page heading`);
    assert.notEqual(d.querySelector('h1').textContent, 'Page not found', address);
  }
  await route('/admin/content');
  await set('New page name', 'Community learning'); await click(button('Create page'));
  const id = field('Page').value;
  await set('Heading', 'Learning with our community');
  await route('/community-learning'); assert.ok(!d.querySelector('main').textContent.includes('Learning with our community'));
  await route('/admin/content'); await set('Page', id); await click(button('Save draft'));
  await route('/community-learning'); assert.ok(!d.querySelector('main').textContent.includes('Learning with our community'));
  await route('/admin/content'); await set('Page', id); await click(button('Publish (demo)'));
  await route('/community-learning'); assert.equal(d.querySelector('h1').textContent, 'Learning with our community');
  await route('/admin/content'); await set('Link destination', '#/community-learning'); await click(button('Save website settings')); await click(button('Publish website settings'));
  await set('Page', id); await set('Page address', '/learning-together');
  await route('/community-learning'); assert.equal(d.querySelector('h1').textContent, 'Learning with our community');
  await route('/learning-together'); assert.ok(!d.querySelector('main').textContent.includes('Learning with our community'));
  await route('/admin/content'); await set('Page', id); await click(button('Save draft')); await click(button('Publish (demo)'));
  await route('/community-learning'); assert.equal(d.querySelector('h1').textContent, 'Learning with our community');
  assert.ok(d.querySelector('#public-navigation a[href="#/community-learning"]'));
  await route('/learning-together'); assert.equal(d.querySelector('h1').textContent, 'Learning with our community');
  await route('/admin/content'); await set('Page', id); await click(button('Archive page in draft'));
  await route('/learning-together'); assert.equal(d.querySelector('h1').textContent, 'Learning with our community');
  await route('/admin/content'); await set('Page', id); await click(button('Save draft')); await click(button('Publish (demo)'));
  await route('/learning-together'); assert.equal(d.querySelector('h1').textContent, 'Page unavailable');
  await route('/community-learning'); assert.equal(d.querySelector('h1').textContent, 'Page unavailable');
  assert.equal(d.querySelector('#public-navigation a[href="#/community-learning"]'), null);
  await route('/admin/content'); await set('Page', id); await click(button('Restore page to draft')); await click(button('Save draft')); await click(button('Publish (demo)'));
  await route('/learning-together'); assert.equal(d.querySelector('h1').textContent, 'Learning with our community');
  console.log('PASS built application hides new/renamed/archive drafts; publication preserves old live aliases and nav, blocks alias collisions and restores archived pages.');

  await route('/admin/content'); await set('Device preview', 'Android'); assert.equal(field('Preview width').value, '360');
  await set('Heading size', '30'); await click(button('Desktop')); assert.equal(field('Heading size').value, '');
  await set('Heading size', '70'); await click(button('Mobile')); assert.equal(field('Heading size').value, '30');
  await click(button('Reset mobile design')); assert.equal(field('Heading size').value, '');
  await click(button('Undo')); assert.equal(field('Heading size').value, '30');
  await set('Device preview', 'iPhone Plus'); assert.equal(field('Preview width').value, '430');
  field('Preview width').focus(); await set('Preview width', '5000'); field('Preview width').blur(); await settle(); assert.equal(field('Preview width').value, '1920');
  field('Preview width').focus(); await set('Preview width', '100'); field('Preview width').blur(); await settle(); assert.equal(field('Preview width').value, '280');
  await click(button('Save draft')); await click(button('Publish (demo)')); await route('/');
  const rules = d.querySelector('[data-page-id="home"][data-section-id="hero"] style').textContent;
  assert.ok(rules.includes('font-size:70px')); assert.ok(rules.includes('@media(max-width:600px)')); assert.ok(rules.includes('font-size:30px'));
  await route('/admin/content'); await set('Website name', 'Community test');
  await route('/'); assert.ok(!d.querySelector('.logo').textContent.includes('Community test'));
  await route('/admin/content'); await click(button('Save website settings'));
  await route('/'); assert.ok(!d.querySelector('.logo').textContent.includes('Community test'));
  await route('/admin/content'); await click(button('Publish website settings'));
  await route('/'); assert.ok(d.querySelector('.logo').textContent.includes('Community test'));
  await route('/admin/content'); await set('Backup JSON', '{"schema":99}'); await click(button('Import into drafts'));
  assert.ok(d.querySelector('.editor-notice').textContent.includes('invalid'));
  await set('View as', 'Viewer'); assert.ok(button('Create page').disabled); assert.ok(button('Import into drafts').disabled); assert.ok(button('Save website settings').disabled);
  await set('View as', 'Admin'); await click(button('Reset demo')); assert.equal(field('Page').options.length, 15); assert.equal(field('Website name').value, 'SR&C');
  const elementBackup = api.exportDrafts();
  elementBackup.pages.home.document.sections[0].elements = { 'learn-more-action': { text: '<img src=x onerror=alert(1)>', href: '#/volunteer' } };
  await set('Backup JSON', JSON.stringify(elementBackup)); await click(button('Import into drafts'));
  await route('/'); assert.ok(!d.querySelector('[data-edit-id="learn-more-action"]').textContent.includes('<img'));
  await route('/admin/content'); await click(button('Save draft')); await click(button('Publish (demo)')); await route('/');
  const elementLink = d.querySelector('[data-edit-id="learn-more-action"]');
  const editedLabel = elementBackup.pages.home.document.sections[0].elements['learn-more-action'].text;
  assert.equal(elementLink.textContent, editedLabel + ' →');
  assert.equal(elementLink.querySelector('[aria-hidden="true"]').textContent, '→');
  assert.equal(elementLink.getAttribute('href'), '#/volunteer');
  assert.equal(elementLink.querySelector('img'), null);
  await route('/admin/content'); await click(button('Reset demo'));
  await route('/learning-together'); assert.ok(!d.querySelector('main').textContent.includes('Learning with our community'));
  console.log('PASS Android/iPhone/custom viewport controls, responsive isolation/reset/undo, emitted media rules, site settings publication, malformed JSON, Viewer UI, literal element text/link publication and Reset.');
  console.log('LIMIT: DOM checks do not measure CSS layout, iframe selection, actual browser/device engines, accessibility scores, performance, persistence or production authorization.');
} finally { w.close(); }
