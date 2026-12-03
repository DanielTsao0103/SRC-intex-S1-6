import test from 'node:test';
import assert from 'node:assert/strict';
import { checkBuildModes, releasePage } from './release-page.mjs';

const html = `<script type="module" crossorigin src="./assets/index-a_1.js"></script>
<link rel="stylesheet" crossorigin href="./assets/index-b-2.css">`;
const css = `@font-face{src:url(./font.woff2)}.card{background:url("../brand/a.png")}
.hero{background:url('./coast.webp')}.icon{background:url(data:image/png;base64,YQ==)}`;

test('web startup has no second request for versioned JS or CSS', () => {
  const code = 'const price = "$& $1 $$";';
  const page = releasePage(html, file => ({ 'index-a_1.js': code, 'index-b-2.css': css })[file]);
  assert.ok(page.includes(code));
  assert.ok(page.includes('<style>'));
  assert.ok(page.includes('url(./assets/font.woff2)'));
  assert.ok(page.includes('url("./brand/a.png")'));
  assert.ok(page.includes("url('./assets/coast.webp')"));
  assert.ok(page.includes('url(data:image/png;base64,YQ==)'));
  assert.doesNotMatch(page, /src=|href=/);
});

test('unexpected output stops packaging instead of shipping a broken page', () => {
  for (const bad of ['', html + html, html.replace('index-a_1.js', '../other.js'), html + '<link rel="modulepreload">',
    html + '<script src="./extra.js" type="module"></script>', html + '<link href="./extra.css" rel="stylesheet">']) {
    assert.throws(() => releasePage(bad, () => 'fixture'));
  }
  for (const bad of ['', '</ScRiPt>', '</STYLE>', 'import("./next.js")', 'import.meta.url', "import './chunk.js'", '@import "./next.css"']) {
    assert.throws(() => releasePage(html, () => bad));
  }
});

test('packaging requires a connected website, inquiry delivery and staff login', () => {
  const hosted = { website: true, inquiries: true, staffLogin: true };
  assert.doesNotThrow(() => checkBuildModes(hosted));
  assert.throws(() => checkBuildModes(null), /Rebuild/);
  for (const key of Object.keys(hosted)) {
    for (const bad of [false, undefined, 'true']) {
      assert.throws(() => checkBuildModes({ ...hosted, [key]: bad }), /Rebuild/);
    }
  }
});
