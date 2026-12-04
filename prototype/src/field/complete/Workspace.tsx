import {useEffect,useRef,useState} from 'react';
import {logout} from '../../data/authApi';
import {providerLogoutDestination} from './logout';
import {useFieldUpdate} from './useFieldUpdate';
import {EntryForm} from './EntryForm';
import {PublicResults} from './PublicResults';
import {ReviewWorkspace} from './ReviewWorkspace';
import {SavedRecordCard} from './SavedRecordCard';
import {SecurityPanel} from './SecurityPanel';
import {draftIssues,newDraft,recordGroup,type Draft,type FieldRecord,type Options,type QueueJob} from './model';
import {QueueError,activate,backgroundPreference,blockRecord,disableBackground,enqueue,jobsFor,makeJob,messageFor,pause,restoreQueue,retry,runQueue,session,request,setBackgroundPreference,switchAccount,adoptResolution,retireRejected} from './queue';
import {staffVault,linkExisting,backupCode,offlineProfiles,screenUnlock,enableScreenLock,decrypt,encrypt,exportVault,importVault,loadItems,readStore,saveItem,type Profile,type Stored,type Vault} from './vault';
type View='records'|'new'|'queue'|'review'|'results';
const viewForHash=():View=>location.hash.includes('/new')?'new':location.hash.includes('/queue')?'queue':location.hash.includes('/review')?'review':location.hash.includes('/results')?'results':'records';
function DeliveryFeedback({job, online, repeated}: {job: QueueJob; online: boolean; repeated: boolean}) {
  if (job.state === 'delivered' && job.delivery) {
    return <span className="field-feedback success">
      <strong>{repeated ? 'Already sent. No duplicate created.' : 'Sent to staff.'}</strong>
      {' '}Delivery receipt #{job.delivery.revisionId}. Staff review is separate.
    </span>;
  }
  if (job.state === 'queued' || job.state === 'syncing') {
    return <span className="field-feedback waiting">
      <strong>{online ? (job.state === 'syncing' ? 'Sending…' : 'Queued for sending.') : 'Queued offline.'}</strong>
      {' '}{online ? 'Waiting for a delivery receipt.' : 'This entry will send when you reconnect and are signed in.'}
    </span>;
  }
  if (job.state === 'failed' || job.state === 'blocked' || job.state === 'conflict') {
    return <span className="field-feedback attention">
      {job.state === 'conflict' ? 'Staff need to compare the two versions.' : 'Delivery needs attention. Your saved entry is still here.'}
    </span>;
  }
  return null;
}

