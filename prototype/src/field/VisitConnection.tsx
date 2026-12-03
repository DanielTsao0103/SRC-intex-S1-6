import { useState } from 'react';
import { freshFieldDraft } from '../fixtures/field';
import { saveVersionedRecord, type LocalRecord } from './storage';
import { bootstrap, captureSignature, deliveryState, matchesConnection, readJobs, sendVisit, trainingTarget, type Bootstrap, type VisitJob } from './connection';
export function VisitConnection({records, disabled, onQueued, jobs, setJobs}: {
  jobs: VisitJob[]; setJobs: (jobs: VisitJob[]) => void;
  records: LocalRecord[]; disabled: boolean; onQueued: (result: { record: LocalRecord }) => void;
}) {
  const [info,setInfo]=useState<Bootstrap|null>(null);
  const [selection, setSelection] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const training = info && trainingTarget(info);
  async function check() {
    setBusy(true); setMessage(''); setSelection({});
    try {
      const data = await bootstrap();
      setJobs(await readJobs());
      setInfo(data);
      if (!data.trainingRole && !data.targets.length) setMessage('No projects or businesses are available. Ask staff to check your assignment.');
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

  async function send(record: LocalRecord, savedJob?: VisitJob) {
    const selected = selection[record.id];
    const target = savedJob?.target ?? training ?? (selected ? info?.targets[Number(selected)] : undefined);
    if (!target || disabled || busy) return;
    setBusy(true);
    setMessage('Sending visit. Keep this page open until you see a receipt.');
    try {
      const { pending, restriction } = deliveryState(record, savedJob);
      const job = await sendVisit(record, target, pending ? savedJob?.payload.operationId : undefined);
      setJobs(await readJobs());
      setMessage(job.signature === captureSignature(record)
        ? 'Server receipt saved. Check staff review for the decision.'
        : restriction ? 'The earlier visit was delivered. Your newer edits are still local.'
        : 'The earlier visit was delivered. Send again to submit your newer edits.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Keep your local record and check delivery again.');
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
    {records.filter(record => !record.trashedAt && record.status === 'queued' &&
      matchesConnection(record, info)).map(record => {
      const job = jobs.find(item => item.recordId === record.id);
      const { receipt, restriction, pending, earlierPending, rejected } = deliveryState(record, job);
      if (restriction && !earlierPending) return null;
      const delivered = Boolean(receipt);
      const needsTarget = !training && !job && !selection[record.id];
      const conflict = record.conflictOf || records.some(other => other.conflictOf === record.id);
      const button = delivered ? 'This saved version was delivered' : earlierPending ? 'Retry original text visit only'
        : pending ? 'Retry pending visit'
        : job?.rejected ? 'Send corrected visit' : training ? 'Send training visit' : 'Send test visit';
      return <div key={record.id}><h4>{record.data.project} · {record.id}</h4>
        {job?.receipt && <p>{delivered ? 'Delivered revision' : 'Earlier delivery'} {job.receipt.revisionId}. Check staff review for the current decision.</p>}
        {earlierPending && job ? <p>Retry sends only the text visit from {job.payload.date}. Newer edits stay on this browser.</p>
          : pending && <p>Delivery unconfirmed. Retry sends the original visit before any newer edits.</p>}
        {rejected && <p>The server rejected this version. Edit the saved record before sending again.</p>}
        {record.training && <p>{record.data.note}</p>}
        {job ? <p>Saved destination · {job.target.name} · {job.target.pillar}</p>
          : !record.training && <label>Actual project/business and pillar
            <select value={selection[record.id] ?? ''} onChange={event => setSelection(old =>
              ({ ...old, [record.id]: event.target.value }))} disabled={busy}>
              <option value="">Select the database target</option>
              {info.targets.map((target, index) => <option key={`${target.kind}:${target.id}:${target.pillar}`} value={index}>
                {target.name} · {target.kind} · {target.pillar}
              </option>)}
            </select>
          </label>}
        <button type="button" disabled={busy || disabled || needsTarget || delivered || Boolean(conflict) || rejected}
          onClick={() => void send(record, job)}>{button}</button>
      </div>;
    })}</>}
  </section>;
}
