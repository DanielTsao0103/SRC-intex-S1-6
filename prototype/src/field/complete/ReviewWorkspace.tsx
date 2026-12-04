import {useEffect,useRef,useState} from 'react';
import type {CapturePayload,CaptureReceipt,Options} from './model';
import {messageFor,mutation,request} from './queue';
import {SecurityPanel} from './SecurityPanel';
import './review-queue.css';
interface Summary{entryId:string;revisionId:string;entryType:string;date:string;target:string;pillar:string;reviewStatus:string;delivered:boolean;photoCount:number}
interface Detail{entry:{id:string;owner:string;author:string;type:string};capture:CaptureReceipt&{snapshot:CapturePayload};photos:{id:string;alt:string;complete:boolean;bytes:number;offset:number}[];grants:{id:string;subject:string;scope:string;date:string;decision:string|null;reason:string|null;policyLabel:string;policyText:string;evidenceText:string;withdrawnAt:string|null;allowsStory:boolean;allowsMedia:boolean;giver?:string;guardian?:string;minor?:boolean;relationship?:string}[];reviews:{decision:string;reason:string;at:string;actor:string}[];history:{id:string;version:number;at:string}[];conflicts:{id:string;result:{server:string;incoming:string;base:string}}[]}
function CaptureFacts({value}:{value:CapturePayload}){const labels:Record<string,string>={minutes:'Visit minutes',count:'Service instances',source:'Source / non-overlap scope',employees:'Paid employees at month end',paidMinutes:'Paid minutes',volunteerMinutes:'Volunteer minutes',revenue:'Sales',donations:'Donations',grants:'Grants',currency:'Currency',month:'Reporting month',basis:'Revenue basis'};return <dl><dt>Type / date</dt><dd>{value.entryType.replaceAll('_',' ')} · {value.date}</dd><dt>Note / story</dt><dd>{value.note||'None'}</dd><dt>Private GPS and accuracy</dt><dd>{value.location.latitude}, {value.location.longitude} · ±{value.location.accuracy} m · {new Date(value.location.capturedAt).toLocaleString()}</dd>{Object.entries(value.metrics).map(([key,item])=><div key={key}><dt>{labels[key]??key}</dt><dd>{item??'Not supplied'}</dd></div>)}</dl>;}
export function ReviewWorkspace({connection,pendingOnly=false}:{connection?:Options;pendingOnly?:boolean}){
 const [options,setOptions] = useState<Options|null>(connection ?? null);
 const [entries,setEntries] = useState<Summary[]>([]);
 const [next,setNext] = useState<string|null>(null);
 const [detail,setDetail] = useState<Detail|null>(null);
 const [comparisons,setComparisons] = useState<Record<string,Detail>>({});
 const [busy,setBusy] = useState(false);
 const [notice,setNotice] = useState('');
 const [openPhotos,setOpenPhotos] = useState<string[]>([]);
 const [opening,setOpening] = useState(false);
 const [failedRevision,setFailedRevision] = useState('');
 const requestNumber = useRef(0);
 const listNumber = useRef(0);
 // Keep unfinished work in this workspace only, isolated by revision.
 const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
 const revision = detail?.capture.revisionId;
 const {reason = '', title = '', summary = '', province = '', media = '', photoDescription = ''} = revision ? drafts[revision] ?? {} : {};
 function edit(field: string, value: string) {
  if (!revision) return;
  setDrafts(old => ({...old, [revision]: {...old[revision], [field]: value}}));
 }
 const [queueStatus, setQueueStatus] = useState('');
 const [selectedRevision, setSelectedRevision] = useState('');
 const [cursors, setCursors] = useState<(string | null)[]>([null]);
 const [pending, setPending] = useState(pendingOnly);
 const detailHeading = useRef<HTMLHeadingElement>(null);
 const focusDetail = useRef(false);
 const index = entries.findIndex(entry => entry.revisionId === selectedRevision);
 const selectedEntry = entries[index];

 async function list(pages: (string | null)[] = [null], pendingFilter = pending) {
  const listId = ++listNumber.current;
  const before = pages.at(-1);
  setBusy(true);
  if (!failedRevision) setNotice('');
  setQueueStatus('Loading database entries…');
  try {
   const result = await request<{entries: Summary[]; next: string | null}>('/field/records?' + new URLSearchParams({
    ...before ? {before} : {},
    ...pendingFilter ? {review: 'pending'} : {},
   }));
   if (listId !== listNumber.current) return;
   if (pages.length > cursors.length && result.entries.length === 0) {
    setNext(null);
    setQueueStatus('No older entries.');
    return;
   }
   setEntries(result.entries);
   const current = result.entries.find(entry => entry.revisionId === selectedRevision);
   const chosen = current ?? result.entries[0];
   if (chosen) {
    void open(chosen.revisionId);
   } else {
    requestNumber.current++;
    setOpening(false);
    setNotice('');
    setFailedRevision('');
    setSelectedRevision('');
    setDetail(null);
   }
   setCursors(pages);
   setPending(pendingFilter);
   setNext(result.next);
   const count = result.entries.length;
   setQueueStatus(count ? `Page ${pages.length} · ${count} ${count === 1 ? 'entry' : 'entries'} loaded.` : 'No matching entries.');
  } catch (error) {
   if (listId !== listNumber.current) return;
   setQueueStatus(`Could not load database entries. ${messageFor(error)}`);
  } finally {
   if (listId === listNumber.current) setBusy(false);
  }
 }

 async function open(id: string, fromHistory = false) {
  const requestId = ++requestNumber.current;
  if (!fromHistory) setSelectedRevision(id);
  setOpening(true);
  setFailedRevision('');
  setNotice('');
  setOpenPhotos([]);
  setComparisons({});
  setDetail(null);
  try {
   const loaded = await request<Detail>('/field/records/' + id);
   if (requestId !== requestNumber.current) return;
   focusDetail.current = fromHistory;
   setDetail(loaded);
  } catch (error) {
   if (requestId !== requestNumber.current) return;
   setFailedRevision(id);
   setNotice(`Could not open entry. ${messageFor(error)}`);
  } finally {
   if (requestId === requestNumber.current) setOpening(false);
  }
 }

 async function compare(side: string, id: string) {
  const current = requestNumber.current;
  try {
   const value = await request<Detail>('/field/records/' + id);
   if (current === requestNumber.current) setComparisons(old => ({...old, [side]: value}));
  } catch (error) {
   if (current === requestNumber.current) setNotice(messageFor(error));
  }
 }

 useEffect(() => {
  if (!focusDetail.current || !detailHeading.current) return;
  focusDetail.current = false;
  detailHeading.current.focus({preventScroll: true});
  detailHeading.current.scrollIntoView({block: 'center', behavior: 'instant'});
 }, [detail]);
 async function action(path:string,body:unknown){if(!options)return;setBusy(true);setNotice('');try{const result=await mutation<{revisionId?:string}>(path,body,options.staffId);if(detail)setDetail(await request<Detail>('/field/records/'+(result.revisionId??detail.capture.revisionId)));setNotice('Saved on the server. Refresh the list or public results to inspect the current state.');}catch(error){setNotice(messageFor(error));}finally{setBusy(false);}}
 useEffect(() => {
  if (options) void list([null], pendingOnly);
  return () => { requestNumber.current++; listNumber.current++; };
 }, [options?.staffId, pendingOnly]);
 if(!options)return <SecurityPanel onReady={async value=>setOptions(value)}/>;
 return <section className="field-review-workspace" aria-label="Connected staff field review">
 <div className="field-review-queue">
  <div className="field-review-picker">
   <label>Review status
    <select value={pending ? 'pending' : 'all'} disabled={busy} onChange={event=>void list([null], event.target.value === 'pending')}>
     <option value="pending">Pending only</option>
     <option value="all">All entries</option>
    </select>
   </label>
   <label>Field entry
    <select value={selectedRevision} disabled={busy || !entries.length} onChange={event=>void open(event.target.value)}>
     {!entries.length && <option value="">No entries available</option>}
     {entries.map(entry => <option key={entry.revisionId} value={entry.revisionId}>
      {entry.entryId} · {entry.date} · {entry.target ?? 'Unassigned'} · {entry.entryType.replaceAll('_', ' ')} · {entry.reviewStatus}
     </option>)}
    </select>
   </label>
  </div>
  {entries.length > 1 && <div className="field-review-navigation">
   <button type="button" aria-disabled={busy || index <= 0} onClick={()=>{
    if (!busy && index > 0) void open(entries[index - 1].revisionId);
   }}>Previous</button>
   <span>{index + 1} of {entries.length} on this page</span>
   <button type="button" aria-disabled={busy || index === entries.length - 1} onClick={()=>{
    if (!busy && index < entries.length - 1) void open(entries[index + 1].revisionId);
   }}>Next</button>
  </div>}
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
  <p role="status">{opening ? 'Loading entry…' : queueStatus}</p>
  {detail && selectedEntry && revision !== selectedRevision && detail.history.some(row => row.id === selectedRevision && row.version > detail.capture.version) &&
   <button type="button" disabled={busy} onClick={()=>void open(selectedRevision)}>Return to latest revision</button>}
  {failedRevision && <button type="button" disabled={busy} onClick={()=>void open(failedRevision, failedRevision !== selectedRevision)}>Retry entry</button>}
 </div>
 {detail&&<article className="review-detail"><h3 aria-live="polite" ref={detailHeading} tabIndex={-1}>Entry {detail.capture.entryId}, revision {detail.capture.version}</h3><CaptureFacts value={detail.capture.snapshot}/>
 <h4>Photos</h4>{detail.photos.map(photo=><div key={photo.id}><p>{photo.alt} · {photo.complete?'Upload complete':`${photo.offset} / ${photo.bytes} bytes received`}</p>{photo.complete&&<button disabled={busy} onClick={()=>setOpenPhotos(old=>old.includes(photo.id)?old.filter(id=>id!==photo.id):[...old,photo.id])}>{openPhotos.includes(photo.id)?'Hide':'Inspect'} photo {photo.id}</button>}{openPhotos.includes(photo.id)&&<img className="photo-preview" src={`/api/v1/field/records/${detail.capture.revisionId}/photos/${photo.id}/bytes`} alt={photo.alt}/>}</div>)}
 <h4>Consent evidence</h4><p>Check each photo and consent grant before deciding. Approval and public release are separate steps. Exact locations stay private.</p>{!detail.grants.length&&<p>No depicted people were declared.</p>}{detail.grants.map(grant=><section key={grant.id}><h5>{grant.subject}</h5><dl><dt>Grant / scope</dt><dd>{grant.date} · {grant.scope}</dd><dt>Consent giver</dt><dd>{grant.giver??'See recorded evidence'}</dd>{grant.minor&&<><dt>Guardian / relationship</dt><dd>{grant.guardian} · {grant.relationship}</dd></>}<dt>Actual policy wording: {grant.policyLabel}</dt><dd>{grant.policyText}</dd><dt>Recorded evidence</dt><dd className="consent-evidence">{grant.evidenceText}</dd><dt>Permitted public uses</dt><dd>{grant.allowsStory?'Story/summary ':''}{grant.allowsMedia?'Photo':''}</dd><dt>Verification</dt><dd>{grant.withdrawnAt?'Withdrawn':grant.decision??'Awaiting independent verification'}</dd></dl>
 {!grant.decision&&!grant.withdrawnAt&&<><button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/consents/${grant.id}/verify`,{decision:'verified',reason})}>Verify this grant</button><button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/consents/${grant.id}/verify`,{decision:'rejected',reason})}>Reject this grant</button></>}
 {options.role==='Admin'&&!grant.withdrawnAt&&<button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/withdraw`,{consentId:grant.id,reason,operationId:crypto.randomUUID()})}>Withdraw this consent and public access</button>}</section>)}
 <label>Decision or correction reason<textarea maxLength={700} value={reason} onChange={event=>edit('reason', event.target.value)}/></label>
 {detail.conflicts.map(conflict=><section key={conflict.id}><h4>Both conflicting versions are preserved</h4><p>Compare the complete captures and photos. Choosing a version creates another pending revision and keeps both sources.</p>{(['server','incoming'] as const).map(side=><div key={side}><button disabled={busy} onClick={()=>void compare(side, conflict.result[side])}>Inspect {side==='server'?'previous server':'incoming offline'} version</button>{comparisons[side]&&<><CaptureFacts value={comparisons[side].capture.snapshot}/>{comparisons[side].photos.filter(photo=>photo.complete).map(photo=><figure key={photo.id}><img loading="lazy" className="photo-preview" src={`/api/v1/field/records/${comparisons[side].capture.revisionId}/photos/${photo.id}/bytes`} alt={photo.alt}/><figcaption>{photo.alt}</figcaption></figure>)}</>}<button disabled={busy||!reason.trim()||!comparisons.server||!comparisons.incoming} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/resolve`,{conflictId:conflict.id,choose:side,reason})}>Use {side==='server'?'previous server':'incoming offline'} version; retain both</button></div>)}</section>)}
 {!detail.conflicts.length&&!detail.reviews.length&&<div><button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/review`,{decision:'approved',reason})}>Approve entry</button><button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/review`,{decision:'rejected',reason})}>Reject entry for correction</button></div>}
 {detail.reviews.map(review=><p key={review.at}>{review.decision} by {review.actor} · {new Date(review.at).toLocaleString()} · {review.reason}</p>)}
 {options.role==='Admin'&&detail.reviews.some(review=>review.decision==='approved')&&<fieldset disabled={busy}><legend>Explicit public release</legend><p>Use only approved, consent-cleared wording. Choose a coarse province; the private GPS is never copied. Employee snapshots and currencies retain their defined meanings.</p><label>Public title<input maxLength={100} value={title} onChange={event=>edit('title', event.target.value)}/></label><label>Public summary<textarea maxLength={300} value={summary} onChange={event=>edit('summary', event.target.value)}/></label><label>Public province<select value={province} onChange={event=>edit('province', event.target.value)}><option value="">Choose province</option>{[['SB-GU','Guadalcanal'],['SB-CT','Honiara'],['SB-ML','Malaita'],['SB-WE','Western'],['SB-CE','Central'],['SB-IS','Isabel'],['SB-CH','Choiseul'],['SB-MK','Makira-Ulawa'],['SB-TE','Temotu'],['SB-RB','Rennell and Bellona']].map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label>Public photo (optional)<select value={media} onChange={event=>{edit('media', event.target.value);edit('photoDescription', '');}}><option value="">No photo</option>{detail.photos.filter(photo=>photo.complete).map(photo=><option key={photo.id} value={photo.id}>{photo.alt}</option>)}</select></label>{media&&<label>Public photo description<input maxLength={300} value={photoDescription} onChange={event=>edit('photoDescription', event.target.value)}/></label>}<button disabled={!title.trim()||!province||(Boolean(media)&&!photoDescription.trim())} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/release`,{title,summary,province,mediaId:media||null,photoDescription:media?photoDescription:null,operationId:crypto.randomUUID()})}>Release this approved revision publicly</button><button disabled={!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/withdraw`,{reason,operationId:crypto.randomUUID()})}>Withdraw this public release</button></fieldset>}
 <details><summary>Preserved revision history</summary><ul>{detail.history.map(row=><li key={row.id}><button disabled={busy} onClick={()=>void open(row.id, true)}>Open version {row.version} · {new Date(row.at).toLocaleString()}</button></li>)}</ul></details>
 </article>}
 <p role="status" aria-live="polite">{notice}</p>
 </section>;
}
