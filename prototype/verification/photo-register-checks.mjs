// Render the hosted admin component with synthetic replies. No external requests or credentials.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<main></main>', { runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
const d = w.document;
const entries = [
  { id: 'supplied', name: 'Team photo', source: 'SR&C', importedBy: 'Ivy', basis: 'founder_approved',
    reportedBy: 'Reporter', reportedOn: '2026-12-03' },
  { id: 'external', name: 'Landscape', source: 'Commons', basis: 'licensed', license: 'CC BY 2.0',
    practiceRef: 'DEMO-example', credit: 'Example' },
  { id: 'upload', name: 'New photo', source: 'Staff upload', basis: 'staff_attested', permissionRef: 'TEST-123' },
  { id: 'previous', name: 'Old photo', source: 'Archive', basis: 'founder_approved', withdrawnAt: '2026-12-03T12:00:00Z' },
];
w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
w.HTMLDialogElement.prototype.close = function () { this.open = false; };
let fail = false;
w.fetch = async (path, options) => {
  if (path === '/api/v1/field/consent-photos') return Response.json({ photos: [] });
  assert.equal(path, '/api/v1/consents/photos');
  assert.equal(options.method, 'GET');
  return fail ? Response.json({}, { status: 503 }) : Response.json({
    photos: entries.map(e => ({ ...e, decision: e.withdrawnAt ? 'withdrawn' : 'pending',
      provenance: e.source, version: 0, src: e.withdrawnAt ? '' : '/preview', alt: e.name }))
  });
};
const bundle = await build({
  stdin: { resolveDir: fileURLToPath(new URL('../', import.meta.url)), loader: 'tsx', contents: `
    import { createRoot } from 'react-dom/client';
    import { PhotoRegister } from './src/routes/admin/PhotoRegister';
    const root = createRoot(document.querySelector('main'));
    window.renderRegister = () => root.render(<PhotoRegister />);
  ` },
  bundle: true, write: false, loader: { '.css': 'empty' }, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
});
const waitFor = async condition => {
  for (let i = 0; i < 100 && !condition(); i++) await new Promise(resolve => setTimeout(resolve, 10));
  assert.ok(condition(), d.body.textContent);
};
try {
  w.eval(bundle.outputFiles[0].text);
  w.renderRegister(0);
  const cards = () => d.querySelectorAll('.pc-card');
  await waitFor(() => cards().length === 4);
  assert.match(cards()[3].textContent, /Withdrawn/);
  assert.doesNotMatch(cards()[3].textContent, /approved/i);
  for (const [i, pattern] of [[0, /Reported by Reporter/], [1, /Practice only · simulated approval/]]) {
    cards()[i].click();
    await waitFor(() => d.querySelector('dialog[open]'));
    assert.match(d.querySelector('.pc-source').textContent, pattern);
    Array.from(d.querySelectorAll('dialog button')).find(b => b.textContent === 'Close').click();
    await waitFor(() => !d.querySelector('dialog'));
  }
  const search = d.querySelector('input[type=search]');
  Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(search, 'test-123');
  search.dispatchEvent(new w.Event('input', { bubbles: true }));
  await waitFor(() => cards().length === 1);
  assert.match(cards()[0].textContent, /New photo/);
  fail = true;
  Array.from(d.querySelectorAll('button')).find(b => b.textContent === 'Refresh photos').click();
  await waitFor(() => d.querySelector('[role=alert]'));
  assert.equal(cards().length, 0);
  console.log('PASS photo register search, approval attribution, simulation, withdrawal and reload failure.');
} finally { dom.window.close(); }
