import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/field/storage.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
const { saveVersionedRecord, readRecords } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
const saveRecord = record => saveVersionedRecord(record, null);
let transaction, request, closed;
let rows = [];
function setup() {
  closed = 0;
  const db = { close() { closed++; }, transaction() {
    transaction = { objectStore() { return { put() {}, get() { const pending = {}; queueMicrotask(() => pending.onsuccess()); return pending; }, getAll() { return { result: rows }; } }; } };
    return transaction;
  } };
  globalThis.indexedDB = { open() { request = { result: db }; queueMicrotask(() => request.onsuccess()); return request; } };
}
setup();
let settled = false;
const save = saveRecord({ id: 'test' }).then(() => { settled = true; });
await new Promise(resolve => setImmediate(resolve));
assert.equal(settled, false, 'request initiation must not show Saved');
transaction.oncomplete(); await save;
assert.equal(settled, true); assert.equal(closed, 1);
setup();
const failed = saveRecord({ id: 'test' });
await new Promise(resolve => setImmediate(resolve));
transaction.error = new Error('Quota exceeded'); transaction.onabort();
await assert.rejects(failed, /Quota exceeded/); assert.equal(closed, 1);
setup(); rows = [{ id: 'old', savedAt: '2026-12-01' }, { id: 'new', savedAt: '2026-12-02' }];
const reading = readRecords();
await new Promise(resolve => setImmediate(resolve)); transaction.oncomplete();
assert.deepEqual((await reading).map(item => item.id), ['new', 'old']); assert.equal(closed, 1);
setup();
globalThis.indexedDB.open = () => { request = { result: { close() { closed++; } } }; queueMicrotask(() => request.onblocked()); return request; };
await assert.rejects(saveRecord({ id: 'test' }), /Close other/);
request.onsuccess(); assert.equal(closed, 1, 'late connection after blocked open is closed');
delete globalThis.indexedDB;
console.log('PASS transaction completion before saved, quota/abort rejection, sorted reads, connection cleanup. Real-browser persistence tested separately.');