export function FieldWorkspace(){
 const [deliveryWarning, setDeliveryWarning] = useState('');
 const [recentRecord, setRecentRecord] = useState<string | null>(null);
 const [repeatedJob, setRepeatedJob] = useState<string | null>(null);
 const [confirmedAt, setConfirmedAt] = useState<number | null>(null);
 const [settingsOpen,setSettingsOpen]=useState(false);
 const settingsButton=useRef<HTMLButtonElement>(null);
 const [backupRecovery, setBackupRecovery] = useState('');
 const [view,setView]=useState<View>(viewForHash),[profiles,setProfiles]=useState<Profile[]>([]),[vault,setVault]=useState<Vault|null>(null),[options,setOptions]=useState<Options|null>(null),[pending,setPending]=useState<Options|null>(null),[passphrase,setPassphrase]=useState(''),[records,setRecords]=useState<Stored<FieldRecord>[]>([]),[jobs,setJobs]=useState<QueueJob[]>([]),[editing,setEditing]=useState<Stored<FieldRecord>|null>(null),[draft,setDraft]=useState<Draft>(newDraft),[dirty,setDirty]=useState(false),[saving,setSaving]=useState(false),[saveLabel,setSaveLabel]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[queueBusy,setQueueBusy]=useState(false),[offlineReady,setOfflineReady]=useState('Preparing for offline use…'),[hidden,setHidden]=useState(false),[background,setBackground]=useState(true),[online,setOnline]=useState(navigator.onLine),[epoch,setEpoch]=useState(0);
 useEffect(() => {
   if (!vault) setDeliveryWarning('');
   if (view !== 'records' || !vault || hidden) setConfirmedAt(null);
   if (view !== 'queue' || !vault || hidden) {
     setRepeatedJob(null);
     setRecentRecord(null);
   }
 }, [view, vault, hidden]);
 const revealRecord=useRef<string|null>(null);
 const heading=useRef<HTMLHeadingElement>(null),status=useRef<HTMLParagraphElement>(null),saveRef=useRef(false),editRef=useRef(editing),draftRef=useRef(draft),dirtyRef=useRef(dirty),vaultRef=useRef(vault),stamp=useRef(0),queueRef=useRef(false),initial=useRef(true);
 const [serverStates,setServerStates]=useState<Record<string,{reviewStatus:string;revisionId:string;reason:string|null}>>({}),[serverLabel,setServerLabel]=useState('Current staff decisions have not been checked online.');
 const [photoProcessing,setPhotoProcessing]=useState(false);
 const [offerStaffSignIn,setOfferStaffSignIn]=useState(true);
 const processingPhoto=useRef(false);
 const photoNavigationMessage='Wait for the photo to finish processing before leaving this entry.';
 function photoActivity(processing:boolean){processingPhoto.current=processing;setPhotoProcessing(processing);}
 function protectPhotoNavigation(event:React.MouseEvent<HTMLAnchorElement>){
   if(processingPhoto.current){event.preventDefault();fail(new Error(photoNavigationMessage));}
 }
 const [backupFile,setBackupFile]=useState<File|null>(null),[backupPassphrase,setBackupPassphrase]=useState('');
 const recovery=useRef(new Map<string,{staffId:string;id:string;box:{iv:string;cipher:string}}>());
 editRef.current=editing;draftRef.current=draft;dirtyRef.current=dirty;vaultRef.current=vault;
 const updateReady = useFieldUpdate(
   view === 'records' && !!vault && loaded && online && !hidden && !settingsOpen &&
   !busy && !saving && !dirty && !photoProcessing && !queueBusy && !error &&
   !backupRecovery && !recovery.current.size && !jobs.some(job => job.state === 'syncing')
 );
 const navigate=(next:View)=>{location.hash=next==='records'?'/field':'/field/'+next;};
 function fail(value:unknown){setError(messageFor(value));setNotice('');}
 useEffect(()=>{setSettingsOpen(false);setBackupRecovery('');},[view,hidden,vault?.staffId]);
 useEffect(()=>{offlineProfiles().then(setProfiles).catch(fail);const change=()=>{
   if(processingPhoto.current&&viewForHash()!=='new'){
     history.replaceState(null,'','#/field/new');
     fail(new Error(photoNavigationMessage));
     return;
   }
   setView(viewForHash());
 };window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change);},[]);
 useEffect(()=>{document.title=`${view==='new'?'New entry':view==='queue'?'Delivery queue':view==='review'?'Staff review':view==='results'?'Reviewed results':'Records'} | SR&C Field`;if(initial.current){initial.current=false;return;}heading.current?.focus();},[view]);
 useEffect(()=>{
   if (view!=='records' || !revealRecord.current || hidden || !vault) return;
   const card=document.getElementById('record-'+revealRecord.current);
   revealRecord.current=null;
   const sent=card?.closest('details');
   if(sent)sent.open=true;
   card?.focus();
 },[view,hidden,vault]);
 // A long sign-in form can leave the newly unlocked workspace scrolled past New entry.
 useEffect(() => {
   if (vault && loaded && !hidden) {
     heading.current?.focus({preventScroll:true});
     window.scrollTo(0, 0);
   }
 }, [vault, loaded, hidden]);
 useEffect(()=>{if(error)status.current?.focus();},[error]);
 useEffect(()=>{let active=true;const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);if(!isSecureContext)setOfflineReady('HTTPS is required for private capture, installation and offline setup.');else if(!import.meta.env.PROD)setOfflineReady('Use the built preview to prepare offline opening.');else if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{if(active)setOfflineReady('Ready to open offline.');}).catch(()=>{if(active)setOfflineReady('Offline setup failed. Reconnect and reload to retry.');});else setOfflineReady('This browser cannot prepare offline opening.');return()=>{active=false;window.removeEventListener('online',update);window.removeEventListener('offline',update);};},[]);
 async function refresh(current:Vault){try{const rows=await loadItems<FieldRecord>(current,'record:');if(vaultRef.current?.staffId!==current.staffId)return;setRecords(rows.sort((a,b)=>b.value.savedAt.localeCompare(a.value.savedAt)));const currentJobs=await jobsFor(current);if(vaultRef.current?.staffId!==current.staffId)return;setJobs(currentJobs.sort((a,b)=>b.queuedAt.localeCompare(a.queuedAt)));setLoaded(true);}catch(failure){setLoaded(false);fail(new Error('Could not read saved records. Writes are paused; retry without clearing browser data.'));}}
 async function openWorkspace(current:Vault,newOptions?:Options){setBusy(true);setError('');try{let value=newOptions;if(!value)value=(await loadItems<Options>(current,'reference')).find(row=>row.id==='reference')?.value;if(!value||value.staffId!==current.staffId)throw new Error('Connect as this account once to load verified project references.');if(navigator.onLine){try{const active=await session();if(active.authenticated&&active.user?.id!==current.staffId)throw new Error('The server is signed in as another account. Sign in as this workspace owner first.');}catch(failure){if(failure instanceof Error&&failure.message.includes('another account'))throw failure;}}
 const old=(await loadItems<Options>(current,'reference')).find(row=>row.id==='reference');if(newOptions)await saveItem(current,'reference',newOptions,old?.version??null);
 vaultRef.current=current;setVault(current);setOptions(value);setPending(null);setPassphrase('');setHidden(false);setEditing(null);setDraft(newDraft());setDirty(false);setSaveLabel('');setBackground(await backgroundPreference(current.staffId));await restoreQueue(current);await refresh(current);
 const buffered=recovery.current.get(current.staffId);if(buffered?.staffId===current.staffId){const item=await decrypt<FieldRecord>(current.key,buffered.box,'field-memory-recovery:'+buffered.id);setEditing({id:'record:'+item.id,version:0,value:item});setDraft(item.draft);setDirty(true);setSaveLabel('Recovered unsaved work from this tab. Save it before closing.');recovery.current.delete(current.staffId);navigate('new');}
 }catch(failure){fail(failure);}finally{setBusy(false);}}
 async function enterStaffWorkspace(value: Options) {
   setBusy(true);
   setError('');
   setNotice('');
   try {
     if (!isSecureContext) throw new Error('Open the secure field app to access your records.');
     await switchAccount(value.staffId);
     const channel = new BroadcastChannel('src-field-account');
     channel.postMessage({switchTo:value.staffId});
     channel.close();
     const current = await staffVault(value.staffId, value.displayName);
     if (current) await openWorkspace(current, value);
     else setPending(value);
   } finally { setBusy(false); }
 }

 async function restoreExisting() {
   if (!pending) return;
   setBusy(true);
   try {
     const fresh = await request<Options>('/field/records/options');
     if (fresh.staffId !== pending.staffId) throw new Error('Sign in as the original recorder.');
     const profile = (await readStore<Profile>('profiles')).find(row => row.id === fresh.staffId);
     if (!profile) throw new Error('The original workspace could not be found.');
     await openWorkspace(await linkExisting(profile, passphrase), fresh);
   } catch (failure) { fail(failure); }
   finally { setPassphrase(''); setBusy(false); }
 }

 const catalogRequest = useRef(0);
 const [catalogMessage, setCatalogMessage] = useState('');
 async function updateCatalog(current: Vault, fresh: Options, requestId: number) {
   if (fresh.staffId !== current.staffId || fresh.schema !== 2 || !Array.isArray(fresh.targets))
     throw new Error('Could not verify this workspace’s project list.');
   const active = () => vaultRef.current === current && requestId === catalogRequest.current;
   if (!active()) return;
   const old = (await loadItems<Options>(current, 'reference')).find(row => row.id === 'reference');
   if (!active()) return;
   await saveItem(current, 'reference', fresh, old?.version ?? null);
   if (active()) setOptions(fresh);
 }
 async function refreshCatalog(current: Vault, explain = false) {
   const id = ++catalogRequest.current;
   setCatalogMessage('Refreshing projects and businesses…');
   try {
     type Counts = {eligible:number; archived:number; unassigned:number};
     const path = '/field/records/options' + (explain && options?.role === 'Admin' ? '?catalog=summary' : '');
     const {catalog, ...fresh} = await request<Options & {catalog?:Record<'project'|'business', Counts>}>(path);
     await updateCatalog(current, fresh, id);
     if (vaultRef.current === current && id === catalogRequest.current)
       setCatalogMessage('Project and business list updated for offline use.' + (catalog
         ? (['project','business'] as const).map(kind => {
             const counts = catalog[kind];
             return ' ' + (kind === 'project' ? 'Projects' : 'Businesses') + ': ' + counts.eligible +
               ' available, ' + counts.unassigned + ' missing a pillar, ' + counts.archived + ' archived.';
           }).join('')
         : ''));
   } catch {
     if (vaultRef.current === current && id === catalogRequest.current)
       setCatalogMessage('Could not refresh. Your saved list is still available. Check your connection and staff sign-in.');
   }
 }
 useEffect(() => {
   setCatalogMessage('');
   if (!vault || hidden) return;
   const reconnect = () => void refreshCatalog(vault);
   window.addEventListener('online', reconnect);
   return () => {
     catalogRequest.current++;
     window.removeEventListener('online', reconnect);
   };
 }, [vault, hidden]);

 // A background delivery can add a named target after the reconnect refresh.
 const catalogReceipts = useRef(new Set<string>());
 useEffect(() => {
   if (!vault || !online || hidden) return;
   const added = jobs.filter(job => job.staffId === vault.staffId && job.receipt &&
     job.payload.targetId === 'new' && !catalogReceipts.current.has(job.id));
   if (!added.length) return;
   for (const job of added) catalogReceipts.current.add(job.id);
   void refreshCatalog(vault);
 }, [vault, online, hidden, jobs]);

 async function openWithDevice(profile:Profile) {
   setBusy(true);
   try {
     const current = await screenUnlock(profile);
     let fresh: Options | undefined;
     if (navigator.onLine) {
       try {
         const verified = await request<Options>('/field/records/options');
         if (verified.staffId !== profile.id) throw new Error('Sign in as this workspace owner.');
         fresh = verified;
       } catch (failure) {
         // Some phones report a connection even when there is no usable signal.
         if (!(failure instanceof QueueError) || failure.code !== 'network') throw failure;
       }
     }
     if (vaultRef.current) {
       if (vaultRef.current.staffId !== profile.id) throw new Error('Choose your own account.');
       if (fresh) await updateCatalog(vaultRef.current, fresh, ++catalogRequest.current);
       setHidden(false);
       setError('');
     } else await openWorkspace(current, fresh);
   } catch (failure) { fail(failure); }
   finally { setBusy(false); }
 }

 async function prepareOffline() {
   if (!vault) return;
   setBusy(true);
   try {
     await enableScreenLock(vault);
     setProfiles(await offlineProfiles());
     setNotice('Screen lock is ready for offline use.');
   } catch (failure) { fail(failure); }
   finally { setBusy(false); }
 }
 function change(entryId: string, next: Draft, automaticLocation = false) {
   if(!vaultRef.current||editRef.current?.value.id!==entryId||(viewForHash()!=='new'&&!processingPhoto.current))return;
   setDraft(next);
   // Keep initial GPS in memory until the user edits or explicitly saves this entry.
   if (automaticLocation && !dirtyRef.current && !saveRef.current && editRef.current?.version === 0) return;
   setConfirmedAt(null);
   stamp.current++;
   setDirty(true);
   setSaveLabel('Unsaved changes.');
   setError('');
 }
 async function saveDraft():Promise<boolean>{const current=vaultRef.current,source=editRef.current;if(!current||!source||saveRef.current||!loaded)return false;if(!dirtyRef.current&&source.version>0){setSaveLabel('Saved on this device.');return true;}saveRef.current=true;setSaving(true);setError('');const capturedStamp=stamp.current;const item:FieldRecord={...source.value,draft:draftRef.current,savedAt:new Date().toISOString(),status:'draft'};
 try{let saved:Stored<FieldRecord>;try{const version=await saveItem(current,'record:'+item.id,item,source.version||null);saved={id:'record:'+item.id,version,value:item};}catch(failure){if(!(failure instanceof Error)||!failure.message.includes('Another tab'))throw failure;const alternative={...item,id:crypto.randomUUID(),conflictOf:item.id};const version=await saveItem(current,'record:'+alternative.id,alternative,null);saved={id:'record:'+alternative.id,version,value:alternative};setNotice('A newer local version exists. Both copies are saved separately; compare them before queuing.');}
 if(vaultRef.current?.staffId!==current.staffId)return false;setEditing(saved);editRef.current=saved;if(stamp.current===capturedStamp){setSaveLabel('Saved on this device.');setDirty(false);dirtyRef.current=false;recovery.current.delete(current.staffId);}else setEpoch(value=>value+1);await refresh(current);void navigator.storage?.persist?.().catch(()=>false);return stamp.current===capturedStamp;
 }catch(failure){recovery.current.set(current.staffId,{staffId:current.staffId,id:item.id,box:await encrypt(current.key,item,'field-memory-recovery:'+item.id)});setSaveLabel('Save failed. Keep this tab open and retry without clearing app data.');fail(failure);return false;}finally{saveRef.current=false;setSaving(false);}}
 useEffect(()=>{if(!dirty||!vault||!editing||!loaded)return;const timer=setTimeout(()=>void saveDraft(),900);return()=>clearTimeout(timer);},[draft,epoch,dirty,editing?.id,loaded]);
 useEffect(()=>{const warn=(event:BeforeUnloadEvent)=>{if(dirtyRef.current||processingPhoto.current){event.preventDefault();event.returnValue='';}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[]);
 async function lockWorkspace(signOut=true){
   setBackupRecovery('');
   const current=vaultRef.current;
   if(!current||processingPhoto.current)return;
   setBusy(true);
   try{
     if(dirtyRef.current&&!await saveDraft()){
       await pause(current);
       setHidden(true);
       throw new Error('Unsaved changes remain in this tab. Keep it open, unlock and retry saving before closing or backing up. Delivery is paused.');
     }
     await pause(current);
     setHidden(true);
     let destination='';
     let remoteError='';
     if(signOut&&navigator.onLine){
       try{
         const signedIn=await session();
         if(signedIn.authenticated){
           if(signedIn.user?.id!==current.staffId||!signedIn.csrfToken){
             remoteError='Workspace locked. The other signed-in staff account was left active.';
           }else{
             const result=await request<{redirectTo?:string}>('/session/logout',{},current.staffId,signedIn.csrfToken);
             destination=result.redirectTo??'';
           }
         }
       }catch{
         remoteError='Workspace locked. Online sign-out could not be confirmed. Check your staff session when the connection returns.';
       }
     }
     vaultRef.current=null;setVault(null);setOptions(null);setRecords([]);setJobs([]);setServerStates({});
     setEditing(null);setDraft(newDraft());setDirty(false);setLoaded(false);setHidden(false);setPassphrase('');
     if(remoteError||!signOut||!navigator.onLine)setOfferStaffSignIn(false);
     if(remoteError)fail(new Error(remoteError));
     const provider=providerLogoutDestination(destination,location.origin);
     if(provider)window.location.assign(provider);
   }catch(failure){setHidden(true);fail(failure);}
   finally{setBusy(false);}
 }
 useEffect(()=>{const channel=new BroadcastChannel('src-field-account');channel.onmessage=event=>{const current=vaultRef.current;if(current&&((event.data.lock&&event.data.staffId===current.staffId)||(event.data.switchTo&&event.data.switchTo!==current.staffId))){setHidden(true);}};const visibility=()=>{if(document.hidden && vaultRef.current) {
   setBackupRecovery('');
   setHidden(true);
 }};document.addEventListener('visibilitychange',visibility);return()=>{channel.close();document.removeEventListener('visibilitychange',visibility);};},[]);
 async function unhide() {
   if (!vault) return;
   setBusy(true);
   try {
     const verified = await request<Options>('/field/records/options');
     if (verified.staffId !== vault.staffId) throw new Error('Sign in as this workspace owner.');
     await updateCatalog(vault, verified, ++catalogRequest.current);
     if (vaultRef.current !== vault) return;
     setHidden(false);
     setError('');
   } catch (failure) { fail(failure); }
   finally { setBusy(false); }
 }
 async function refreshDecisions(){const current=vaultRef.current;if(!current)return;try{const auth=await session();if(!auth.authenticated||auth.user?.id!==current.staffId)throw new Error('Sign in as this workspace owner to refresh staff decisions.');let before:string|null=null;const states:Record<string,{reviewStatus:string;revisionId:string;reason:string|null}>={};for(let page=0;page<100;page++){const result:{entries:{clientId:string;reviewStatus:string;revisionId:string;reason:string|null}[];next:string|null}=await request('/field/records?scope=mine'+(before?'&before='+before:''));for(const entry of result.entries)states[entry.clientId]=entry;before=result.next;if(!before)break;}if(vaultRef.current?.staffId===current.staffId){setServerStates(states);setServerLabel('Staff decisions checked online at '+new Date().toLocaleTimeString()+'. Refresh to see later changes.');}}catch(failure){if(vaultRef.current?.staffId===current.staffId)setServerLabel(messageFor(failure));}}
 async function drive(manual=false){
   if(queueRef.current||!vaultRef.current||!navigator.onLine)return;
   queueRef.current=true;setQueueBusy(true);
   try{
     const checked=await runQueue();
     const current=vaultRef.current;
     if(current&&checked)await refresh(current);
     setDeliveryWarning('');
     if(manual)setNotice('Delivery check finished. Check each entry for its receipt and review status.');
   }catch(failure){
     const current=vaultRef.current;
     if(current)await refresh(current);
     setDeliveryWarning(messageFor(failure));
   }finally{queueRef.current=false;setQueueBusy(false);}
 }
 // Fetch staff decisions once when reopening a workspace with receipts.
 // Review & send still refreshes on every visit and supports manual checks.
 const hasReceipts=jobs.some(job=>job.state==='delivered');
 const checkedOwner=useRef<string|null>(null);
 useEffect(()=>{
   if(!vault || !online){checkedOwner.current=null;return;}
   if(hidden)return;
   if(view==='queue' || (view==='records' && hasReceipts && checkedOwner.current!==vault.staffId)){
     checkedOwner.current=vault.staffId;
     void refreshDecisions();
   }
 },[vault?.staffId,view,online,hidden,hasReceipts]);
 useEffect(()=>{if(!vault)return;const start=()=>void drive();window.addEventListener('online',start);const timer=setInterval(start,10000);const progress=new BroadcastChannel('src-field-progress');progress.onmessage=()=>{const current=vaultRef.current;if(current)void refresh(current);};void drive();return()=>{window.removeEventListener('online',start);clearInterval(timer);progress.close();};},[vault?.staffId]);
 function startNew(){if(dirty){fail(new Error('Save the current draft before starting another entry.'));return;}const id=crypto.randomUUID();const value:FieldRecord={id,clientId:id,draft:newDraft(),savedAt:new Date().toISOString(),status:'draft',baseRevisionId:null};setEditing({id:'record:'+id,version:0,value});setDraft(value.draft);setDirty(false);setSaveLabel('Not saved yet.');navigate('new');}
 async function confirmSave(send: boolean) {
   if (busy || saving || !options || !vault) return;
   if (send && draftIssues(draftRef.current, options).length) return;
   if (!await saveDraft() || dirtyRef.current || vaultRef.current !== vault) return;
   const saved = editRef.current;
   if (!saved) return;
   if (send) {
     // The save may have created a new version or a conflict copy.
     await queue(saved, true);
   } else if (viewForHash() === 'new') {
     if (saved.value.status === 'queued') {
       setNotice('No changes to save. The previous delivery status is unchanged.');
     } else {
       setConfirmedAt(Date.now());
     }
     navigate('records');
   }
 }

 async function queue(row: Stored<FieldRecord>, fromForm = false) {
   if (!vault || !options || dirtyRef.current || busy) return;
   if (row.value.conflictOf || active.some(item => item.value.conflictOf === row.value.id)) {
     fail(new Error('Compare both copies in Records before sending.'));
     return;
   }
   setBusy(true);
   setError('');
   setNotice('');
   setRepeatedJob(null);
   try {
     const previous = latestJobs.get(row.value.id);
     const job = await makeJob(row.value, options, previous);
     const queued = {...row.value, status: 'queued' as const, queuedOperationId: job.id};
     const version = await saveItem(vault, row.id, queued, row.version);
     if (editRef.current?.id === row.id) {
       editRef.current = {id: row.id, value: queued, version};
       setEditing(editRef.current);
     }
     await enqueue(vault, job);
     await refresh(vault);
     if (vaultRef.current !== vault) return;
     setRepeatedJob(job.state === 'delivered' ? job.id : null);
     setRecentRecord(row.value.id);
     if (fromForm) {
       setSaveLabel('Saved. Check Review & send for delivery status.');
       navigate('queue');
     }
     void drive();
   } catch (failure) {
     fail(failure);
   } finally {
     setBusy(false);
   }
 }
 async function archive(row:Stored<FieldRecord>,archived:boolean){if(!vault||dirty)return;setBusy(true);try{await disableBackground(vault.staffId);if(archived)await blockRecord(vault,row.value.id);await saveItem(vault,row.id,{...row.value,archived,status:'draft'},row.version);await activate(vault);await refresh(vault);setNotice(archived?'Moved to Trash; this device’s future delivery attempts are paused for the entry. Existing server data is retained.':'Restored as a draft. Review it before queuing again.');}catch(failure){fail(failure);}finally{setBusy(false);}}
 async function chooseLocal(row:Stored<FieldRecord>){if(!vault||!row.value.conflictOf)return;setBusy(true);try{const original=records.find(item=>item.value.id===row.value.conflictOf);if(!original)throw new Error('The original local version is unavailable. Keep both copies and ask staff.');const backup={...original.value,id:crypto.randomUUID(),archived:true};await saveItem(vault,'record:'+backup.id,backup,null);await saveItem(vault,original.id,{...row.value,id:original.value.id,conflictOf:undefined,status:'draft'},original.version);for(const item of records.filter(item=>item.value.conflictOf===original.value.id&&!item.value.archived))await saveItem(vault,item.id,{...item.value,archived:true},item.version);await refresh(vault);setNotice('Chosen local version saved. The other copies remain in Trash.');}catch(failure){fail(failure);}finally{setBusy(false);}}
 async function backup(){if(!vault||processingPhoto.current)return;setBusy(true);try{if(dirtyRef.current&&!await saveDraft())throw new Error('Backup stopped: the newest edits are not saved. Keep this tab open and retry saving.');await jobsFor(vault);const blob=await exportVault(vault),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='src-field-encrypted-'+vault.staffId+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);const code=await backupCode(vault);setBackupRecovery(code);setNotice(code?'Encrypted backup prepared. See Settings for your recovery code.':'Encrypted backup prepared. Keep the original passphrase or backup code separately.');}catch(failure){fail(failure);}finally{setBusy(false);}}
 async function restoreBackup(){
   if(!backupFile||busy)return;
   setBusy(true);setError('');
   try{
     await importVault(backupFile,backupPassphrase);
     setProfiles(await offlineProfiles());
     setBackupFile(null);
     setNotice('Encrypted backup verified and restored. Sign in as the recorder and use the original passphrase or backup code to recover its records.');
   }catch(failure){fail(failure);}
   finally{setBackupPassphrase('');setBusy(false);}
 }
 const active=records.filter(row=>!row.value.archived),trash=records.filter(row=>row.value.archived);
 const latestJobs = new Map<string, QueueJob>();
 for (const job of jobs) {
   const previous = latestJobs.get(job.recordId);
   if (!previous || job.queuedAt > previous.queuedAt) latestJobs.set(job.recordId, job);
 }
 function reviewFor(record:FieldRecord) {
   const job=latestJobs.get(record.id);
   const decision=serverStates[record.clientId];
   return decision && decision.revisionId===job?.delivery?.revisionId
     ? decision.reviewStatus : job?.receipt?.reviewStatus;
 }
 const groupLabels = {drafts:'Drafts', waiting:'Awaiting delivery', attention:'Needs attention'};
 const groups:Record<ReturnType<typeof recordGroup>,typeof active>={drafts:[],waiting:[],attention:[],sent:[]};
 if (view==='records') {
   const conflicting=new Set(active.map(row=>row.value.conflictOf).filter(Boolean));
   for (const row of active) {
     const record=row.value;
     groups[recordGroup(record,latestJobs.get(record.id),reviewFor(record),conflicting.has(record.id))].push(row);
   }
 }
 function recordList(rows:typeof active) {
   return <ul className="saved-records">{rows.map(row =>
     <SavedRecordCard key={row.id} record={row.value} options={options}
       issues={options ? draftIssues(row.value.draft, options) : []} job={latestJobs.get(row.value.id)} reviewStatus={reviewFor(row.value)}>
       {row.value.conflictOf && <>
         <p>A competing local version is preserved. Open both copies to compare before choosing.</p>
         <button disabled={busy || dirty} onClick={() => void chooseLocal(row)}>Use this local copy; retain the others in Trash</button>
       </>}
       <button disabled={busy || dirty} onClick={() => {
         setEditing(row);
         setDraft(row.value.draft);
         setDirty(false);
         setSaveLabel('Saved draft loaded.');
         navigate('new');
       }}>Open saved entry</button>
       <button disabled={busy || dirty} onClick={() => void archive(row, true)}>Move to Trash</button>
     </SavedRecordCard>
   )}</ul>;
 }
 // Keep unfinished local work in Records. Never hide an earlier delivery or its receipt.
 const reviewRows = view === 'queue' && options ? active.filter(row =>
   latestJobs.has(row.value.id) || !draftIssues(row.value.draft, options).length
 ) : [];
 // An older draft can be queued without changing its save timestamp.
 if (recentRecord) reviewRows.sort((a,b) => Number(b.value.id === recentRecord) - Number(a.value.id === recentRecord));
 const pendingCount = active.filter(row => {
   const job = latestJobs.get(row.value.id);
   return job && !['delivered', 'resolved', 'cancelled'].includes(job.state);
 }).length;

 return <>
   <a className="skip" href="#main" onClick={event => {
     event.preventDefault();
     document.getElementById('main')?.focus();
   }}>Skip to main content</a>
   <header>
     <a className="brand" href="#/field" onClick={protectPhotoNavigation}>SR&amp;C <span>Field notes</span></a>
     <nav className="workspace-links" aria-label="Workspace shortcuts">
       <a href="#/field/review" onClick={protectPhotoNavigation} aria-current={view === 'review' ? 'page' : undefined}>Staff review</a>
       <a href="#/field/results" onClick={protectPhotoNavigation} aria-current={view === 'results' ? 'page' : undefined}>Public results</a>
       <a href="../">Main website <span aria-hidden="true">↗</span></a>
     </nav>
   </header>
 <main className="records" id="main" tabIndex={-1}>
   <div className="field-title">
     <h1 ref={heading} tabIndex={-1}>{({records:'Records',new:editing?.version ? 'Edit field entry' : 'New field entry',queue:'Review & send',review:'Staff review',results:'Reviewed public results'})[view]}</h1>
     {vault && !hidden && view !== 'results' && <button type="button" className="settings-toggle" ref={settingsButton}
       aria-expanded={settingsOpen} aria-controls="field-settings" onClick={()=>setSettingsOpen(open=>!open)}
       onKeyDown={event=>{if(event.key==='Escape')setSettingsOpen(false);}}>
       Settings <span aria-hidden="true">{settingsOpen?'▴':'▾'}</span>
     </button>}
   </div>
   {updateReady && <p role="status">Field update downloaded. Finish your work and return to Records to load it automatically.</p>}
   {vault && !hidden && view !== 'results' && <section id="field-settings" className="field-account" aria-label="Settings" hidden={!settingsOpen}
   onKeyDown={event=>{if(event.key==='Escape'){setSettingsOpen(false);settingsButton.current?.focus();}}}><h2>Account &amp; backup</h2><p>Workspace: {vault.label}. Private GPS, photos and consent evidence stay permission-protected.</p>
 <button type="button" disabled={!online||busy} onClick={()=>void refreshCatalog(vault, true)}>Refresh projects and businesses</button>
 <p role="status">{catalogMessage || (!online ? 'Using the project list saved on this device.' : '')}</p>
 <button disabled={busy||saving||photoProcessing} onClick={()=>void lockWorkspace()}>{online?'Sign out and pause delivery':'Lock and pause delivery'}</button>
 <p>Drafts stay on this device. Delivery pauses until you reopen your workspace.</p>
 <h3>Offline access</h3>
 {profiles.some(profile=>profile.id===vault.staffId)
   ? <p>Screen lock is ready for offline use.</p>
   : <><p>To reopen offline, set this up on a personal phone. Anyone who can unlock it can open these records.</p>
      <button disabled={busy||saving||photoProcessing} onClick={()=>void prepareOffline()}>Enable offline screen lock</button></>}
 <h3>Backup</h3>
   <button disabled={busy||saving||photoProcessing} onClick={()=>void backup()}>Download encrypted backup</button>
 {backupRecovery && <section role="status"><h3>Backup recovery code</h3>
   <p>Save this code separately from the download. You’ll need it to restore on another device.</p>
   <code className="recovery-codes">{backupRecovery}</code>
   <button onClick={()=>setBackupRecovery('')}>Hide recovery code</button></section>}
 {loaded && <details>
     <summary>Background delivery settings</summary>
     <label className="check"><input type="checkbox" checked={background} onChange={event=>{const enabled=event.target.checked;setBackground(enabled);void setBackgroundPreference(vault.staffId,enabled).catch(failure=>{setBackground(!enabled);fail(failure);});}}/>Retry in the background while signed in, if supported</label>
     <p>Some browsers pause uploads when closed. Reopen this app to resume. Locking or signing out pauses delivery and keeps your drafts.</p>
   </details>}
</section>}
   {view !== 'results' && <div className="field-connection">
     <span className="connection"><span className={online ? 'connection-dot' : 'connection-dot is-offline'} aria-hidden="true"/>{online ? 'Connection detected' : 'Offline'}</span>
     <span role="status">{offlineReady==='Ready to open offline.' && !profiles.some(p=>p.id===vault?.staffId) ? (vault && !hidden ? 'App cached. Set up offline access in Settings.' : 'App cached. Enable screen lock to reopen offline.') : offlineReady}</span>
   </div>}
   {!vault && view !== 'records' && <a className="website" href="#/field">Back to Records</a>}
   {vault && !hidden && <nav className="field-navigation" aria-label="Field navigation">
     <a href="#/field" onClick={protectPhotoNavigation} aria-current={view === 'records' ? 'page' : undefined}>Records</a>
     <a href="#/field/queue" onClick={protectPhotoNavigation} aria-description={pendingCount ? pendingCount + ' awaiting delivery' : undefined} aria-current={view === 'queue' ? 'page' : undefined}>Review &amp; send<span className="field-queue-count" aria-hidden="true">{pendingCount}</span></a>
     {view !== 'new' && dirty && <a href="#/field/new">Return to unsaved entry</a>}
   </nav>}
   <p ref={status} tabIndex={-1} role={error?'alert':'status'} aria-live="polite">{error||notice}</p>
 {view==='results'?<PublicResults/>:<>
 {!vault?<section className="field-access">
 {!pending && online && (offerStaffSignIn ? <SecurityPanel onReady={enterStaffWorkspace}/>
   : <button type="button" onClick={()=>setOfferStaffSignIn(true)}>Sign in to Field</button>)}
 {!online && <p>Offline. Use your device screen lock if you set it up before leaving coverage. Otherwise reconnect to sign in.</p>}
 {!pending && profiles.map(profile =>
   <button key={profile.id} disabled={busy} onClick={()=>void openWithDevice(profile)}>
     Unlock {profile.label} with screen lock
   </button>)}
 {pending && <form onSubmit={event=>{event.preventDefault();void restoreExisting();}}>
   <h2>Recover existing records for {pending.displayName}</h2>
   <p>This browser has an older encrypted workspace or a restored backup. Enter its original passphrase or backup code once to link it to your staff sign-in.</p>
   <label>Original passphrase or backup code<input type="password" autoComplete="off" value={passphrase} onChange={event=>setPassphrase(event.target.value)}/></label>
   <button disabled={busy || !online}>Recover my records</button>
   <button type="button" disabled={busy} onClick={()=>void logout().then(()=>location.reload()).catch(fail)}>Sign out</button>
 </form>}
 <details><summary>Restore a backup</summary><form onSubmit={event=>{event.preventDefault();void restoreBackup();}}>
  <label>Restore an encrypted workspace backup<input type="file" accept="application/json,.json" disabled={busy} onChange={event=>{setBackupFile(event.target.files?.[0]??null);event.target.value='';}}/></label>
  {backupFile&&<><label>Backup’s original passphrase or recovery code<input type="password" autoComplete="off" required value={backupPassphrase} disabled={busy} onChange={event=>setBackupPassphrase(event.target.value)}/></label><button disabled={busy}>Verify and restore backup</button></>}
 </form></details></section>:<>
 {hidden && <section className="workspace-lock">
   <h2>Workspace hidden on this shared device</h2>
   <p>Your entries are still here. Delivery is paused. Verify your staff access to continue.</p>
   {online && <button disabled={busy} onClick={()=>void unhide()}>Continue with staff sign-in</button>}
   {online && error && <a href="/#/login" target="_blank" rel="noopener">Sign in again in a new tab, then return here</a>}
   {profiles.filter(profile=>profile.id===vault.staffId).map(profile=>
     <button key={profile.id} disabled={busy} onClick={()=>void openWithDevice(profile)}>Use screen lock</button>)}
   {!online && !profiles.some(profile=>profile.id===vault.staffId) && <p>Reconnect to verify your staff account.</p>}
   <button disabled={busy||photoProcessing} onClick={()=>void lockWorkspace()}>{online?'Sign out and pause delivery':'Lock and pause delivery'}</button>
 </section>}
 <div hidden={hidden}>
 {!loaded?<><p role="alert">Saved records could not be read. This does not mean the workspace is empty. Writes are paused.</p><button onClick={()=>void refresh(vault)}>Retry reading workspace</button></>:<>
 {view === 'records' && <>
   <div className="record-heading">
     <h2>Saved entries ({active.length})</h2>
     <button className="new-entry-link primary" type="button" aria-label="New entry" disabled={busy || dirty} onClick={startNew}>New entry</button>
   </div>
   {confirmedAt && <p className="field-feedback success" role="status">
     <strong>Saved on this device.</strong> Save confirmed at {new Date(confirmedAt).toLocaleTimeString()}. This draft stays on this device.
   </p>}
   {!active.length && <p>No saved entries in this unlocked workspace.</p>}
   {(['drafts','waiting','attention'] as const).map(group => groups[group].length > 0 &&
     <section className="record-group" key={group} aria-labelledby={'group-'+group}>
       <h2 id={'group-'+group}>{groupLabels[group]} ({groups[group].length})</h2>
       {recordList(groups[group])}
     </section>
   )}
   {groups.sent.length > 0 && <details className="sent-records">
     <summary>Sent ({groups.sent.length})</summary>
     {recordList(groups.sent)}
   </details>}
   <details>
     <summary>Trash ({trash.length})</summary>
     {trash.length > 0 && <ul className="saved-records">{trash.map(row =>
       <SavedRecordCard key={row.id} record={row.value} options={options}
         job={latestJobs.get(row.value.id)} reviewStatus={serverStates[row.value.clientId]?.reviewStatus}>
         <button disabled={busy || dirty} onClick={() => void archive(row, false)}>Restore entry {row.value.id}</button>
       </SavedRecordCard>
     )}</ul>}
   </details>
 </>}
 {view==='new'&&options&&(editing?<EntryForm key={editing.value.id} reviewStatus={serverStates[editing.value.clientId]?.reviewStatus ?? latestJobs.get(editing.value.id)?.receipt?.reviewStatus} draft={draft} options={options} onChange={(next,automatic)=>change(editing.value.id,next,automatic)} onPhotoProcessing={photoActivity} busy={busy} onSave={()=>void confirmSave(false)} onQueue={()=>confirmSave(true)} saving={saving||busy} saveLabel={saveLabel}/>:<button onClick={startNew}>Start a new entry</button>)}
 {view==='queue'&&options&&<>
 <h2>Delivery status</h2>
 {online && deliveryWarning && <p className="field-feedback attention" role="status">{deliveryWarning}</p>}
 {!pendingCount && active.length > 0 && <p>Send ready drafts here or check a previous delivery.</p>}
 {!active.length && <p>No entries yet. <a href="#/field">Go to Records to create one.</a></p>}
  {active.length > reviewRows.length && <p className="field-feedback attention">
   {active.length - reviewRows.length === 1 ? 'One unfinished draft is' : (active.length - reviewRows.length) + ' unfinished drafts are'} saved on this device only. <a href="#/field">Finish in Records</a>
 </p>}
 <ul className="saved-records">{reviewRows.map(row=>{const job=latestJobs.get(row.value.id),issues=draftIssues(row.value.draft,options),other=active.some(item=>item.value.conflictOf===row.value.id);return <SavedRecordCard key={row.id} record={row.value} options={options} job={job} issues={issues}
   reviewStatus={job?.delivery && serverStates[row.value.clientId]?.revisionId === job.delivery.revisionId
     ? serverStates[row.value.clientId]?.reviewStatus : undefined}
   feedback={<div role="status" aria-atomic="true">
   {job && row.value.status === 'queued' && <DeliveryFeedback job={job} online={online}
     repeated={repeatedJob === job.id}/>}
   {job?.state==='delivered' && job.delivery && row.value.status==='queued' &&
     <a href="#/field" onClick={()=>{revealRecord.current=row.value.id;}}>View in Records</a>}
 </div>}>
 {(other || row.value.conflictOf) && <p>Compare both copies in <a href="#/field">Records</a> before sending.</p>}
 {job&&<>{job.delivery && serverStates[row.value.clientId]?.revisionId === job.delivery.revisionId && serverStates[row.value.clientId]?.reason && <p>Staff feedback on receipt #{job.delivery.revisionId} · {serverStates[row.value.clientId].reason}</p>}<ul>{job.files.map(file=><li key={file.id}>Photo: {Math.min(job.progress[file.id]??0,file.blob.size)} / {file.blob.size} bytes confirmed</li>)}</ul>{job.error&&<p>{messageFor(new Error(job.error))}</p>}{job.state==='conflict'&&<><a href="#/field/review">Compare the preserved server versions</a><button disabled={busy||dirty} onClick={()=>{setBusy(true);void adoptResolution(vault,job).then(async chosen=>{await refresh(vault);setNotice('Staff selected revision '+chosen.revisionId+' ('+chosen.choose+'). Server note: '+chosen.note+'. Your local draft is retained; its next send creates a pending correction.');}).catch(fail).finally(()=>setBusy(false));}}>Use staff-selected resolution as correction base; retain both</button></>}{job.resolution&&<p>Correction base: staff-selected revision {job.resolution.revisionId}. Original conflict receipt and local draft are retained.</p>}{job.state==='blocked'&&<button disabled={busy||dirty} onClick={()=>{setBusy(true);void retireRejected(vault,job).then(async retired=>{await refresh(vault);setNotice(retired?'Unaccepted snapshot retired and retained. Correct the saved draft, then queue it again.':'The server already accepted this snapshot. Retry resumes its original receipt and files.');}).catch(fail).finally(()=>setBusy(false));}}>Check rejected snapshot so I can correct it</button>}{['failed','blocked'].includes(job.state)&&<button disabled={busy||dirty} onClick={()=>void retry(vault,job.id).then(()=>drive(true)).catch(fail)}>Retry retained snapshot</button>}</>}
 {row.value.draft.location.status !== 'captured' && <p className="field-feedback attention">
   Location needed. Edit this entry at the visit site and retry location before sending.
 </p>}
 {(!job || ['delivered', 'resolved', 'cancelled'].includes(job.state)) &&
   !(job?.state === 'delivered' && row.value.status === 'queued') && (
   <button className="primary"
     disabled={busy || dirty || issues.length > 0 || Boolean(row.value.conflictOf) || other}
     onClick={() => void queue(row)}>
     {online ? 'Send to staff' : 'Send when online'}
   </button>
 )}
 <button className={issues.length ? 'primary' : undefined} disabled={busy || dirty} onClick={() => {
   setEditing(row);
   setDraft(row.value.draft);
   setDirty(false);
   setSaveLabel('Saved draft loaded.');
   navigate('new');
 }}>Edit saved entry</button></SavedRecordCard>;})}</ul>
 <section className="delivery-options">
   <h2>Delivery &amp; staff decisions</h2>
   {!online && <p>Reconnect to check delivery and staff decisions. Queued entries will send automatically when you’re signed in.</p>}
   <button disabled={!online||queueBusy||busy||dirty} onClick={()=>void drive(true)}>Check delivery now</button>
   <button disabled={busy||!online} onClick={()=>void refreshDecisions()}>Refresh staff decisions</button>
   <p role="status">{serverLabel}</p>

 </section></>}
 {view==='review'&&options&&<ReviewWorkspace connection={options}/>}
 </>}

 </div></>}
 </>}
 <details><summary>Install and recover</summary><p><a href="?training=1">Separate fictional text-visit practice</a> uses operator-paired course testers and generated values only. Use this encrypted workspace for operational captures.</p><p>Open the HTTPS address online once. In Android Chrome choose Install app or Add to Home screen, then wait for the app shell to report ready. Sign in, verify MFA and load project references before going offline.</p><p>Save explicitly before closing. If storage fails, keep the tab open and do not clear browser data. Use encrypted backup/restore for device recovery; losing the browser data and its backups loses unsent work. Keep the recovery code or original passphrase separate from the backup.</p><p>Offline lock stops local background attempts but cannot immediately revoke an unreachable server session. Online sign-out revokes that session. A new login is always checked before delivery.</p></details>
 </main><footer>SR&amp;C · Private field capture · Approved public evidence</footer></>;
}
