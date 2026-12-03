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
let fail = false;
w.fetch = async (path, options) => {
  assert.equal(path, '/api/v1/consents/photos');
  assert.equal(options.method, 'GET');
  return fail ? Response.json({}, { status: 503 }) : Response.json({ photos: entries });
};
const bundle = await build({
  stdin: { resolveDir: fileURLToPath(new URL('../', import.meta.url)), loader: 'tsx', contents: `
    import { createRoot } from 'react-dom/client';
    import { PhotoRegister } from './src/routes/admin/PhotoRegister';
    const root = createRoot(document.querySelector('main'));
    window.renderRegister = refresh => root.render(<PhotoRegister refresh={refresh} />);
  ` },
  bundle: true, write: false, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
});
const waitFor = async condition => {
  for (let i = 0; i < 100 && !condition(); i++) await new Promise(resolve => setTimeout(resolve, 10));
  assert.ok(condition(), d.body.textContent);
};
try {
  w.eval(bundle.outputFiles[0].text);
  w.renderRegister(0);
  await waitFor(() => d.querySelectorAll('tbody tr').length === 4);
  assert.match(d.body.textContent, /Practice only · simulated approval/);
  assert.match(d.body.textContent, /Reported by Reporter/);
  assert.match(d.querySelector('tbody tr:last-child').textContent, /Withdrawn/);
  assert.doesNotMatch(d.querySelector('tbody tr:last-child').textContent, /approved/);
  const search = d.querySelector('input[type=search]');
  Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(search, 'test-123');
  search.dispatchEvent(new w.Event('input', { bubbles: true }));
  await waitFor(() => d.querySelectorAll('tbody tr').length === 1 && d.querySelector('details').open);
  assert.match(d.querySelector('tbody').textContent, /New photo/);
  fail = true;
  w.renderRegister(1);
  await waitFor(() => d.querySelector('[role=alert]'));
  assert.equal(d.querySelector('table'), null);
  console.log('PASS photo register search, approval attribution, simulation, withdrawal and reload failure.');
} finally { dom.window.close(); }
