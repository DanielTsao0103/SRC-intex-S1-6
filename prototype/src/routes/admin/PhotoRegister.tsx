import { useEffect, useRef, useState } from 'react';
import { AuthError, currentUser, requestJson } from '../../data/authApi';
import { mutation } from '../../field/complete/queue';
import { media } from '../../editor/model';
import { prepareImage } from '../../editor/imageEncoding';
import { useDraftWarning } from '../../editor/useDraftWarning';
import { bundledPhotos, emptyReview, photoStatus, statusLabels, validReview, type Decision, type Photo } from '../../editor/photoConsent';
import { updateDemo, useDemoState } from '../../demo/state';
import { createDemoId } from '../../demo/id';
import { Example, exampleRoster, PhotoRelease } from './PhotoRelease';
import { timestamp } from './shared';
import './photo-register.css';

const library = bundledPhotos(media, import.meta.env?.BASE_URL || '/');
const path = '/consents/photos';
const statuses = Object.entries(statusLabels);
type List = {photos: Photo[]};

function Badge({ photo }: { photo: Photo }) {
  const state = photoStatus(photo);
  return <span className="pc-badge" data-status={state}>{statusLabels[state]}</span>;
}

export function PhotoRegister({ demo = false }: {demo?: boolean}) {
  const { photoExamples } = useDemoState();
  const [rows, setRows] = useState<Photo[]>([]);
  const [fields, setFields] = useState<Photo[]>([]);
  const [examples, setExamples] = useState(demo);
  const [query, search] = useState('');
  const [filter, setFilter] = useState('');
  const [source, setSource] = useState('');
  const [selected, select] = useState<Photo | 'new' | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(!demo);
  useEffect(() => {
    if (demo) return;
    let active = true;
    setError(''); setFieldError(''); setLoading(true);
    requestJson<List>('GET', path).then(data => { if (active) setRows(data.photos); })
      .catch(() => { if (active) { setRows([]); setError('Website photos could not be loaded. Try refreshing.'); } })
      .finally(() => { if (active) setLoading(false); });
    requestJson<List>('GET','/field/consent-photos').then(data => { if (active) setFields(data.photos); })
      .catch(err => {
        if (!active) return;
        setFields([]);
        setFieldError(err instanceof AuthError && err.code === 'field_connection_disabled'
          ? 'Field uploads are disabled on this server.' : 'Field photos unavailable. Check your field access and refresh.');
      });
    return () => { active = false; };
  }, [demo, refresh]);

  const photos = demo ? [...photoExamples, ...library.filter(p => !photoExamples.some(row => row.id === p.id))] : [...rows, ...fields];
  const term = query.trim().toLowerCase();
  const matches = photos.filter(p => (!filter || photoStatus(p) === filter) && (!source || p.source === source) &&
    [p.name, p.id, p.credit, p.place, p.source, p.uploadedBy, p.provenance, p.filename, p.permissionRef,
      p.importedBy, p.reportedBy, p.photographer, p.license, p.practiceRef, p.review?.rights, ...p.review?.subjects.flatMap(s =>
      [s.label, s.guardian, s.guardianEvidence, s.evidence]) ?? []].some(value => value?.toLowerCase().includes(term)));
  function saved(row: Photo, open = false) {
    const replace = (list: Photo[]) => [row, ...list.filter(p => p.id !== row.id)];
    if (demo) updateDemo(old => ({ ...old, photoExamples: replace(old.photoExamples) }));
    else setRows(replace);
    setExamples(false);
    select(open ? row : null);
    setMessage(row.name + ' · ' + statusLabels[photoStatus(row)] + (demo ? ' · Demo only' : ' · Saved'));
    // Preserve the reviewer’s current shortlist after a decision or upload.
  }
  return <section className="pc" aria-label="Photo library">
    <div className="pc-row pc-toolbar">
      <p>Review each photo and record permission for everyone shown.</p>
      <div className="pc-actions">
        <button className="button-secondary" aria-pressed={examples} onClick={() => setExamples(!examples)}>
          {examples ? 'Show review status' : 'Show demo examples'}</button>
        {!demo && <button className="button-secondary" disabled={loading} onClick={() => setRefresh(n => n+1)}>Refresh photos</button>}
        <button onClick={() => select('new')}>Upload photo</button>
      </div>
    </div>
    {demo && <p className="pc-warning">Presentation mode · Use fictional details only. Changes last until reset or reload.</p>}
    {examples && !demo && <p className="pc-warning">Demo examples are fictional. Switch to Consent record to enter actual permissions.</p>}
    <div className="pc-filters">
      <label>Find a photo<input type="search" placeholder="Photo, person or reference" value={query} onChange={e => search(e.target.value)} /></label>
      <label>Review status<select value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="">All statuses ({photos.length})</option>{statuses.map(([key,label]) =>
          <option key={key} value={key}>{label} ({photos.filter(p => photoStatus(p) === key).length})</option>)}
      </select></label>
      <label>Source<select value={source} onChange={e => setSource(e.target.value)}><option value="">All sources</option>
        {Array.from(new Set(photos.map(p => p.source))).map(s => <option key={s}>{s}</option>)}
      </select></label>
    </div>
    {error && <p role="alert">{error}</p>}
    {fieldError && <small>{fieldError}</small>}
    <div className="pc-row pc-count"><strong role="status">{loading ? 'Loading photos…' : matches.length + ' of ' + photos.length + ' photos'}</strong>
      <span role="status">{message || (examples ? 'Open a photo to see its fictional example.' : 'Open a photo to review people and permissions.')}</span></div>
    {!loading && !matches.length && <p>No matching photos. <button className="pc-link" onClick={() => {
      setFilter(''); setSource(''); search('');
    }}>Clear filters</button></p>}
    <div className="pc-grid">{matches.map(p => <button type="button" key={p.id} className="pc-card"
        onClick={() => { select(p); setMessage(''); }}>
      {p.src ? <img src={p.src} alt="" loading="lazy" /> : <span className="pc-missing">{p.decision === 'withdrawn' ? 'Access withdrawn' : 'Upload incomplete'}</span>}
      <span className="pc-card-info"><strong>{p.name}</strong><small>{p.source}{p.review && ' · ' +
        (p.review.roster === 'none' ? 'No people' : p.review.subjects.length + ' recorded')}</small>{examples ? <span className="pc-badge pc-fiction">Demo · {exampleRoster(p)}</span> : <Badge photo={p} />}</span>
    </button>)}</div>
    {selected && <PhotoDialog key={selected === 'new' ? 'new' : selected.id} photo={selected === 'new' ? null : selected}
      demo={demo} showExample={examples && selected !== 'new'} close={() => select(null)} saved={saved} refreshFields={() => { select(null); setRefresh(n=>n+1); }} />}
  </section>;
}

