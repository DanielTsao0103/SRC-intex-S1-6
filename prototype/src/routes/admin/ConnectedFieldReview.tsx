import { useState, useSyncExternalStore } from 'react';
import { currentUser, subscribeAuth } from '../../data/authApi';
import { api, bootstrap, type ReviewEntry } from '../../field/connection';
import { FieldTrainingSetup } from './FieldTrainingSetup';

export function ConnectedFieldReview({ pendingOnly }: { pendingOnly: boolean }) {
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const [trainingRole, setTrainingRole] = useState<'recorder' | 'reviewer'>();
  const [staffId,setStaffId]=useState('');
  const [entries,setEntries]=useState<ReviewEntry[]>([]);const [actor,setActor]=useState('');const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [reasons,setReasons]=useState<Record<string,string>>({});
  async function refresh() {
    setBusy(true);
    setEntries([]);
    setTrainingRole(undefined);
    try {
      const info = await bootstrap();
      setTrainingRole(info.trainingRole);
      const path = pendingOnly ? '/field-entries?status=pending' : '/field-entries';
      const data = await api<{ entries: ReviewEntry[] }>(path);
      setStaffId(info.staffId);
      setActor(info.actorId);
      setEntries(data.entries);
      const count = data.entries.length;
      setMessage(`${count} ${pendingOnly ? 'pending ' : ''}${count === 1 ? 'visit' : 'visits'} loaded (latest 100).`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not load.');
    } finally {
      setBusy(false);
    }
  }
  async function review(entry:ReviewEntry,decision:string){setBusy(true);try{await api(`/field-entries/${entry.entryId}/review`,{revisionId:entry.revisionId,decision,reason:reasons[entry.revisionId]??''},staffId);await refresh();setMessage(`Revision ${entry.revisionId} ${decision}. This decision is saved privately; public release is a separate workflow.`);}catch(error){setMessage(error instanceof Error?error.message:'Could not review.');}finally{setBusy(false);}}
  return <>
    {user?.role === 'Admin' && <FieldTrainingSetup key={user.id} adminId={user.id} />}
    <section aria-label="Database field review"><h2>Database field review</h2>
    <p>Linked staff can load saved text visits. A different staff member reviews each visit. Decisions stay private.</p>
    <p>{pendingOnly
      ? <>Pending visits only. <a href="#/admin/field-review">Switch to all visits</a></>
      : <>All review statuses. <a href="#/admin/field-review?status=pending">Switch to pending visits</a></>}</p>
    {trainingRole && <p>Private training project. {trainingRole === 'recorder'
      ? 'You can send visits from the field app and read the reviewer’s decisions here.'
      : 'You can review visits from the training recorder here.'}</p>}
    <button disabled={busy} onClick={()=>void refresh()}>Load database visits</button><p role="status">{message}</p>
    {entries.map(entry=><article key={entry.revisionId}><h3>{entry.target} · {entry.date}</h3><p>Entry {entry.entryId}, revision {entry.revisionId}, version {entry.version} · {entry.reviewStatus}</p>
      <dl><dt>Recorder</dt><dd>{entry.recorder}</dd><dt>Pillar</dt><dd>{entry.pillar}</dd><dt>{trainingRole ? 'Simulated training coordinates' : 'Location (private)'}</dt><dd>{entry.latitude}, {entry.longitude}</dd><dt>Visit minutes</dt><dd>{entry.minutes??'Not supplied'}</dd><dt>Note</dt><dd>{entry.note||'None'}</dd><dt>Review reason</dt><dd>{entry.reason||'Awaiting review'}</dd></dl>
      {trainingRole !== 'recorder' && entry.reviewStatus==='pending'&&<><label>Review reason<textarea maxLength={700} value={reasons[entry.revisionId]??''} onChange={event=>setReasons(old=>({...old,[entry.revisionId]:event.target.value}))}/></label>
        {entry.recorderId===actor&&<p>Another staff member must review your entry.</p>}{entry.hasProtectedAttachments&&<p>This visit has protected attachments and needs the full consent/media review workflow.</p>}
        <button disabled={busy||entry.recorderId===actor||entry.hasProtectedAttachments||!reasons[entry.revisionId]?.trim()} onClick={()=>void review(entry,'approved')}>Approve saved visit</button>
        <button disabled={busy||entry.recorderId===actor||entry.hasProtectedAttachments||!reasons[entry.revisionId]?.trim()} onClick={()=>void review(entry,'rejected')}>Reject saved visit</button></>}
    </article>)}
    </section>
  </>;
}
