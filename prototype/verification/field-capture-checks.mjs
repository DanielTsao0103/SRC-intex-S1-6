// API doubles exercise failure and size boundaries; these do not certify Android/browser codecs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = readFileSync(new URL('../src/field/capture.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
const { captureLocation, compressPhoto, consentIssues, MAX_PHOTO_BYTES, stripPhotoMetadata } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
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

// Structural JPEG doubles for encoder/segment tests; real browser codecs are tested separately.
const jpeg = (padding = 0) => new Blob([new Uint8Array([255,216,255,218,0,2]), new Uint8Array(padding), new Uint8Array([255,217])], {type:'image/jpeg'});
const segment = (marker, payload) => new Uint8Array([255,marker,0,payload.length+2,...payload]);
const originalScan = new Uint8Array([255,218,0,2,7,255,0,225,8,255,217]);
const colorProfile = segment(226,[73,67,67]);
const tagged = new Blob([new Uint8Array([255,216]),segment(225,[69,120,105,102]),colorProfile,segment(237,[73,80,84,67]),segment(254,[99,111,109]),originalScan],{type:'image/jpeg'});
const cleaned = await stripPhotoMetadata(tagged);
assert.deepEqual(new Uint8Array(await cleaned.arrayBuffer()),new Uint8Array([255,216,...colorProfile,...originalScan]),'Strip EXIF/IPTC/comments but preserve ICC and entropy byte-for-byte');
assert.equal(cleaned.type,'image/jpeg');
const untagged=jpeg();assert.equal(await stripPhotoMetadata(untagged),untagged,'Do not rewrite already clean JPEGs');
for(const bytes of [[255,216,255,225,0,1,255,217],[255,216,255,225,0,50,255,217],[255,216,255],[255,216,1,2,255,217],[255,216,255,216,0,2,255,217]]) {
 await assert.rejects(stripPhotoMetadata(new Blob([new Uint8Array(bytes)])),/unreadable JPEG/);
}
let closed = 0, outputs = [], draws = [], canvas;
globalThis.createImageBitmap = async () => ({ width: 4000, height: 3000, close() { closed++; } });
globalThis.document = { createElement(tag) {
  assert.equal(tag, 'canvas');
  canvas = { width: 0, height: 0, getContext() { return { fillRect() {}, drawImage(_image, _x, _y, width, height) { draws.push([width, height]); } }; }, toBlob(callback, type) { callback(outputs.shift() ?? jpeg()); } };
  return canvas;
} };
const file = (type = 'image/jpeg', size = 2_000_000) => ({ type, size });
await assert.rejects(compressPhoto(file('image/svg+xml')), /JPEG, PNG or WebP/);
await assert.rejects(compressPhoto(file('image/jpeg', 12_000_001)), /smaller than 12 MB/);
outputs = [jpeg(MAX_PHOTO_BYTES), jpeg()];
const photo = await compressPhoto(file());
assert.deepEqual(draws, [[1280, 960], [960, 720]]);
assert.equal(photo.blob.size, jpeg().size); assert.equal(photo.width, 960); assert.equal(photo.height, 720); assert.equal(closed, 1);
assert.equal(photo.originalBytes, 2_000_000); assert.match(photo.id, /^[a-f0-9-]{36}$/);
outputs = Array.from({ length: 5 }, () => jpeg(MAX_PHOTO_BYTES));
await assert.rejects(compressPhoto(file()), /could not fit/); assert.equal(closed, 2);
outputs = [null];
// Explicit null encoder output must reject and release the bitmap.
document.createElement = () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), toBlob(callback) { callback(null); } });
await assert.rejects(compressPhoto(file()), /compression failed/); assert.equal(closed, 3);
globalThis.createImageBitmap = async () => { throw new Error('bad image'); };
await assert.rejects(compressPhoto(file()), /could not be opened/);
delete globalThis.document; delete globalThis.createImageBitmap;
console.log('PASS GPS success/denial/unavailable/timeout/invalid coordinates; image format/size rejection, resize and byte limit, encoder failures, bitmap cleanup and metadata stripping without scan/color-profile changes.');
