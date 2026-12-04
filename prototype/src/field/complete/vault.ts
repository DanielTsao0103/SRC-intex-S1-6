export interface Profile{id:string;label:string;salt:string;iv:string;wrapped:string}
export interface Vault{staffId:string;label:string;key:CryptoKey}
export interface Stored<T>{id:string;version:number;value:T}
interface Box{id:string;staffId:string;version:number;iv:string;cipher:string}
const bytes=(value:string)=>Uint8Array.from(atob(value),ch=>ch.charCodeAt(0));
export function base64(value:Uint8Array):string {let result='';for(let i=0;i<value.length;i+=16384)result+=String.fromCharCode(...value.subarray(i,i+16384));return btoa(result);}
async function encode(value:unknown):Promise<unknown>{if(value instanceof Blob)return {$blob:base64(new Uint8Array(await value.arrayBuffer())),type:value.type};if(Array.isArray(value))return Promise.all(value.map(encode));if(value&&typeof value==='object')return Object.fromEntries(await Promise.all(Object.entries(value).map(async([key,item])=>[key,await encode(item)])));return value;}
function decode(value:unknown):unknown{if(Array.isArray(value))return value.map(decode);if(value&&typeof value==='object'){const obj=value as Record<string,unknown>;if(typeof obj.$blob==='string')return new Blob([bytes(obj.$blob)],{type:String(obj.type)});return Object.fromEntries(Object.entries(obj).map(([key,item])=>[key,decode(item)]));}return value;}
export async function encrypt(key:CryptoKey,value:unknown,aad:string):Promise<{iv:string;cipher:string}>{const iv=crypto.getRandomValues(new Uint8Array(12)),plain=new TextEncoder().encode(JSON.stringify(await encode(value)));const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(aad)},key,plain);return {iv:base64(iv),cipher:base64(new Uint8Array(cipher))};}
export async function decrypt<T>(key:CryptoKey,box:{iv:string;cipher:string},aad:string):Promise<T>{const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(box.iv),additionalData:new TextEncoder().encode(aad)},key,bytes(box.cipher));return decode(JSON.parse(new TextDecoder().decode(plain))) as T;}
export async function database():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{let blocked=false;const request=indexedDB.open('src-field-vault-v2',1);request.onupgradeneeded=()=>{for(const name of ['profiles','items','jobs','keys','control'])request.result.createObjectStore(name,{keyPath:'id'});};request.onblocked=()=>{blocked=true;reject(new Error('Close other field tabs and retry.'));};request.onerror=()=>reject(request.error);request.onsuccess=()=>{if(blocked){request.result.close();return;}request.result.onversionchange=()=>request.result.close();resolve(request.result);};});}
export async function readStore<T>(store:string):Promise<T[]>{const db=await database();try{return await new Promise((resolve,reject)=>{const tx=db.transaction(store),request=tx.objectStore(store).getAll();tx.oncomplete=()=>resolve(request.result);tx.onabort=tx.onerror=()=>reject(tx.error);});}finally{db.close();}}
export async function writeStore<T extends {id:string}>(store:string,value:T,expected?:number|null):Promise<void>{const db=await database();try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction(store,'readwrite'),items=tx.objectStore(store);let error:Error|undefined;const request=items.get(value.id);request.onsuccess=()=>{if(expected!==undefined&&(request.result?.version??null)!==expected){error=new Error('Another tab saved this record. Both versions must be preserved.');tx.abort();return;}items.put(value);};tx.oncomplete=()=>resolve();tx.onabort=tx.onerror=()=>reject(error??tx.error??new Error('Device storage write failed.'));});}finally{db.close();}}
async function passKey(passphrase:string,salt:string):Promise<CryptoKey>{const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(passphrase),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes(salt)},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
// Device keys stay in IndexedDB. Portable backups include only the wrapped profile.
interface DeviceAccess {
  id: string;
  wrapped: string;
  key: CryptoKey;
  recovery?: {iv:string;cipher:string};
  credential?: string;
}
const deviceId = (id: string) => 'device:' + id;
async function deviceAccess(profile: Profile) {
  return (await readStore<DeviceAccess>('control')).find(row =>
    row.id === deviceId(profile.id) && row.wrapped === profile.wrapped);
}

