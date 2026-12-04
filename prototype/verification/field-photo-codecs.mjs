// Real desktop WebKit/Chromium codec regression; not physical iPhone acceptance.
// Generated pixels only. No staff session, live server, database, or private photo.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { inspectJpeg } from '../../deploy/beanstalk/fieldPayload.mjs';
const require = createRequire(join(process.env.FIELD_BROWSER_TOOLS ?? '/private/tmp/field-completion-browser', 'package.json'));
const { webkit, chromium } = require('playwright-core');
const source = readFileSync(new URL('../src/field/capture.ts', import.meta.url), 'utf8');
const script = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText
  .replace(/^export /gm, '') + '\nwindow.photoTools = { compressPhoto, stripPhotoMetadata };';
const server = createServer((_req, res) => res.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><title>Generated photo codec test</title>'));
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const results = [];
try {
  for (const [name, engine, executablePath] of [
    ['WebKit', webkit, process.env.FIELD_WEBKIT_PATH],
    ['Chromium', chromium, process.env.FIELD_CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
  ]) {
    const browser = await engine.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
    try {
      const page = await browser.newPage();
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      await page.addScriptTag({ content: script });
      for (const noisy of [false, true]) {
        const result = await page.evaluate(async noisy => {
          const canvas = document.createElement('canvas');
          canvas.width = noisy ? 1920 : 900; canvas.height = noisy ? 1440 : 1200;
          const context = canvas.getContext('2d');
          if (noisy) {
            const data = context.createImageData(canvas.width, canvas.height); let seed = 42;
            for (let i = 0; i < data.data.length; i += 4) {
              for (let c = 0; c < 3; c++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; data.data[i + c] = seed >>> 24; }
              data.data[i + 3] = 255;
            }
            context.putImageData(data, 0, 0);
          } else {
            context.fillStyle = '#2365a8'; context.fillRect(0, 0, canvas.width, canvas.height);
            context.fillStyle = '#e69527'; context.fillRect(0, 0, 200, 300);
          }
          const encoded = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .9));
          const cleaned = await window.photoTools.stripPhotoMetadata(encoded);
          const pixels = async blob => {
            const image = await createImageBitmap(blob), c = document.createElement('canvas');
            c.width = image.width; c.height = image.height; const ctx = c.getContext('2d'); ctx.drawImage(image, 0, 0);
            const bytes = ctx.getImageData(0, 0, c.width, c.height).data;
            const digest = await crypto.subtle.digest('SHA-256', bytes);
            const hash = Array.from(new Uint8Array(digest)).join(','); image.close(); return hash;
          };
          const photo = await window.photoTools.compressPhoto(new File([encoded], 'generated-camera.jpg', { type: encoded.type }));
          const decoded = await createImageBitmap(photo.blob);
          const dimensions = { width: decoded.width, height: decoded.height }; decoded.close();
          return { inputBytes: encoded.size, raw: Array.from(new Uint8Array(await encoded.arrayBuffer())),
            cleanedPixelsUnchanged: await pixels(encoded) === await pixels(cleaned),
            output: Array.from(new Uint8Array(await photo.blob.arrayBuffer())), width: photo.width, height: photo.height,
            decoded: dimensions, type: photo.blob.type, originalBytes: photo.originalBytes };
        }, noisy);
        const bytes = Buffer.from(result.output), raw = Buffer.from(result.raw);
        let before; try { inspectJpeg(raw); before = 'accepted'; } catch (error) { before = error.code; }
        const dimensions = inspectJpeg(bytes); // The unchanged production validator must accept the actual encoded output.
        assert.equal(result.cleanedPixelsUnchanged, true, 'Removing metadata must not change decoded pixels');
        assert.equal(result.type, 'image/jpeg');
        assert(bytes.length > 0 && bytes.length <= 250000);
        assert(Math.max(result.width, result.height) <= 1280);
        assert.deepEqual(dimensions, { width: result.width, height: result.height });
        assert.deepEqual(result.decoded, dimensions);
        assert.equal(result.originalBytes, result.inputBytes);
        const row = { browser: name, version: browser.version(), noisy, inputBytes: result.inputBytes,
          rawValidation: before, outputBytes: bytes.length, ...dimensions, metadataRemovedPixelsUnchanged: true,
          productionJpegValidator: 'PASS' };
        results.push(row); console.log('PASS', JSON.stringify(row));
      }
    } finally { await browser.close(); }
  }
} finally { await new Promise(resolve => server.close(resolve)); }
assert(results.some(row => row.browser === 'WebKit' && row.rawValidation === 'photo_metadata_not_allowed'), 'Reproduce the WebKit metadata rejection before sanitization');
if (process.env.FIELD_PHOTO_CODEC_OUTPUT) writeFileSync(process.env.FIELD_PHOTO_CODEC_OUTPUT, JSON.stringify({ scope: 'Generated images, real desktop codecs and production JPEG validator; not physical iPhone or live upload acceptance', results }, null, 2) + '\n');
