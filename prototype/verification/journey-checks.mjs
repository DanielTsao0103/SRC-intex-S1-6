// Exercise the two new journeys against the built app; no live submissions.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const asset = readdirSync('prototype/dist/assets').find(name => name.endsWith('.js'));
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/#/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, d = w.document;
w.matchMedia ??= media => ({ media, matches: false }); // jsdom has no CSS media queries.
w.scrollTo = () => {};
w.HTMLElement.prototype.scrollIntoView = () => {};
w.fetch = () => { throw Error('Unexpected network call'); };
w.eval(readFileSync(`prototype/dist/assets/${asset}`, 'utf8'));
const settle = () => new Promise(resolve => setTimeout(resolve, 30));
async function route(path) { w.location.hash = path; await settle(); }
async function click(selector) { const el = d.querySelector(selector); assert.ok(el, selector); el.click(); await settle(); }
await settle();
assert.equal(d.querySelector('main .pill-donate').hash, '#/work-with-us');
await route('/work-with-us');
assert.equal(w.location.hash, '#/work-with-us');
assert.doesNotMatch(d.querySelector('.work-paths').textContent, /apply|milestone|open problem/i);
await click('.work-paths a[href="#/university-project-board"]');
assert.match(d.querySelector('.story-deck').textContent, /examples are for discussion only/i);
assert.equal(d.querySelector('#uboard-heading').textContent, 'Proposal ideas');
assert.doesNotMatch(d.querySelector('main').textContent, /apply|milestone|reviewer|applications/i);
for (const [index, count] of [[1, 2], [2, 2], [3, 1], [0, 5]]) {
  const selector = `.uboard-filters button:nth-child(${index + 1})`;
  await click(selector);
  assert.equal(d.querySelector(selector).getAttribute('aria-pressed'), 'true');
  const cards = [...d.querySelectorAll('.uboard-card')];
  assert.equal(cards.length, count);
  for (const card of cards) {
    assert.equal(card.querySelector('.uboard-example').textContent, 'Idea');
    assert.match(card.querySelector('h3').textContent, /^Propose (?:a|an) \S/);
    assert.equal(card.querySelector('button, a, .uboard-status'), null);
  }
}
assert.equal(new Set([...d.querySelectorAll('.uboard-card h3')].map(h => h.textContent)).size, 5);
await click('main a[href="#/inquiry?type=university"]');
assert.equal(d.getElementById('type').value, 'university');
assert.equal(d.getElementById('message').getAttribute('aria-describedby'), 'university-message-hint');
assert.equal(d.querySelector('[name="sourcePage"]').value, '#/university-project-board');
await route('/work-with-us');
assert.ok(d.querySelector('main').textContent.includes('What funding pays for'));
assert.equal(d.querySelector('main iframe'), null, 'general inquiries must not contact a payment provider');
assert.equal(d.querySelectorAll('.journey-hero .action-row :is(a, button)').length, 1);
assert.match(d.querySelector('.journey-hero button').textContent, /Choose your path/);
assert.equal(d.querySelector('.journey-hero .content-note'), null);
if (!d.querySelector('.work-paths-note a[href="#/work-with-us?donate=1"]')) {
  await route('/work-with-us?donate=1');
  assert.equal(d.querySelector('main iframe'), null, 'a query cannot enable an unconfigured checkout');
  assert.ok(d.querySelector('main a[href="#/inquiry?type=donor"]'));
  await route('/work-with-us');
}
await click('main a[href="#/inquiry?type=donor"]');
assert.equal(d.getElementById('type').value, 'donor');
assert.equal(d.querySelector('[name="sourcePage"]').value, '#/work-with-us');
await route('/volunteer');
assert.equal(w.location.hash, '#/volunteer');
assert.match(d.querySelector('.volunteer-page').textContent, /doesn’t guarantee a placement/);
const programs = [...d.querySelectorAll('.program-card')];
assert.deepEqual(programs.map(a => a.href), ['https://hxp.org/', 'https://www.justserve.org/']);
assert.ok(programs.every(a => a.rel.includes('noreferrer')));
assert.ok(d.querySelector('.service-programs').textContent.includes('not SR&C partners'));
for (const img of d.querySelectorAll('.service-photo')) {
  assert.ok(img.alt.length > 20);
  assert.ok(existsSync(`prototype/public${new URL(img.src).pathname}`));
}
assert.equal(d.querySelectorAll('.service-gallery figure').length, 4);
assert.ok(!d.querySelector('.service-gallery').textContent.includes('Latter-day Saint Charities'));
await click('main a[href="#/inquiry?type=volunteer%2Fmentor"]');
assert.equal(d.getElementById('type').value, 'volunteer/mentor');
assert.equal(d.querySelector('[name="sourcePage"]').value, '#/volunteer');
await route('/volunteer');
await route('/mentorship');
assert.ok(d.querySelector('main').textContent.includes('Volunteer and mentor roles'));
assert.ok(d.querySelector('main a[href="#/inquiry?type=volunteer%2Fmentor"]'));
assert.equal(d.querySelectorAll('main form').length, 0);
await route('/admin/settings');
const toggle = [...d.querySelectorAll('input')].find(el => [...el.labels].some(l => l.textContent.includes('Enable proposed mentorship')));
assert.ok(toggle); toggle.click(); await settle();
await route('/mentorship');
assert.ok(d.querySelector('main').textContent.includes('Mentoring is part of SR&C’s education work'));
assert.ok(!d.querySelector('main').textContent.includes('ADDITIONAL INFO NEEDED'));
assert.equal(d.querySelectorAll('main form').length, 0);
await route('/');
assert.equal(d.querySelectorAll('.service-gallery figure').length, 0, 'service photo gallery is hidden on the home page by default');
console.log('PASS: both choice journeys, source/type prefills, independent program links, credited local photos, mentorship off/on without enrollment, homepage integration.');
console.log('LIMIT: DOM simulation; responsive geometry and visual motion require browser inspection.');
w.close();
