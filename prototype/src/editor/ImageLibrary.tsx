import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { AuthError, requestJson } from '../data/authApi';
import { prepareImage } from './imageEncoding';
import { media, type ImageKind, type ImageMetadata } from './model';

type Picture = ImageMetadata & { src: string };
type Workspace = { images: string[]; uploads?: ImageMetadata[] };
const builtins: Picture[] = media.map(item => ({
  ...item, kind: 'photo', src: (import.meta.env?.BASE_URL ?? '/') + 'images/' + item.id + '.webp',
}));
const defaults = {
  items: builtins,
  uploading: false,
  setUploading: (_busy: boolean) => {},
  images: undefined as string[] | undefined,
  resolve: (id?: string) => builtins.find(item => item.id === id),
  add: undefined as ((item: ImageMetadata) => void) | undefined,
};
const Library = createContext(defaults);
export const useMediaLibrary = () => useContext(Library);

/** The visitor library contains only metadata returned for this published address. */
export function ImageLibraryProvider({ children, workspace, uploads }: {
  children: ReactNode; workspace?: Workspace | null; uploads?: ImageMetadata[];
}) {
  const [uploading, setUploading] = useState(false);
  const [added, setAdded] = useState<ImageMetadata[]>([]);
  const value = useMemo(() => {
    const path = workspace ? '/api/v1/pages/images/' : '/api/v1/public/images/';
    const uploaded = [...added, ...(workspace?.uploads ?? uploads ?? [])];
    const all = [...uploaded.map(item => ({ ...item, src: path + item.id })), ...builtins];
    const images = workspace && [...workspace.images, ...added.filter(i => i.kind === 'photo').map(i => i.id)];
    return {
      uploading, setUploading, images: images ?? undefined,
      resolve: (id?: string) => all.find(item => item.id === id),
      items: all.filter(item => !images || item.kind === 'logo' || images.includes(item.id)),
      add: workspace?.uploads ? (item: ImageMetadata) => setAdded(previous => [item, ...previous]) : undefined,
    };
  }, [added, workspace, uploads, uploading]);
  return <Library.Provider value={value}>{children}</Library.Provider>;
}

interface PickerProps {
  label: string;
  kind: ImageKind;
  value?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  original?: string;
  inline?: boolean;
  onChange: (id?: string) => void;
}

export function ImagePicker({ label, kind, value, original, disabled, defaultOpen, inline, onChange }: PickerProps) {
  const { resolve, items, add } = useMediaLibrary();
  const current = resolve(value ?? original);
  const [open, setOpen] = useState(!!defaultOpen);
  const id = useId();
  const options = items.filter(item => item.kind === kind);
  return <div className="image-picker" role="group" aria-label={label}>
    {!inline && <div className="picture-choice">
      {current && <img src={current.src} alt={current.alt} />}
      <div><strong>{label}</strong><small>{current?.name ?? 'Original'}</small></div>
      <button type="button" className="button-secondary" disabled={disabled}
        aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Change ' + kind}</button>
    </div>}
    <div id={id} hidden={!inline && !open}>
      {add && <Upload key={value ?? 'original'} kind={kind} disabled={disabled} onChange={onChange} add={add} />}
      {!!options.length && <div className="media-grid">
        {options.map(asset => <button key={asset.id} type="button" aria-pressed={(value ?? original) === asset.id}
          disabled={disabled} aria-label={'Use ' + asset.name} title={asset.place + ' · ' + asset.credit}
          onClick={() => onChange(asset.id)}>
          <img src={asset.src} alt="" loading="lazy" className={kind === 'logo' ? 'logo-choice' : undefined} />
          <span>{asset.name}</span>
        </button>)}
      </div>}
      {!options.length && !add && <p>No reviewed {kind}s are available yet.</p>}
      {!inline && value && <button className="button-secondary" type="button" disabled={disabled}
        onClick={() => onChange()}>Restore original</button>}
    </div>
  </div>;
}

