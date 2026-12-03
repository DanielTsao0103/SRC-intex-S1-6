import type {ReactNode} from 'react';
import type {FieldRecord, Options, QueueJob} from './model';

const deliveryLabels: Record<QueueJob['state'], string> = {
  queued: 'Queued on this device',
  syncing: 'Sending',
  failed: 'Delivery interrupted',
  blocked: 'Delivery needs attention',
  conflict: 'Delivery conflict',
  delivered: 'Last send confirmed',
  resolved: 'Staff resolved delivery conflict',
  cancelled: 'Last send cancelled',
};

interface Props {
  record: FieldRecord;
  options: Options | null;
  job?: QueueJob;
  reviewStatus?: string;
  children: ReactNode;
}

export function SavedRecordCard({record, options, job, reviewStatus, children}: Props) {
  const {draft} = record;
  const target = options?.targets.find(item => [item.kind, item.id, item.pillar].join(':') === draft.target);
  const delivery = record.archived
    ? 'In Trash · files retained'
    : job ? deliveryLabels[job.state] : record.status === 'queued' ? 'Open Review & send to check delivery' : 'Saved on this device';
  const photoBytes = draft.photos.reduce((sum, photo) => sum + photo.blob.size, 0);

  return <li>
    <h2>{target?.name ?? 'Unfinished entry'}</h2>
    <p className="record-id">{record.id}</p>
    <p>{draft.entryType.replaceAll('_', ' ')} · <time dateTime={draft.date}>{draft.date || 'No date'}</time></p>
    <div className="record-chips">
      <span className="record-chip">{delivery}</span>
      {reviewStatus && <span className="record-chip">Staff review · {reviewStatus.replaceAll('_', ' ')}</span>}
    </div>
    <details>
      <summary>Review entry details</summary>
      <dl className="record-details">
        <dt>Pillar</dt><dd>{target?.pillar ?? 'Not supplied'}</dd>
        <dt>Location</dt><dd>{draft.location.status === 'captured' ? 'Captured' : 'Unresolved'}</dd>
        <dt>Photos stored on this device</dt><dd>{draft.photos.length} · {Math.ceil(photoBytes / 1000)} KB</dd>
        <dt>Note</dt><dd>{draft.note || 'No note'}</dd>
        {job?.delivery && <><dt>Last delivery receipt</dt><dd>{job.delivery.revisionId}</dd></>}
      </dl>
    </details>
    {children}
  </li>;
}
