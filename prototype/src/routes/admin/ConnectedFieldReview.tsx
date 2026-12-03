import { useState } from 'react';
import { api, bootstrap, type ReviewEntry } from '../../field/connection';
export function ConnectedFieldReview(){
  const [staffId,setStaffId]=useState('');
  const [entries,setEntries]=useState<ReviewEntry[]>([]);const [actor,setActor]=useState('');const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [reasons,setReasons]=useState<Record<string,string>>({});
  async function refresh(){setBusy(true);try{const info=await bootstrap();const data=await api<{entries:ReviewEntry[]}>('/field-entries');setStaffId(info.staffId);setActor(info.actorId);setEntries(data.entries);setMessage(`${data.entries.length} persisted visits loaded (latest 100).`);}catch(error){setEntries([]);setMessage(error instanceof Error?error.message:'Could not load.');}finally{setBusy(false);}}
  async function review(entry:ReviewEntry,decision:string){setBusy(true);try{await api(`/field-entries/${entry.entryId}/review`,{revisionId:entry.revisionId,decision,reason:reasons[entry.revisionId]??''},staffId);await refresh();setMessage(`Revision ${entry.revisionId} ${decision}. This decision is saved privately; public release is a separate workflow.`);}catch(error){setMessage(error instanceof Error?error.message:'Could not review.');}finally{setBusy(false);}}
  return <section aria-label="Database field review"><h2>Database field review</h2><p>Persisted text-only test visits. Approval does not publish a visit or change public totals. A different linked staff member must review.</p>
    <button disabled={busy} onClick={()=>void refresh()}>Load database visits</button><p role="status">{message}</p>
    {entries.map(entry=><article key={entry.revisionId}><h3>{entry.target} · {entry.date}</h3><p>Entry {entry.entryId}, revision {entry.revisionId}, version {entry.version} · {entry.reviewStatus}</p>
      <dl><dt>Recorder</dt><dd>{entry.recorder}</dd><dt>Pillar</dt><dd>{entry.pillar}</dd><dt>Location (private)</dt><dd>{entry.latitude}, {entry.longitude}</dd><dt>Visit minutes</dt><dd>{entry.minutes??'Not supplied'}</dd><dt>Note</dt><dd>{entry.note||'None'}</dd><dt>Review reason</dt><dd>{entry.reason||'Awaiting review'}</dd></dl>
      {entry.reviewStatus==='pending'&&<><label>Review reason<textarea maxLength={700} value={reasons[entry.revisionId]??''} onChange={event=>setReasons(old=>({...old,[entry.revisionId]:event.target.value}))}/></label>
        {entry.recorderId===actor&&<p>Another staff member must review your entry.</p>}{entry.hasProtectedAttachments&&<p>This visit has protected attachments and needs the full consent/media review workflow.</p>}
        <button disabled={busy||entry.recorderId===actor||entry.hasProtectedAttachments||!reasons[entry.revisionId]?.trim()} onClick={()=>void review(entry,'approved')}>Approve saved visit</button>
        <button disabled={busy||entry.recorderId===actor||entry.hasProtectedAttachments||!reasons[entry.revisionId]?.trim()} onClick={()=>void review(entry,'rejected')}>Reject saved visit</button></>}
    </article>)}
  </section>;
}