export async function createVault(staffId: string, label: string, passphrase?: string): Promise<Vault> {
  const code = passphrase ?? base64(crypto.getRandomValues(new Uint8Array(24)));
  if (code.trim().length < 12 || code.length > 256) throw new Error('Use an offline passphrase of 12 to 256 characters.');
  const salt = base64(crypto.getRandomValues(new Uint8Array(16)));
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const key = await crypto.subtle.importKey('raw', raw, {name:'AES-GCM'}, false, ['encrypt','decrypt']);
  const wrapped = await encrypt(await passKey(code, salt), base64(raw), 'field-wrap:' + staffId);
  const profile = {id:staffId, label, salt, iv:wrapped.iv, wrapped:wrapped.cipher};
  const recovery = passphrase === undefined ? await encrypt(key, code, 'backup:' + staffId) : undefined;
  const db = await database();
  try {
    await new Promise<void>((resolve,reject) => {
      const tx = db.transaction(['profiles','control'], 'readwrite');
      tx.objectStore('profiles').add(profile);
      if (recovery) tx.objectStore('control').add({id:deviceId(staffId), wrapped:profile.wrapped, key, recovery});
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error?.name === 'ConstraintError'
        ? new Error('This workspace was already created. Reload to open it.') : tx.error);
    });
  } finally { db.close(); }
  return {staffId,label,key};
}

export async function staffVault(staffId:string, label:string):Promise<Vault | null> {
  const profile = (await readStore<Profile>('profiles')).find(row => row.id === staffId);
  if (!profile) return createVault(staffId, label);
  const access = await deviceAccess(profile);
  return access ? {staffId, label, key:access.key} : null;
}

export async function linkExisting(profile:Profile, code:string):Promise<Vault> {
  const vault = await unlock(profile, code);
  await writeStore('control', {id:deviceId(profile.id), wrapped:profile.wrapped, key:vault.key}, null);
  return vault;
}

export async function backupCode(vault:Vault) {
  const row = (await readStore<DeviceAccess>('control')).find(item => item.id === deviceId(vault.staffId));
  return row?.recovery ? decrypt<string>(vault.key, row.recovery, 'backup:' + vault.staffId) : '';
}

export async function offlineProfiles() {
  const access = await readStore<DeviceAccess>('control');
  return (await readStore<Profile>('profiles')).filter(profile =>
    access.some(row => row.id === deviceId(profile.id) && row.wrapped === profile.wrapped && row.credential));
}

export async function enableScreenLock(vault:Vault) {
  if (!window.PublicKeyCredential || !await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) {
    throw new Error('Screen lock is unavailable here. Keep the app open to work offline or sign in again online.');
  }
  const credential = await navigator.credentials.create({publicKey:{
    challenge:crypto.getRandomValues(new Uint8Array(32)),
    rp:{name:'SR&C Field notes'},
    user:{id:crypto.getRandomValues(new Uint8Array(32)),name:vault.label,displayName:vault.label},
    pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
    authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},
    timeout:60000
  }});
  if (!(credential instanceof PublicKeyCredential)) throw new Error('Screen lock setup cancelled.');
  const row = (await readStore<DeviceAccess>('control')).find(item => item.id === deviceId(vault.staffId));
  if (!row) throw new Error('Sign in online before setting up offline access.');
  await writeStore('control',{...row,credential:base64(new Uint8Array(credential.rawId))});
}

export async function screenUnlock(profile:Profile):Promise<Vault> {
  const access = await deviceAccess(profile);
  if (!access?.credential) throw new Error('Sign in online to set up offline access.');
  const credential = await navigator.credentials.get({publicKey:{
    challenge:crypto.getRandomValues(new Uint8Array(32)), userVerification:'required', timeout:60000,
    allowCredentials:[{type:'public-key',id:bytes(access.credential),transports:['internal']}]
  }});
  if (!(credential instanceof PublicKeyCredential) || base64(new Uint8Array(credential.rawId)) !== access.credential) {
    throw new Error('Device unlock cancelled.');
  }
  return {staffId:profile.id,label:profile.label,key:access.key};
}