function Upload({ kind, disabled, add, onChange }: Pick<PickerProps, 'kind' | 'disabled' | 'onChange'> & {
  add: (item: ImageMetadata) => void;
}) {
  const { setUploading } = useMediaLibrary();
  const [data, setData] = useState('');
  const [name, setName] = useState('');
  const [alt, setAlt] = useState('');
  const [credit, setCredit] = useState('');
  const [place, setPlace] = useState('');
  const [permissionRef, setPermissionRef] = useState('');
  const [approved, setApproved] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [queued, setQueued] = useState(false);
  const logo = kind === 'logo';
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, []);
  async function choose(file?: File) {
    if (!file) return;
    const token = ++generation.current;
    setQueued(false); setError(''); setData(''); setApproved(false); setPermissionRef(''); setAlt(''); setCredit(''); setPlace('');
    setName(file.name.replace(/\.[^.]+$/, '').slice(0, 100));
    setBusy('Preparing image…');
    try {
      const next = await prepareImage(file, logo);
      if (generation.current === token) setData(next);
    } catch (reason) {
      if (generation.current === token) setError(reason instanceof Error ? reason.message : 'Choose another image.');
    } finally {
      if (generation.current === token) setBusy('');
    }
  }
  async function upload() {
    const token = ++generation.current;
    setUploading(true);
    setError(''); setBusy('Uploading…');
    try {
      const item = await requestJson<ImageMetadata>('POST', '/pages/images', {
        kind, name, alt, credit, place: logo ? 'Organization artwork' : place, approved, noPeople: approved, data,
        ...(permissionRef.trim() && !logo ? { permissionRef: permissionRef.trim() } : {}),
      });
      if (!logo) {
        if (generation.current === token) { setQueued(true); setData(''); }
        return;
      }
      add(item);
      // Switching sections mid-upload must never change the newly selected picture.
      if (generation.current === token) onChange(item.id);
    } catch (reason) {
      if (generation.current === token) setError(reason instanceof AuthError && reason.code === 'invalid_image'
        ? 'Check the file and its information, then try a different image.'
        : 'Upload unconfirmed. Reload the library before trying again.');
    } finally {
      setUploading(false);
      if (generation.current === token) setBusy('');
    }
  }
  return <fieldset className="picture-upload" disabled={disabled || !!busy}>
    <label className="upload-file">Upload {kind}
      <input className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp"
        onChange={e => void choose(e.target.files?.[0])} />
    </label>
    <small>PNG, JPEG or WebP up to 12 MB</small>
    {data && <>
      <img src={data} alt="Upload preview" />
      <small>{logo ? 'Preview only. Upload and use to add this logo to the draft.' : 'An admin must review this photo before you can use it.'}</small>
      <label>Image name<input value={name} maxLength={100} onChange={e => setName(e.target.value)} /></label>
      <label>Alt text<input value={alt} maxLength={240} placeholder={logo ? 'Organization name' : 'Describe the scene'}
        onChange={e => setAlt(e.target.value)} /></label>
      <label>Credit or owner<input value={credit} maxLength={200} onChange={e => setCredit(e.target.value)} /></label>
      {!logo && <label>Location<input value={place} maxLength={120} onChange={e => setPlace(e.target.value)} /></label>}
      {!logo && <label>Private permission reference (optional)
        <input value={permissionRef} maxLength={120} onChange={e => setPermissionRef(e.target.value)} />
        <small>Use a file or record ID. Keep names and contact details out of this field.</small>
      </label>}
      <label className="picture-consent"><input type="checkbox" checked={approved} onChange={e => setApproved(e.target.checked)} />
        I have permission to publish this {logo ? 'logo' : 'Solomon Islands photo'} and it shows no identifiable people.</label>
      {!logo && <small>Uploads record your confirmation for admins. Photos of identifiable people need separate consent review.</small>}
      <button type="button" className="button-secondary" onClick={() => void upload()}
        disabled={!approved || !name.trim() || !alt.trim() || !credit.trim() || (!logo && !place.trim())}>
        {logo ? 'Upload and use' : 'Send for review'}
      </button>
      {logo && <small>Publish to show this logo on the website.</small>}
    </>}
    {!logo && <small>For photos of people, ask an admin to upload them in <a href="#/admin/consent">Image consent</a>.</small>}
    {queued && <p role="status">Photo sent to Image consent. Reload the editor after approval.</p>}
    {busy && <p role="status">{busy}</p>}
    {error && <p role="alert">{error}</p>}
  </fieldset>;
}
