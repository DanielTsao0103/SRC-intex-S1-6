// API doubles exercise failure and size boundaries; these do not certify Android/browser codecs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = readFileSync(new URL('../src/field/capture.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
const { captureLocation, compressPhoto, consentIssues, MAX_PHOTO_BYTES } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
const person = { id: 'person', person: 'Fictional child', consent: true, minor: true, guardianConsent: true };
const evidence = { personId: 'person', giver: 'Fictional guardian', guardian: 'Fictional guardian', date: '2026-12-02', scope: 'Practice only' };
assert.deepEqual(consentIssues([person], [evidence], true, '2026-12-02'), []);
assert.match(consentIssues([{ ...person, guardianConsent: false }], [evidence], true, '2026-12-02').join(' '), /guardian/);
for (const date of ['2026-12-03', '2026-02-30', '']) assert.match(consentIssues([person], [{ ...evidence, date }], true, '2026-12-02').join(' '), /valid consent date/);
assert.match(consentIssues([person], [evidence], false, '2026-12-02').join(' '), /every depicted/);
assert.match(consentIssues([person], [{ ...evidence, giver: '', scope: '' }], true, '2026-12-02').join(' '), /giver and scope/);
let success, failure, options;
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { geolocation: { getCurrentPosition(ok, bad, opts) { success = ok; failure = bad; options = opts; } } } });
let pending = captureLocation();
assert.deepEqual(options, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
success({ coords: { latitude: -9.43, longitude: 159.95, accuracy: 12 }, timestamp: 1796234400000 });
assert.equal((await pending).latitude, -9.43);
for (const [code, message] of [[1, /permission was denied/], [2, /could not find/], [3, /timed out/]]) {
  pending = captureLocation(); failure({ code });
  if (code !== 1) {
    assert.deepEqual(options, { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 });
    failure({ code });
  } else assert.equal(options.enableHighAccuracy, true);
  const result = await pending; assert.equal(result.status, 'unresolved'); assert.match(result.reason, message);
}
pending = captureLocation(); success({ coords: { latitude: 200, longitude: 0, accuracy: 1 }, timestamp: Date.now() });
assert.equal((await pending).status, 'unresolved');
pending = captureLocation();
failure({ code: 3 });
success({ coords: { latitude: -9.43, longitude: 159.95, accuracy: 100 }, timestamp: Date.now() });
assert.equal((await pending).accuracy, 100);
const controller = new AbortController();
pending = captureLocation(controller.signal);
controller.abort();
failure({ code: 2 });
assert.equal((await pending).status, 'unresolved');
assert.equal(options.enableHighAccuracy, true, 'A cancelled request must not start another lookup');
navigator.geolocation.getCurrentPosition = () => { throw new Error('blocked'); };
assert.match((await captureLocation()).reason, /blocked/);
delete navigator.geolocation;
assert.equal((await captureLocation()).status, 'unresolved');

let closed = 0, outputs = [], draws = [], canvas;
globalThis.createImageBitmap = async () => ({ width: 4000, height: 3000, close() { closed++; } });
globalThis.document = { createElement(tag) {
  assert.equal(tag, 'canvas');
  canvas = { width: 0, height: 0, getContext() { return { fillRect() {}, drawImage(_image, _x, _y, width, height) { draws.push([width, height]); } }; }, toBlob(callback, type) { callback(outputs.shift() ?? new Blob(['jpeg'], { type })); } };
  return canvas;
} };
const file = (type = 'image/jpeg', size = 2_000_000) => ({ type, size });
await assert.rejects(compressPhoto(file('image/svg+xml')), /JPEG, PNG or WebP/);
await assert.rejects(compressPhoto(file('image/jpeg', 12_000_001)), /smaller than 12 MB/);
outputs = [new Blob([new Uint8Array(MAX_PHOTO_BYTES + 1)], { type: 'image/jpeg' }), new Blob(['small'], { type: 'image/jpeg' })];
const photo = await compressPhoto(file());
assert.deepEqual(draws, [[1280, 960], [960, 720]]);
assert.equal(photo.blob.size, 5); assert.equal(photo.width, 960); assert.equal(photo.height, 720); assert.equal(closed, 1);
assert.equal(photo.originalBytes, 2_000_000); assert.match(photo.id, /^[a-f0-9-]{36}$/);
outputs = Array.from({ length: 5 }, () => new Blob([new Uint8Array(MAX_PHOTO_BYTES + 1)], { type: 'image/jpeg' }));
await assert.rejects(compressPhoto(file()), /could not fit/); assert.equal(closed, 2);
outputs = [null];
// Explicit null encoder output must reject and release the bitmap.
document.createElement = () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), toBlob(callback) { callback(null); } });
await assert.rejects(compressPhoto(file()), /compression failed/); assert.equal(closed, 3);
globalThis.createImageBitmap = async () => { throw new Error('bad image'); };
await assert.rejects(compressPhoto(file()), /could not be opened/);
delete globalThis.document; delete globalThis.createImageBitmap;
console.log('PASS GPS success/denial/unavailable/timeout/invalid coordinates; image format/size rejection, resize and byte limit, encoder failures and bitmap cleanup.');
