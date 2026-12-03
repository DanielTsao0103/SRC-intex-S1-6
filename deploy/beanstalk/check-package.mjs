// Run on Linux against an extracted Beanstalk artifact outside the source tree.
// No database or AWS configuration is passed to the packaged server.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { checkBuildModes } from './release-page.mjs';

if (!process.argv[2]) throw Error('Pass the extracted application directory.');
const root = resolve(process.argv[2]);
const read = file => readFileSync(join(root, file), 'utf8');
assert.equal(read('Procfile').trim(), 'web: npm start');
assert.equal(JSON.parse(read('package.json')).scripts.start, 'node server.mjs');
checkBuildModes(JSON.parse(read('dist/build-modes.json')));

// A dedicated CI job runs a single server. Test the same command the Procfile
// resolves to, with no npm shell process left behind on a failed assertion.
const origin = 'http://127.0.0.1:51847';
const server = spawn(process.execPath, ['server.mjs'], {
  cwd: root, env: { PORT: new URL(origin).port, NODE_ENV: 'production' }, stdio: 'inherit',
});

async function get(path, status = 200) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(3000), redirect: 'error' });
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
  const entry = await (await get('/')).text();
  assert.ok(entry === read('dist/index.html'), 'The served website differs from the ZIP');
  assert.ok(entry.includes('<script type="module">') && entry.includes('<style>'), 'Missing inline website resources');

  const field = await (await get('/field/')).text();
  assert.ok(field === read('dist/field/index.html'), 'The served field app differs from the ZIP');
  const files = [...field.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => new URL(match[1], origin + '/field/').pathname);
  assert.ok(files.some(path => path.endsWith('.js')) && files.some(path => path.endsWith('.css')));
  for (const path of new Set([...files, '/field/sw.js', '/field/manifest.webmanifest', '/field/icon.svg'])) {
    assert.ok(path.startsWith('/field/'));
    const served = Buffer.from(await (await get(path)).arrayBuffer());
    assert.ok(served.length && served.equals(readFileSync(join(root, 'dist', path))), path);
  }
  assert.equal(server.exitCode, null);
  console.log('PASS packaged server, isolated readiness, hosted website, field app and offline entry files');
} finally {
  server.kill('SIGTERM');
}