type Upload = {name: string; alt: string; credit: string; place: string; data: string};
const blankFile: Upload = {name:'', alt:'', credit:'', place:'', data:''};
function PhotoDialog({photo, demo, showExample, close, saved, refreshFields}: {
  photo: Photo | null; demo: boolean; showExample: boolean; close: () => void; saved: (row: Photo, open?: boolean) => void; refreshFields: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [file, setFile] = useState(blankFile);
  const [example, setExample] = useState(showExample);
  const [enlarged, setEnlarged] = useState(false);
  const [review, setReview] = useState(photo?.review ?? emptyReview);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [viewed, setViewed] = useState(false);
  useDraftWarning(dirty, 'Discard unsaved photo details?');
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  function dismiss() {
    if (enlarged) { setEnlarged(false); return; }
    if (!busy && (!dirty || confirm('Discard unsaved photo details?'))) close();
  }
  async function choose(image?: File) {
    if (!image) return;
    setBusy(true); setError(''); setFile(blankFile); setViewed(false);
    try {
      setFile({ ...blankFile, name: image.name.replace(/\.[^.]+$/, '').slice(0,100), data: await prepareImage(image,false) });
      setDirty(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Choose a different photo.'); }
    finally { setBusy(false); }
  }
  async function upload() {
    if (busy || !file.data) return;
    setBusy(true); setError('');
    try {
      const item: Photo = demo ? { ...file, id: createDemoId(), src: file.data, source:'Upload', decision:'pending', version:0 }
        : await requestJson<Photo>('POST', path, { ...file, kind:'photo' });
      saved(item, true);
    } catch { setError('Upload unconfirmed. Refresh the library before retrying.'); }
    finally { setBusy(false); }
  }
  async function save(decision: Decision) {
    if (!photo || example || busy) return;
    if (!validReview(review)) return setError('Check the dates. Use valid dates on or before today for consent.');
    if (decision === 'approved' && !viewed) return setError('Wait for the photo to load before approving.');
    if (['withdrawn','held'].includes(decision) && !review.notes.trim()) return setError('Enter the reason in review notes first.');
    setBusy(true); setError('');
    try {
      const version = photo.version;
      saved(demo ? { ...photo, review, decision, version:version+1, savedAt:new Date().toISOString(), savedBy:'Demo admin',
        src:decision === 'withdrawn' ? '' : photo.src }
        : await requestJson<Photo>('POST',path+'/'+photo.id,{version, decision, review}));
    } catch (err) {
      setError(err instanceof AuthError && err.status === 409 ? 'This record changed. Close and refresh before editing it again.'
        : 'Save unconfirmed. Check the details and refresh before retrying.');
    } finally { setBusy(false); }
  }
  const src = photo?.src ?? file.data;
  const details = (key: keyof Upload, label: string, limit: number) => <label>{label}
    <input required maxLength={limit} value={file[key]} onChange={e => {setFile({...file,[key]:e.target.value});setDirty(true);}} /></label>;
  return <dialog className="pc-dialog" ref={dialog} aria-labelledby="pc-title" onCancel={e => {e.preventDefault();dismiss();}}>
    <header className="pc-row"><h2 id="pc-title">{photo?.name ?? 'Upload photo'}</h2>
      <div className="pc-actions">
        {src && <button className="button-secondary" onClick={() => setEnlarged(!enlarged)}>{enlarged ? 'Back to review' : 'Enlarge'}</button>}
        {!enlarged && <button className="button-secondary" disabled={busy} onClick={dismiss}>Close</button>}
      </div></header>
    {enlarged && <img className="pc-large" src={src} alt={photo?.alt || 'Upload preview'} />}
    <div className="pc-body" hidden={enlarged}>
      <aside>
        {src ? <img src={src} alt={photo?.alt || 'Upload preview'} onLoad={() => setViewed(true)}
          onError={() => {setViewed(false);setError('Photo unavailable. Refresh the library to check access.');}} />
          : <div className="pc-missing">{!photo ? 'Photo preview' : photo.decision === 'withdrawn' ? 'Access withdrawn' : 'Upload incomplete'}</div>}
        {photo && <>
          <div className="pc-row"><Badge photo={photo} /><small>{photo.source}</small></div>
          <p>{photo.alt}</p><small>{[photo.credit,photo.place].filter(Boolean).join(' · ')}</small>
          {photo.provenance && <details className="pc-source">
            <summary>Source and permission history</summary>
            <p>{photo.provenance}{photo.importedBy && ' · ' + photo.importedBy}</p>
            {photo.filename && <small>{photo.filename}</small>}
            {photo.reportedBy && <p>Reported by {photo.reportedBy} on {photo.reportedOn}. This records organizational permission only.</p>}
            {photo.basis === 'pending' && <p>Source confirmation pending in the register.</p>}
            {photo.permissionRef && <p>Upload reference · {photo.permissionRef}</p>}
            {photo.basis === 'staff_attested' && <p>The uploader confirmed rights and no identifiable people. Admin review is separate.</p>}
            {photo.sourceUrl?.startsWith('https://') && <p><a href={photo.sourceUrl} target="_blank" rel="noreferrer">{photo.photographer} · {photo.license}</a></p>}
            {photo.gitCommit && <p>Import commit · <code>{photo.gitCommit}</code></p>}
            {photo.sha256 && <p>SHA-256 · <code>{photo.sha256}</code></p>}
            {photo.withdrawnAt && <p>Source withdrawn {timestamp(photo.withdrawnAt)}</p>}
            {photo.practiceRef && <p>Practice only · simulated approval · {photo.practiceRef}</p>}
          </details>}
          {photo.source === 'SR&C' && photo.decision !== 'withdrawn' && <p>SR&amp;C reported blanket permission for the original website photo. {photo.version === 0 && 'Individual releases are unverified.'}</p>}
          {!demo && !photo.revision && !photo.version && photo.source !== 'Upload' && photo.decision === 'pending' &&
            <p>Already on the site. Saving as pending or on hold will block public access.</p>}
          {photo.uploadedAt && <p>Uploaded {timestamp(photo.uploadedAt)} {photo.uploadedBy && 'by '+photo.uploadedBy}</p>}
          {photo.savedAt && <p>Version {photo.version} · {photo.savedBy}<br />{timestamp(photo.savedAt)}</p>}
          {photo.source === 'Licensed' && <a href={import.meta.env.BASE_URL+'images/credits.txt'} target="_blank" rel="noreferrer">View license and credit</a>}
        </>}
      </aside>
      <div className="pc-main">
        {!photo ? <fieldset disabled={busy} className="pc-release"><h3>Choose a file</h3>
          <label>JPEG, PNG or WebP up to 12 MB<input type="file" accept="image/jpeg,image/png,image/webp"
            onChange={e => void choose(e.target.files?.[0])} /></label>
          <p>Photos stay private until reviewed. You can add consent immediately after upload.</p>
          {file.data && <>
            {details('name','Photo name',100)}{details('alt','Alt text',240)}
            {details('credit','Photographer or owner',200)}{details('place','Location',120)}
            <small>These details may appear publicly. Keep private names and addresses out.</small>
            <button disabled={!Object.values(file).every(v=>v.trim())} onClick={() => void upload()}>Upload and review</button>
          </>}
        </fieldset> : <>
          <div className="pc-tabs">
            <button aria-pressed={!example} disabled={busy} onClick={() => setExample(false)}>{demo ? 'Practice form' : 'Consent record'}</button>
            <button aria-pressed={example} disabled={busy} onClick={() => setExample(true)}>Demo example</button>
          </div>
          {example ? <Example photo={photo} /> : photo.revision
            ? <FieldGrants photo={photo} done={refreshFields} busy={busy} setBusy={setBusy} />
            : <PhotoRelease photo={photo} review={review} busy={busy} demo={demo} save={save}
              edit={next => { setDirty(true); setReview(next); setError(''); }} />}
        </>}
        {busy && <p role="status">Working…</p>}
        {error && <p role="alert" className="pc-warning">{error}</p>}
      </div>
    </div>
  </dialog>;
}

type Grant = { id:string; subject:string; minor:boolean; guardian:string; relationship:string; giver:string;
  scope:string; date:string; policyText:string; policyLabel:string; evidenceText:string; decision:string; withdrawnAt:string; allowsMedia:boolean };
function FieldGrants({photo,done,busy,setBusy}: {photo:Photo;done:()=>void;busy:boolean;setBusy:(value:boolean)=>void}) {
  const [grants,setGrants] = useState<Grant[]>();
  const [reason,setReason] = useState('');
  const [error,setError] = useState('');
  const url = '/field/records/'+photo.revision;
  useEffect(() => {
    let active=true;
    requestJson<{grants:Grant[]}>('GET',url).then(result=>{ if(active) setGrants(result.grants); })
      .catch(()=>{if(active) setError('Could not load field evidence. Check your field access.');});
    return () => {active=false;};
  },[url]);
  async function decide(grant:Grant, decision:string) {
    const user = currentUser();
    if (!user || busy || !reason.trim()) return;
    const withdraw = decision === 'withdraw';
    if (withdraw && !confirm('Withdraw this grant for the whole field report and all its photos?')) return;
    setBusy(true);
    try {
      await mutation(url+(withdraw ? '/withdraw' : '/consents/'+grant.id+'/verify'),
        withdraw ? {consentId:grant.id,reason,operationId:crypto.randomUUID()} : {decision,reason},user.id);
      done();
    } catch { setError('Could not confirm the decision. Field evidence needs an independent reviewer. Refresh before retrying.'); }
    finally {setBusy(false);}
  }
  return <><h3>Field consent</h3><p>The recorder collected these permissions for the report and its photos. Corrections must go through the original recorder.</p>
    {error && <p role="alert">{error}</p>}
    {!grants && !error && <p role="status">Loading evidence…</p>}
    {grants?.length === 0 && <p>No personal grants recorded.</p>}
    {!!grants?.length && <label>Reason for this decision<textarea value={reason} maxLength={700} onChange={e=>setReason(e.target.value)} /></label>}
    {grants?.map(g=><section className="pc-person" key={g.id}>
      <h4>{g.subject} · {g.minor ? 'Under 18' : '18 or older'}</h4>
      <p>{g.minor ? 'Guardian · '+g.guardian+' ('+g.relationship+')' : g.giver} · {g.date}</p>
      <p>{g.scope} · {g.allowsMedia ? 'Includes photo use' : 'Excludes photo use'}</p>
      <p>{g.policyLabel} · {g.evidenceText}</p>
      <details><summary>View consent wording</summary><p>{g.policyText}</p></details>
      <strong>{g.withdrawnAt ? 'Withdrawn' : g.decision || 'Needs verification'}</strong>
      {!g.withdrawnAt && <div className="pc-actions">{!g.decision && <>
        <button disabled={busy || !reason.trim() || !g.allowsMedia} onClick={()=>void decide(g,'verified')}>Verify grant</button>
        <button className="button-secondary" disabled={busy || !reason.trim()} onClick={()=>void decide(g,'rejected')}>Reject grant</button></>}
        <button className="pc-link pc-danger" disabled={busy || !reason.trim()} onClick={()=>void decide(g,'withdraw')}>Withdraw grant</button></div>}
    </section>)}
  </>;
}
