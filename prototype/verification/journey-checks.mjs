// Exercise the two new journeys against the built app; no live submissions.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const asset = readdirSync('prototype/dist/assets').find(name => name.endsWith('.js'));
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/#/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, d = w.document;
w.scrollTo = () => {};
w.HTMLElement.prototype.scrollIntoView = () => {};
w.fetch = () => { throw Error('Unexpected network call'); };
w.eval(readFileSync(`prototype/dist/assets/${asset}`, 'utf8'));
const settle = () => new Promise(resolve => setTimeout(resolve, 30));
async function route(path) { w.location.hash = path; await settle(); }
async function click(selector) { const el = d.querySelector(selector); assert.ok(el, selector); el.click(); await settle(); }
await settle();
assert.equal(d.querySelectorAll('.v2-way-grid .v2-way').length, 3);
await click('.v2-way-grid a[href="#/work-with-us"]');
assert.equal(w.location.hash, '#/work-with-us');
assert.ok(d.querySelector('main').textContent.includes('Paid local mentors'));
await click('main a[href="#/inquiry?type=donor"]');
assert.equal(d.getElementById('type').value, 'donor');
assert.equal(d.querySelector('[name="sourcePage"]').value, '#/work-with-us');
await route('/');
await click('.v2-way-grid a[href="#/volunteer"]');
assert.equal(w.location.hash, '#/volunteer');
const programs = [...d.querySelectorAll('.program-card')];
assert.deepEqual(programs.map(a => a.href), ['https://hxp.org/', 'https://www.justserve.org/']);
assert.ok(programs.every(a => a.rel.includes('noreferrer')));
assert.ok(d.querySelector('.service-programs').textContent.includes('not confirmed SR&C partners'));
for (const img of d.querySelectorAll('.service-photo')) {
  assert.ok(img.alt.includes('Latter-day Saint Charities'));
  assert.ok(existsSync(`prototype/public${new URL(img.src).pathname}`));
}
assert.equal(d.querySelectorAll('.service-gallery figcaption a[href^="https://commons.wikimedia.org/"]').length, 2);
await click('main a[href="#/inquiry?type=volunteer%2Fmentor"]');
assert.equal(d.getElementById('type').value, 'volunteer/mentor');
assert.equal(d.querySelector('[name="sourcePage"]').value, '#/volunteer');
await route('/volunteer');
await click('main a[href="#/mentorship"]');
assert.ok(d.querySelector('main').textContent.includes('No enrollment is open'));
assert.ok(d.querySelector('main a[href="#/inquiry?type=volunteer%2Fmentor"]'));
assert.equal(d.querySelectorAll('main form').length, 0);
await route('/admin/settings');
const toggle = [...d.querySelectorAll('input')].find(el => [...el.labels].some(l => l.textContent.includes('Enable proposed mentorship')));
assert.ok(toggle); toggle.click(); await settle();
await route('/mentorship');
assert.ok(d.querySelector('main').textContent.includes('Proposed hub · concept'));
assert.ok(d.querySelector('main').textContent.includes('No training or jobs are promised'));
assert.equal(d.querySelectorAll('main form').length, 0);
await route('/');
assert.equal(d.querySelectorAll('.v2-way-grid .v2-way').length, 3, 'redesigned home keeps donor, volunteer and partner entry points');
assert.ok(d.querySelector('.v2-way-grid a[href="#/work-with-us"]') && d.querySelector('.v2-way-grid a[href="#/volunteer"]'));
assert.equal(d.querySelectorAll('.service-gallery figure').length, 0, 'archival international gallery moved off the home page');
console.log('PASS: both choice journeys, source/type prefills, independent program links, credited local photos, mentorship off/on without enrollment, homepage integration.');
console.log('LIMIT: DOM simulation; responsive geometry and visual motion require browser inspection.');
w.close();
