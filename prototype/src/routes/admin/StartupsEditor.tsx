import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AuthError, requestJson } from '../../data/authApi';
import { photoUrl, stages, type Stage, type Startup } from '../../data/startups';
import { ImageLibraryProvider, ImagePicker, useMediaLibrary } from '../../editor/ImageLibrary';
import type { ImageMetadata } from '../../editor/model';
import { useDraftWarning } from '../../editor/useDraftWarning';
import { Title } from './shared';
import './startups.css';

type Workspace = { version: number; images: string[]; startups: Startup[]; uploads: ImageMetadata[] };
const empty: Startup = {
  id: null, version: 0, name: '', partner: '', status: '', description: '', location: '', startedOn: '', jobs: null, employees: null, progress: '', asOf: '',
  stage: 'in-progress', running: false, photos: [], published: false, source: '',
};

export function StartupsEditor() {
  const [workspace, setWorkspace] = useState<Workspace>();
  const [reload, setReload] = useState(0);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<Startup>();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    void requestJson<Workspace>('GET', '/startups', undefined, controller.signal)
      .then(data => { if (!controller.signal.aborted) setWorkspace(data); })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [reload]);
  function refresh(message: string) {
    setNotice(message);
    setEditing(undefined);
    setWorkspace(undefined);
    setReload(value => value + 1);
    // Keep the manager's current shortlist while the saved records reload.
  }
  const [moving, setMoving] = useState(false);
  async function updateList(action: { id: string | null; move: number } | { initialize: true }) {
    if (!workspace || moving) return;
    setMoving(true);
    try {
      await requestJson('POST', '/startups', { version: workspace.version, ...action });
      refresh('Published the updated list.');
    } catch {
      setNotice('Update unconfirmed. Reload the latest list before trying again.');
    } finally { setMoving(false); }
  }
  const rows = workspace?.startups ?? [];
  const companies = rows.filter(item => item.stage === 'established' || item.stage === 'in-progress');
  const results = rows.filter(item => (filter === 'all' || filter === item.stage ||
    (filter === 'running' && item.running) || (filter === 'private' && !item.published)) &&
    (item.name + ' ' + item.location).toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="startup-manager">
    <Title>SR&amp;C Startups</Title>
    <p role="status">{notice}</p>
    {error ? <div role="alert">Couldn’t load startups. <button onClick={() => refresh('')}>Try again</button></div>
      : !workspace ? <p>Loading startups…</p>
      : <ImageLibraryProvider workspace={workspace}>
        {editing ? <StartupForm initial={editing} onSaved={refresh} cancel={() => setEditing(undefined)} /> : <>
          <div className="startup-line">
            <p>{companies.length} startups{rows.length > companies.length && <> · {rows.length - companies.length} planning entries</>} · {companies.filter(item => item.running).length} running · {companies.filter(item => item.published).length} public</p>
            <button type="button" disabled={moving} onClick={() => { setNotice(''); setEditing({ ...empty, version: workspace.version }); }}>Add startup</button>
          </div>
          {workspace.version === 0 && <p>The website is using the original text from slide 7. <button type="button"
            disabled={moving} className="button-secondary" onClick={() => void updateList({ initialize: true })}>Publish original entries</button></p>}
          {rows.length > 0 && <div className="startup-fields">
            <label>Search startups<input type="search" value={query} placeholder="Name or location" onChange={e => setQuery(e.target.value)} /></label>
            <label>Show<select aria-label="Show startups" value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="all">All startups</option><option value="running">Currently running</option>
              <option value="in-progress">In progress</option><option value="established">Established</option>
              <option value="working">What we are working on</option><option value="possible">Possible pilots</option>
              <option value="private">Private</option>
            </select></label>
          </div>}
          {!!rows.length && <div className="startup-result-summary">
            <p role="status">{results.length} of {rows.length} entries</p>
            {(query.trim() || filter !== 'all') && <button type="button" className="button-secondary" onClick={() => { setQuery(''); setFilter('all'); }}>Clear filters</button>}
          </div>}
          {!rows.length && <p>Add a startup to track its progress, jobs and photos.</p>}
          {!!rows.length && !results.length && <p>No matching startups.</p>}
          {results.map(item => <article className="startup-line startup-row" key={item.id}>
            {item.photos[0] && <img src={photoUrl(item.photos[0], true)} loading="lazy" alt="" />}
            <div><h2>{item.name}</h2><p>{[item.location, stages[item.stage], item.running ? 'Running' : item.status,
              item.jobs === null ? '' : item.jobs + (item.jobs === 1 ? ' job' : ' jobs'), item.published ? 'Public' : 'Private'].filter(Boolean).join(' · ')}</p></div>
            {rows.filter(row => row.stage === item.stage).length > 1 && <div className="startup-order-actions" role="group" aria-label={'Reorder ' + item.name}>{[-1, 1].map(move => {
              const group = rows.filter(row => row.stage === item.stage);
              const direction = move === -1 ? 'up' : 'down';
              return group.length > 1 && <button key={move} type="button" className="button-secondary startup-order-button"
                disabled={moving || !group[group.indexOf(item) + move]} aria-label={'Move ' + item.name + ' ' + direction}
                onClick={() => void updateList({ id: item.id, move })}>Move {direction}</button>;
            })}</div>}
            <button type="button" disabled={moving} className="button-secondary startup-edit-button" aria-label={'Edit ' + item.name}
              onClick={() => { setNotice(''); setEditing(item); }}>Edit</button>
          </article>)}
        </>}
      </ImageLibraryProvider>}
  </div>;
}

