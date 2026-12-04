import type {ReactNode} from 'react';
import {draftTarget, pillarNames, type Draft, type FieldRecord, type Options, type QueueJob} from './model';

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

const entryNames = {visit: 'Visit', people_served: 'People served', business_metrics: 'Business metrics', story: 'Story'};
const basisNames: Record<string,string> = {cash_collections: 'Cash collections', recognized_sales: 'Recognized sales', unconfirmed: 'Unconfirmed'};
const earlierLabels: Record<QueueJob['state'], string> = {
  queued: 'Earlier version queued', syncing: 'Earlier version sending',
  delivered: 'Earlier version sent to staff', failed: 'Earlier delivery interrupted',
  blocked: 'Earlier delivery needs attention', cancelled: 'Earlier delivery cancelled',
  conflict: 'Earlier version has a conflict', resolved: 'Earlier conflict resolved',
};

function workTime(minutes: string) {
  if (minutes === '') return 'Not supplied';
  return Math.floor(Number(minutes) / 60) + ' h ' + (Number(minutes) % 60) + ' min';
}

function EntryMetrics({draft}: {draft: Draft}) {
  if (draft.entryType === 'visit') return draft.minutes ? <><dt>Visit duration</dt><dd>{draft.minutes} min</dd></> : null;
  if (draft.entryType === 'story') return null;
  const amount = (value: string) => value ? draft.currency + ' ' + value : 'Not supplied';
  return <>
    {draft.entryType === 'people_served' ? <><dt>People served</dt><dd>{draft.count || 'Not supplied'}</dd></> : <>
      <dt>Reporting month</dt><dd>{draft.month || 'Not supplied'}</dd>
      <dt>Paid employees at month end</dt><dd>{draft.employees || 'Not supplied'}</dd>
      <dt>Paid work hours</dt><dd>{workTime(draft.paidMinutes)}</dd>
      <dt>Volunteer hours</dt><dd>{workTime(draft.volunteerMinutes)}</dd>
      <dt>Monthly sales revenue</dt><dd>{amount(draft.revenue)}</dd>
      <dt>Donations</dt><dd>{amount(draft.donations)}</dd>
      <dt>Grants</dt><dd>{amount(draft.grants)}</dd>
      <dt>Revenue basis</dt><dd>{basisNames[draft.basis] || 'Not supplied'}</dd>
    </>}
    <dt>Source and measurement scope</dt><dd>{draft.source || 'Not supplied'}</dd>
  </>;
}

function EarlierDelivery({job, status}: {job: QueueJob; status?: string}) {
  const {entryType, metrics, date, note} = job.payload;
  return <div className="earlier-delivery">
    <strong>{earlierLabels[job.state]}</strong>
    <p>{entryNames[entryType]}{entryType === 'people_served' && ' · ' + metrics.count} · {date}</p>
    {entryType === 'business_metrics' && <p>{metrics.month} · Sales {metrics.currency} {metrics.revenue}</p>}
    {note && <p className="note-preview">{note}</p>}
    {job.delivery && <p>Receipt #{job.delivery.revisionId}{status && ' · Staff review ' + status.replaceAll('_',' ')}</p>}
  </div>;
}

interface Props {
  record: FieldRecord;
  options: Options | null;
  job?: QueueJob;
  reviewStatus?: string;
  issues?: string[];
  feedback?: ReactNode;
  children: ReactNode;
}

export function SavedRecordCard({record, options, job, reviewStatus, issues = [], feedback, children}: Props) {
  const {draft} = record;
  const target = draftTarget(draft, options);
  const delivery = record.archived
    ? 'In Trash · files retained'
    : job ? deliveryLabels[job.state] : record.status === 'queued' ? 'Open Review & send to check delivery' : issues.length ? 'Unfinished draft · not sent' : 'Saved on this device';
  const earlier = job && record.status === 'draft' && !record.archived;
  const photoBytes = draft.photos.reduce((sum, photo) => sum + photo.blob.size, 0);

  return <li id={'record-'+record.id} tabIndex={-1}>
    <h2>{target?.name ?? 'Unfinished entry'}</h2>

    {feedback}
    {earlier && <p className="field-feedback attention"><strong>These edits are only on this device.</strong>{
      ['delivered','resolved','cancelled'].includes(job.state)
        ? 'Open this draft and choose Save and queue to send your changes.'
        : 'Check the earlier delivery in Review & send before sending your changes.'
    }</p>}
    <p>{entryNames[draft.entryType]}{draft.entryType === 'people_served' && draft.count && ' · ' + draft.count} · <time dateTime={draft.date}>{draft.date || 'No date'}</time></p>
    {draft.note && <p className="note-preview">{draft.note}</p>}
    {earlier ? <EarlierDelivery job={job} status={reviewStatus}/> : <div className="record-chips">
      <span className="record-chip">{delivery}</span>
      {reviewStatus && <span className="record-chip">Staff review · {reviewStatus.replaceAll('_', ' ')}</span>}
    </div>}
    <details>
      <summary>Review entry details</summary>
      <dl className="record-details">
        <dt>Pillar</dt><dd>{target ? pillarNames[target.pillar] ?? target.pillar : 'Not supplied'}</dd>
        <EntryMetrics draft={draft}/>
        <dt>Location</dt><dd>{draft.location.status === 'captured' ? 'Captured' : 'Unresolved'}</dd>
        <dt>Photos stored on this device</dt><dd>{draft.photos.length} · {Math.ceil(photoBytes / 1000)} KB</dd>
        <dt>Note</dt><dd className="field-note">{draft.note || 'No note'}</dd>
        {!earlier && job?.delivery && <><dt>Last delivery receipt</dt><dd>{job.delivery.revisionId}</dd></>}
        <dt>Record ID</dt><dd>{record.id}</dd>
      </dl>
    </details>
    {issues.length > 0 && <details className="entry-issues">
      <summary>Needs attention ({issues.length})</summary>
      <ul>{issues.map(issue => <li key={issue}>{issue}</li>)}</ul>
    </details>}
    {children}
  </li>;
}
