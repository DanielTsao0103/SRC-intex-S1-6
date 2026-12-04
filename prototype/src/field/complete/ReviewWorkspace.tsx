import {useEffect,useRef,useState} from 'react';
import type {CapturePayload,CaptureReceipt,Options} from './model';
import {messageFor,mutation,request} from './queue';
import {SecurityPanel} from './SecurityPanel';
import './review-queue.css';
interface Summary{entryId:string;revisionId:string;entryType:string;date:string;target:string;pillar:string;reviewStatus:string;delivered:boolean;photoCount:number}
interface Detail{entry:{id:string;owner:string;author:string;type:string};capture:CaptureReceipt&{snapshot:CapturePayload};photos:{id:string;alt:string;complete:boolean;bytes:number;offset:number}[];grants:{id:string;subject:string;scope:string;date:string;decision:string|null;reason:string|null;policyLabel:string;policyText:string;evidenceText:string;withdrawnAt:string|null;allowsStory:boolean;allowsMedia:boolean;giver?:string;guardian?:string;minor?:boolean;relationship?:string}[];reviews:{decision:string;reason:string;at:string;actor:string}[];history:{id:string;version:number;at:string}[];conflicts:{id:string;result:{server:string;incoming:string;base:string}}[]}
function CaptureFacts({value}:{value:CapturePayload}){const labels:Record<string,string>={minutes:'Visit minutes',count:'Service instances',source:'Source / non-overlap scope',employees:'Paid employees at month end',paidMinutes:'Paid minutes',volunteerMinutes:'Volunteer minutes',revenue:'Sales',donations:'Donations',grants:'Grants',currency:'Currency',month:'Reporting month',basis:'Revenue basis'};return <dl><dt>Type / date</dt><dd>{value.entryType.replaceAll('_',' ')} · {value.date}</dd><dt>Note / story</dt><dd>{value.note||'None'}</dd><dt>Private GPS and accuracy</dt><dd>{value.location.latitude}, {value.location.longitude} · ±{value.location.accuracy} m · {new Date(value.location.capturedAt).toLocaleString()}</dd>{Object.entries(value.metrics).map(([key,item])=><div key={key}><dt>{labels[key]??key}</dt><dd>{item??'Not supplied'}</dd></div>)}</dl>;}
export function ReviewWorkspace({connection,pendingOnly=false}:{connection?:Options;pendingOnly?:boolean}){
 const [options,setOptions]=useState<Options|null>(connection??null),[entries,setEntries]=useState<Summary[]>([]),[next,setNext]=useState<string|null>(null),[detail,setDetail]=useState<Detail|null>(null),[comparisons,setComparisons]=useState<Record<string,Detail>>({}),[reason,setReason]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[title,setTitle]=useState(''),[summary,setSummary]=useState(''),[province,setProvince]=useState(''),[media,setMedia]=useState(''),[photoDescription,setPhotoDescription]=useState(''),[openPhotos,setOpenPhotos]=useState<string[]>([]);
 const [queueStatus, setQueueStatus] = useState('');
 const [selectedRevision, setSelectedRevision] = useState('');
 const [cursors, setCursors] = useState<(string | null)[]>([null]);
 const [pending, setPending] = useState(pendingOnly);
 const detailHeading = useRef<HTMLHeadingElement>(null);
 const focusDetail = useRef(false);
 const selectedEntry = entries.find(entry => entry.revisionId === selectedRevision);

 async function list(pages: (string | null)[] = [null], pendingFilter = pending) {
  const before = pages.at(-1);
  setBusy(true);
  setNotice('');
  setQueueStatus('Loading database entries…');
  try {
   const result = await request<{entries: Summary[]; next: string | null}>('/field/records?' + new URLSearchParams({
    ...before ? {before} : {},
    ...pendingFilter ? {review: 'pending'} : {},
   }));
   if (pages.length > cursors.length && result.entries.length === 0) {
    setNext(null);
    setQueueStatus('No older entries.');
    return;
   }
   setEntries(result.entries);
   setSelectedRevision(previous => result.entries.some(entry => entry.revisionId === previous)
    ? previous : (result.entries[0]?.revisionId ?? ''));
   setCursors(pages);
   setPending(pendingFilter);
   setNext(result.next);
   const count = result.entries.length;
   setQueueStatus(count ? `Page ${pages.length} · ${count} ${count === 1 ? 'entry' : 'entries'} loaded.` : 'No matching entries.');
  } catch (error) {
   setQueueStatus(`Could not load database entries. ${messageFor(error)}`);
  } finally {
   setBusy(false);
  }
 }

 async function open(id: string, fromHistory = false) {
  const setStatus = fromHistory ? setNotice : setQueueStatus;
  setBusy(true);
  setNotice('');
  setQueueStatus('');
  setStatus('Opening entry…');
  try {
   const loaded = await request<Detail>('/field/records/' + id);
   if (loaded.capture.revisionId !== detail?.capture.revisionId) {
    setOpenPhotos([]);
    setReason('');
    setTitle('');
    setSummary('');
    setProvince('');
    setMedia('');
    setPhotoDescription('');
    setComparisons({});
   }
   focusDetail.current = true;
   setDetail(loaded);
   setStatus('');
  } catch (error) {
   setStatus(`Could not open entry. ${messageFor(error)}`);
  } finally {
   setBusy(false);
  }
 }

 useEffect(() => {
  if (!focusDetail.current || !detailHeading.current) return;
  focusDetail.current = false;
  detailHeading.current.focus({preventScroll: true});
  detailHeading.current.scrollIntoView({block: 'center', behavior: 'instant'});
 }, [detail]);
 async function action(path:string,body:unknown){if(!options)return;setBusy(true);setNotice('');try{const result=await mutation<{revisionId?:string}>(path,body,options.staffId);if(detail)setDetail(await request<Detail>('/field/records/'+(result.revisionId??detail.capture.revisionId)));setNotice('Saved on the server. Refresh the list or public results to inspect the current state.');}catch(error){setNotice(messageFor(error));}finally{setBusy(false);}}
 useEffect(()=>{if(options)void list([null], pendingOnly);},[options?.staffId,pendingOnly]);
 if(!options)return <SecurityPanel onReady={async value=>setOptions(value)}/>;
 return <section className="field-review-workspace" aria-label="Connected staff field review"><h2>Staff field review</h2><p>Delivery, consent verification, approval and public release are separate decisions. Read each source, photo and consent grant before acting. Private locations never become public coordinates.</p>
 <div className="field-review-queue">
  <label>Review status
   <select value={pending ? 'pending' : 'all'} disabled={busy} onChange={event=>void list([null], event.target.value === 'pending')}>
    <option value="pending">Pending only</option>
    <option value="all">All entries</option>
   </select>
  </label>
  <form className="field-review-picker" onSubmit={event=>{
   event.preventDefault();
   if (!busy && selectedEntry) void open(selectedEntry.revisionId);
  }}>
   <label>Field entry
    <select value={selectedRevision} disabled={busy || !entries.length} onChange={event=>setSelectedRevision(event.target.value)}>
     {!entries.length && <option value="">No entries available</option>}
     {entries.map(entry => <option key={entry.revisionId} value={entry.revisionId}>
      {entry.entryId} · {entry.date} · {entry.target ?? 'Unassigned'} · {entry.entryType.replaceAll('_', ' ')} · {entry.reviewStatus}
     </option>)}
    </select>
   </label>
   <button type="submit" aria-disabled={busy || !selectedEntry}>Open entry</button>
  </form>
  {selectedEntry && <p>{selectedEntry.pillar} · {selectedEntry.delivered ? 'Delivered' : 'Upload incomplete'} · {selectedEntry.photoCount} {selectedEntry.photoCount === 1 ? 'photo' : 'photos'}</p>}
  <div className="field-review-navigation">
   <button type="button" aria-disabled={busy} onClick={()=>{if(!busy)void list();}}>Refresh database entries</button>
   {(cursors.length > 1 || next) && <>
    <button type="button" aria-disabled={busy || cursors.length === 1} onClick={()=>{
     if (!busy && cursors.length > 1) void list(cursors.slice(0, -1));
    }}>Newer entries</button>
    <button type="button" aria-disabled={busy || !next} onClick={()=>{
     if (!busy && next) void list([...cursors, next]);
    }}>Older entries</button>
   </>}
  </div>
  <p role="status">{queueStatus}</p>
 </div>
 {detail&&<article className="review-detail"><h3 ref={detailHeading} tabIndex={-1}>Entry {detail.capture.entryId}, revision {detail.capture.version}</h3><CaptureFacts value={detail.capture.snapshot}/>
 <h4>Photos</h4>{detail.photos.map(photo=><div key={photo.id}><p>{photo.alt} · {photo.complete?'Upload complete':`${photo.offset} / ${photo.bytes} bytes received`}</p>{photo.complete&&<button disabled={busy} onClick={()=>setOpenPhotos(old=>old.includes(photo.id)?old.filter(id=>id!==photo.id):[...old,photo.id])}>{openPhotos.includes(photo.id)?'Hide':'Inspect'} photo {photo.id}</button>}{openPhotos.includes(photo.id)&&<img className="photo-preview" src={`/api/v1/field/records/${detail.capture.revisionId}/photos/${photo.id}/bytes`} alt={photo.alt}/>}</div>)}
 <h4>Consent evidence</h4>{!detail.grants.length&&<p>No depicted people were declared.</p>}{detail.grants.map(grant=><section key={grant.id}><h5>{grant.subject}</h5><dl><dt>Grant / scope</dt><dd>{grant.date} · {grant.scope}</dd><dt>Consent giver</dt><dd>{grant.giver??'See recorded evidence'}</dd>{grant.minor&&<><dt>Guardian / relationship</dt><dd>{grant.guardian} · {grant.relationship}</dd></>}<dt>Actual policy wording: {grant.policyLabel}</dt><dd>{grant.policyText}</dd><dt>Recorded evidence</dt><dd className="consent-evidence">{grant.evidenceText}</dd><dt>Permitted public uses</dt><dd>{grant.allowsStory?'Story/summary ':''}{grant.allowsMedia?'Photo':''}</dd><dt>Verification</dt><dd>{grant.withdrawnAt?'Withdrawn':grant.decision??'Awaiting independent verification'}</dd></dl>
 {!grant.decision&&!grant.withdrawnAt&&<><button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/consents/${grant.id}/verify`,{decision:'verified',reason})}>Verify this grant</button><button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/consents/${grant.id}/verify`,{decision:'rejected',reason})}>Reject this grant</button></>}
 {options.role==='Admin'&&!grant.withdrawnAt&&<button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/withdraw`,{consentId:grant.id,reason,operationId:crypto.randomUUID()})}>Withdraw this consent and public access</button>}</section>)}
 <label>Decision or correction reason<textarea maxLength={700} value={reason} onChange={event=>setReason(event.target.value)}/></label>
 {detail.conflicts.map(conflict=><section key={conflict.id}><h4>Both conflicting versions are preserved</h4><p>Compare the complete captures and photos. Choosing a version creates another pending revision and keeps both sources.</p>{(['server','incoming'] as const).map(side=><div key={side}><button disabled={busy} onClick={()=>void request<Detail>('/field/records/'+conflict.result[side]).then(value=>setComparisons(old=>({...old,[side]:value}))).catch(error=>setNotice(messageFor(error)))}>Inspect {side==='server'?'previous server':'incoming offline'} version</button>{comparisons[side]&&<><CaptureFacts value={comparisons[side].capture.snapshot}/>{comparisons[side].photos.filter(photo=>photo.complete).map(photo=><figure key={photo.id}><img loading="lazy" className="photo-preview" src={`/api/v1/field/records/${comparisons[side].capture.revisionId}/photos/${photo.id}/bytes`} alt={photo.alt}/><figcaption>{photo.alt}</figcaption></figure>)}</>}<button disabled={busy||!reason.trim()||!comparisons.server||!comparisons.incoming} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/resolve`,{conflictId:conflict.id,choose:side,reason})}>Use {side==='server'?'previous server':'incoming offline'} version; retain both</button></div>)}</section>)}
 {!detail.conflicts.length&&!detail.reviews.length&&<div><button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/review`,{decision:'approved',reason})}>Approve entry</button><button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/review`,{decision:'rejected',reason})}>Reject entry for correction</button></div>}
 {detail.reviews.map(review=><p key={review.at}>{review.decision} by {review.actor} · {new Date(review.at).toLocaleString()} · {review.reason}</p>)}
 {options.role==='Admin'&&detail.reviews.some(review=>review.decision==='approved')&&<fieldset disabled={busy}><legend>Explicit public release</legend><p>Use only approved, consent-cleared wording. Choose a coarse province; the private GPS is never copied. Employee snapshots and currencies retain their defined meanings.</p><label>Public title<input maxLength={100} value={title} onChange={event=>setTitle(event.target.value)}/></label><label>Public summary<textarea maxLength={300} value={summary} onChange={event=>setSummary(event.target.value)}/></label><label>Public province<select value={province} onChange={event=>setProvince(event.target.value)}><option value="">Choose province</option>{[['SB-GU','Guadalcanal'],['SB-CT','Honiara'],['SB-ML','Malaita'],['SB-WE','Western'],['SB-CE','Central'],['SB-IS','Isabel'],['SB-CH','Choiseul'],['SB-MK','Makira-Ulawa'],['SB-TE','Temotu'],['SB-RB','Rennell and Bellona']].map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label>Public photo (optional)<select value={media} onChange={event=>{setMedia(event.target.value);setPhotoDescription('');}}><option value="">No photo</option>{detail.photos.filter(photo=>photo.complete).map(photo=><option key={photo.id} value={photo.id}>{photo.alt}</option>)}</select></label>{media&&<label>Public photo description<input maxLength={300} value={photoDescription} onChange={event=>setPhotoDescription(event.target.value)}/></label>}<button disabled={!title.trim()||!province||(Boolean(media)&&!photoDescription.trim())} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/release`,{title,summary,province,mediaId:media||null,photoDescription:media?photoDescription:null,operationId:crypto.randomUUID()})}>Release this approved revision publicly</button><button disabled={!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/withdraw`,{reason,operationId:crypto.randomUUID()})}>Withdraw this public release</button></fieldset>}
 <details><summary>Preserved revision history</summary><ul>{detail.history.map(row=><li key={row.id}><button disabled={busy} onClick={()=>void open(row.id, true)}>Open version {row.version} · {new Date(row.at).toLocaleString()}</button></li>)}</ul></details>
 </article>}
 <p role="status" aria-live="polite">{notice}</p>
 </section>;
}
