// Built-UI integration with deterministic IDB/codec/GPS doubles. Real-device checks are separate.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
const html = readFileSync(new URL('../dist/field/index.html', import.meta.url), 'utf8');
const source = html.match(/<script type="module">([\s\S]+?)<\/script>/)?.[1];
assert.ok(source, 'Built field entry must include the complete script');
const rows = new Map();
const jobs = new Map();
let failSave = false, failRead = false, w, d, dom;
const settle = () => new Promise(resolve => setTimeout(resolve, 25));
async function until(check) {
  const end = Date.now() + 3000;
  while (!check()) { assert.ok(Date.now() < end, 'UI did not settle before timeout'); await settle(); }
}
const syntheticJpeg = new Uint8Array([255,216,255,218,0,2,255,217]);
async function open() {
  dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/field/', runScripts: 'outside-only', pretendToBeVisual: true });
  w = dom.window; d = w.document;
  w.Blob = Blob;
  w.fetch = () => { throw new Error('Capture must not send network requests'); };
  w.navigator.geolocation = { getCurrentPosition(_success, failure) { queueMicrotask(() => failure({ code: 1 })); } };
  w.URL.createObjectURL = () => 'blob:synthetic-preview'; w.URL.revokeObjectURL = () => {};
  w.createImageBitmap = async () => ({ width: 1600, height: 1200, close() {} });
  w.HTMLCanvasElement.prototype.getContext = () => ({ fillRect() {}, drawImage() {} });
  w.HTMLCanvasElement.prototype.toBlob = function(callback, type) { callback(new Blob([syntheticJpeg], { type })); };
  w.indexedDB = { open(name) {
    const store = name === 'src-field-connection' ? jobs : rows;
    const db = { close() {}, transaction() {
      const tx = { abort() { tx.cancelled = true; queueMicrotask(() => tx.onabort()); }, objectStore() { return {
        getAll() { if (failRead) tx.readFailed = true; return { result: [...store.values()].map(row => structuredClone(row)) }; },
        get(id) { const request = { result: structuredClone(store.get(id)) }; queueMicrotask(() => request.onsuccess()); return request; },
        put(record) { tx.record = structuredClone(record); },
      }; } };
      setTimeout(() => {
        if (tx.cancelled) return;
        if (tx.readFailed) { tx.error = new Error('Device read failed'); tx.onabort(); }
        else if (tx.record && failSave) { tx.error = new Error('Quota exceeded'); tx.onabort(); }
        else { if (tx.record) store.set(tx.record.recordId ?? tx.record.id, tx.record); tx.oncomplete(); }
      }, 0);
      return tx;
    } };
    const request = { result: db }; queueMicrotask(() => request.onsuccess()); return request;
  } };
  w.eval(source); await settle(); await until(() => !d.body.textContent.includes('Reading saved records'));
}
function button(text) { const found = [...d.querySelectorAll('button')].find(el => el.textContent === text); assert.ok(found, text); return found; }
function input(label) { const found = [...d.querySelectorAll('label')].find(el => el.textContent.startsWith(label))?.querySelector('input,select,textarea'); assert.ok(found, label); return found; }
async function set(el, value) {
  const proto = el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new w.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); await settle();
}
async function click(el) { assert.ok(!el.disabled); el.click(); await settle(); await until(() => !d.body.textContent.includes('Saving…')); }
await open();
assert.equal(d.querySelector('.new-entry-link').textContent, '+ New');
await click(d.querySelector('.new-entry-link'));
await set(d.querySelector('[name="project"]'), 'Fictional project A');
await set(d.querySelector('[name="pillar"]'), 'Education');
await set(d.querySelector('[name="entryType"]'), 'people served');
await set(d.querySelector('[name="peopleServed"]'), '0');
const picker = d.querySelector('input[type="file"]');
Object.defineProperty(picker, 'files', { configurable: true, value: [new File(['source-photo'], 'test.png', { type: 'image/png' })] });
picker.dispatchEvent(new w.Event('change', { bubbles: true }));
await until(() => d.querySelectorAll('.photo-preview').length === 1);
assert.equal(d.querySelectorAll('.photo-preview').length, 1);
assert.match(d.body.textContent, /permission was denied/);
await set(input('Person '), 'Fictional child');
await click(input('Person is a child'));
await set(input('Consent giver'), 'Fictional guardian');
await set(input('Consent date'), '2026-12-01');
await set(input('Consent scope'), 'Synthetic testing only');
await set(input('Guardian name'), 'Fictional guardian');
await click(input('Consent given'));
await click(input('Guardian consent recorded'));
await click(input('I listed every'));
await click(button('Save on this browser'));
assert.equal(rows.size, 1);
const original = [...rows.values()][0];
assert.equal(original.data.peopleServed, '0');
assert.equal(original.photos[0].blob.type, 'image/jpeg');
assert.deepEqual(new Uint8Array(await original.photos[0].blob.arrayBuffer()), syntheticJpeg);
assert.equal(original.consentEvidence[0].date, '2026-12-01');
assert.equal(original.location.status, 'unresolved');
assert.match(d.body.textContent, /Saved on this browser/);
// The primary New action must not reuse a saved record's identity or its captured evidence.
await click(d.querySelector('.new-entry-link'));
assert.equal(d.querySelector('#entry-title').textContent, 'New local draft');
assert.equal(d.querySelector('[name="project"]').value, '');
assert.equal(d.querySelector('[name="entryType"]').value, 'visit');
assert.equal(d.querySelectorAll('.photo-preview').length, 0);
assert.match(d.body.textContent, /Not captured yet/);
await set(d.querySelector('[name="project"]'), 'Fictional project B');
await set(d.querySelector('[name="pillar"]'), 'Education');
await set(input('Note'), 'A separate second visit');
await click(button('Save on this browser'));
assert.equal(rows.size, 2);
const second = [...rows.values()].find(record => record.id !== original.id);
assert.equal(second.data.note, 'A separate second visit');
assert.equal(second.photos.length, 0);
assert.deepEqual(second.consentEvidence, []);
assert.equal(rows.get(original.id).photos.length, 1);
dom.window.close(); await open();
assert.equal(d.querySelectorAll('.saved-records > li').length, 2, 'both records reopen');
assert.equal(rows.get(original.id).data.peopleServed, '0');
dom.window.close();
rows.delete(second.id); // Remaining scenarios continue from the first saved photo.
await open(); await click(button('Edit saved record'));
assert.equal(d.querySelectorAll('.photo-preview').length, 1);
assert.equal(input('Guardian name').value, 'Fictional guardian');
assert.equal(input('Consent date').value, '2026-12-01');
assert.equal(d.querySelector('[name="peopleServed"]').value, '0');
await set(input('Note'), 'Preserve this after quota failure');
failSave = true; await click(button('Save on this browser'));
assert.match(d.body.textContent, /Could not save/);
assert.equal(input('Note').value, 'Preserve this after quota failure');
assert.equal(rows.get(original.id).data.note, '');
assert.equal(rows.get(original.id).photos.length, 1);
failSave = false; await click(button('Save on this browser'));
assert.equal(rows.size, 1, 'resave/retry must retain draft ID');
assert.equal(rows.get(original.id).data.note, 'Preserve this after quota failure');
assert.equal(rows.get(original.id).photos.length, 1);
assert.equal(d.querySelector('h1').textContent, 'Records');
// Two tabs editing one saved record must keep the losing edit durably, not last-write-wins.
await click(button('Edit saved record'));
await set(input('Note'), 'This tab alternative');
rows.set(original.id, { ...rows.get(original.id), localVersion: 'other-tab-version', data: { ...rows.get(original.id).data, note: 'Other tab version' } });
await click(button('Save on this browser'));
assert.equal(rows.size, 2);
assert.equal(rows.get(original.id).data.note, 'Other tab version');
const fork = [...rows.values()].find(record => record.conflictOf === original.id);
assert.equal(fork.data.note, 'This tab alternative');
assert.deepEqual(new Uint8Array(await fork.photos[0].blob.arrayBuffer()), syntheticJpeg);
assert.match(d.body.textContent, /neither version was overwritten/);
assert.equal(d.querySelectorAll('.conflict-comparison').length, 2);
// A page change preserves unfinished inputs, rather than unmounting the capture form.
await click(button('Edit saved record'));
await set(input('Note'), 'Unsaved navigation test');
w.location.hash = '/field/queue'; await settle();
assert.equal(d.querySelector('h1').textContent, 'Review & send');
assert.match(d.body.textContent, /You have unsaved work/);
w.location.hash = '/field'; await settle();
assert.equal(d.querySelector('.new-entry-link').textContent, 'Resume unsaved entry');
await click(d.querySelector('.new-entry-link'));
assert.equal(input('Note').value, 'Unsaved navigation test');
dom.window.close();
// Local queue preparation is durable but never represents server delivery.
rows.clear();
for (let i = 0; i < 10; i++) rows.set(`queue-${i}`, { ...structuredClone(original), id: `queue-${i}`, localVersion: `seed-${i}`, location: { status: 'captured', latitude: -9.43, longitude: 159.95, accuracy: 10, capturedAt: '2026-12-02T00:00:00Z' } });
await open(); w.location.hash = '/field/queue'; await settle();
assert.ok(button('Check database connection'));
assert.ok(![...d.querySelectorAll('button')].some(el => el.textContent === 'Send test visit'), 'No send control before explicit authenticated connection');
failSave = true; await click(button('Add to local queue'));
assert.match(d.body.textContent, /Could not update the local queue/);
assert.equal([...rows.values()].filter(record => record.status === 'queued').length, 0);
failSave = false;
for (let i = 0; i < 10; i++) await click(button('Add to local queue'));
assert.equal([...rows.values()].filter(record => record.status === 'queued').length, 10);
assert.equal(rows.size, 10);
// A second tab with the same pre-queue snapshot can repeat staging without a duplicate fork.
const queuedSnapshot = structuredClone(rows.get('queue-0'));
const sourceStorage = readFileSync(new URL('../src/field/storage.ts', import.meta.url), 'utf8');
const ts = await import('typescript');
const { outputText: storageJs } = ts.transpileModule(sourceStorage, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
const { saveVersionedRecord, setRecordTrashed } = await import('data:text/javascript;base64,' + Buffer.from(storageJs).toString('base64'));
globalThis.indexedDB = w.indexedDB;
const repeatedQueue = await saveVersionedRecord(queuedSnapshot, 'seed-0');
delete globalThis.indexedDB;
assert.equal(repeatedQueue.record.id, 'queue-0'); assert.equal(rows.size, 10);
dom.window.close();
await open(); w.location.hash = '/field/queue'; await settle();
assert.equal(d.querySelectorAll('.delivery-wait').length, 10);
assert.match(d.querySelector('.saved-records > li').textContent, /Local only/);
assert.match(d.body.textContent, /10 queued entries can’t be sent/);
w.fetch = async () => Response.json({
  staffId: '100', actorId: '101', targets: [{ kind: 'project', id: '30', name: 'Fictional project', pillar: 'EDU' }],
});
await click(button('Check database connection'));
assert.match(d.body.textContent, /Connected staff account/);
assert.ok(![...d.querySelectorAll('label')].some(el => el.textContent.includes('Actual project/business')),
  'Photo or story records must not prompt for a delivery destination');
assert.ok(![...d.querySelectorAll('button')].some(el => el.textContent === 'Send test visit'));
assert.match(d.querySelector('.field-navigation').textContent, /Review & send \(10\)/);
for (const row of rows.values()) assert.deepEqual(new Uint8Array(await row.photos[0].blob.arrayBuffer()), syntheticJpeg);
await click(button('Edit saved record')); await set(input('Note'), 'Correction after local queuing'); await click(button('Save on this browser'));
assert.equal(rows.size, 10);
assert.equal([...rows.values()].filter(record => record.status === 'queued').length, 9, 'editing a queued record must invalidate local queue readiness');
dom.window.close();
failRead = true; await open();
assert.match(d.body.textContent, /does not mean they are missing/);
assert.ok(!d.body.textContent.includes('No saved records yet.'));
assert.equal(d.querySelector('form > fieldset').disabled, true);
failRead = false; await click(button('Retry reading saved records'));
await until(() => !d.body.textContent.includes('Reading saved records'));
assert.equal(d.querySelector('form > fieldset').disabled, false);
assert.equal(rows.size, 10);
dom.window.close();
// Recoverable Trash preserves photos, drops queue readiness and survives reopening.
await open();
const target = [...d.querySelectorAll('.saved-records > li')].find(card => rows.get(card.querySelector('.record-id').textContent)?.status === 'queued');
const targetId = target.querySelector('.record-id').textContent;
const move = [...target.querySelectorAll('button')].find(button => button.textContent === 'Move to Trash');
failSave = true; await click(move);
assert.equal(rows.get(targetId).trashedAt, undefined, 'failed trash action must leave the entry active');
failSave = false; await click(move);
assert.ok(rows.get(targetId).trashedAt);
assert.equal(rows.get(targetId).status, 'local-draft');
assert.equal(rows.get(targetId).queuedAt, undefined);
assert.deepEqual(new Uint8Array(await rows.get(targetId).photos[0].blob.arrayBuffer()), syntheticJpeg);
assert.match(d.querySelector('.field-navigation').textContent, /Review & send \(8\)/);
dom.window.close(); await open();
assert.match(d.querySelector('.trash-records summary').textContent, /Trash \(1\)/);
await click(button('Restore entry'));
assert.equal(rows.get(targetId).trashedAt, undefined);
assert.equal(rows.get(targetId).status, 'local-draft');
assert.equal(rows.size, 10);
assert.deepEqual(new Uint8Array(await rows.get(targetId).photos[0].blob.arrayBuffer()), syntheticJpeg);
globalThis.indexedDB = w.indexedDB;
await assert.rejects(setRecordTrashed(targetId, 'stale-version', true), /changed in another tab/);
delete globalThis.indexedDB;
assert.equal(rows.get(targetId).trashedAt, undefined);
dom.window.close();
console.log('PASS Trash/Restore: failed write preserves active record; queued entry removed from queue, photos retained across reopen/restore; stale trash action rejected.');
console.log('PASS built field UI: GPS denial, photo/zero/consent persistence, failed-save recovery, stable IDs, separate views preserve inputs and conflicting edits persist both photo-bearing versions. API/codec/IDB doubles only.');
console.log('PASS ten photo-bearing drafts queued/reopened locally, queue failure leaves saved work intact, queued edits return to draft; photo delivery remains unavailable. Test doubles, not airplane-mode/server acceptance.');
console.log('PASS failed reads do not pretend storage is empty, pause writes and recover on retry without deleting records.');

// A persisted training receipt follows only the matching saved capture, including offline reopens.
rows.clear();
await open();
w.location.hash = '/field/queue'; await settle();
w.fetch = async (path, options) => {
  if (path === '/api/v1/field/bootstrap') return Response.json({
    staffId: '100', actorId: '101', trainingRole: 'recorder',
    targets: [{ kind: 'project', id: '30', name: 'Fictional training project', pillar: 'EDU' }],
  });
  if (path === '/api/v1/session') return Response.json({ authenticated: true, user: { id: '100' }, csrfToken: 'fixture' });
  assert.equal(path, '/api/v1/field-entries/sync');
  const { clientId, operationId } = JSON.parse(options.body);
  return Response.json({ clientId, operationId, entryId: '4', revisionId: '9', version: 1, reviewStatus: 'pending' });
};
const card = () => d.querySelector('.saved-records > li');
await click(button('Check database connection'));
await click(button('Queue training visit'));
assert.match(card().textContent, /Queued locally/);
await click(button('Send training visit'));
await until(() => card().textContent.includes('Delivered for staff review'));
assert.ok(button('This saved version was delivered').disabled);
assert.doesNotMatch(card().textContent, /Queued|Check delivery/);
assert.match(d.querySelector('.field-navigation').textContent, /Review & send \(0\)/);
dom.window.close();
await open(); // Default fetch throws. Reading the saved receipt must work offline.
assert.match(card().textContent, /Receipt for revision 9/);
w.location.hash = '/field/queue'; await settle();
assert.doesNotMatch(card().textContent, /Queued|Check delivery/);
dom.window.close();
// Trash changes only the local state. It must not erase an acknowledged delivery.
await open();
await click(button('Move to Trash'));
dom.window.close();
await open();
await click(button('Restore entry'));
assert.match(card().textContent, /Receipt for revision 9/);
assert.match(d.body.textContent, /already delivered/i);
dom.window.close();
await open();
w.location.hash = '/field/queue'; await settle();
assert.match(card().textContent, /Delivered for staff review/);
assert.doesNotMatch(card().textContent, /Add to local queue|Queued locally/);
assert.match(d.querySelector('.field-navigation').textContent, /Review & send \(0\)/);
assert.equal(jobs.size, 1);
dom.window.close();
console.log('PASS restoring an unchanged delivered visit offline preserves the receipt without another send.');

const [savedVisit] = rows.values();
savedVisit.status = 'queued';
savedVisit.data.note += ' (newer edit)';
await open();
assert.match(card().textContent, /Queued locally/);
assert.doesNotMatch(card().textContent, /Delivered for staff review/);
assert.match(d.querySelector('.field-navigation').textContent, /Review & send \(1\)/);
dom.window.close();
console.log('PASS training receipt updates both views immediately and offline after reload. Changed versions remain queued.');

// An interrupted send is still uncertain after reopening. Retrying cannot change the original destination.
rows.clear();
jobs.clear();
const visit = {
  ...structuredClone(queuedSnapshot), id: 'field-text-visit',
  data: { ...queuedSnapshot.data, entryType: 'visit', peopleServed: '', consents: [], note: 'Fictional text note' },
  photos: [], consentEvidence: [], peopleComplete: false,
};
rows.set(visit.id, visit);
const requests = [];
async function connection(path, options) {
  if (path === '/api/v1/field/bootstrap') return Response.json({
    staffId: '100', actorId: '101', targets: [{ kind: 'project', id: '30', name: 'Original project', pillar: 'EDU' }],
  });
  if (path === '/api/v1/session') return Response.json({ authenticated: true, user: { id: '100' }, csrfToken: 'fixture' });
  assert.equal(path, '/api/v1/field-entries/sync');
  const payload = JSON.parse(options.body);
  requests.push(payload);
  if (requests.length === 1) throw Error('Interrupted reply');
  return Response.json({ clientId: payload.clientId, operationId: payload.operationId, entryId: '5',
    revisionId: '10', version: 1, reviewStatus: 'pending' });
}
await open();
w.fetch = connection;
w.location.hash = '/field/queue'; await settle();
await click(button('Check database connection'));
await set(input('Actual project/business'), '0');
await click(button('Send test visit'));
await until(() => card().textContent.includes('Delivery unconfirmed'));
dom.window.close();
await open();
assert.match(card().textContent, /Delivery unconfirmed/);
w.fetch = connection;
w.location.hash = '/field/queue'; await settle();
await click(button('Check database connection'));
assert.ok(!d.querySelector('[aria-label="Database visit connection"] select'));
assert.match(d.body.textContent, /Saved destination · Original project/);
await click(button('Retry pending visit'));
await until(() => card().textContent.includes('Receipt for revision 10'));
assert.deepEqual(requests[1], requests[0]);
await click(button('Edit saved record'));
await click(button('Save on this browser'));
assert.match(card().textContent, /Receipt for revision 10/);
assert.doesNotMatch(d.body.textContent, /nothing has been sent/i);
dom.window.close();
console.log('PASS uncertain visit status, saved destination, original retry and unchanged receipt after save.');
