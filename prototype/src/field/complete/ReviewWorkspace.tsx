import {useEffect,useMemo,useRef,useState} from 'react';
import type {CapturePayload,CaptureReceipt,Options} from './model';
import {QueueError,messageFor,mutation,request} from './queue';
import {SecurityPanel} from './SecurityPanel';
import {matchProvince,provinces} from './province';
import areas from './solomonProvinces.json';
import './review-queue.css';
import {useDraftWarning} from '../../editor/useDraftWarning';
const tabs = {pending:'Pending', approved:'Approved', rejected:'Needs correction', published:'Published'} as const;
type Inbox = keyof typeof tabs;
const guidance = {
 pending:'Review the entry and any consent evidence before deciding.',
 approved:'Approved for internal use. An Admin must release an entry before it appears publicly.',
 rejected:'The recorder can see your feedback and submit a corrected version for review.',
 published:'These versions are live. A newer correction may still be under review.',
};
const reviewErrors: Record<string,string> = {
 independent_review_required:'Another staff member must review entries you recorded or edited.',
 already_reviewed:'Someone already reviewed this version. Refresh database entries to see the decision.',
 revision_conflict:'A newer version is available. Refresh database entries before reviewing.',
 upload_incomplete:'Wait for the recorder to finish uploading, then refresh database entries.',
 network:'Could not confirm the save. Refresh database entries to check the decision before trying again.',
 server_unavailable:'Could not confirm the save. Refresh database entries before trying again.',
 field_account_changed:'Your staff session changed. Sign in again before reviewing.',
 forbidden:'This action requires an authorized staff account.',
};
interface Summary{entryId:string;revisionId:string;entryType:string;date:string;target:string;pillar:string;reviewStatus:string;delivered:boolean;photoCount:number}
interface Detail{entry:{id:string;owner:string;author:string;type:string};capture:CaptureReceipt&{snapshot:CapturePayload};photos:{id:string;alt:string;complete:boolean;bytes:number;offset:number}[];grants:{id:string;subject:string;scope:string;date:string;decision:string|null;reason:string|null;policyLabel:string;policyText:string;evidenceText:string;withdrawnAt:string|null;allowsStory:boolean;allowsMedia:boolean;giver?:string;guardian?:string;minor?:boolean;relationship?:string}[];reviews:{decision:string;reason:string;at:string;actor:string}[];history:{id:string;version:number;at:string}[];conflicts:{id:string;result:{server:string;incoming:string;base:string}}[]}
function CaptureFacts({value}:{value:CapturePayload}){const labels:Record<string,string>={minutes:'Visit minutes',count:'Service instances',source:'Source / non-overlap scope',employees:'Paid employees at month end',paidMinutes:'Paid minutes',volunteerMinutes:'Volunteer minutes',revenue:'Sales',donations:'Donations',grants:'Grants',currency:'Currency',month:'Reporting month',basis:'Revenue basis'};return <dl><dt>Type / date</dt><dd>{value.entryType.replaceAll('_',' ')} · {value.date}</dd><dt>Note / story</dt><dd className="field-note">{value.note||'None'}</dd><dt>Private GPS and accuracy</dt><dd>{value.location.latitude}, {value.location.longitude} · ±{value.location.accuracy} m · {new Date(value.location.capturedAt).toLocaleString()}</dd>{Object.entries(value.metrics).map(([key,item])=><div key={key}><dt>{labels[key]??key}</dt><dd>{item??'Not supplied'}</dd></div>)}</dl>;}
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
 const unsaved = Object.values(drafts).some(fields => Object.values(fields).some(value => value.trim()));
 useDraftWarning(unsaved, 'Leave and discard unsaved field review changes? Cancel to keep editing.');
 const revision = detail?.capture.revisionId;
 const {reason = '', title = '', summary = '', province: manualProvince, media = '', photoDescription = ''} = revision ? drafts[revision] ?? {} : {};
 const canRelease = options?.role==='Admin' && detail?.reviews.some(review=>review.decision==='approved');
 const gpsCode = useMemo(() => canRelease && detail
  ? matchProvince(detail.capture.snapshot.location,areas) : '', [canRelease,detail]);
 const province = manualProvince ?? gpsCode;
 function edit(field: string, value: string) {
  if (!revision) return;
  setDrafts(old => ({...old, [revision]: {...old[revision], [field]: value}}));
 }
 const [queueStatus, setQueueStatus] = useState('');
 const [selectedRevision, setSelectedRevision] = useState('');
 const [cursors, setCursors] = useState<(string | null)[]>([null]);
 const [tab,setTab] = useState<Inbox>('pending');
 const [confirmation,setConfirmation] = useState('');
 const [saving,setSaving] = useState(false);
 const [problem,setProblem] = useState('');
 const feedback = useRef<HTMLParagraphElement>(null);
 const issue = useRef<HTMLParagraphElement>(null);
 const reasonField = useRef<HTMLTextAreaElement>(null);
 const writing = useRef(false);
 useEffect(() => {
  if (confirmation) feedback.current?.focus();
 }, [confirmation]);
 useEffect(() => {
  if (problem) issue.current?.focus();
 }, [problem]);
 const detailHeading = useRef<HTMLHeadingElement>(null);
 const focusDetail = useRef(false);
 const revealSelection = useRef(false);
 const index = entries.findIndex(entry => entry.revisionId === selectedRevision);
 const selectedEntry = entries[index];

 async function list(pages: (string | null)[] = [null], filter: Inbox = tab, advance = false) {
  const listId = ++listNumber.current;
  if (!advance) setConfirmation('');
  setProblem('');
  const read = (before?: string|null) => request<{entries: Summary[]; next: string | null}>(
   '/field/records?' + new URLSearchParams({...before ? {before} : {}, review:filter}));
  setBusy(true);
  if (!failedRevision) setNotice('');
  setQueueStatus('Loading database entries…');
  try {
   let result = await read(pages.at(-1));
   if (advance && !result.entries.length && pages.length > 1) {
    pages = [null];
    result = await read(null);
   }
   if (listId !== listNumber.current) return;
   if (pages.length > cursors.length && result.entries.length === 0) {
    setNext(null);
    setQueueStatus('No older entries.');
    return;
   }
   setEntries(result.entries);
   const preferred = advance ? entries[index+1]?.revisionId : selectedRevision;
   const current = result.entries.find(entry => entry.revisionId === preferred)
    ?? (advance ? result.entries[index] : undefined);
   const chosen = current ?? result.entries[0];
   if (chosen) {
    void open(chosen.revisionId, false, advance);
   } else {
    requestNumber.current++;
    setOpening(false);
    setNotice('');
    setFailedRevision('');
    setSelectedRevision('');
    setDetail(null);
   }
   setCursors(pages);
   setTab(filter);
   setNext(result.next);
   const count = result.entries.length;
   setQueueStatus(count ? `Page ${pages.length} · ${count} ${count === 1 ? 'entry' : 'entries'} loaded.` : filter === 'pending' ? 'All caught up. No pending entries.' : 'No entries in ' + tabs[filter] + '.');
  } catch (error) {
   if (listId !== listNumber.current) return;
   setQueueStatus(`Could not load database entries. ${messageFor(error)}`);
  } finally {
   if (listId === listNumber.current) setBusy(false);
  }
 }

 async function open(id: string, fromHistory = false, keepConfirmation = false, reveal = false) {
  if (!keepConfirmation) setConfirmation('');
  setProblem('');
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
   revealSelection.current = reveal;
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
  if (!detailHeading.current) return;
  if (revealSelection.current) {
   revealSelection.current = false;
   detailHeading.current.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  if (!focusDetail.current) return;
  focusDetail.current = false;
  detailHeading.current.focus({preventScroll: true});
  detailHeading.current.scrollIntoView({block: 'center', behavior: 'instant'});
 }, [detail]);
 async function action(path:string, body:{decision?:string; [key:string]:unknown}) {
  if (!options || !detail || busy || writing.current) return;
  const id = detail.capture.entryId;
  const reviewing = path.endsWith('/review');
  if (reviewing && !reason.trim()) {
   reasonField.current?.setCustomValidity('Enter a reason before approving or rejecting this entry.');
   reasonField.current?.focus();
   reasonField.current?.reportValidity();
   return;
  }
  writing.current = true;
  setBusy(true);
  setSaving(true);
  setNotice('');
  setConfirmation('');
  setProblem('');
  try {
   const result = await mutation<{revisionId?:string}>(path,body,options.staffId);
   const releasing = path.endsWith('/release');
   const withdrawing = path.endsWith('/withdraw');
   const resolving = path.endsWith('/resolve');
   const message = reviewing
    ? body.decision === 'approved' ? 'approved. View it in Approved before publishing.' : 'rejected. View it in Needs correction.'
    : releasing ? 'released. Check Published for the live version.'
    : withdrawing ? 'withdrawal saved. The queue has been updated.'
    : resolving ? 'conflict resolved. The new version needs review.'
    : 'consent decision saved.';
   setConfirmation('Entry ' + id + ' ' + message);
   if (reviewing || releasing || withdrawing || resolving) {
    // Never leave the old decision controls active if reloading the queue fails.
    setDetail(null);
    setEntries([]);
    setSelectedRevision('');
    setNext(null);
    setDrafts(old => {
     const copy = {...old};
     delete copy[detail.capture.revisionId];
     return copy;
    });
    await list(resolving ? [null] : cursors, resolving ? 'pending' : tab, true);
   } else {
    await open(result.revisionId ?? detail.capture.revisionId, true, true);
   }
  } catch (error) {
   setProblem(error instanceof QueueError ? reviewErrors[error.code] ?? messageFor(error) : messageFor(error));
  } finally {
   writing.current = false;
   setSaving(false);
   setBusy(false);
  }
 }
 useEffect(() => {
  if (options) void list([null], 'pending');
  return () => { requestNumber.current++; listNumber.current++; };
 }, [options?.staffId, pendingOnly]);
 if(!options)return <SecurityPanel onReady={async value=>setOptions(value)}/>;
 const own = Boolean(options.actorId && (options.actorId === detail?.entry?.owner || options.actorId === detail?.entry?.author));
 const blocked = own ? reviewErrors.independent_review_required
  : !selectedEntry?.delivered ? reviewErrors.upload_incomplete : '';
 const missingConsent = detail?.grants.some(g => g.withdrawnAt || g.decision !== 'verified');
 const current = revision === selectedRevision;
 return <section className="field-review-workspace" aria-label="Connected staff field review">
 <div className="field-review-queue">
  <div className="review-tabs" role="group" aria-label="Review status">
   {(Object.keys(tabs) as Inbox[]).map(key=>
    <button type="button" key={key} aria-pressed={tab===key} aria-disabled={busy}
     onClick={()=>{if(!busy && key!==tab) void list([null],key);}}>{tabs[key]}</button>)}
  </div>
  <p>{guidance[tab]}</p>
  {confirmation && <p className="review-success" tabIndex={-1} ref={feedback} role="status">{confirmation}</p>}
  <div className="field-review-picker">
   <label>Field entry
    <select value={selectedRevision} disabled={busy || !entries.length} onChange={event=>void open(event.target.value,false,false,true)}>
     {!entries.length && <option value="">No entries available</option>}
     {entries.map(entry => <option key={entry.revisionId} value={entry.revisionId}>
      {entry.entryId} · {entry.date} · {entry.target ?? 'Unassigned'} · {entry.entryType.replaceAll('_', ' ')} · {tabs[tab]}
     </option>)}
    </select>
   </label>
  </div>
  {entries.length > 1 && <div className="field-review-navigation review-stepper">
   <button type="button" aria-disabled={busy || index <= 0} onClick={()=>{
    if (!busy && index > 0) void open(entries[index - 1].revisionId,false,false,true);
   }}>Previous</button>
   <span>{index + 1} of {entries.length} on this page</span>
   <button type="button" aria-disabled={busy || index === entries.length - 1} onClick={()=>{
    if (!busy && index < entries.length - 1) void open(entries[index + 1].revisionId,false,false,true);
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
  {detail && selectedEntry && revision !== selectedRevision &&
   <button type="button" disabled={busy} onClick={()=>void open(selectedRevision)}>Return to selected version</button>}
  {failedRevision && <button className="review-primary" type="button" disabled={busy} onClick={()=>void open(failedRevision, failedRevision !== selectedRevision)}>Retry entry</button>}
 </div>
 {detail&&<article className="review-detail"><h3 aria-live="polite" ref={detailHeading} tabIndex={-1}>Entry {detail.capture.entryId}, revision {detail.capture.version}</h3>
 {selectedEntry?.target && <p><strong>Project or business: </strong>{selectedEntry.target}</p>}
 <CaptureFacts value={detail.capture.snapshot}/>
 {detail.photos.length > 0 && <h4>Photos</h4>}{detail.photos.map(photo=><div key={photo.id}><p>{photo.alt} · {photo.complete?'Upload complete':`${photo.offset} / ${photo.bytes} bytes received`}</p>{photo.complete&&<button disabled={busy} onClick={()=>setOpenPhotos(old=>old.includes(photo.id)?old.filter(id=>id!==photo.id):[...old,photo.id])}>{openPhotos.includes(photo.id)?'Hide':'Inspect'} photo {photo.id}</button>}{openPhotos.includes(photo.id)&&<img className="photo-preview" src={`/api/v1/field/records/${detail.capture.revisionId}/photos/${photo.id}/bytes`} alt={photo.alt}/>}</div>)}
 <h4>Consent evidence</h4><p>Check each photo and consent grant before deciding. Approval and public release are separate steps. Exact locations stay private.</p>{!detail.grants.length&&<p>No depicted people were declared.</p>}{detail.grants.map(grant=><section key={grant.id}><h5>{grant.subject}</h5><dl><dt>Grant / scope</dt><dd>{grant.date} · {grant.scope}</dd><dt>Consent giver</dt><dd>{grant.giver??'See recorded evidence'}</dd>{grant.minor&&<><dt>Guardian / relationship</dt><dd>{grant.guardian} · {grant.relationship}</dd></>}<dt>Actual policy wording: {grant.policyLabel}</dt><dd>{grant.policyText}</dd><dt>Recorded evidence</dt><dd className="consent-evidence">{grant.evidenceText}</dd><dt>Permitted public uses</dt><dd>{grant.allowsStory?'Story/summary ':''}{grant.allowsMedia?'Photo':''}</dd><dt>Verification</dt><dd>{grant.withdrawnAt?'Withdrawn':grant.decision??'Awaiting independent verification'}</dd></dl>
 {current&&!grant.decision&&!grant.withdrawnAt&&<><button className="review-primary" disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/consents/${grant.id}/verify`,{decision:'verified',reason})}>Verify this grant</button><button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/consents/${grant.id}/verify`,{decision:'rejected',reason})}>Reject this grant</button></>}
 {current&&options.role==='Admin'&&!grant.withdrawnAt&&<button disabled={busy||!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/withdraw`,{consentId:grant.id,reason,operationId:crypto.randomUUID()})}>Withdraw this consent and public access</button>}</section>)}
 {current && (!detail.reviews.length || options.role==='Admin' && (tab==='published' || detail.grants.length>0)) &&
 <div className="review-reason">
 <label>Decision or correction reason<textarea ref={reasonField} disabled={busy} required onInput={event=>event.currentTarget.setCustomValidity('')} aria-describedby="reason-hint" maxLength={700} value={reason} onChange={event=>edit('reason', event.target.value)}/></label>
 <p id="reason-hint">{detail.reviews.length ? 'A reason is required for withdrawal.' : 'Required for both decisions. Explain your decision to the recorder.'}</p>
 </div>}
 {problem && <p ref={issue} tabIndex={-1} role="alert" className="review-error">{problem}</p>}
 {saving && <p role="status">Saving…</p>}
 {current&&detail.conflicts.map(conflict=><section key={conflict.id}><h4>Both conflicting versions are preserved</h4><p>Compare the complete captures and photos. Choosing a version creates another pending revision and keeps both sources.</p>{(['server','incoming'] as const).map(side=><div key={side}><button disabled={busy} onClick={()=>void compare(side, conflict.result[side])}>Inspect {side==='server'?'previous server':'incoming offline'} version</button>{comparisons[side]&&<><CaptureFacts value={comparisons[side].capture.snapshot}/>{comparisons[side].photos.filter(photo=>photo.complete).map(photo=><figure key={photo.id}><img loading="lazy" className="photo-preview" src={`/api/v1/field/records/${comparisons[side].capture.revisionId}/photos/${photo.id}/bytes`} alt={photo.alt}/><figcaption>{photo.alt}</figcaption></figure>)}</>}<button disabled={busy||!reason.trim()||!comparisons.server||!comparisons.incoming} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/resolve`,{conflictId:conflict.id,choose:side,reason})}>Use {side==='server'?'previous server':'incoming offline'} version; retain both</button></div>)}</section>)}
 {current && tab==='pending' && !detail.conflicts.length && !detail.reviews.length && <>
  {blocked ? <p className="review-warning">{blocked}</p> : <>
   {missingConsent && <p className="review-warning">Verify all consent evidence above before approval, or reject for correction.</p>}
   <div className="review-actions">
    <button className="review-primary" disabled={busy||missingConsent} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/review`,{decision:'approved',reason:reason.trim()})}>Approve entry</button>
    <button disabled={busy} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/review`,{decision:'rejected',reason:reason.trim()})}>Reject entry for correction</button>
   </div>
  </>}
 </>}
 {detail.reviews.map(review=><p key={review.at}>{review.decision} by {review.actor} · {new Date(review.at).toLocaleString()} · {review.reason}</p>)}
 {current && canRelease && <fieldset className="review-release" disabled={busy}>
  <legend>Publish entry {detail.capture.entryId}</legend>
  <p>Check the location and use only consent-cleared text and photos. Exact GPS coordinates stay private.</p>
  <label>Public province
   <select value={province} onChange={event=>edit('province', event.target.value)} aria-describedby="province-help" required>
    <option value="">Choose province</option>
    {Object.entries(provinces).map(([value,label])=><option key={value} value={value}>{label}</option>)}
   </select>
  </label>
  <p id="province-help" role="status">{!gpsCode ? 'GPS could not identify one province reliably. Choose the project location above.'
   : province===gpsCode ? 'Suggested from GPS. Change it if the work took place elsewhere.'
   : 'GPS suggests '+provinces[gpsCode]+'. Check the project location before publishing.'}</p>
  <label>Public title<input required maxLength={100} value={title} onChange={event=>edit('title', event.target.value)}/></label>
  <label>Public summary (optional)<textarea maxLength={300} value={summary} onChange={event=>edit('summary', event.target.value)}/></label>
  {detail.photos.some(photo=>photo.complete) && <label>Public photo (optional)
   <select value={media} onChange={event=>{edit('media', event.target.value);edit('photoDescription', '');}}>
    <option value="">No photo</option>
    {detail.photos.filter(photo=>photo.complete).map(photo=><option key={photo.id} value={photo.id}>{photo.alt}</option>)}
   </select>
  </label>}
  {media&&<label>Public photo description<input required maxLength={300} value={photoDescription} onChange={event=>edit('photoDescription', event.target.value)}/></label>}
  {(!province || !title.trim() || (media && !photoDescription.trim())) && <p>To publish, {[
    !province && 'choose a province', !title.trim() && 'enter a title', media && !photoDescription.trim() && 'describe the photo'
  ].filter(Boolean).join(' and ')}.</p>}
  <div className="release-actions">
  <button className="review-primary" disabled={!title.trim()||!province||(Boolean(media)&&!photoDescription.trim())}
   onClick={()=>void action(`/field/records/${detail.capture.revisionId}/release`,{title,summary,province,mediaId:media||null,photoDescription:media?photoDescription:null,operationId:crypto.randomUUID()})}>
   Release this approved revision publicly
  </button>
  {tab==='published'&&<button disabled={!reason.trim()} onClick={()=>void action(`/field/records/${detail.capture.revisionId}/withdraw`,{reason,operationId:crypto.randomUUID()})}>Withdraw this public release</button>}
  </div>
 </fieldset>}
 <details><summary>Preserved revision history</summary><ul>{detail.history.map(row=><li key={row.id}><button disabled={busy} onClick={()=>void open(row.id, true)}>Open version {row.version} · {new Date(row.at).toLocaleString()}</button></li>)}</ul></details>
 </article>}
 <p role="status" aria-live="polite">{notice}</p>
 </section>;
}
