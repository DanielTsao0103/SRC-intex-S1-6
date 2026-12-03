// Run on Linux against an extracted Beanstalk artifact outside the source tree.
// No database or AWS configuration is passed to the packaged server.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { checkBuildModes } from './release-page.mjs';

if (!process.argv[2]) throw Error('Pass the extracted application directory.');
const root = resolve(process.argv[2]);
const read = file => readFileSync(join(root, file), 'utf8');
assert.equal(existsSync(join(root, 'fixture-login.mjs')), false, 'Test-only login must stay out of the deployed ZIP');
assert.equal(read('Procfile').trim(), 'web: npm start');
assert.equal(JSON.parse(read('package.json')).scripts.start, 'node server.mjs');
checkBuildModes(JSON.parse(read('dist/build-modes.json')));

// A dedicated CI job runs a single server. Test the same command the Procfile
// resolves to, with no npm shell process left behind on a failed assertion.
const origin = 'http://127.0.0.1:51847';
const server = spawn(process.execPath, ['server.mjs'], {
  cwd: root, env: { PORT: new URL(origin).port, NODE_ENV: 'production' }, stdio: 'inherit',
});

async function get(path, status = 200, headers) {
  const response = await fetch(origin + path, { headers, signal: AbortSignal.timeout(3000), redirect: 'error' });
  assert.equal(response.status, status, path);
  return response;
}

async function waitForBoot() {
  for (let attempt = 0; attempt < 100; attempt++) {
    assert.equal(server.exitCode, null, 'The packaged process exited before it was ready');
    try {
      const live = await get('/health/live');
      assert.equal((await live.json()).status, 'ok');
      return;
    } catch (error) {
      if (error.cause?.code !== 'ECONNREFUSED') throw error;
      await delay(100);
    }
  }
  throw Error('Timed out waiting for the packaged server');
}

try {
  await waitForBoot();
  // An isolated process can boot but must not report a connected database.
  assert.equal((await (await get('/health/ready', 503)).json()).status, 'unavailable');
  const response = await get('/', 200, { 'Accept-Encoding': 'gzip, deflate, br' });
  assert.equal(response.headers.get('content-encoding'), 'br');
  const packed = readFileSync(join(root, 'website.br'));
  assert.equal(Number(response.headers.get('content-length')), packed.length, 'Expected packaged Brotli size');
  const entry = await response.text();
  assert.ok(entry === read('dist/index.html'), 'The served website differs from the ZIP');
  assert.ok(entry.includes('<script type="module">') && entry.includes('<style>'), 'Missing inline website resources');

  const fieldResponse = await get('/field/');
  assert.match(fieldResponse.headers.get('content-encoding') ?? '', /^(br|gzip)$/);
  const field = await fieldResponse.text();
  assert.ok(field === read('dist/field/index.html'), 'The served field app differs from the ZIP');
  assert.ok(field === await (await get('/field/index.html')).text(), 'Field entry URLs disagree');
  // Look for references only in the markup and CSS. The inline app itself
  // contains link templates and should never drive extra test requests.
  const markup = field.replace(/<script type="module">[\s\S]+?<\/script>/, '');
  assert.ok(markup !== field && markup.includes('<style>'), 'Missing standalone field app');
  assert.doesNotMatch(markup, /<script\b|rel="stylesheet"/);
  const digest = createHash('sha256').update(field).digest('base64');
  assert.ok(read('dist/field/sw.js').includes('sha256-' + digest), 'Offline worker and field HTML differ');
  const fonts = new Set([...markup.matchAll(/url\(["']?\.\/(assets\/[\w-]+\.woff2)/g)].map(match => match[1]));
  assert.equal(fonts.size, 2, 'Both offline fonts should be present');
  for (const file of [...fonts, 'sw.js', 'manifest.webmanifest', 'icon.svg']) {
    const path = '/field/' + file;
    const served = Buffer.from(await (await get(path)).arrayBuffer());
    assert.ok(served.length && served.equals(readFileSync(join(root, 'dist', path))), path);
  }
  assert.equal(server.exitCode, null);
  console.log('PASS packaged server, isolated readiness, hosted website, field app and offline entry files');
} finally {
  server.kill('SIGTERM');
}