function StartupForm({ initial, onSaved, cancel }: {
  initial: Startup; onSaved: (message: string) => void; cancel: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { resolve, uploading } = useMediaLibrary();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useDraftWarning(dirty, 'Leave and discard unsaved startup changes? Cancel to keep editing.');
  const cancelEditing = () => {
    if (!dirty || window.confirm('Discard unsaved startup changes? Cancel to keep editing.')) cancel();
  };
  const change = (patch: Partial<Startup>) => { setDraft(old => ({ ...old, ...patch })); setError(''); };
  const needsEvidence = draft.published && (draft.jobs !== null || draft.employees !== null);
  const today = new Date().toISOString().slice(0, 10);

  async function save(remove: boolean) {
    if (busy || uploading) return;
    const { id, version, ...profile } = draft;
    setBusy(true);
    setError('');
    try {
      await requestJson('POST', '/startups', remove ? { id, version, remove: true } : { id, version, profile });
      onSaved(remove ? 'Startup removed. Its history is preserved.' : draft.published
        ? 'Published under ' + stages[draft.stage] + '. Open pages refresh within 30 seconds.'
        : 'Saved privately. This startup is off the website.');
    } catch (reason) {
      setError(reason instanceof AuthError && reason.status === 409
        ? 'This record changed. Copy your edits and reload before saving again.'
        : reason instanceof AuthError && reason.status === 422
          ? 'Check the name, description, dates, jobs and photo permissions.'
          : 'Save unconfirmed. Reload the list to check before trying again.');
    } finally { setBusy(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); if (!confirmDelete) void save(false); }
  return <form onSubmit={submit}>
    <h2 tabIndex={-1} ref={heading}>{initial.id ? 'Edit startup' : 'New startup'}</h2>
    <fieldset disabled={busy}>
      <div className="startup-fields">
        <label>Startup name<input required maxLength={120} value={draft.name} onChange={e => change({ name: e.target.value })} /></label>
        <label>Public location<input maxLength={120} value={draft.location} onChange={e => change({ location: e.target.value })} /></label>
        <label>Website section<select aria-label="Website section" value={draft.stage} onChange={e => change({ stage: e.target.value as Stage })}>
          {Object.entries(stages).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label>Partner (optional)<input maxLength={100} value={draft.partner} onChange={e => change({ partner: e.target.value })} /></label>
        <label>Status note<input maxLength={60} value={draft.status} onChange={e => change({ status: e.target.value })} /></label>
        <label>Start date<input type="date" max={today} value={draft.startedOn} onChange={e => change({ startedOn: e.target.value })} /></label>
      </div>
      <label className="startup-check"><input type="checkbox" checked={draft.running} onChange={e => change({ running: e.target.checked })} />Currently running</label>
      <label>Description<textarea aria-label="Description" required maxLength={1500} rows={4} value={draft.description} onChange={e => change({ description: e.target.value })} /></label>
      <label>Progress toward covering operating costs<textarea rows={2} maxLength={600} value={draft.progress}
        onChange={e => change({ progress: e.target.value })} /></label>
      <h3>Employment</h3>
      <p>Count new paid positions separately from people currently employed. Leave unknown counts blank. Published counts need a date and source.</p>
      <div className="startup-fields">
        <label>Number of jobs<input type="number" min="0" max="2147483647" step="1" value={draft.jobs ?? ''}
          onChange={e => change({ jobs: e.target.value === '' ? null : Number(e.target.value) })} /></label>
        <label>Current employees<input type="number" min="0" max="2147483647" step="1" value={draft.employees ?? ''}
          onChange={e => change({ employees: e.target.value === '' ? null : Number(e.target.value) })} /></label>
        <label>Count as of<input type="date" max={today} required={needsEvidence} value={draft.asOf} onChange={e => change({ asOf: e.target.value })} /></label>
      </div>
      <label>Source or approval reference (staff only)<input maxLength={200} required={needsEvidence} value={draft.source} onChange={e => change({ source: e.target.value })} /></label>
      <h3>Startup photos</h3>
      <p>The first photo is the cover. Choose up to eight photos showing this startup.</p>
      {draft.photos.map((id, index) => <div key={id} className="startup-line startup-row">
        <img src={photoUrl(id, true)} alt={resolve(id)?.alt ?? ''} />
        <span>{index === 0 ? 'Cover · ' : ''}{resolve(id)?.name ?? 'Unavailable photo'}</span>
        {index > 0 && <button type="button" className="button-secondary" onClick={() =>
          change({ photos: [id, ...draft.photos.filter(item => item !== id)] })}>Make cover</button>}
        <button type="button" className="button-secondary" onClick={() => change({ photos: draft.photos.filter(item => item !== id) })}>Remove photo</button>
      </div>)}
      {draft.photos.length < 8 && <details><summary>Add a photo</summary>
        <ImagePicker key={draft.photos.join()} kind="photo" label="Startup photos" inline disabled={busy || uploading} onChange={id => {
          if (!id) return;
          if (draft.photos.includes(id)) setError('That photo is already attached to this startup.');
          else change({ photos: [...draft.photos, id] });
        }} />
      </details>}
      <label className="startup-check"><input type="checkbox" checked={draft.published}
        onChange={e => change({ published: e.target.checked })} />Show this reviewed startup on the website</label>
      {initial.published && !draft.published && <p>Saving will remove this listing and its photos from the public directory.</p>}
      {error && <p role="alert">{error}</p>}
      <div className="admin-actions">
        <button type="submit" disabled={uploading || confirmDelete}>{draft.published ? 'Save and publish' : initial.published ? 'Save and unpublish' : 'Save privately'}</button>
        <button type="button" className="button-secondary" disabled={uploading} onClick={cancelEditing}>Cancel</button>
        {initial.id && !confirmDelete && <button type="button" className="button-danger" disabled={uploading} onClick={() => setConfirmDelete(true)}>Delete startup</button>}
      </div>
      {confirmDelete && <div role="alert">
        <p>Remove {initial.name} from the staff list and website? The database will keep its history.</p>
        <div className="admin-actions"><button type="button" className="button-danger" disabled={uploading} onClick={() => void save(true)}>Confirm deletion</button>
          <button type="button" className="button-secondary" onClick={() => setConfirmDelete(false)}>Keep startup</button></div>
      </div>}
    </fieldset>
  </form>;
}
