// Regression checks for Jeff's discussion-first path and Samantha's flexible-service inquiry.
// These are simulated interactions with the built app, not human usability findings.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const asset = readdirSync('prototype/dist/assets').find(name => name.endsWith('.js'));
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/#/inquiry?type=donor', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, d = w.document;
w.matchMedia ??= media => ({ media, matches: false }); // jsdom has no CSS media queries.
w.scrollTo = () => {};
w.HTMLElement.prototype.scrollIntoView = () => {};
w.fetch = () => { throw Error('Unexpected network request'); };
w.eval(readFileSync(`prototype/dist/assets/${asset}`, 'utf8'));
const settle = () => new Promise(resolve => setTimeout(resolve, 30));
const button = text => [...d.querySelectorAll('button')].find(el => el.textContent.trim() === text);
async function click(el) { assert.ok(el, 'Expected control'); el.click(); await settle(); }
async function route(path) { w.location.hash = path; await settle(); }
async function set(id, value) {
  const el = d.getElementById(id);
  assert.ok(el, id);
  const proto = el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new w.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  await settle();
}
const descriptions = id => (d.getElementById(id).getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
await settle();
try {
  assert.equal(d.getElementById('type').value, 'donor');
  assert.ok(d.querySelector('#range option[value="discuss"]'));
  await click(button('Autofill the entry'));
  assert.equal(d.getElementById('consent').checked, false, 'Sample fill must not grant consent');
  await set('range', 'discuss');
  await click(d.getElementById('consent'));
  await click(button('Preview demo confirmation'));
  assert.equal(w.location.hash, '#/inquiry/done');
  assert.match(d.querySelector('h1').textContent, /NOT sent or saved/);
  assert.match(d.querySelector('dl').textContent, /Donor/);
  console.log('PASS discussion-first donor preference completes the demo with explicit consent and an unsent receipt.');

  await route('/inquiry?type=volunteer%2Fmentor');
  assert.equal(d.getElementById('range'), null);
  assert.deepEqual(descriptions('message'), ['volunteer-message-hint']);
  assert.match(d.getElementById('volunteer-message-hint').textContent, /remotely/);
  assert.match(d.getElementById('volunteer-message-hint').textContent, /budget limits/);
  await click(button('Preview demo confirmation'));
  assert.deepEqual(descriptions('message'), ['volunteer-message-hint', 'message-error']);
  assert.ok(descriptions('message').every(id => d.getElementById(id)), 'Every description resolves to an element');
  assert.equal(d.activeElement, d.querySelector('.error-summary'));
  await click(d.querySelector('.error-summary a[href="#message"]'));
  assert.equal(d.activeElement, d.getElementById('message'));
  assert.equal(w.location.hash, '#/inquiry?type=volunteer%2Fmentor', 'Error link must not break the route');
  await set('type', 'donor');
  assert.equal(d.getElementById('volunteer-message-hint'), null);
  assert.equal(d.getElementById('message-error'), null);
  assert.deepEqual(descriptions('message'), []);
  assert.equal(d.getElementById('range').value, '', 'Type change must clear the giving preference');
  await set('range', 'discuss');
  await set('type', 'volunteer/mentor');
  assert.equal(d.getElementById('range'), null);
  assert.deepEqual(descriptions('message'), ['volunteer-message-hint']);
  await set('type', 'funder');
  assert.equal(d.getElementById('range').value, '');
  assert.ok(d.getElementById('organization'), 'Funder retains the organization requirement');
  console.log('PASS volunteer guidance remains attached through validation; type changes remove stale hints/errors and giving preferences.');

  await route('/');
  const nav = d.getElementById('public-navigation');
  assert.equal(nav.querySelectorAll('a[href="#/work-with-us"]').length, 1, 'Work With Us appears once inside the menu');
  await click(d.querySelector('.menu-toggle'));
  assert.equal(d.querySelector('.menu-toggle').getAttribute('aria-expanded'), 'true');
  await click(nav.querySelector('a[href="#/work-with-us"]'));
  assert.equal(w.location.hash, '#/work-with-us');
  assert.equal(d.querySelector('.menu-toggle').getAttribute('aria-expanded'), 'false');
  console.log('PASS compact-menu action navigates to the choice page and closes the menu.');
  console.log('LIMIT: DOM simulation verifies handlers and semantics; responsive fit and visibility require real-browser checks.');
} finally { w.close(); }
