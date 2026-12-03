// Run with node prototype/verification/hosted-editor-layout.mjs. No server or DB writes.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';

const require = createRequire(import.meta.url);
const { build } = require('esbuild');
const { JSDOM } = require('jsdom');
const harness = `
  import { createRoot } from 'react-dom/client';
  import { App } from './src/app/App';
  import { Layout } from './src/app/Layout';
  import { PreviewContext } from './src/editor/PageComposer';
  import { getDemoState, updateDemo } from './src/demo/state';

  const original = getDemoState();
  const { template, slug, id, customButton, archivedTarget } = window.fixture;
  const source = original.editor[template].published;
  const documentData = { ...source, meta: { ...source.meta, slug }, sections: source.sections.slice(0, 1) };
  const settings = customButton
    ? { ...original.site.draft, actionLabel: 'Help today', actionHref: '#/volunteer' }
    : original.site.draft;
  // Before the first publication both page and site fall back to the shipped defaults.
  const result = {
    page: slug === '/' ? null : { id, document: documentData },
    site: customButton ? settings : null, hidden: [],
    destinations: ['/', '/work-with-us', slug, ...(archivedTarget ? [] : ['/volunteer'])],
  };
  window.fetch = async (url, options) => {
    if (options.method !== 'GET' || url !== '/api/v1/public/pages?slug=' + encodeURIComponent(slug))
      throw Error('Unexpected request ' + url);
    return new Response(JSON.stringify(result), { headers: { 'content-type': 'application/json' } });
  };
  // Load a fresh visitor without populating the private workspace first.
  createRoot(document.querySelector('#visitor')).render(<App />);
  window.preview = () => {
    updateDemo(state => ({ ...state, site: { ...state.site, draft: settings } }));
    createRoot(document.querySelector('#preview')).render(
      <PreviewContext.Provider value={{ page: id, document: documentData }}>
        <Layout path={slug} preview onReset={() => {}}><p>Canvas</p></Layout>
      </PreviewContext.Provider>
    );
  };
`;
const output = await build({
  stdin: { contents: harness, resolveDir: fileURLToPath(new URL('../', import.meta.url)), loader: 'tsx' },
  write: false, bundle: true, jsx: 'automatic', loader: { '.css': 'empty', '.png': 'dataurl' },
  define: { 'import.meta.env': JSON.stringify({ BASE_URL: '/', VITE_WEBSITE_API: 'true' }) },
});

async function check(template, slug, id, classes, { customButton = false, archivedTarget = false } = {}) {
  const dom = new JSDOM('<div id="visitor"></div><div id="preview"></div>', {
    url: 'https://preview.test/#' + slug, runScripts: 'outside-only', pretendToBeVisual: true,
  });
  const w = dom.window;
  try {
    w.Response = Response;
    w.fixture = { template, slug, id, customButton, archivedTarget };
    w.eval(output.outputFiles[0].text);
    for (const surface of ['visitor', 'preview']) {
      if (surface === 'preview') w.preview();
      const root = w.document.getElementById(surface);
      const ready = surface === 'visitor' ? '[data-section-id="hero"]' : 'main p';
      for (let attempt = 0; !root.querySelector(ready) && attempt < 100; attempt++) await wait(10);
      assert.ok(root.querySelector(ready), surface + ' did not render ' + slug);
      const wrapper = root.querySelector('.public-site');
      for (const name of classes) assert.ok(wrapper.classList.contains(name), surface + ' ' + slug + ' needs ' + name);
      const links = wrapper.querySelectorAll('#public-navigation .login-pill');
      const action = wrapper.querySelector('.bar-cta');
      if (archivedTarget && surface === 'visitor') {
        assert.equal(links.length, 0);
        assert.ok(!action, 'The header must hide an archived destination');
        continue;
      }
      assert.equal(links.length, 1);
      assert.ok(action, surface + ' needs a header action');
      assert.equal(action.hash, links[0].hash);
      assert.equal(action.textContent, links[0].textContent);
      assert.equal(links[0].hash, customButton ? '#/volunteer' : '#/work-with-us');
      assert.equal(links[0].textContent, customButton ? 'Help today' : 'Work With Us');
      assert.equal(wrapper.querySelectorAll('#public-navigation [href="#/volunteer"]').length, 1);
    }
  } finally {
    w.close();
  }
}

await check('home', '/', 'home', ['public-home', 'page-home']);
await check('home', '/second-home', 'page-copy', ['public-home', 'page-home']);
await check('donor', '/partners', 'donor', ['public-journey', 'page-work-with-us']);
await check('volunteer', '/join-us', 'volunteer', ['public-journey', 'page-volunteer'], { customButton: true });
await check('home', '/', 'home', ['public-home'], { customButton: true, archivedTarget: true });
await check('contact', '/say-hello', 'page-contact-copy', ['public-inner', 'page-contact']);
console.log('PASS default Home, copied and renamed template styles, and custom header button parity');