export async function unlock(profile:Profile,passphrase:string):Promise<Vault>{try{const raw=await decrypt<string>(await passKey(passphrase,profile.salt),{iv:profile.iv,cipher:profile.wrapped},'field-wrap:'+profile.id);return {staffId:profile.id,label:profile.label,key:await crypto.subtle.importKey('raw',bytes(raw),{name:'AES-GCM'},false,['encrypt','decrypt'])};}catch{throw new Error('That offline passphrase did not unlock this workspace. Saved data is unchanged.');}}
export async function loadItems<T>(vault:Vault,prefix:string):Promise<Stored<T>[]>{const boxes=(await readStore<Box>('items')).filter(box=>box.staffId===vault.staffId&&box.id.startsWith(vault.staffId+':'+prefix));return Promise.all(boxes.map(async box=>({id:box.id.slice(vault.staffId.length+1),version:box.version,value:await decrypt<T>(vault.key,box,'field-item:'+box.id)})));}
export async function saveItem(vault:Vault,id:string,value:unknown,expected:number|null):Promise<number>{const key=vault.staffId+':'+id,version=(expected??0)+1,box=await encrypt(vault.key,value,'field-item:'+key);await writeStore('items',{id:key,staffId:vault.staffId,version,...box},expected);return version;}
const MAX_BACKUP_BYTES=50_000_000;
const MAX_BACKUP_ITEMS=2000;

export async function exportVault(vault:Vault):Promise<Blob>{
 const profile=(await readStore<Profile>('profiles')).find(p=>p.id===vault.staffId);
 const items=(await readStore<Box>('items')).filter(item=>item.staffId===vault.staffId);
 if(!profile)throw new Error('The workspace profile is unavailable.');
 const backup=new Blob([JSON.stringify({format:'src-field-encrypted-v2',profile,items})],{type:'application/json'});
 if(items.length>MAX_BACKUP_ITEMS||backup.size>MAX_BACKUP_BYTES){
   throw new Error('This workspace exceeds the 50 MB or 2,000-record restore limit. Keep this device’s saved data and contact staff before clearing it.');
 }
 return backup;
}

export async function importVault(file:File,passphrase:string):Promise<void>{
 if(file.size>MAX_BACKUP_BYTES)throw new Error('Choose an encrypted backup of 50 MB or less.');
 let value;
 try{value=JSON.parse(await file.text());}
 catch{throw new Error('Choose a valid encrypted workspace backup file.');}
 const profile=value?.profile as Profile|undefined;
 if(value?.format!=='src-field-encrypted-v2'||!profile||typeof profile.id!=='string'||
   !/^\d+$/.test(profile.id)||![profile.salt,profile.iv,profile.wrapped,profile.label].every(v=>typeof v==='string')||
   !Array.isArray(value.items)||value.items.length>MAX_BACKUP_ITEMS){
   throw new Error('This is not a supported encrypted workspace backup.');
 }
 const items=value.items as Box[];
 if(items.some(item=>!item||item.staffId!==profile.id||typeof item.id!=='string'||
   !item.id.startsWith(profile.id+':')||typeof item.iv!=='string'||typeof item.cipher!=='string'||
   !Number.isSafeInteger(item.version)||item.version<1)||new Set(items.map(item=>item.id)).size!==items.length){
   throw new Error('Invalid encrypted records.');
 }
 const verified=await unlock(profile,passphrase);
 try{
   for(const item of items)await decrypt(verified.key,item,'field-item:'+item.id);
 }catch{throw new Error('This backup contains a damaged encrypted record. Existing data is unchanged.');}

 const db=await database();
 try{
   await new Promise<void>((resolve,reject)=>{
     const tx=db.transaction(['profiles','items'],'readwrite');
     let error:Error|undefined;
     const fail=()=>{
       error=new Error('This backup conflicts with existing device data. Use another browser profile or keep both backups. Existing data is unchanged.');
       tx.abort();
     };
     const profiles=tx.objectStore('profiles'),records=tx.objectStore('items');
     const old=profiles.get(profile.id);
     old.onsuccess=()=>{
       if(old.result&&JSON.stringify(old.result)!==JSON.stringify(profile)){fail();return;}
       profiles.put(profile);
       for(const item of items){
         const request=records.get(item.id);
         request.onsuccess=()=>{
           if(request.result&&JSON.stringify(request.result)!==JSON.stringify(item)){fail();return;}
           records.put(item);
         };
       }
     };
     tx.oncomplete=()=>resolve();
     tx.onabort=tx.onerror=()=>reject(error??tx.error);
   });
 }finally{db.close();}
}
