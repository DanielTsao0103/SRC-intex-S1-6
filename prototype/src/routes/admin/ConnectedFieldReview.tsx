import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { currentUser, subscribeAuth } from '../../data/authApi';
import { api, ConnectionError, type Bootstrap, type ReviewEntry } from '../../field/connection';
import { useDraftWarning } from '../../editor/useDraftWarning';
import { ReviewAttribution, VisitHistory, type ReviewStamp } from './VisitHistory';
import { FieldTrainingSetup } from './FieldTrainingSetup';

interface VisitPage extends Pick<Bootstrap, 'actorId' | 'staffId' | 'trainingRole'> {
  entries: (ReviewEntry & ReviewStamp)[];
  nextBefore: string | null;
}
type Decision = 'approved' | 'rejected';

export function ConnectedFieldReview({ pendingOnly }: { pendingOnly: boolean }) {
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  if (!user) return null;
  if (user.role === 'Viewer') return <p>Only linked editors and administrators can read database visits.</p>;
  return <>
    {user.role === 'Admin' && <FieldTrainingSetup key={user.id} adminId={user.id} />}
    <VisitList key={user.id} staffId={user.id} pendingOnly={pendingOnly} />
  </>;
}

function VisitList({ pendingOnly, staffId }: { pendingOnly: boolean; staffId: string }) {
  const [page, setPage] = useState<VisitPage>();
  const [request, setRequest] = useState<{ before?: string }>({});
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('Loading visits…');
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const status = useRef<HTMLParagraphElement>(null);
  const nextFocus = useRef<string | null>(null);
  const entries = page?.entries ?? [];
  const before = page?.nextBefore;
  // Paging and interrupted refreshes can hide a draft. Only a confirmed save or explicit discard clears it.
  const drafts = Object.entries(reasons).filter(([, reason]) => reason.trim());
  const editableIds = new Set(entries.filter(entry => entry.reviewStatus === 'pending').map(entry => entry.revisionId));
  const outsideList = drafts.filter(([id]) => !editableIds.has(id));
  useDraftWarning(drafts.length > 0, 'Leave and discard unsaved review reasons? Cancel to keep reviewing.');

  // A completed action can remove the focused button. Move to the newly loaded
  // visit or the next review only after React has rendered the new list.
  useLayoutEffect(() => {
    if (busy || !nextFocus.current) return;
    (document.getElementById(nextFocus.current) ?? status.current)?.focus();
    nextFocus.current = null;
  }, [busy]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (pendingOnly) params.set('status', 'pending');
    if (request.before) params.set('before', request.before);
    void api<VisitPage>('/field-entries' + (params.size ? '?' + params : '')).then(result => {
      if (!active) return;
      // During a rolling deployment the previous API can still return just {entries}.
      // Never append a page from a server that did not confirm the reviewer or cursor.
      if (!result.staffId) {
        setPage(undefined);
        setMessage('The visit list is updating. Choose Refresh visits in a moment.');
        return;
      }
      if (result.staffId !== staffId) throw new ConnectionError('field_account_changed', 409);
      if (request.before) nextFocus.current = result.entries.length ? 'visit-' + result.entries[0].revisionId : 'review-status';
      setPage(previous => request.before && previous
        ? { ...result, entries: [...previous.entries, ...result.entries] }
        : result);
      setMessage('');
    }).catch(error => {
      if (!active) return;
      if (!request.before || (error instanceof ConnectionError && error.status > 0 && error.status < 500)) {
        setPage(undefined);
      }
      setMessage(error instanceof ConnectionError && error.code !== 'network'
        ? error.message : request.before ? 'Could not load older visits. Try again below.' : 'Could not load visits. Try refreshing.');
    }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [pendingOnly, request, staffId]);

  function load(before?: string) {
    setBusy(true);
    setMessage(before ? 'Loading older visits…' : 'Refreshing visits…');
    setRequest({ before });
  }

  function clearReason(revisionId: string) {
    setReasons(previous => {
      const next = { ...previous };
      delete next[revisionId];
      return next;
    });
  }

  async function review(entry: ReviewEntry, decision: Decision) {
    const { entryId, revisionId } = entry;
    const reason = reasons[revisionId];
    setBusy(true);
    setMessage('Saving decision…');
    try {
      const saved = await api<ReviewStamp & { revisionId: string; reviewStatus: Decision }>(
        `/field-entries/${entryId}/review`, { revisionId, decision, reason }, staffId);
      if (saved.revisionId !== revisionId || saved.reviewStatus !== decision) {
        throw Error('Could not confirm the decision. Refresh visits before trying again.');
      }
      // Use the committed receipt so a decision on an older page keeps the reviewer in place.
      setPage(previous => previous && {
        ...previous,
        entries: pendingOnly
          ? previous.entries.filter(item => item.revisionId !== revisionId)
          : previous.entries.map(item => item.revisionId === revisionId ? {
            ...item, reviewStatus: decision, reason, reviewedAt: saved.reviewedAt, reviewedBy: saved.reviewedBy,
          } : item),
      });
      clearReason(revisionId);
      setMessage(`Revision ${revisionId} ${decision}. This decision is private.`);
      const index = entries.indexOf(entry);
      const target = pendingOnly ? entries[index + 1] ?? entries[index - 1] : entry;
      nextFocus.current = target ? 'visit-' + target.revisionId : before ? 'older-visits' : 'review-status';
    } catch (error) {
      setMessage(error instanceof ConnectionError && error.status > 0 && error.status < 500
        ? error.message : 'Could not confirm the decision. Refresh visits before trying again.');
      nextFocus.current = 'review-status';
    } finally {
      setBusy(false);
    }
  }

  return <section aria-label="Database field review">
    <h2>Database field review</h2>
    <p>A different staff member reviews each visit. Decisions stay private.</p>
    <p>{pendingOnly
      ? <>Pending visits only. <a href="#/admin/field-review">Switch to all visits</a></>
      : <>All review statuses. <a href="#/admin/field-review?status=pending">Switch to pending visits</a></>}</p>
    {page?.trainingRole && <p>Private training project. {page.trainingRole === 'recorder'
      ? 'You can send visits from the field app and read the reviewer’s decisions here.'
      : 'You can review visits from the training recorder here.'}</p>}
    <button disabled={busy} onClick={() => load()}>Refresh visits</button>
    <p id="review-status" ref={status} tabIndex={-1} role="status">{message} {page &&
      `${entries.length} ${pendingOnly ? 'pending ' : ''}${entries.length === 1 ? 'visit' : 'visits'} loaded.`}
      {page?.nextBefore && ' More visits available below.'}</p>
    {page && !busy && outsideList.length > 0 && <details>
      <summary>Unsaved review reasons outside this list</summary>
      <p>These notes are in this tab. Load older visits or check the saved decision before discarding a note.</p>
      {outsideList.map(([id, reason]) => <div key={id}>
        <strong>Revision {id}</strong>
        <p>{reason}</p>
        <button type="button" onClick={() => {
          if (window.confirm('Discard this unsaved review reason?')) clearReason(id);
        }}>Discard note for revision {id}</button>
      </div>)}
    </details>}
    {entries.map(entry => <article className="visit-review" key={entry.revisionId}>
      <h3 tabIndex={-1} id={'visit-' + entry.revisionId}>{entry.target} · {entry.date}</h3>
      <p>Entry {entry.entryId}, revision {entry.revisionId}, version {entry.version} · {entry.reviewStatus}</p>
      <dl>
        <dt>Recorder</dt><dd>{entry.recorder}</dd>
        <dt>Pillar</dt><dd>{entry.pillar}</dd>
        <dt>{page?.trainingRole ? 'Simulated training coordinates' : 'Location (private)'}</dt>
        <dd>{entry.latitude}, {entry.longitude}</dd>
        <dt>Visit minutes</dt><dd>{entry.minutes ?? 'Not supplied'}</dd>
        <dt>Note</dt><dd>{entry.note || 'None'}</dd>
        <ReviewAttribution {...entry} />
        <dt>Review reason</dt><dd>{entry.reason || (entry.reviewStatus === 'pending' ? 'Awaiting review' : 'Not supplied')}</dd>
      </dl>
      {entry.version > 1 && <VisitHistory entry={entry} staffId={staffId} training={!!page?.trainingRole}
        busy={busy} refresh={() => load()} />}
      {page?.trainingRole !== 'recorder' && entry.reviewStatus === 'pending' && (
        entry.recorderId === page?.actorId ? <p>Another staff member must review your entry.</p>
          : entry.hasProtectedAttachments ? <p>This visit has protected attachments and needs the full consent/media review workflow.</p>
          : <>
            <label>Review reason<textarea required aria-describedby={`reason-help-${entry.revisionId}`}
              maxLength={700} disabled={busy} value={reasons[entry.revisionId] ?? ''}
              onChange={event => setReasons(old => ({ ...old, [entry.revisionId]: event.target.value }))} /></label>
            <small id={`reason-help-${entry.revisionId}`}>Enter a reason before approving or rejecting this visit.</small>
            <div className="admin-actions">
              <button disabled={busy || !reasons[entry.revisionId]?.trim()} onClick={() => void review(entry, 'approved')}>Approve saved visit</button>
              <button disabled={busy || !reasons[entry.revisionId]?.trim()} onClick={() => void review(entry, 'rejected')}>Reject saved visit</button>
            </div>
          </>
      )}
    </article>)}
    {before && <button id="older-visits" disabled={busy} onClick={() => load(before)}>Load older visits</button>}
  </section>;
}
