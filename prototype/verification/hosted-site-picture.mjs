// Run with node prototype/verification/hosted-site-picture.mjs. All responses are synthetic.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';

const require = createRequire(import.meta.url);
const { build } = require('esbuild');
const { JSDOM } = require('jsdom');
const output = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL('../', import.meta.url)), loader: 'tsx',
    contents: `
      import { createRoot } from 'react-dom/client';
      import { HostedSettings } from './src/editor/SiteSettingsPanel';
      import { getDemoState, updateDemo } from './src/demo/state';
      window.site = () => getDemoState().site;
      window.renderSettings = () => updateDemo(state => ({ ...state }));
      window.mount = () => createRoot(document.querySelector('main')).render(<HostedSettings />);
    `,
  },
  write: false, bundle: true, jsx: 'automatic', loader: { '.css': 'empty' },
  define: { 'import.meta.env': JSON.stringify({ BASE_URL: '/', VITE_WEBSITE_API: 'true' }) },
});

const dom = new JSDOM('<main></main>', {
  url: 'https://preview.test/#/admin/settings?task=website&media=header-logo',
  runScripts: 'outside-only', pretendToBeVisual: true,
});
const w = dom.window;
const save = 'Save website settings';
const publish = 'Publish only header logo';
const button = label => [...w.document.querySelectorAll('button')].find(node =>
  (node.getAttribute('aria-label') ?? node.textContent.trim()) === label && !node.closest('[hidden]'));
const enabled = label => button(label)?.disabled === false;
const notice = () => w.document.querySelector('.site-settings-panel [role="status"]')?.textContent ?? '';

async function until(condition, message) {
  for (let i = 0; i < 100 && !condition(); i++) await wait(10);
  assert.ok(condition(), message + ' — ' + notice());
}

try {
  // The settings validator expects plain objects from the same realm as the application.
  w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  w.HTMLDialogElement.prototype.close = function () { this.open = false; };
  w.structuredClone = value => w.JSON.parse(JSON.stringify(value));
  w.eval(output.outputFiles[0].text);
  const defaults = structuredClone(w.site().published);
  const logo = { id: 'upload-' + 'a'.repeat(32), kind: 'logo', name: 'QA shell', alt: 'QA shell' };
  const slot = 'header-logo';
  // The pre-existing tagline and footer picture must never be included in the live version.
  const draft = { ...defaults, tagline: 'Private message', pictures: { 'footer-logo': 'upload-' + 'b'.repeat(32) } };
  const edited = { ...draft, pictures: { ...draft.pictures, [slot]: logo.id } };
  const live = { ...defaults, pictures: { [slot]: logo.id } };
  const destinations = [...defaults.navigation, ...defaults.footerLinks].map(link => link.href.slice(1));
  const workspace = site => ({ site, destinations, pages: [], images: [], uploads: [logo] });
  const visitor = site => ({ site, destinations, page: null, hidden: [] });
  const initial = { version: 3, published: null, publishedRevision: null, revisions: [{ id: 2, document: draft }] };
  const saved = { ...initial, version: 4, revisions: [...initial.revisions, { id: 3, document: edited }] };
  const published = {
    version: 5, published: live, publishedRevision: 4,
    revisions: [...saved.revisions, { id: 4, document: live }, { id: 5, document: edited }],
  };
  const restored = { ...published, version: 6, revisions: [...published.revisions, { id: 6, document: draft }] };
  const reset = { ...restored, version: 7, published: null, publishedRevision: null };

  // Record every request outside fetch. A handled network error must not hide an unexpected write.
  const requests = [];
  const replies = [workspace(initial), saved, new Error('Lost reply'), workspace(published),
    visitor(null), visitor(live), restored, reset, visitor(null)];
  w.fetch = async (url, options) => {
    requests.push([options.method, url, ...(options.body ? [JSON.parse(options.body)] : [])]);
    const next = replies.shift();
    if (next instanceof Error) throw next;
    const response = Response.json(next);
    response.json = async () => w.JSON.parse(await response.text());
    return response;
  };

  w.mount();
  await until(() => enabled('Use QA shell'), 'Could not open the logo picker');
  button('Use QA shell').click();
  await until(() => enabled(save), 'The chosen picture must be savable as a private draft');
  assert.ok(!enabled(publish));
  button(save).click();
  await until(() => enabled(publish), 'Saved picture should be independently publishable');
  assert.deepEqual(structuredClone(w.site().published), defaults);
  button(publish).click();
  await until(() => enabled('Confirm publish'), 'A saved picture requires confirmation');
  assert.equal(requests.length, 2, 'Opening the confirmation must not send a publish request');
  button('Back to editor').click();
  await until(() => !button('Confirm publish'), 'Cancel should close without changing the draft');
  button(publish).click();
  await until(() => enabled('Confirm publish'), 'Publish confirmation did not reopen');
  button('Confirm publish').click();
  await until(() => enabled('Check live version'), 'A stale visitor response requires verification');
  assert.match(notice(), /could not be verified/i);
  assert.match(w.location.hash, /^#\/admin\//);
  assert.deepEqual(structuredClone(w.site().saved), edited);
  assert.deepEqual(structuredClone(w.site().published), live);
  button('Check live version').click();
  await until(() => w.location.hash === '#/', 'Read-only verification did not redirect to the public home');
  assert.ok(!enabled(publish), 'The saved header logo is already live');

  w.history.replaceState(null, '', '/#/admin/settings?task=website&media=header-logo');
  w.renderSettings();
  await until(() => enabled('Restore original'), 'The logo picker did not reopen');
  button('Restore original').click();
  const saveAndPublish = 'Save & publish only header logo';
  await until(() => enabled(saveAndPublish), 'Restoring the original should offer one-step publication');
  button(saveAndPublish).click();
  await until(() => enabled('Confirm save and publish'), 'Unsaved changes require confirmation');
  button('Confirm save and publish').click();
  await until(() => w.location.hash === '#/', 'The default logo was not verified and redirected');
  assert.deepEqual(structuredClone(w.site().published), defaults);
  assert.deepEqual(structuredClone(w.site().draft), draft);
  assert.deepEqual(structuredClone(w.site().saved), draft);

  const read = ['GET', '/api/v1/pages'];
  const check = ['GET', '/api/v1/public/pages?slug=%2F'];
  const write = (action, body) => ['POST', '/api/v1/pages/_website/' + action, body];
  assert.deepEqual(requests, [
    read, write('draft', { version: 3, document: edited }),
    write('publish-picture', { version: 4, revision: 3, slot }), read, check, check,
    write('draft', { version: 5, document: draft }),
    write('publish-picture', { version: 6, revision: 6, slot }), check,
  ]);
  console.log('PASS isolated logo publication, private settings, lost reply, stale public read, recheck and reset');
} finally {
  w.close();
}
