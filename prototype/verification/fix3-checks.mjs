// Focus ordering and field regressions in jsdom; geometry requires the browser handoff.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const bundle = readFileSync(`prototype/dist/assets/${readdirSync('prototype/dist/assets').find(n => n.endsWith('.js'))}`, 'utf8');
const settle = () => new Promise(resolve => setTimeout(resolve, 40));

async function check(timezone, instant, expectedDate, uuidAvailable) {
  process.env.TZ = timezone;
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://192.168.1.10/#/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  w.matchMedia ??= media => ({ media, matches: false }); // jsdom has no CSS media queries.
  const DateBase = w.Date;
  w.Date = class extends DateBase {
    constructor(...args) { super(...(args.length ? args : [instant])); }
    static now() { return new DateBase(instant).getTime(); }
  };
  let uuidSequence = 0;
  Object.defineProperty(w.crypto, 'randomUUID', { value: uuidAvailable ? () => `12345678-1234-4234-8234-${String(++uuidSequence).padStart(12, '0')}` : undefined });
  let scrollChecks = 0;
  // Synthetic geometry forces the off-screen branch; browser tests own real layout.
  w.HTMLElement.prototype.getBoundingClientRect = function() {
    return { top: this.matches('h1') ? 900 : 600, bottom: 950, height: 50 };
  };
  w.scrollTo = function(options) {
    if (typeof options !== 'object') return;
    assert.equal(d.activeElement, d.querySelector('main h1'));
    assert.equal(d.querySelector('.admin-nav-toggle').getAttribute('aria-expanded'), 'false', 'collapse precedes scroll');
    assert.equal(d.querySelector('#admin-nav-content').dataset.open, 'false');
    assert.equal(options.top, 600, 'align workspace rather than h1'); assert.equal(options.behavior, 'instant');
    scrollChecks++;
  };
  const button = text => [...d.querySelectorAll('button')].find(e => e.textContent === text);
  async function click(el) { assert.ok(el); el.click(); await settle(); }
  async function route(path) { w.location.hash = path; await settle(); }
  async function set(id, value) {
    const el = d.getElementById(id);
    const proto = el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : w.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new w.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); await settle();
  }
  w.eval(bundle); await settle();
  assert.equal(d.activeElement, d.body, 'initial focus untouched');
  await route('/admin/home'); await click(button('Staff navigation'));
  await click(d.querySelector('a[href="#/admin/field-review"]'));
  assert.equal(d.activeElement, d.querySelector('h1'));
  await click(button('Staff navigation'));
  await click(d.querySelector('a[href="#/admin/field-review"]')); // same destination also collapses
  assert.equal(d.activeElement, d.querySelector('h1'));
  await click(button('Use phone version (demo)'));
  assert.ok(d.body.textContent.includes('Conflict resolved: phone version chosen'));
  await click(button('Reset demo')); await click(button('Use staff version (demo)'));
  assert.ok(d.body.textContent.includes('Conflict resolved: staff version chosen'));
  assert.ok(scrollChecks >= 4);
  await route('/field');
  assert.ok([...d.querySelectorAll('.field-record time')].every(time => time.dateTime === expectedDate), 'all seeded dates use the local day');
  await route('/field/new');
  assert.equal(d.getElementById('field-date').value, expectedDate);
  for (const id of ['field-location', 'field-recorder', 'field-review-status']) {
    assert.ok(d.querySelector(`label[for="${id}"]`).textContent.endsWith('(automatic)'));
  }
  const disclosure = button('Simulation controls & phone policy');
  assert.equal(disclosure.getAttribute('aria-expanded'), 'false');
  await click(disclosure); assert.equal(disclosure.getAttribute('aria-expanded'), 'true');
  assert.equal(d.getElementById(disclosure.getAttribute('aria-controls')).dataset.open, 'true');
  await click(d.querySelector('[name="simulatedOnline"]'));
  assert.equal(d.querySelector('.field-network-status').textContent, 'Simulated network: Offline');
  await click(d.querySelector('[name="simulatedFailure"]'));
  assert.equal(d.querySelector('.field-notice[role="status"]').textContent, 'Simulated send failure: On.');
  await click(disclosure); assert.equal(disclosure.getAttribute('aria-expanded'), 'false');
  await set('field-project', 'Fictional business C'); await set('field-pillar', 'Job creation');
  await set('field-type', 'business metrics');
  for (const [id, value] of Object.entries({ employees: '3', hours: '40', monthlyRevenue: '1000', currency: 'SBD', period: '2026-11' })) await set(`field-${id}`, value);
  await click(button('Push to Queue'));
  const record = [...d.querySelectorAll('.field-record')].at(-1);
  assert.ok(record.textContent.includes('Employees: 3, Hours: 40, Monthly revenue: 1000'));
  assert.ok(!record.textContent.includes('monthlyRevenue'));
  const recordId = record.querySelector('.field-record-id').textContent;
  assert.match(recordId, uuidAvailable ? /^FIELD-12345678-/ : /^FIELD-demo-[a-z0-9]+-[a-z0-9]+$/);
  for (const badge of d.querySelectorAll('.status-badge[data-state]')) assert.ok(badge.querySelector('[aria-hidden="true"]'));
  await route('/field/queue');
  await click(d.querySelector('[name="simulatedOnline"]')); await click(d.querySelector('[name="simulatedFailure"]'));
  await click(button('Send queued records')); await new Promise(resolve => setTimeout(resolve, 1100));
  await route('/admin/field-review');
  const panel = [...d.querySelectorAll('.admin-panel')].find(e => e.querySelector('h2')?.textContent.includes(recordId));
  assert.ok(panel.textContent.includes('Employees: 3, Hours: 40, Monthly revenue: 1000'));
  await route('/field/new'); await set('field-type', 'story');
  await click(button('Add another person')); await click(button('Add another person'));
  const names = [...d.querySelectorAll('input[id^="person-"]')];
  assert.equal(names.length, 3);
  // Both paths distinguish separate consent inputs, including same-millisecond fallbacks.
  assert.equal(new Set(names.map(e => e.id)).size, 3);
  console.log(`PASS F1/F2/F3/F5/F6/F7/F8: ${timezone}, ${expectedDate}, UUID ${uuidAvailable ? 'available' : 'absent (HTTP LAN)'}.`);
  w.close();
}
await check('America/Denver', '2026-12-01T01:30:00Z', '2026-11-30', false);
await check('Pacific/Guadalcanal', '2026-11-30T15:30:00Z', '2026-12-01', true);
console.log('LIMIT: no native keyboard, CSS geometry, actual LAN phone or screen-reader verification.');
