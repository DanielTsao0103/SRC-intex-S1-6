// Exercise every selectable tracker plus real-data precedence, refresh and network failure.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
const require = createRequire(import.meta.url);
const { build } = require('esbuild');
const { JSDOM } = require('jsdom');
const output = await build({
  stdin: { resolveDir: fileURLToPath(new URL('../', import.meta.url)), loader: 'tsx', contents: `
    import { createRoot } from 'react-dom/client';
    import { CopiedElements } from './src/editor/CopiedElements';
    import { trackerMetrics, blankSection } from './src/editor/model';
    import { HighlightsContext } from './src/data/SiteNumbersContext';
    import { trackerSampleAmounts, originalHistory } from './src/data/siteNumbers';
    window.fixture = { samples: trackerSampleAmounts, history: originalHistory };
    const section = { ...blankSection('text', 'test'), elements: Object.fromEntries(trackerMetrics.map(metric =>
      [metric, { copy: 'tracker', metric, text: metric }])) };
    const root = createRoot(document.querySelector('main'));
    window.mount = (highlights = {}) => root.render(<HighlightsContext.Provider value={highlights}><CopiedElements section={section} /></HighlightsContext.Provider>);
  ` }, write: false, bundle: true, jsx: 'automatic', loader: { '.css': 'empty' },
  define: { 'import.meta.env': JSON.stringify({ BASE_URL: '/', VITE_WEBSITE_API: 'true' }) },
});
const dom = new JSDOM('<main></main>', { url: 'https://preview.test/', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
let counts = { educationServices: null, basicNeedsServices: null, paidEmployees: null, totalServices: null, sample: false, asOf: null };
let failed = false;
w.fetch = async url => {
  if (failed) throw Error('Synthetic outage');
  const response = Response.json({ data: url.endsWith('/public/tracker-data') ? w.fixture : counts });
  response.json = async () => w.JSON.parse(await response.text());
  return response;
};
const row = metric => w.document.querySelector(`[data-edit-id="${metric}"]`);
async function until(condition) {
  for (let i = 0; i < 100 && !condition(); i++) await wait(10);
  assert.ok(condition());
}
try {
  w.eval(output.outputFiles[0].text);
  w.mount();
  await until(() => row('totalServices')?.textContent.includes('Sample data'));
  const rows = [...w.document.querySelectorAll('.cms-added-tracker')];
  assert.equal(rows.length, 21);
  assert.ok(rows.every(node => node.querySelector('strong').textContent !== '—'));
  assert.equal(rows.filter(node => node.textContent.includes('Sample data')).length, 4);
  assert.equal(row('wash_stations').querySelector('strong').textContent, '105');
  assert.match(row('safe_water').querySelector('strong').textContent, /450\+/);
  assert.equal(row('founded').querySelector('strong').textContent, '2025');
  counts = { ...counts, educationServices: '0', totalServices: '8' };
  w.document.dispatchEvent(new w.Event('visibilitychange'));
  await until(() => row('totalServices').querySelector('strong').textContent === '8');
  assert.equal(row('educationServices').querySelector('strong').textContent, '0');
  assert.match(row('educationServices').textContent, /Published field reports/);
  w.mount({ totalServices: { amount: 0, month: '2026-11', lowerBound: false } });
  await until(() => row('totalServices').querySelector('strong').textContent === '0');
  assert.match(row('totalServices').textContent, /Staff report/);
  failed = true;
  w.document.dispatchEvent(new w.Event('visibilitychange'));
  await until(() => row('basicNeedsServices').textContent.includes('Figure could not refresh'));
  assert.ok(!row('basicNeedsServices').textContent.includes('Sample data'));
  console.log('PASS all 21 tracker values; 4 labeled samples, 6 historical figures, 11 website facts; published zero, refreshed field counts, manual reports and failed reads');
} finally { w.close(); }
