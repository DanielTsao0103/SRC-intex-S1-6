import { useEffect, useState } from 'react';
import { api, ConnectionError, type ReviewEntry } from '../../field/connection';
import { timestamp } from './shared';
import './visit-history.css';

// The previous API can still serve a queue page during a rolling update.
export interface ReviewStamp {
  reviewedBy?: string | null;
  reviewedAt?: string | null;
}
type EarlierVisit = ReviewStamp & Pick<ReviewEntry,
  'revisionId' | 'version' | 'date' | 'latitude' | 'longitude' | 'minutes' | 'note' | 'reviewStatus' | 'reason'>;
interface HistoryResponse {
  staffId: string;
  entryId: string;
  revisionId: string;
  versions: EarlierVisit[];
}
interface Props {
  entry: ReviewEntry;
  staffId: string;
  training: boolean;
  refresh: () => void;
  busy: boolean;
}

export function ReviewAttribution({ reviewedBy, reviewedAt }: ReviewStamp) {
  if (!reviewedBy || !reviewedAt) return null;
  return <><dt>Reviewed by</dt><dd>{reviewedBy} · <time dateTime={reviewedAt}>{timestamp(reviewedAt)}</time></dd></>;
}

function describe(visit: EarlierVisit) {
  const decision = visit.reviewStatus === 'superseded' ? 'replaced before review' : visit.reviewStatus;
  return `Version ${visit.version} · ${decision}`;
}

function Comparison({ versions, entry, training }: Pick<Props, 'entry' | 'training'> & { versions: EarlierVisit[] }) {
  const [selection, setSelection] = useState('');
  const earlier = versions.find(item => item.revisionId === selection)
    ?? versions.find(item => item.reviewStatus !== 'superseded') ?? versions[0];
  const location = (visit: EarlierVisit) => `${visit.latitude}, ${visit.longitude}`;
  const changes = [
    { label: 'Visit date', previous: earlier.date, current: entry.date },
    { label: training ? 'Simulated training coordinates' : 'Location (private)',
      previous: location(earlier), current: location(entry) },
    { label: 'Visit minutes', previous: earlier.minutes ?? 'Not supplied', current: entry.minutes ?? 'Not supplied' },
    { label: 'Note', previous: earlier.note, current: entry.note },
  ].filter(change => change.previous !== change.current);
  return <>
    {entry.version - 1 > versions.length && <p>Showing the preceding version, latest decision and last approval where available.</p>}
    {versions.length === 1 ? <h4>{describe(earlier)}</h4> : <label>Compare with
      <select value={earlier.revisionId} onChange={event => setSelection(event.target.value)}>
        {versions.map(item => <option key={item.revisionId} value={item.revisionId}>{describe(item)}</option>)}
      </select>
    </label>}
    <dl>
      <ReviewAttribution {...earlier} />
      {earlier.reason && <><dt>Earlier review reason</dt><dd>{earlier.reason}</dd></>}
    </dl>
    {changes.length ? <div className="admin-comparison">
      {(['previous', 'current'] as const).map(side => <div key={side}>
        <strong>Version {side === 'previous' ? earlier.version : entry.version}</strong>
        <dl>{changes.map(change => <div key={change.label}>
          <dt>{change.label}</dt><dd>{change[side] === '' || change[side] === null ? <em>No note</em> : change[side]}</dd>
        </div>)}</dl>
      </div>)}
    </div> : <p>The date, location, minutes and note are unchanged.</p>}
  </>;
}

function HistoryRequest({ entry, staffId, training, refresh, busy }: Props) {
  const { entryId, revisionId } = entry;
  const [attempt, setAttempt] = useState(0);
  const [versions, setVersions] = useState<EarlierVisit[]>();
  const [error, setError] = useState<'changed' | 'retry'>();
  useEffect(() => {
    let active = true;
    void api<HistoryResponse>(`/field-entries/${entryId}/history?revisionId=${revisionId}`).then(result => {
      if (!active) return;
      if (result.staffId !== staffId || result.entryId !== entryId || result.revisionId !== revisionId || !result.versions?.length) {
        setError('changed');
      } else setVersions(result.versions);
    }).catch(reason => {
      if (!active) return;
      setError(reason instanceof ConnectionError && reason.status === 409 ? 'changed' : 'retry');
    });
    return () => { active = false; };
  }, [entryId, revisionId, staffId, attempt]);
  if (versions) return <Comparison versions={versions} entry={entry} training={training} />;
  if (!error) return <p role="status">Loading earlier versions…</p>;
  if (error === 'changed') return <>
    <p role="alert">The visit list is out of date. Refresh to compare the latest version.</p>
    <button type="button" disabled={busy} onClick={refresh}>Refresh visit list</button>
  </>;
  return <>
    <p role="alert">Could not load earlier versions.</p>
    <button type="button" onClick={() => { setError(undefined); setAttempt(value => value + 1); }}>Retry comparison</button>
  </>;
}

/** A collapsed comparison never fetches notes or retains a previous account's response. */
export function VisitHistory(props: Props) {
  const [open, setOpen] = useState(false);
  return <details className="visit-history" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Compare with earlier versions</summary>
    {open && <HistoryRequest {...props} />}
  </details>;
}
