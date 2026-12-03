import { useState } from 'react';
import { freshFieldDraft } from '../fixtures/field';
import { saveVersionedRecord, type LocalRecord } from './storage';
import { bootstrap, captureSignature, deliveryReceipt, matchesConnection, readJobs, sendVisit, trainingTarget, type Bootstrap, type VisitJob } from './connection';
export function VisitConnection({records, disabled, onQueued, jobs, setJobs}: {
  jobs: VisitJob[]; setJobs: (jobs: VisitJob[]) => void;
  records: LocalRecord[]; disabled: boolean; onQueued: (result: { record: LocalRecord }) => void;
}) {
  const [info,setInfo]=useState<Bootstrap|null>(null);
  const [selection,setSelection]=useState<Record<string,string>>({});const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
  const training = info && trainingTarget(info);
  async function check() {
    setBusy(true); setMessage(''); setSelection({});
    try {
      const data = await bootstrap();
      setJobs(await readJobs());
      setInfo(data);
      if (!data.trainingRole) setMessage('Connected. Select the actual database target before sending a test visit.');
    } catch (error) {
      setInfo(null);
      setMessage(error instanceof Error ? error.message : 'Connection unavailable.');
    } finally { setBusy(false); }
  }

  async function queueTraining() {
    if (!info || !training || busy || disabled) return;
    setBusy(true); setMessage('');
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    try {
      const result = await saveVersionedRecord({
        id, schemaVersion: 1, savedAt: now, queuedAt: now, status: 'queued',
        training: { staffId: info.staffId, projectId: training.id },
        data: { ...freshFieldDraft(), project: training.name, pillar: 'Education', consents: [],
          note: '[Training] Education practice visit ' + id.slice(0, 8) },
        location: { status: 'captured', latitude: 0, longitude: 0, accuracy: 0, capturedAt: now },
        photos: [],
      }, null);
      onQueued(result);
      setMessage('Training visit queued on this browser. Select Send training visit when online.');
    } catch {
      setMessage('Could not save the training visit. Check browser storage and try again.');
    } finally { setBusy(false); }
  }

  async function send(record:LocalRecord){
    const selected = selection[record.id];
    const target = training || (selected ? info?.targets[Number(selected)] : undefined);
    if (!target) return;
    setBusy(true);setMessage('');
    try{const job=await sendVisit(record,target);setJobs(await readJobs());setMessage(job.signature===captureSignature(record)?'Server receipt saved. The visit is delivered for staff review; approval is separate.':'The previously pending snapshot was delivered. Your newer local edits are retained; send again to submit their revision.');}
    catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not send. Keep your local record and retry.');
      setJobs(await readJobs().catch(() => jobs));
    } finally { setBusy(false); }
  }
  return <section aria-label="Database visit connection"><h3>Database connection: test visits</h3>
    <p>This first connection sends text-only visits to the real staff review API when enabled. Photos, stories, people counts and business metrics remain local. Use synthetic data while account isolation and the full workflow are being completed.</p>
    <p><a href="../#/login">Staff sign in</a> · <a href="../#/admin/field-review">Open staff review</a></p>
    <button type="button" disabled={busy||disabled} onClick={()=>void check()}>Check database connection</button>
    <p role="status">{message}</p>
    {info&&<><p>Connected staff account: {info.staffId}. Database recorder: {info.actorId}.</p>
    {info.trainingRole === 'reviewer' && <p>Training reviewer connected. Choose Open staff review above to review practice visits.</p>}
    {info.trainingRole === 'recorder' && (training ? <>
      <h4>Training visit · {training.name}</h4>
      <p>Queue a fictional Education visit with coordinates (0, 0). This uses a generated note and skips location and camera access. Send it online for independent staff review. Retry the same visit if delivery is interrupted.</p>
      <button type="button" disabled={busy || disabled} onClick={() => void queueTraining()}>Queue training visit</button>
    </> : <p role="alert">A single Education training project is required. Check the connection again.</p>)}
    {records.filter(record=>matchesConnection(record, info)&&!record.trashedAt&&record.status==='queued').map(record=>{
      const job=jobs.find(item=>item.recordId===record.id);const delivered=Boolean(deliveryReceipt(record, job));
      return <div key={record.id}><h4>{record.data.project} · {record.id}</h4>
        {job?.receipt&&<p>Delivered revision {job.receipt.revisionId}. Staff review may have changed; check staff review for current status.</p>}
        {job&&!job.receipt&&<p>A pending snapshot is retained. Retrying sends that same snapshot before any newer edits.</p>}
        {record.training ? <p>{record.data.note}</p> : <label>Actual project/business and pillar<select value={selection[record.id]??''} onChange={event=>setSelection(old=>({...old,[record.id]:event.target.value}))} disabled={busy}>
          <option value="">Select the database target</option>{info.targets.map((target,index)=><option key={`${target.kind}:${target.id}:${target.pillar}`} value={index}>{target.name} · {target.kind} · {target.pillar}</option>)}
        </select></label>}{job&&<p>This entry is bound to {job.target.name} · {job.target.pillar}. Revisions retain that target.</p>}
        <button type="button" disabled={busy||disabled||(!training&&(selection[record.id]??'')==='')||delivered||record.data.entryType!=='visit'||Boolean(record.photos?.length)||Boolean(record.conflictOf)||records.some(other=>other.conflictOf===record.id)} onClick={()=>void send(record)}>{delivered?'This saved version was delivered':job&&!job.receipt?'Retry pending visit':training?'Send training visit':'Send test visit'}</button>
      </div>;
    })}</>}
  </section>;
}
