import {QueueError,session} from './queue';
import {decrypt,encrypt,offlineProfiles,readStore,type Vault} from './vault';

const limit = 5 * 60_000;
const handoff = 'src-field-refresh-v1';
const generation = 'src-field-lock-v1';
export function withinGrace(left:number) {
  const elapsed = Date.now() - left;
  return Number.isSafeInteger(left) && elapsed >= 0 && elapsed < limit;
}

export function revokeRefresh() {
  try { sessionStorage.removeItem(handoff); } catch { /* Storage unavailable. */ }
  try { localStorage.setItem(generation, crypto.randomUUID()); } catch { /* No persistent resume. */ }
}

// A one-use, same-tab reload handoff. Never put a key, credential or record in web storage.
export async function resumeOffline() {
  try {
    const raw = sessionStorage.getItem(handoff);
    sessionStorage.removeItem(handoff);
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (!raw || nav?.type !== 'reload' || document.hidden) return;
    const {left,epoch,proof} = JSON.parse(raw);
    if (!withinGrace(left) || !epoch || localStorage.getItem(generation)!==epoch) return;
    // A browser can report online with no signal. Any server response uses
    // the ordinary staff sign-in path, including expired or switched accounts.
    if (navigator.onLine) {
      try { await session(); return; }
      catch (error) { if (!(error instanceof QueueError) || error.code!=='network') return; }
    }
    const profiles = await offlineProfiles();
    const rows = await readStore<{id:string;wrapped:string;key:CryptoKey;credential?:string}>('control');
    for (const profile of profiles) {
      const row=rows.find(r=>r.id==='device:'+profile.id && r.wrapped===profile.wrapped && r.credential);
      if (!row) continue;
      try {
        const owner=await decrypt<string>(row.key,proof,'field-refresh:'+epoch);
        if (owner===profile.id && withinGrace(left) && localStorage.getItem(generation)===epoch)
          return {staffId:profile.id,label:profile.label,key:row.key};
      } catch { /* Another offline profile. */ }
    }
  } catch { /* Missing or unavailable storage requires normal verification. */ }
}

export function watchAbsence(vault:Vault, personal:boolean, hide:()=>void, lock:()=>void) {
  let left:number|undefined, timer:number|undefined, stopped=false;
  let epoch='', proof:Awaited<ReturnType<typeof encrypt>>|undefined;
  if (personal) {
    try {
      epoch=localStorage.getItem(generation)||crypto.randomUUID();
      localStorage.setItem(generation,epoch);
      void encrypt(vault.key,vault.staffId,'field-refresh:'+epoch).then(value=>{proof=value;}).catch(()=>{});
    } catch { epoch=''; }
  }
  // Conceal the private screen in the app switcher without unmounting the entry.
  const content=document.getElementById('main');
  function cover(on:boolean) {
    if(content) content.style.visibility=on?'hidden':'';
  }
  function expire() {
    stopped=true;
    window.clearTimeout(timer);
    lock();
  }
  function away() {
    if (stopped || left!==undefined) return;
    cover(true);
    hide();
    if (!personal) return expire();
    left=Date.now();
    timer=window.setTimeout(expire,limit);
  }
  function leave() {
    away();
    try {
      if (!stopped && proof && left!==undefined && withinGrace(left) && localStorage.getItem(generation)===epoch)
        sessionStorage.setItem(handoff,JSON.stringify({left,epoch,proof}));
    } catch { /* Fall back to screen lock. */ }
  }
  function visibility() {
    if (document.hidden) return away();
    if (left===undefined || stopped) return;
    // Android can suspend timers while the phone is asleep.
    if (!withinGrace(left)) return expire();
    try {
      if (epoch && localStorage.getItem(generation)!==epoch) return expire();
      sessionStorage.removeItem(handoff);
    } catch { return expire(); }
    window.clearTimeout(timer);
    left=undefined;
    cover(false);
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',leave);
  window.addEventListener('pageshow',visibility);
  if (document.hidden) away();
  return ()=>{
    cover(false);
    stopped=true;
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',leave);
    window.removeEventListener('pageshow',visibility);
  };
}
