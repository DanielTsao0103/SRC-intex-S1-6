// Focused failure-path tests; native browser suite separately checks real IndexedDB.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {build} from '../node_modules/esbuild/lib/main.js';
const require=createRequire(join(process.env.FIELD_BROWSER_TOOLS??'/private/tmp/field-completion-browser','package.json'));
const {indexedDB,IDBObjectStore}=require('fake-indexeddb');globalThis.indexedDB=indexedDB;
const output=await build({entryPoints:['prototype/src/field/complete/vault.ts'],bundle:true,write:false,format:'esm',platform:'browser'});
const v=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64'));
const pass='Synthetic vault passphrase only';const a=await v.createVault('1','Synthetic A',pass),b=await v.createVault('2','Synthetic B',pass);
const original={note:'Private synthetic observation',photo:new Blob(['synthetic photo bytes'],{type:'image/jpeg'})};
await v.saveItem(a,'record:one',original,null);assert.deepEqual(await v.loadItems(b,'record:'),[]);
const profile=(await v.readStore('profiles')).find(row=>row.id==='1');await assert.rejects(v.unlock(profile,'wrong password'),/did not unlock/);
const opened=await v.unlock(profile,pass);assert.equal((await v.loadItems(opened,'record:'))[0].value.note,original.note);assert.equal(await (await v.loadItems(opened,'record:'))[0].value.photo.text(),'synthetic photo bytes');
assert.ok(!JSON.stringify(await v.readStore('items')).includes(original.note));await assert.rejects(v.saveItem(a,'record:one',{note:'stale'},null),/Another tab/);
const outcomes=await Promise.allSettled([v.saveItem(a,'record:one',{note:'first'},1),v.saveItem(a,'record:one',{note:'second'},1)]);assert.equal(outcomes.filter(row=>row.status==='fulfilled').length,1);assert.equal(outcomes.filter(row=>row.status==='rejected').length,1);
const before=await v.readStore('items'),put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){if(this.name==='items')throw new DOMException('Synthetic quota full','QuotaExceededError');return put.apply(this,args);};try{await assert.rejects(v.saveItem(a,'record:quota',original,null));}finally{IDBObjectStore.prototype.put=put;}assert.deepEqual(await v.readStore('items'),before);
const backup=await v.exportVault(a);assert.ok(!(await backup.text()).includes(original.note));const json=JSON.parse(await backup.text());json.items[0].cipher='tampered';await assert.rejects(v.importVault(new File([JSON.stringify(json)],'backup.json'),pass),/damaged/);assert.deepEqual(await v.readStore('items'),before,'Failed import is atomic');
// Restore into a fresh database to prove ciphertext and Blob round-trip, not just export format.
await new Promise((resolve,reject)=>{const request=indexedDB.deleteDatabase('src-field-vault-v2');request.onsuccess=resolve;request.onerror=()=>reject(request.error);});const backupFile=new File([backup],'backup.json');
await assert.rejects(v.importVault(backupFile,'wrong original passphrase'),/did not unlock/);
await assert.rejects(v.importVault(new File([JSON.stringify({...json,items:[null]})],'bad.json'),pass),/Invalid encrypted records/);
await assert.rejects(v.importVault(new File([JSON.stringify(json)],'damaged.json'),pass),/damaged/);
assert.deepEqual(await v.readStore('profiles'),[],'Invalid restoration cannot reserve an account profile');
await v.importVault(backupFile,pass);const restored=await v.unlock((await v.readStore('profiles'))[0],pass);assert.equal((await v.loadItems(restored,'record:'))[0].version,2);
console.log('PASS vault: wrong passphrase, account isolation, ciphertext, one-winner CAS, quota rollback, atomic conflicting import and fresh restore.');

const attempts=await Promise.allSettled([v.createVault('9','Concurrent A','Concurrent passphrase A'),v.createVault('9','Concurrent B','Concurrent passphrase B')]);assert.equal(attempts.filter(r=>r.status==='fulfilled').length,1);const winner=attempts.findIndex(r=>r.status==='fulfilled'),winning=attempts[winner].value;await v.saveItem(winning,'record:race',{note:'Preserved winner',photo:new Blob(['evidence'])},null);const raceProfile=(await v.readStore('profiles')).find(p=>p.id==='9');const passes=['Concurrent passphrase A','Concurrent passphrase B'];await assert.rejects(v.unlock(raceProfile,passes[1-winner]));assert.equal((await v.loadItems(await v.unlock(raceProfile,passes[winner]),'record:'))[0].value.note,'Preserved winner');console.log('PASS concurrent first setup: exactly one key wrapper commits and its evidence remains decryptable.');

assert.equal(await v.staffVault('1','Synthetic A'),null);
await assert.rejects(v.linkExisting(profile,'invalid proof'));
await v.linkExisting(profile,pass);
assert.equal((await v.loadItems(await v.staffVault('1','Synthetic A'),'record:'))[0].version,2);
const fresh=await v.staffVault('11','New staff');
assert.equal(fresh.key.extractable,false);
const code=await v.backupCode(fresh),portable=await (await v.exportVault(fresh)).text();
assert.ok(code.length>=24 && !portable.includes(code));
await v.saveItem(fresh,'record:test',{note:'saved'},null);
assert.equal((await v.loadItems(await v.unlock(JSON.parse(portable).profile,code),'record:'))[0].value.note,'saved');
console.log('PASS old workspace linking, automatic staff access and portable recovery code.');
