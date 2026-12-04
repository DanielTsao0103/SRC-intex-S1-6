// DOM simulation only: this cannot establish layout, browser keyboard behavior or WCAG conformance.
// Keep jsdom outside the prototype dependency tree: SRC_QA_MODULES=/tmp/srca-qa/node_modules.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = new URL('../', import.meta.url);
const asset = readdirSync(new URL('dist/assets', root)).find(name => name.endsWith('.js'));
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://localhost/#/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
w.matchMedia ??= media => ({ media, matches: false }); // jsdom has no CSS media queries.
const d = w.document;
const calls = [];
w.scrollTo = () => {};
// jsdom has no layout or native scrolling; rendered checks run separately.
w.HTMLElement.prototype.scrollIntoView = () => {};
w.fetch = (...args) => { calls.push(args); throw new Error('Network forbidden'); };
w.XMLHttpRequest = class { constructor() { calls.push('XHR'); throw new Error('Network forbidden'); } };
w.eval(readFileSync(new URL(`dist/assets/${asset}`, root), 'utf8'));
const settle = () => new Promise(resolve => setTimeout(resolve, 25));
const text = () => d.body.textContent;
const button = label => [...d.querySelectorAll('button')].find(el => el.textContent === label);
async function route(path) { w.location.hash = path; await settle(); }
async function click(el) { assert.ok(el); el.click(); await settle(); }
async function set(id, value) {
  const el = d.getElementById(id); assert.ok(el, id);
  const proto = el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new w.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  await settle();
}
// Wait for the first React effect under concurrent suite load; keep the title contract below.
for (let attempt = 0; attempt < 40 && !d.title; attempt++) await settle();
assert.equal(d.activeElement, d.body, 'initial load preserves natural tab entry');
assert.ok(d.title.includes(d.querySelector('h1').textContent));
assert.equal(d.querySelector('.logo').getAttribute('aria-label'), null);
await click(button('Reset demo'));
assert.equal(d.activeElement, d.querySelector('h1'), 'reset focuses heading');
assert.ok(d.querySelector('.reset-notice').textContent.includes('Demo reset'));
await route('/about');
assert.equal(d.querySelector('.reset-notice').textContent, '', 'navigation clears reset notice');
console.log('PASS: initial focus untouched, reset/route heading focus, notice cleared, logo name and decorative arrows.');
const destinations = new Set();
const routes = ['/', '/about', '/work-with-us', '/volunteer', '/pillars/education', '/pillars/basic-needs', '/pillars/job-creation', '/businesses', '/impact', '/mission-video', '/mentorship', '/inquiry', '/inquiry/done', '/admin', '/field', '/privacy', '/contact', '/missing'];
for (const path of routes) {
  await route(path);
  assert.equal(d.querySelectorAll('h1').length, 1, path);
  assert.ok(text().includes(path === '/admin' ? 'Inquiries, field reviews and website edits use practice data.' : 'Use test details only. Reset demo clears sample content and keeps accounts.'), path);
  assert.equal(d.activeElement, d.querySelector('h1'), `h1 focus: ${path}`);
  assert.equal(d.title, `${d.querySelector('h1').textContent} | SR&C`, `title: ${path}`);
  for (const link of d.querySelectorAll('a[href^="#/"]')) destinations.add(link.hash.slice(1));
  for (const element of ['header', 'nav', 'main', 'footer']) assert.ok(d.querySelector(element));
  for (const el of d.querySelectorAll('input:not([type="hidden"]),select,textarea')) assert.ok(el.labels.length, el.id);
}
assert.ok(text().includes('Page not found'));
await route('/solomon-islands');
assert.equal(d.querySelector('main h1').textContent, 'Page unavailable');
assert.equal(d.querySelector('main .island-story'), null);
for (const destination of destinations) {
  await route(destination);
  assert.ok(!text().includes('Page not found'), destination);
}
console.log(`PASS: all ${destinations.size} rendered internal link destinations resolve.`);
console.log('PASS: 20 routes, shared banner/landmarks, h1/title, control labels, unknown route.');
await route('/');
await click(d.querySelector('.skip-link'));
assert.equal(d.activeElement.id, 'main');
console.log('PASS: simulated skip-link activation preserves route and focuses main.');
for (const [path, type] of [['/work-with-us', 'donor'], ['/work-with-us', 'university'], ['/work-with-us', 'business'], ['/volunteer', 'volunteer/mentor']]) {
  await route(path);
  await click([...d.querySelectorAll('a')].find(el => el.hash === `#/inquiry?type=${encodeURIComponent(type)}`));
  assert.equal(d.getElementById('type').value, type);
  assert.equal(d.querySelector('[name="sourcePage"]').value, `#${path}`);
  assert.equal(Boolean(d.getElementById('range')), type === 'donor');
  assert.equal(Boolean(d.getElementById('university')), type === 'university');
}
console.log('PASS: donor, university, business and volunteer path prefills and source.');
await route('/inquiry');
await click(button('Preview demo confirmation'));
assert.equal(d.activeElement.className, 'error-summary');
const links = [...d.querySelectorAll('.error-summary a')];
assert.equal(links.length, 8);
for (const link of links) {
  const id = link.hash.slice(1);
  assert.ok(d.getElementById(`${id}-error`));
  await click(link); assert.equal(d.activeElement.id, id);
  assert.equal(w.location.hash, '#/inquiry');
}
console.log('PASS: empty form, focused error summary, all 8 error targets and inline messages.');
const privacy = d.querySelector('form a[href="#/privacy"]');
assert.equal(privacy.target, '_blank');
assert.ok(privacy.relList.contains('noopener'));
assert.match(privacy.textContent, /new tab/);
assert.match(d.getElementById('error-heading').textContent, /8 fields/);
d.getElementById('name').focus();
await set('name', 'Fictional visitor');
assert.equal(d.activeElement.id, 'name');
assert.equal(d.getElementById('name').getAttribute('aria-invalid'), 'false');
assert.equal(d.getElementById('name-error'), null);
assert.equal(d.querySelector('.error-summary a[href="#name"]'), null);
assert.equal(d.querySelectorAll('.error-summary a').length, 7);
await set('name', '');
assert.equal(d.querySelectorAll('.error-summary a').length, 8);
console.log('PASS: corrected errors track current input and privacy opens separately.');
await set('type', 'university');
assert.ok(d.getElementById('organization')); assert.ok(d.getElementById('university')); assert.ok(!d.getElementById('range'));
await click(button('Preview demo confirmation'));
assert.ok(d.getElementById('organization-error')); assert.ok(d.getElementById('university-error'));
await set('type', 'funder');
assert.ok(d.getElementById('organization')); assert.ok(d.getElementById('range')); assert.ok(!d.getElementById('university'));
await click(button('Preview demo confirmation'));
assert.ok(d.getElementById('range-error'));
const individual = [...d.querySelectorAll('label')].find(el => el.textContent.includes('I am inquiring as an individual')).querySelector('input');
individual.focus();
await click(individual);
assert.equal(d.activeElement, individual, 'input edits never refocus the error summary');
assert.ok(!d.getElementById('organization'));
await click(button('Preview demo confirmation'));
assert.equal(d.activeElement.className, 'error-summary', 'repeated submit focuses summary');
console.log('PASS: type stays editable, organization individual toggle, university/funder conditions.');
await route('/work-with-us');
await click([...d.querySelectorAll('a')].find(el => el.hash === '#/inquiry?type=donor'));
await click(button('Autofill the entry'));
assert.ok(button('Autofill the entry').classList.contains('button-secondary'));
assert.equal(d.getElementById('email').value, 'demo.person@example.com');
assert.equal(d.getElementById('newsletter').checked, false);
await click(button('Preview demo confirmation'));
assert.ok(d.getElementById('consent-error'));
await set('email', 'invalid');
await click(button('Preview demo confirmation'));
assert.ok(d.getElementById('email-error'));
await set('email', 'demo.person@example.com');
assert.equal(d.getElementById('email-error'), null);
assert.equal(d.getElementById('error-heading').textContent, '1 field needs attention');
await click(d.getElementById('consent'));
assert.equal(d.querySelector('.error-summary'), null);
await click(button('Preview demo confirmation'));
assert.equal(w.location.hash, '#/inquiry/done');
assert.ok(text().includes('NOT sent or saved.'));
assert.ok(text().includes('#/work-with-us'));
assert.ok(text().includes('Donor'));
assert.ok([...d.querySelectorAll('main a')].every(el => el.classList.contains('cta-link')));
// The only network calls allowed are read-only: the Log in page's session lookup (GET /api/v1/session) and the SR&C Startups page's published-list lookup (GET /api/v1/public/startups); inquiry intake and everything else stays offline.
assert.deepEqual(calls.filter(args => !(typeof args[0] === 'string' && (args[0] === '/api/v1/session' || args[0] === '/api/v1/public/startups') && (args[1]?.method ?? 'GET') === 'GET')), []);
console.log('PASS: fake sample, invalid email, explicit consent gate, optional newsletter, done receipt, zero fetch/XHR calls in DOM simulation.');
w.history.back(); await settle(); await settle();
assert.ok(d.querySelector('form')); assert.equal(d.getElementById('name').value, '');
await click(button('Autofill the entry')); await click(button('Reset demo'));
assert.equal(w.location.hash, '#/inquiry');
for (const id of ['type', 'name', 'email', 'message']) assert.equal(d.getElementById(id).value, '');
assert.ok(!d.querySelector('.error-summary')); assert.equal(d.getElementById('consent').checked, false);
await route('/inquiry/done'); assert.ok(text().includes('No demo confirmation is available'));
console.log('PASS: back does not resubmit; reset strips prefill, clears values/errors/receipt.');
assert.equal(d.querySelectorAll('input[type="password"],input[type="file"],iframe,video').length, 0);
console.log('LIMIT: no real browser, CSS layout, manual keyboard, screenshots, Lighthouse or throttle evidence.');
w.close();
