import { deliveryState, type VisitJob } from './connection';
import type { LocalRecord } from './storage';

function Details({ record }: { record: LocalRecord }) {
  const data = record.data;
  const metrics = data.entryType === 'people served' ? [['People served', data.peopleServed]]
    : data.entryType === 'business metrics' ? [['Employees', data.employees], ['Hours', data.hours], ['Monthly revenue', data.monthlyRevenue], ['Currency', data.currency], ['Reporting month', data.reportingPeriod]]
    : data.entryType === 'visit' ? [['Visit hours', data.hours]] : [];
  return <dl className="record-details"><dt>Pillar</dt><dd>{data.pillar || 'Not supplied'}</dd>
    {metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || 'Not supplied'}</dd></div>)}
    <dt>Location</dt><dd>{record.training ? 'Fictional coordinates (0, 0)' : record.location?.status === 'captured' ? `Captured; device accuracy ±${Math.round(record.location.accuracy)} m` : 'Unresolved'}</dd>
    <dt>Photos stored on this browser</dt><dd>{record.photos?.length ?? 0} · {Math.ceil((record.photos ?? []).reduce((sum, photo) => sum + photo.blob.size, 0) / 1000)} KB</dd>
    <dt>People and consent</dt><dd>{data.consents.filter(person => person.person.trim()).map(person => {
      const evidence = record.consentEvidence?.find(item => item.personId === person.id);
      return <div key={person.id}>{person.person} · {person.consent ? 'Consent recorded' : 'Consent missing'}{person.minor ? ` · Guardian: ${person.guardianConsent ? evidence?.guardian || 'Name missing' : 'Consent missing'}` : ''}<br />Giver: {evidence?.giver || 'Missing'} · Date: {evidence?.date || 'Missing'}<br />Scope: {evidence?.scope || 'Missing'}</div>;
    })}</dd><dt>Note</dt><dd>{data.note || 'No note'}</dd>
  </dl>;
}

export function RecordCard({ record, job, otherVersion, issues, onEdit, onQueue, onTrash, onRestore, disabled }: {
  record: LocalRecord; job?: VisitJob; otherVersion?: LocalRecord; issues: string[]; onEdit: () => void; onQueue?: () => void; onTrash?: () => void; onRestore?: () => void; disabled: boolean;
}) {
  const { receipt, restriction, pending, earlierPending, rejected } = deliveryState(record, job);
  const queued = record.status === 'queued';

  function deliveryMessage() {
    if (record.trashedAt) return 'In Trash · files retained';
    if (receipt) return 'Delivered for staff review';
    if (rejected) return 'Server rejected this version';
    if (pending) return 'Delivery unconfirmed';
    if (restriction) return 'Local only';
    return queued ? 'Queued on this browser' : 'Saved locally';
  }

  return <li>
    <h2>{record.training && 'Training visit · '}{record.data.project || 'Unfinished record'}</h2><p className="record-id">{record.id}</p>
    <p>{record.data.entryType} · <time dateTime={record.data.date}>{record.data.date || 'No date'}</time></p>
    <div className="record-chips">
      <span className="record-chip">{deliveryMessage()}</span>
      {receipt && <span className="record-chip">Receipt for revision {receipt.revisionId}</span>}
    </div>
    {!record.trashedAt && <>
      {receipt && <p>Check staff review for the current decision.</p>}
      {job?.receipt && !receipt && restriction && <p>Earlier text visit delivered for review. Newer edits are saved locally.</p>}
      {earlierPending && restriction && <p>{queued ? 'You can still retry the original text visit in Review & send.'
        : 'Queue this draft to retry the original text visit. Your edits will stay on this browser.'}</p>}
      {pending && !restriction && <p>{queued ? 'Retry the original visit in Review & send before sending newer edits.'
        : 'Queue this draft to retry the original visit before sending your edits.'}</p>}
      {rejected && !restriction && <p>Edit the saved record, then queue the correction.</p>}
      {!receipt && restriction && <p className="delivery-wait">{restriction}</p>}
      {!receipt && !restriction && queued && !pending && !rejected &&
        <p className="delivery-wait">Queued locally. Connect in Review &amp; send to deliver this visit.</p>}
    </>}
    <details><summary>Review entry details</summary><Details record={record} /></details>
    {otherVersion && <details className="conflict-comparison"><summary>Compare preserved versions</summary><p>These are two saved local versions. No staff resolution has occurred.</p><div className="version-comparison"><section><h3>Other saved version</h3><Details record={otherVersion} /></section><section><h3>This saved version</h3><Details record={record} /></section></div></details>}
    {issues.length > 0 && <details><summary>Needs attention ({issues.length})</summary><ul>{issues.map(issue => <li key={issue}>{issue}</li>)}</ul></details>}
    {!record.trashedAt && !record.training && <button type="button" disabled={disabled} onClick={onEdit}>Edit saved record</button>}
    {!record.trashedAt && !receipt && onQueue && record.status !== 'queued' && <button type="button" disabled={disabled || issues.length > 0} onClick={onQueue}>Add to local queue</button>}
    {!record.trashedAt && onTrash && <button type="button" disabled={disabled} onClick={onTrash}>Move to Trash</button>}
    {record.trashedAt && onRestore && <button type="button" disabled={disabled} onClick={onRestore}>Restore entry</button>}
  </li>;
}
