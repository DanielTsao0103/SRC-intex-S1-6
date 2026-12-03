import {ConnectedFieldReview} from './ConnectedFieldReview';
import { useLayoutEffect, useRef, useState } from 'react';
import { ReviewWorkspace } from '../../field/complete/ReviewWorkspace';
import type { FieldEntry, FieldEntryData } from '../../demo/state';
import { historyLine, updateDemo, useDemoState } from '../../demo/state';
import { formatFieldMetrics } from '../../fixtures/field';
import { StatusBadge } from '../../components/StatusBadge';
import { Control, History, Panel, Title } from './shared';

function EntryData({ data }: { data: FieldEntryData }) {
  return <dl><dt>Project or business / pillar</dt><dd>{data.projectOrBusiness} / {data.pillar}</dd><dt>Type / date / recorded by</dt><dd>{data.entryType} / {data.date} / {data.recordedBy}</dd><dt>Location</dt><dd>{data.location ? `${data.location.latitude}, ${data.location.longitude} (synthetic)` : 'Unresolved location; no GPS captured'}</dd><dt>Metrics / currency / reporting period</dt><dd>{formatFieldMetrics(data) || 'No metric inputs'} / {data.currency || 'Not supplied'} / {data.reportingPeriod || 'Not supplied'}</dd><dt>Photos</dt><dd>{data.photos.map(p => p.label).join(', ') || 'No photos'}</dd><dt>Per-person consent</dt><dd>{data.consents.map(c => `${c.person}: ${c.consent ? 'consented' : 'missing consent'}; ${c.minor ? c.guardianConsent ? 'guardian consent' : 'guardian consent missing' : 'adult'}`).join('; ') || 'No people depicted'}</dd><dt>Note</dt><dd>{data.note || 'No note'}</dd></dl>;
}
function ReviewEntry({ entry, announce }: { entry: FieldEntry; announce: (message: string) => void }) {
  const state = useDemoState(); const editable = state.role !== 'Viewer';
  const [note, setNote] = useState(entry.approvedVersion?.note || entry.data.note); const [notice, setNotice] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { if (notice) heading.current?.focus(); }, [notice]);
  function change(patch: Partial<FieldEntry>, action: string): void {
    if (!editable) return;
    updateDemo(old => ({ ...old, fieldEntries: old.fieldEntries.map(e => e.id === entry.id ? { ...e, ...patch, history: [...e.history, historyLine(action)] } : e) }));
    setNotice(`${action}. Simulated in memory.`); announce(`${entry.id}: ${action}. Simulated in memory.`);
  }
  function review(approve: boolean): void {
    const next = entry.pendingRevision || entry.data;
    // Rejected revisions leave an existing approved version intact.
    change({ data: approve ? next : entry.approvedVersion || entry.data, reviewStatus: approve || entry.approvedVersion ? 'approved' : 'rejected', pendingRevision: undefined, approvedVersion: approve ? next : entry.approvedVersion, version: approve ? entry.version + 1 : entry.version, baseVersion: entry.version }, approve ? 'Entry approved' : entry.pendingRevision ? 'Pending revision rejected; approved version retained' : 'Entry rejected');
  }
  const pendingData = entry.pendingRevision || entry.data;
  const missingConsent = pendingData.consents.some(c => !c.consent || (c.minor && !c.guardianConsent));
  return <Panel headingRef={heading} title={`${entry.id} · ${entry.data.projectOrBusiness}`}>
    <StatusBadge state={entry.pendingRevision ? 'pending' : entry.reviewStatus}>{`Review: ${entry.pendingRevision ? 'Pending revision' : entry.reviewStatus[0].toUpperCase() + entry.reviewStatus.slice(1)}`}</StatusBadge><p>Sync: {entry.syncStatus} (simulated). Version {entry.version}; base version {entry.baseVersion}.</p><p>{notice}</p>
    <EntryData data={entry.data} />
    {entry.conflict && <section><h3>Conflict: choose a version</h3><p>Both versions are retained for review. No silent overwrite.</p><div className="admin-comparison">{(['local', 'incoming'] as const).map(side => <section key={side}><h4>{side === 'local' ? 'Phone version' : 'Staff version'}</h4><EntryData data={entry.conflict![side]} />{editable && <button onClick={() => change({ data: entry.conflict![side], resolvedConflict: entry.conflict, conflict: undefined }, `Conflict resolved: ${side === 'local' ? 'phone' : 'staff'} version chosen`)}>Use {side === 'local' ? 'phone' : 'staff'} version (demo)</button>}</section>)}</div></section>}
    {entry.resolvedConflict && <details><summary>Preserved conflict versions</summary><div className="admin-comparison"><section><h4>Phone version</h4><EntryData data={entry.resolvedConflict.local} /></section><section><h4>Staff version</h4><EntryData data={entry.resolvedConflict.incoming} /></section></div></details>}
    {entry.approvedVersion && <details open><summary>Approved version retained (demo live version)</summary><EntryData data={entry.approvedVersion} /></details>}
    {entry.pendingRevision && <section><h3>Pending revision</h3><EntryData data={entry.pendingRevision} /></section>}
    {missingConsent && <p className="field-error">Cannot approve: consent or guardian consent is missing.</p>}
    {editable && (entry.reviewStatus === 'pending' || entry.pendingRevision) && <div className="admin-actions"><button disabled={Boolean(entry.conflict) || missingConsent || entry.syncStatus !== 'synced'} onClick={() => review(true)}>Approve entry (demo)</button><button className="button-secondary" disabled={Boolean(entry.conflict) || entry.syncStatus !== 'synced'} onClick={() => review(false)}>Reject entry (demo)</button></div>}
    {editable && entry.approvedVersion && !entry.pendingRevision && <form onSubmit={e => { e.preventDefault(); change({ pendingRevision: { ...entry.approvedVersion!, note }, reviewStatus: 'pending' }, 'Pending edit proposed; approved version stays live'); }}><Control label={`Proposed note for ${entry.id}`}><textarea name="revision-note" autoComplete="off" maxLength={1500} value={note} onChange={e => setNote(e.target.value)} /></Control><button>Propose edit (demo)</button></form>}
    <details><summary>Review history: actor and time</summary><History items={entry.history} /></details>
  </Panel>;
}
export function FieldReview({ pendingOnly }: { pendingOnly: boolean }) {
  const state = useDemoState(); const [notice, setNotice] = useState(''); const [filter, setFilter] = useState(pendingOnly ? 'pending' : 'all');
  const status = useRef<HTMLParagraphElement>(null);
  // Filtering can remove the entire reviewed card; its named outcome remains focusable.
  useLayoutEffect(() => { if (notice && document.activeElement === document.body) status.current?.focus(); }, [notice]);
  const entries = state.fieldEntries.filter(e => e.syncStatus === 'synced' && (filter === 'all' || e.reviewStatus === filter));
  return <><Title>Field review</Title>{import.meta.env.VITE_REQUIRE_STAFF_LOGIN !== 'false' && <><ReviewWorkspace pendingOnly={pendingOnly}/><details><summary>Separate fictional text-visit practice</summary><p>Use only the operator-paired training accounts. This exercise does not collect real GPS, photos or public results.</p><a href={`${import.meta.env.BASE_URL}field/?training=1`}>Open fictional text practice</a><ConnectedFieldReview pendingOnly={pendingOnly}/></details></>}<details><summary>Open the separate simulated review example</summary><p>SIMULATED synced-entry queue. Approved data would feed public results only after metric definitions exist. Public pages still show no numbers.</p><p>Unresolved locations stay visible; no coordinates or real observations are invented.</p>

    <Control label="Review status filter"><select value={filter} onChange={e => setFilter(e.target.value)}>{['all', 'pending', 'approved', 'rejected'].map(s => <option key={s} value={s}>{s}</option>)}</select></Control>
    <p ref={status} tabIndex={-1} role="status">{notice}</p><p role="status">{entries.length} matching entries · demo data</p>{state.role === 'Viewer' && <p>Viewer: review queue is read-only.</p>}
    {entries.map(entry => <ReviewEntry key={entry.id} entry={entry} announce={setNotice} />)}{!entries.length && <p>No entries match. Select all to inspect reviewed entries.</p>}</details>
  </>;
}
