import { useRef, useState } from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import { sendFieldEntries, updateDemo, useDemoState, type FieldEntry } from '../../demo/state';
import { formatFieldMetrics, unresolvedLocation } from '../../fixtures/field';
import { NewEntry } from './NewEntry';
import './field.css';

const capitalize = (value: string): string => value[0].toUpperCase() + value.slice(1);
function Record({ entry, retry }: { entry: FieldEntry; retry?: () => void }) {
  return <li className="field-record"><h2>{entry.data.projectOrBusiness}</h2><p className="field-record-id">{entry.id}</p>
    <p>{capitalize(entry.data.entryType)} · <time dateTime={entry.data.date}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${entry.data.date}T00:00:00Z`))}</time></p>
    <div className="field-chips"><StatusBadge state={entry.syncStatus}>{`${capitalize(entry.syncStatus)} (simulated)`}</StatusBadge><StatusBadge state={entry.reviewStatus}>{`Review: ${capitalize(entry.reviewStatus)}`}</StatusBadge></div>
    <details><summary>Review entry details</summary><dl><dt>Pillar</dt><dd>{entry.data.pillar}</dd><dt>Location</dt><dd>{unresolvedLocation}</dd><dt>Metrics</dt><dd>{formatFieldMetrics(entry.data) || 'None entered'}</dd>
      <dt>Currency / reporting period</dt><dd>{entry.data.currency || 'Not applicable'} / {entry.data.reportingPeriod || 'Not applicable'}</dd><dt>Photos</dt><dd>Photo upload unavailable in practice mode</dd><dt>Consent</dt><dd>{entry.data.consents.map(person => `${person.person}: ${person.consent ? 'consented (simulated)' : 'missing consent'}`).join('; ') || 'No story consent needed for this entry'}</dd><dt>Note</dt><dd>{entry.data.note || 'No note'}</dd><dt>Recorded by</dt><dd>{entry.data.recordedBy}</dd></dl></details>
    {entry.syncStatus === 'failed' && retry && <button className="button-secondary" onClick={retry} aria-label={`Retry ${entry.id} (simulated)`}>Retry</button>}
  </li>;
}

export function FieldApp({ path }: { path: string }) {
  const state = useDemoState(); const { online, failSend, notice } = state.fieldSimulation;
  const [simulationOpen, setSimulationOpen] = useState(false);
  const status = useRef<HTMLParagraphElement>(null);
  const queue = state.fieldEntries.filter(entry => entry.syncStatus !== 'synced');
  const isNew = path === '/field/new'; const isQueue = path === '/field/queue'; const isKnown = isNew || isQueue || path === '/field';
  function send(ids?: string[]): void {
    sendFieldEntries(ids);
    // Retry disappears when its record leaves Failed; keep focus on the persistent outcome.
    status.current?.focus();
  }
  return <div className="field-app"><h1 tabIndex={-1}>{isNew ? 'New field entry' : isQueue ? 'Review & send' : isKnown ? 'Records' : 'Field page not found'}</h1>
    <header className="field-header"><p>Signed in as Demo Field Officer (simulated)</p><p>SIMULATED · Nothing is stored on the device, uploaded or synced. Use fictional information only.</p>
      <p className="field-network-status">Simulated network: {online ? 'Online' : 'Offline'}</p>
      <button className="field-simulation-toggle button-secondary" aria-expanded={simulationOpen} aria-controls="field-simulation-content" onClick={() => setSimulationOpen(open => !open)}>Simulation controls &amp; phone policy</button>
      <div id="field-simulation-content" className="field-simulation-content" data-open={simulationOpen}>
      <fieldset className="field-network"><legend>Connection simulation</legend><label className="check-label"><input type="checkbox" name="simulatedOnline" checked={online} onChange={event => updateDemo(old => ({ ...old, fieldSimulation: { ...old.fieldSimulation, online: event.target.checked, notice: `Simulated network: ${event.target.checked ? 'Online. Use Send or Retry; reconnect does not automatically send.' : 'Offline. Records wait in memory for a simulated connection.'}` } }))} />Simulated network: {online ? 'Online' : 'Offline'}</label>
      <label className="check-label"><input type="checkbox" name="simulatedFailure" checked={failSend} onChange={event => updateDemo(old => ({ ...old, fieldSimulation: { ...old.fieldSimulation, failSend: event.target.checked, notice: `Simulated send failure: ${event.target.checked ? 'On' : 'Off'}.` } }))} />Simulate a failed send</label></fieldset>
      <p className="field-policy">Shared-phone notice: in production, drafts are only for the signed-in user; device storage on shared phones can expose private records. This demo has no authentication or device storage.</p>
      <details><summary>Sign-out and offline policy</summary><p>In production, sign-out never silently deletes or exposes unsynced drafts. Cache only minimum operational data; renewed server authorization is required before sync after session expiry. Queued records never bypass revoked access.</p><p>This demo has no sign-out or storage security. Reset and reload deliberately erase all session data. This practice screen requires a connection after closing. The field app requires an initial online installation and sign-in.</p></details>
      </div>
    </header>
    <p><a href="./field/">Open the offline field app</a> to keep practice drafts on this device. Staff delivery requires an enabled connection.</p>
    <nav className="field-nav" aria-label="Field navigation"><a href="#/field" aria-current={path === '/field' ? 'page' : undefined}>Records</a><a href="#/field/queue" aria-current={isQueue ? 'page' : undefined}>Review &amp; send ({queue.length})</a></nav>
    <p className="field-notice" ref={status} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true">{notice}</p>
    {isNew ? <NewEntry /> : isQueue ? <><p>Review queued or failed records, then send through the simulation. Expand a record to check its inputs.</p>
      <button disabled={!queue.some(entry => ['queued', 'failed'].includes(entry.syncStatus)) || queue.some(entry => entry.syncStatus === 'syncing')} onClick={() => send()}>Send queued records</button>
      <ul className="field-records">{queue.map(entry => <Record key={entry.id} entry={entry} retry={() => send([entry.id])} />)}</ul>
      {!queue.length && <p>No queued or failed records. Synced demo records are in Records and Pending records are ready for staff review.</p>}
      <a className="cta-link" href="#/admin/field-review">Open staff review (demo)</a>
      <p>Production requirements: automatic background sync on reconnect and resumable photo uploads (FLD03, FLD03a, FLD04). Neither is shown here. Sends use a one-second timer in memory, not a connection.</p>
    </> : isKnown ? <><div className="field-records-intro"><p>Fictional records in this session. Sync and review are separate states; only staff can approve a synced entry.</p><a className="cta-link field-primary" href="#/field/new">+ New</a></div>
      <ul className="field-records">{state.fieldEntries.map(entry => <Record key={entry.id} entry={entry} />)}</ul>
    </> : <p><a className="cta-link" href="#/field">Return to Records</a></p>}
  </div>;
}
