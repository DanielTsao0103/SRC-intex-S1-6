import { useEffect, useRef, useState } from 'react';
import { fieldProjects, fieldTypes, freshFieldDraft, type FieldDraft } from '../fixtures/field';
import { readRecords, saveVersionedRecord, setRecordTrashed, type LocalRecord } from './storage';
import { captureLocation, compressPhoto, consentIssues, MAX_PHOTOS, type CapturedLocation, type ConsentEvidence, type LocalPhoto } from './capture';
import { CaptureFields } from './CaptureFields';
import { RecordCard } from './RecordCard';
import { captureIssues } from './validation';
import { deliveryReceipt, deliveryRestriction, readJobs, VISIT_NOTE_LIMIT, type VisitJob } from './connection';
import { VisitConnection } from './VisitConnection';

export type FieldView = 'records' | 'new' | 'queue' | 'missing';

export function Records({ view = 'records', navigate = () => {} }: { view?: FieldView; navigate?: (view: FieldView) => void }) {
  const [records, setRecords] = useState<LocalRecord[]>([]);
  const [jobs, setJobs] = useState<VisitJob[]>([]);
  const [draft, setDraft] = useState(freshFieldDraft);
  const [editingSnapshot, setEditingSnapshot] = useState<LocalRecord | null>(null);
  const editing = editingSnapshot?.id;
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [readFailed, setReadFailed] = useState(false);
  const [readAttempt, setReadAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [location, setLocation] = useState<CapturedLocation>({ status: 'unresolved', reason: 'Not captured yet.' });
  const [locating, setLocating] = useState(false);
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [processing, setProcessing] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [evidence, setEvidence] = useState<ConsentEvidence[]>([]);
  const [peopleComplete, setPeopleComplete] = useState(false);
  const locationRequest = useRef(0);
  const processingRef = useRef(false);
  const draftStarted = useRef(false);
  const saving = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const notice = useRef<HTMLParagraphElement>(null);
  function resetCaptureForm() {
    // An explicitly opened record owns its ID until the save succeeds.
    locationRequest.current++;
    draftStarted.current = false;
    setLocating(false);
    setLocation({ status: 'unresolved', reason: 'Not captured yet.' });
    setEditingSnapshot(null);
    setDraft(freshFieldDraft());
    setPhotos([]);
    setEvidence([]);
    setPeopleComplete(false);
    setPhotoError('');
    setError('');
    setMessage('');
    setDirty(false);
  }
  function markDirty() { setDirty(true); setMessage(''); }
  async function locate() {
    const request = ++locationRequest.current;
    setLocating(true);
    try {
      const result = await captureLocation();
      if (locationRequest.current === request) { setLocation(result); markDirty(); }
    } catch {
      if (locationRequest.current === request) { setLocation({ status: 'unresolved', reason: 'Location failed. Retry on your phone.' }); markDirty(); }
    } finally { if (locationRequest.current === request) setLocating(false); }
  }
  useEffect(() => () => { locationRequest.current++; }, []);
  async function addPhotos(files: File[]) {
    if (!files.length || processingRef.current) return;
    if (files.length + photos.length > MAX_PHOTOS) { setPhotoError(`Keep at most ${MAX_PHOTOS} photos per draft. No selected files were added.`); return; }
    processingRef.current = true; setProcessing(true); setPhotoError(''); markDirty();
    try {
      // Keep the batch atomic: a bad file does not leave a partly-added selection.
      const prepared: LocalPhoto[] = [];
      for (const file of files) prepared.push(await compressPhoto(file));
      setPhotos(old => [...old, ...prepared]); setPeopleComplete(false);
    } catch (failure) { setPhotoError(failure instanceof Error ? failure.message : 'Could not prepare these photos. Please retry.'); }
    finally { processingRef.current = false; setProcessing(false); }
  }
  function consentChange(id: string, key: keyof Omit<ConsentEvidence, 'personId'>, value: string) {
    setEvidence(old => {
      const item = old.find(entry => entry.personId === id) ?? { personId: id, giver: '', date: '', scope: '', guardian: '' };
      return [...old.filter(entry => entry.personId !== id), { ...item, [key]: value }];
    }); markDirty();
  }
  useEffect(() => {
    let active = true;
    setLoading(true); setReadFailed(false);
    readRecords().then(async items => {
      // Restore receipts offline. A missing delivery store must not block access to local drafts.
      const hasVisits = items.some(item => item.data.entryType === 'visit');
      const savedJobs = hasVisits ? await readJobs().catch(() => []) : [];
      if (active) {
        setRecords(items);
        setJobs(savedJobs);
      }
    })
      .catch(() => { if (active) { setReadFailed(true); setError('Could not read this browser’s records. Retry reading without clearing browser data.'); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [readAttempt]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function change<K extends keyof FieldDraft>(key: K, value: FieldDraft[K]) {
    setDraft(old => ({ ...old, [key]: value })); setDirty(true); setMessage(''); setError('');
    if (!draftStarted.current) { draftStarted.current = true; void locate(); }
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (saving.current || loading || readFailed || processingRef.current || locating) return;
    saving.current = true; setBusy(true); setMessage(''); setError('');
    // Save only applicable values; hidden fields never become unintended observations.
    const business = draft.entryType === 'business metrics';
    const data: FieldDraft = { ...draft,
      peopleServed: draft.entryType === 'people served' ? draft.peopleServed : '',
      employees: business ? draft.employees : '', monthlyRevenue: business ? draft.monthlyRevenue : '',
      hours: business || draft.entryType === 'visit' ? draft.hours : '',
      currency: business ? draft.currency : '', reportingPeriod: business ? draft.reportingPeriod : '',
      consents: draft.entryType === 'story' || photos.length > 0 ? draft.consents : [],
    };
    try {
      const record: LocalRecord = { ...editingSnapshot, id: editing ?? crypto.randomUUID(), schemaVersion: 1, savedAt: new Date().toISOString(), status: 'local-draft', queuedAt: undefined, data,
        location, photos, consentEvidence: evidence.filter(item => data.consents.some(person => person.id === item.personId)),
        peopleComplete: draft.entryType === 'story' || photos.length > 0 ? peopleComplete : false };
      const result = await saveVersionedRecord(record, editingSnapshot ? editingSnapshot.localVersion ?? editingSnapshot.savedAt : null);
      applySave(result);
      resetCaptureForm();
      setMessage(result.record.conflictOf ? 'Another version was found. Your changes were saved separately; neither version was overwritten. Resolve the conflict with staff before delivery.' : 'Saved on this browser.');
      navigate('records');
      // Best-effort persistence request: denial never means the write failed.
      void navigator.storage?.persist?.().catch(() => false);
    } catch {
      setError('Could not save. Storage may be full or unavailable. Your inputs are still here; free space without clearing this app’s data, then retry.');
    } finally {
      saving.current = false; setBusy(false);
      notice.current?.focus();
    }
  }
  function applySave(result: { record: LocalRecord; otherVersion?: LocalRecord }) {
    setRecords(old => [result.record, ...(result.otherVersion ? [result.otherVersion] : []), ...old.filter(item => item.id !== result.record.id && item.id !== result.otherVersion?.id)]);
  }
  async function queue(record: LocalRecord) {
    if (record.trashedAt || saving.current || readFailed || dirty || processingRef.current || issuesFor(record).length) return;
    saving.current = true; setBusy(true); setMessage(''); setError('');
    try {
      const result = await saveVersionedRecord({ ...record, status: 'queued', queuedAt: new Date().toISOString() }, record.localVersion ?? record.savedAt);
      applySave(result);
      if (editing === record.id && result.record.id === record.id) setEditingSnapshot(result.record);
      setMessage(result.record.status === 'queued' ? 'Added to this browser’s queue.' : 'A newer local version was found. Both versions are saved; nothing was queued or sent.');
      navigate('queue');
    } catch { setError('Could not update the local queue. The saved record and photos are unchanged. Retry without clearing browser data.'); }
    finally { saving.current = false; setBusy(false); notice.current?.focus(); }
  }
  async function trash(record: LocalRecord, trashed: boolean) {
    if (saving.current || loading || readFailed || dirty || processingRef.current) return;
    saving.current = true; setBusy(true); setError(''); setMessage('');
    try {
      const updated = await setRecordTrashed(record.id, record.localVersion ?? record.savedAt, trashed);
      applySave({ record: updated });
      if (editing === record.id) resetCaptureForm();
      if (trashed) {
        setMessage('Moved to Trash. The entry and photos are retained. Restore it from Trash on Records.');
      } else if (receiptFor(updated)) {
        setMessage('Restored this device copy. This version was already delivered for staff review.');
      } else {
        setMessage('Entry restored as a local draft with its photos. Review it before queuing again.');
      }
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not update Trash. The saved entry is unchanged.'); }
    finally { saving.current = false; setBusy(false); notice.current?.focus(); }
  }
  function edit(record: LocalRecord) {
    locationRequest.current++; setLocating(false); draftStarted.current = true;
    setDraft({ ...record.data, consents: record.data.consents.length ? record.data.consents : freshFieldDraft().consents });
    setPhotos(record.photos ?? []); setLocation(record.location ?? { status: 'unresolved', reason: 'This older draft has no location.' });
    setEvidence(record.consentEvidence ?? []); setPeopleComplete(record.peopleComplete ?? false); setPhotoError('');
    setEditingSnapshot(record); setMessage(''); setError(''); navigate('new');
    requestAnimationFrame(() => heading.current?.focus());
  }
  function issuesFor(record: LocalRecord) {
    const issues = captureIssues(record, freshFieldDraft().date);
    if (!record.conflictOf && records.some(item => item.conflictOf === record.id)) issues.push('An alternative edit is preserved. Staff conflict resolution is required before delivery.');
    return issues;
  }
  function number(key: 'peopleServed' | 'employees' | 'hours' | 'monthlyRevenue', label: string, required = true, integer = false) {
    return <label>{label}{required ? ' (required)' : ' (optional)'}<input name={key} type="number" inputMode={integer ? 'numeric' : 'decimal'} min="0" step={integer ? '1' : 'any'} required={required} value={draft[key]} onChange={e => change(key, e.target.value)} /></label>;
  }
  const unresolvedConsent = draft.entryType === 'story' || photos.length > 0 ? consentIssues(draft.consents, evidence, peopleComplete, freshFieldDraft().date) : [];
  const activeRecords = records.filter(record => !record.trashedAt);
  const trashedRecords = records.filter(record => record.trashedAt);
  const jobsById = new Map(jobs.map(job => [job.recordId, job]));
  const receiptFor = (record: LocalRecord) => deliveryReceipt(record, jobsById.get(record.id));
  const queued = activeRecords.filter(record => record.status === 'queued' && !receiptFor(record));
  const localOnly = queued.filter(record => deliveryRestriction(record)).length;
  return <section className="records" aria-label="Field records workspace">
    <nav className="field-navigation" aria-label="Field navigation"><a href="#/field" aria-current={view === 'records' ? 'page' : undefined}>Records</a><a href="#/field/queue" aria-current={view === 'queue' ? 'page' : undefined}>Review &amp; send ({queued.length})</a></nav>
    <p className="testing">Practice version: use fictional names and non-identifying test photos only. Saved drafts and location are visible to anyone using this browser. The optional database test connection is available in Review & send.</p>
    <p>Keep this app’s browser data to retain saved records. Clearing it removes local drafts.</p>
    {readFailed && <div role="alert"><p>Saved records could not be read. This does not mean they are missing. Saving is paused to protect existing work.</p><button type="button" onClick={() => { setError(''); setReadAttempt(attempt => attempt + 1); }}>Retry reading saved records</button></div>}
    {dirty && view !== 'new' && <p className="testing">You have unsaved work in <a href="#/field/new">New entry</a>. It remains open while you review records; save before closing the app.</p>}
    {view === 'records' && <div>
      <p>Saved records stay on this browser. Delivery and staff approval are separate steps.</p><a className="new-entry-link" href="#/field/new" onClick={() => {
        if (!dirty && !processing && !busy) resetCaptureForm();
      }}>{dirty ? 'Resume unsaved entry' : '+ New'}</a>
      {loading ? <p role="status">Reading saved records…</p> : readFailed ? null : activeRecords.length === 0 ? <p>No saved records yet.</p> : <ul className="saved-records">{activeRecords.map(record => <RecordCard key={record.id} record={record} job={jobsById.get(record.id)} otherVersion={records.find(item => item.id === record.conflictOf) ?? records.find(item => item.conflictOf === record.id)} issues={issuesFor(record)} disabled={dirty || busy || processing} onEdit={() => edit(record)} onTrash={() => void trash(record, true)} />)}</ul>}
    </div>}
    {view === 'records' && !loading && !readFailed && <details className="trash-records"><summary>Trash ({trashedRecords.length})</summary><p>Entries and photos stay on this browser. Restore returns an entry to draft, without queuing or sending it.</p>{trashedRecords.length === 0 ? <p>Trash is empty.</p> : <ul className="saved-records">{trashedRecords.map(record => <RecordCard key={record.id} record={record} issues={[]} disabled={dirty || busy || processing} onEdit={() => {}} onRestore={() => void trash(record, false)} />)}</ul>}</details>}
    {view === 'queue' && <div>
      <h2>Review before sending</h2><p>Check saved information and resolve missing fields before adding a draft to the local queue. Queuing does not submit it for staff review.</p>
      {localOnly > 0 && <p className="testing">{localOnly} queued {localOnly === 1 ? 'entry' : 'entries'} can’t be sent. See the reasons below.</p>}
      <VisitConnection records={records} jobs={jobs} setJobs={next => { setJobs(next); setMessage(''); setError(''); }} onQueued={applySave} disabled={loading || readFailed || dirty || busy || processing} />
      {loading ? <p>Reading saved records…</p> : readFailed ? null : activeRecords.length === 0 ? <p>No saved records to review.</p> : <ul className="saved-records">{activeRecords.map(record => <RecordCard key={record.id} record={record} job={jobsById.get(record.id)} otherVersion={records.find(item => item.id === record.conflictOf) ?? records.find(item => item.conflictOf === record.id)} issues={issuesFor(record)} disabled={dirty || busy || processing} onEdit={() => edit(record)} onTrash={() => void trash(record, true)} onQueue={() => void queue(record)} />)}</ul>}
    </div>}
    <div hidden={view !== 'new'}>
    <h3 id="entry-title" ref={heading} tabIndex={-1}>{editing ? 'Edit local draft' : 'New local draft'}</h3>
    <form onSubmit={save}>
      <fieldset disabled={loading || readFailed || busy || processing}>
        <legend>Visit or result</legend>
        <label>Project or business (required)<select name="project" required value={draft.project} onChange={e => change('project', e.target.value)}><option value="">Choose a practice project</option>{fieldProjects.map(name => <option key={name}>{name}</option>)}</select></label>
        <label>Pillar (required)<select name="pillar" required value={draft.pillar} onChange={e => change('pillar', e.target.value)}><option value="">Choose a pillar</option>{['Education', 'Basic human needs', 'Job creation'].map(name => <option key={name}>{name}</option>)}</select></label>
        <label>Entry type<select name="entryType" value={draft.entryType} onChange={e => change('entryType', e.target.value as FieldDraft['entryType'])}>{fieldTypes.map(name => <option key={name}>{name}</option>)}</select></label>
        <label>Date (required)<input name="date" type="date" required value={draft.date} onChange={e => change('date', e.target.value)} /></label>
        {draft.entryType === 'people served' && number('peopleServed', 'People served', true, true)}
        {draft.entryType === 'visit' && number('hours', 'Visit hours', false)}
        {draft.entryType === 'business metrics' && <>
          {number('employees', 'Employees', true, true)}{number('hours', 'Hours')}{number('monthlyRevenue', 'Monthly revenue')}
          <label>Currency (required)<select name="currency" required value={draft.currency} onChange={e => change('currency', e.target.value)}><option value="">Choose currency</option><option>SBD</option><option>USD</option></select></label>
          <label>Reporting month (required)<input name="reportingPeriod" type="month" required value={draft.reportingPeriod} onChange={e => change('reportingPeriod', e.target.value)} /></label>
        </>}
        <CaptureFields location={location} locating={locating} onLocate={() => void locate()} photos={photos} processing={processing} photoError={photoError} onPhotos={files => void addPhotos(files)} onRemove={id => { setPhotos(old => old.filter(photo => photo.id !== id)); setPeopleComplete(false); markDirty(); }} />
        {(draft.entryType === 'story' || photos.length > 0) && <fieldset><legend>People and consent</legend><p>Add every person depicted in any attached photo or described in the story. Missing consent can be saved as an unresolved local draft; it never authorizes publication.</p>{draft.consents.map((person, i) => <div className="person" key={person.id}>
          <label>Person {i + 1} fictional name (optional for an unfinished draft)<input maxLength={160} value={person.person} onChange={e => { setPeopleComplete(false); change('consents', draft.consents.map(p => p.id === person.id ? { ...p, person: e.target.value } : p)); }} /></label>
          {(['consent', 'minor', 'guardianConsent'] as const).filter(key => key !== 'guardianConsent' || person.minor).map(key => <label className="check" key={key}><input type="checkbox" checked={person[key]} onChange={e => change('consents', draft.consents.map(p => p.id === person.id ? { ...p, [key]: e.target.checked, ...(key === 'minor' && !e.target.checked ? { guardianConsent: false } : {}) } : p))} />{key === 'consent' ? 'Consent given for the scope below' : key === 'minor' ? 'Person is a child; guardian consent is needed' : 'Guardian consent recorded'}</label>)}
          {(['giver', 'date', 'scope', ...(person.minor ? ['guardian'] : [])] as const).map(key => <label key={key}>{({ giver: 'Consent giver', date: 'Consent date', scope: 'Consent scope (what use was agreed)', guardian: 'Guardian name' } as Record<string, string>)[key]}<input type={key === 'date' ? 'date' : 'text'} max={key === 'date' ? freshFieldDraft().date : undefined} maxLength={500} value={evidence.find(item => item.personId === person.id)?.[key as keyof Omit<ConsentEvidence, 'personId'>] ?? ''} onChange={e => consentChange(person.id, key as keyof Omit<ConsentEvidence, 'personId'>, e.target.value)} /></label>)}
          <button type="button" onClick={() => { setPeopleComplete(false); change('consents', draft.consents.filter(p => p.id !== person.id)); }}>Remove person {i + 1}</button>
        </div>)}<button type="button" onClick={() => { setPeopleComplete(false); change('consents', [...draft.consents, { id: crypto.randomUUID(), person: '', consent: false, minor: false, guardianConsent: false }]); }}>Add person</button>
        <label className="check"><input type="checkbox" checked={peopleComplete} onChange={e => { setPeopleComplete(e.target.checked); markDirty(); }} />I listed every depicted person, or confirmed that no people are depicted.</label></fieldset>}
        <label>Note (optional)<textarea name="note" aria-describedby={draft.entryType === 'visit' ? 'visit-note-limit' : undefined} maxLength={4000} rows={3} value={draft.note} onChange={e => change('note', e.target.value)} /></label>
        {draft.entryType === 'visit' && <p id="visit-note-limit">
          {draft.note.length > VISIT_NOTE_LIMIT
            ? `This note has ${draft.note.length} characters. You can save it in full here. Shorten it to 1,500 to send it.`
            : 'Text visits can send up to 1,500 characters. Longer notes stay on this browser.'}
        </p>}
        {unresolvedConsent.length > 0 && <div className="testing"><p>Consent still needs attention before any future submission:</p><ul>{unresolvedConsent.map(issue => <li key={issue}>{issue}</li>)}</ul><p>Save your unfinished draft now; saving does not grant consent.</p></div>}
        <p>Saving here updates the local copy. Use Review &amp; send to check delivery.</p>
        <button type="submit" disabled={locating || processing}>{busy ? 'Saving…' : 'Save on this browser'}</button>
        {editing && <button type="button" disabled={dirty} onClick={() => { resetCaptureForm(); draftStarted.current = true; void locate(); heading.current?.focus(); }}>Start another record</button>}
        <p>{dirty ? 'Unsaved changes — save before closing.' : 'No unsaved changes.'}</p>
      </fieldset>
    </form>
    </div>
    {view === 'missing' && <p>Field page not found. <a href="#/field">Return to Records</a>.</p>}
    <p ref={notice} tabIndex={-1} role={error ? 'alert' : 'status'} aria-live="polite">{error || message}</p>
  </section>;
}
