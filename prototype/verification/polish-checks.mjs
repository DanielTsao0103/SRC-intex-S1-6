// Execute the production bundle with synthetic geometry; no rendered-layout claim.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
const { JSDOM } = createRequire('/private/tmp/srca-qa/package.json')('jsdom');
const bundle = readFileSync(`prototype/dist/assets/${readdirSync('prototype/dist/assets').find(name => name.endsWith('.js'))}`, 'utf8');
const settle = () => new Promise(resolve => setTimeout(resolve, 50));
for (const width of [320, 375, 767, 1280]) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/#/admin/home', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  Object.defineProperty(w, 'innerWidth', { value: width });
  Object.defineProperty(w, 'innerHeight', { value: 812 });
  let headingTop = 300, workspaceTop = 200, scrollY = 0;
  const scrolls = [];
  Object.defineProperty(w, 'scrollY', { get: () => scrollY });
  const nativeStyle = w.getComputedStyle.bind(w);
  let sticky = true;
  w.getComputedStyle = element => element.matches('.demo-banner') ? { position: sticky ? 'sticky' : 'static' }
    : element.matches('main h1') ? { scrollMarginTop: '8px' } : nativeStyle(element);
  w.HTMLElement.prototype.getBoundingClientRect = function() {
    const top = this.matches('.demo-banner') ? 0 : this.matches('main h1') ? headingTop : workspaceTop;
    const height = this.matches('.demo-banner') ? 115 : 50;
    return { top, bottom: top + height, height };
  };
  w.scrollTo = options => {
    if (typeof options !== 'object') return;
    assert.equal(d.activeElement, d.querySelector('main h1'));
    assert.equal(d.querySelector('.admin-nav-toggle').getAttribute('aria-expanded'), 'false');
    assert.equal(options.behavior, 'instant', 'no motion under either preference');
    scrolls.push(options);
  };
  w.eval(bundle); await settle();
  assert.equal(d.activeElement, d.body);
  const route = async path => { w.location.hash = path; await settle(); };
  const click = async element => { assert.ok(element); element.click(); await settle(); };
  await route('/admin/inquiries');
  assert.equal(scrolls.length, 0, 'P2: fully visible heading does not move viewport');
  await click(d.querySelector('.admin-nav-toggle'));
  await click(d.querySelector('nav a[href="#/admin/inquiries"]'));
  assert.equal(scrolls.length, 0, 'P2: same destination also preserves viewport');
  headingTop = 900; workspaceTop = 700;
  await click(d.querySelector('.admin-nav-toggle'));
  await click(d.querySelector('nav a[href="#/admin/field-review"]'));
  assert.equal(scrolls.at(-1).top, 577, 'P1: workspace aligns at banner 115 + gap 8');
  await click(d.querySelector('.admin-nav-toggle'));
  await click(d.querySelector('nav a[href="#/admin/field-review"]'));
  assert.equal(scrolls.length, 2, 'same destination still scrolls when off-screen');
  scrollY = 700; workspaceTop = -80; headingTop = 80;
  await route('/admin/inquiries/INQ-B');
  assert.equal(scrolls.at(-1).top, 497, 'heading under banner scrolls workspace using document coordinates');
  assert.ok(d.querySelector('.admin-workspace a[href="#/admin/inquiries"]'));
  sticky = false; headingTop = -20; workspaceTop = -100;
  await route('/admin/home');
  assert.equal(scrolls.at(-1).top, 592, 'short viewport static banner reserves only the focus gap');
  await route('/admin/field-review');
  const chipText = () => [...d.querySelectorAll('.admin-panel .status-badge')].map(el => el.textContent);
  for (const label of ['Pending', 'Approved', 'Rejected']) assert.ok(chipText().some(text => text.endsWith(`Review: ${label}`)));
  await click([...d.querySelectorAll('button')].find(el => el.textContent === 'Propose edit (demo)'));
  assert.ok(chipText().some(text => text.endsWith('Review: Pending revision')));
  await route('/field');
  const compact = d.querySelector('.field-network-status');
  assert.equal(compact.getAttribute('role'), null);
  assert.equal(compact.getAttribute('aria-live'), null);
  assert.equal(d.querySelectorAll('.field-app [role="status"], .field-app [aria-live]').length, 1);
  for (const label of ['Offline', 'Online']) {
    await click(d.querySelector('[name="simulatedOnline"]'));
    assert.equal(compact.textContent, `Simulated network: ${label}`);
    assert.ok(d.querySelector('.field-notice[role="status"]').textContent.startsWith(`Simulated network: ${label}.`));
  }
  console.log(`PASS P1/P2 synthetic bounds at width ${width}; P4 pending/approved/rejected/revision labels; P5 one live region for each toggle.`);
  w.close();
}
console.log('P3 local timezone boundaries are covered by fix3-checks.mjs; browser geometry and spoken output remain unverified.');
