// Route-wide semantic checks and focused regressions found during independent review.
// Run from the repository root against a freshly built prototype.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const asset = readdirSync('prototype/dist/assets').find(name => name.endsWith('.js'));
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/#/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, d = w.document, failures = [];
w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {};
w.structuredClone = value => w.JSON.parse(w.JSON.stringify(value));
w.fetch = () => { throw Error('Unexpected network request'); };
for (const key of ['localStorage', 'sessionStorage', 'indexedDB']) Object.defineProperty(w, key, { get() { throw Error('Unexpected persistent storage'); } });
w.eval(readFileSync(`prototype/dist/assets/${asset}`, 'utf8'));
const settle = () => new Promise(resolve => setTimeout(resolve, 25));
const button = name => [...d.querySelectorAll('button')].find(node => node.textContent.trim() === name);
async function route(path) { w.location.hash = path; await settle(); }
async function click(node) { assert.ok(node, 'Control exists'); assert.ok(!node.disabled, 'Control enabled'); node.click(); await settle(); }
async function set(element, value) {
  assert.ok(element);
  const prototype = element.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : element.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
  element.dispatchEvent(new w.Event(element.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); await settle();
}
async function check(name, run) { try { await run(); console.log(`PASS ${name}`); } catch (error) { failures.push(`${name}: ${error.message}`); console.error(`FAIL ${name}: ${error.message}`); } }
function assertReferences(path) {
  const ids = [...d.querySelectorAll('[id]')].map(node => node.id);
  assert.equal(new Set(ids).size, ids.length, `${path}: duplicate document IDs`);
  for (const node of d.querySelectorAll('[aria-controls],[aria-describedby],[aria-labelledby]')) for (const attr of ['aria-controls', 'aria-describedby', 'aria-labelledby']) {
    for (const id of (node.getAttribute(attr) || '').split(/\s+/).filter(Boolean)) assert.ok(d.getElementById(id), `${path}: ${attr} refers to missing ${id}`);
  }
}
function accessibleName(node) {
  return node.getAttribute('aria-label')?.trim() || (node.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => d.getElementById(id)?.textContent || '').join('').trim() || [...node.labels || []].map(label => label.textContent).join('').trim() || (node.tagName === 'BUTTON' ? node.textContent.trim() : '');
}
try {
  await settle();
  await check('public, staff, field, conditional inquiry and unknown routes keep semantics and valid ARIA references', async () => {
    const routes = ['/', '/about', '/work-with-us', '/volunteer', '/pillars/education', '/pillars/basic-needs', '/pillars/job-creation', '/businesses', '/impact', '/mission-video', '/privacy', '/contact', '/mentorship', '/inquiry', '/inquiry/done', '/admin', '/admin/home', '/admin/inquiries', '/admin/inquiries?type=donor-funder&status=New', '/admin/field-review', '/admin/field-review?status=pending', '/admin/content', '/admin/consent', '/admin/email', '/admin/employees', '/admin/dashboard', '/admin/settings', '/field', '/field/new', '/field/queue', '/not-a-page', '/admin/not-a-page', '/field/not-a-page', ...['donor', 'funder', 'business', 'university', 'volunteer%2Fmentor', 'other'].map(type => `/inquiry?type=${type}`)];
    for (const path of routes) {
      await route(path);
      assert.equal(d.querySelectorAll('main').length, 1, `${path}: one main landmark`);
      assert.equal(d.querySelectorAll('main h1').length, 1, `${path}: one page heading`);
      assert.ok(d.title.includes('SR&C'), `${path}: document title`);
      assertReferences(path);
      for (const node of d.querySelectorAll('input:not([type="hidden"]),select,textarea,button')) assert.ok(accessibleName(node), `${path}: unnamed ${node.tagName}`);
      for (const image of d.querySelectorAll('img')) assert.ok(image.hasAttribute('alt'), `${path}: image missing alt`);
    }
    await route('/');
    assert.equal(d.querySelectorAll('footer a[href="#/impact"]').length, 1, 'one footer destination for impact');
    assert.match(d.querySelector('header a.logo').textContent, /staff sign-in/i);
    assert.equal(d.querySelector('header a.logo').getAttribute('href'), '#/login');
    assert.equal(d.querySelector('header a.login-pill').getAttribute('href'), '#/work-with-us');
    assert.equal(d.querySelector('header button.account-open, dialog.account-dialog'), null);
    assert.equal(d.querySelector('footer a.staff-link').getAttribute('href'), '#/admin');
    await route('/admin/inquiries');
    const detail = d.querySelector('a[href^="#/admin/inquiries/record"],a[href^="#/admin/inquiries/INQ"]');
    assert.ok(detail, 'Synthetic inquiry detail link'); await route(detail.hash.slice(1)); assertReferences('inquiry detail');
    console.log(`CHECKED ${routes.length + 1} route states.`);
  });
  await check('staff and older field bookmarks open the separately built offline app', async () => {
    for (const [path, label] of [['/admin/home', 'Field app'], ['/field', 'Open the offline field app']]) {
      await route(path);
      const link = [...d.querySelectorAll('a')].find(anchor => anchor.textContent.trim() === label);
      assert.ok(link, label);
      for (const prefix of ['/', '/SRC-intex-S1-6/']) {
        const target = new URL(link.getAttribute('href'), 'https://example.test' + prefix + '#' + path);
        assert.equal(target.pathname + target.hash, prefix + 'field/');
      }
    }
  });
  await check('keyboard users can reach the narrow impact table', async () => {
    await route('/impact');
    const region = d.querySelector('.idash-table-wrap');
    assert.ok(region?.querySelector('table caption'));
    assert.equal(region.getAttribute('role'), 'region');
    assert.ok(accessibleName(region));
    assert.equal(region.tabIndex, 0);
    region.focus();
    assert.equal(d.activeElement, region);
  });
  await check('the inquiry phone field requests a telephone keypad', async () => {
    await route('/inquiry'); assert.equal(d.getElementById('phone').type, 'tel'); assert.equal(d.getElementById('phone').inputMode, 'tel');
  });
  await check('changing a story participant to adult removes obsolete guardian error links', async () => {
    await route('/field/new'); await set(d.querySelector('[name="entryType"]'), 'story');
    const minor = d.querySelector('input[name^="minor-"]'); await click(minor);
    const guardian = d.querySelector('input[id^="guardian-"]'); assert.ok(guardian); const guardianId = guardian.id;
    d.querySelector('.field-form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await settle();
    assert.ok(d.querySelector(`.error-summary a[href="#${guardianId}"]`));
    await click(minor); assert.ok(!d.getElementById(guardianId));
    assert.ok(!d.querySelector(`.error-summary a[href="#${guardianId}"]`), 'Obsolete guardian validation removed');
    for (const anchor of d.querySelectorAll('.error-summary a')) assert.ok(d.getElementById(anchor.getAttribute('href').slice(1)), 'Every remaining error target exists');
    assertReferences('conditional field story');
  });
  await check('field approval announces its result through one live region', async () => {
    await route('/field/queue'); await click(button('Send queued records'));
    await new Promise(resolve => setTimeout(resolve, 1150));
    await route('/admin/field-review');
    const approve = [...d.querySelectorAll('button')].find(node => node.textContent === 'Approve entry (demo)' && !node.disabled);
    await click(approve);
    const announcements = [...d.querySelectorAll('[role="status"],[aria-live="polite"]')].filter(node => /Entry approved/.test(node.textContent));
    assert.equal(announcements.length, 1, 'One authoritative approval announcement');
  });
  await check('duplicated interactive support sections retain unique accessible panel IDs', async () => {
    await route('/admin/content');
    await click([...d.querySelectorAll('.section-outline button')].find(node => node.textContent.includes('Ways to support')));
    await click(button('Show section'));
    await click(button('Duplicate')); await click(button('Save draft')); await click(button('Publish (demo)')); await route('/');
    assert.equal(d.querySelectorAll('.support-section').length, 2);
    assertReferences('duplicated support section');
    const panels = [...d.querySelectorAll('.support-section .support-detail')];
    assert.notEqual(panels[0].id, panels[1].id);
    const sections = [...d.querySelectorAll('.support-section')];
    for (const section of sections) {
      const id = section.querySelector('.support-detail').id;
      for (const control of section.querySelectorAll('.support-options button')) assert.equal(control.getAttribute('aria-controls'), id);
    }
    await click(sections[0].querySelectorAll('.support-options button')[1]);
    assert.ok(sections[0].querySelector('.support-detail').textContent.includes('Student teams, real problems'));
    assert.ok(sections[1].querySelector('.support-detail').textContent.includes('Help families stay in school, safe and at work.'));
    assert.equal(sections[1].querySelector('.support-options button').getAttribute('aria-pressed'), 'true');
  });
} finally { w.close(); }
console.log('LIMIT: DOM semantics and simulated behavior only; no CSS layout, contrast, screen-reader speech, real-device or WCAG conformance claim.');
assert.equal(failures.length, 0, failures.join('\n'));
