// During a rolling update, the HTML and its next request can hit different
// servers. Keep the public/staff entry module and its stylesheet together.
// Only process Vite's trusted build output, never page content from the CMS.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brotliCompressSync, constants } from 'node:zlib';

function uniqueTag(html, pattern, kind) {
  const matches = [...html.matchAll(pattern)];
  if (matches.length !== 1) throw Error(`Expected one Vite ${kind} in the public entry`);
  return matches[0];
}

/** Assemble a standalone entry from the single-chunk website build. */
export function releasePage(html, readAsset) {
  const [script, moduleFile] = uniqueTag(html,
    /<script type="module" crossorigin src="\.\/assets\/(index-[\w-]+\.js)"><\/script>/g, 'module');
  const [link, styleFile] = uniqueTag(html,
    /<link rel="stylesheet" crossorigin href="\.\/assets\/(index-[\w-]+\.css)">/g, 'stylesheet');
  const remaining = html.replace(script, '').replace(link, '');
  if (/<script\b|<link\b[^>]*\b(?:stylesheet|modulepreload)\b/i.test(remaining)) {
    throw Error('Unexpected additional website dependencies. Check the Vite build.');
  }
  const code = readAsset(moduleFile);
  const css = readAsset(styleFile);
  if (!code || !css || /<\/script|<!--|\bimport\s*[(."']|\bfrom\s*["']\.\//i.test(code)
      || /<\/style|@import\b/i.test(css)) {
    throw Error('Unexpected inline closing tag or split dependency. Review the website bundle before deploying.');
  }
  // Vite writes relative CSS URLs against assets/. Rebase them against the
  // document. Leave embedded data URLs and public absolute URLs untouched.
  const styles = css.replace(/url\((["']?)\.(\.?)\//g,
    (_, quote, parent) => 'url(' + quote + (parent ? './' : './assets/'));
  // Replacement callbacks preserve literal dollar sequences in compiled JS.
  return html.replace(link, () => '<style>' + styles + '</style>')
    .replace(script, () => '<script type="module">' + code + '</script>');
}

export function checkBuildModes(modes) {
  if (modes?.website !== true || modes.inquiries !== true || modes.staffLogin !== true) {
    throw Error('The Beanstalk package needs website publishing, inquiry delivery and staff login. Rebuild with package-bundle.ps1.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , dist, output] = process.argv;
  checkBuildModes(JSON.parse(readFileSync(join(dist, 'build-modes.json'), 'utf8')));
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const entry = releasePage(html, file => readFileSync(join(dist, 'assets', file), 'utf8'));
  writeFileSync(output, entry);
  // Pay the full compression cost once in CI, away from instance startup and requests.
  writeFileSync(output + '.br', brotliCompressSync(entry, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }));
}
