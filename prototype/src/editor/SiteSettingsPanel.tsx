import { editorMessage, hostedEditor, sendSettings, useWorkspace } from './hosted';
import { goToPublishedHome, useDraftWarning } from './useDraftWarning';
import { canEditWebsiteDraft, canPublishWebsite } from './editorAccess';
import { PublishConfirmation } from './PublishConfirmation';
import { useEditorDelivery } from './useEditorDelivery';
import { useId, useState } from 'react';
import { getDemoState, useDemoState } from '../demo/state';
import { changeSite, publishSite, saveSite, travelSite, revertSiteDraft, siteDestinationErrors } from './actions';
import { validateSite, withSitePicture, type SiteSettings } from './model';
import { ImageLibraryProvider, ImagePicker, useMediaLibrary } from './ImageLibrary';

type MenuLink = SiteSettings['navigation'][number];
type PageOption = { href: string; label: string; status: string };

const sitePictures = [
  { slot: 'header-logo', label: 'Header logo', kind: 'logo' },
  { slot: 'footer-logo', label: 'Footer logo', kind: 'logo' },
  { slot: 'partner-church', label: 'Church partner logo', kind: 'logo' },
  { slot: 'partner-orchard', label: 'Orchard Charities logo', kind: 'logo' },
  { slot: 'work-education', label: 'Education menu photo', kind: 'photo' },
  { slot: 'work-basic-needs', label: 'Basic human needs menu photo', kind: 'photo' },
  { slot: 'work-job-creation', label: 'Job creation menu photo', kind: 'photo' },
] as const;

function SitePictureFields({ settings, disabled, patch, requested, published, unsaved, publishPicture }: {
  settings: SiteSettings; disabled: boolean; patch: (value: Partial<SiteSettings>) => void; requested: string | null;
  published: SiteSettings; unsaved: boolean; publishPicture?: (slot: string, label: string) => void;
}) {
  const [slot, setSlot] = useState(requested ?? 'header-logo');
  const selected = sitePictures.find(picture => picture.slot === slot) ?? sitePictures[0];
  const changed = settings.pictures?.[selected.slot] !== published.pictures?.[selected.slot];

  function choose(id?: string) {
    patch({ pictures: withSitePicture(settings, selected.slot, id).pictures });
  }

  return <details open={!!requested}>
    <summary>Logos and menu photos</summary>
    <label className="editor-field">Logo or menu photo
      <select aria-label="Logo or menu photo" disabled={disabled} value={selected.slot} onChange={event => setSlot(event.target.value)}>
        {sitePictures.map(picture => <option key={picture.slot} value={picture.slot}>{picture.label}</option>)}
      </select>
    </label>
    <ImagePicker key={selected.slot} kind={selected.kind} label={selected.label} disabled={disabled}
      value={settings.pictures?.[selected.slot]} onChange={choose} defaultOpen={requested === selected.slot} />
    {changed && publishPicture && <div className="picture-publish">
      <button type="button" className="button-secondary" disabled={disabled}
        onClick={() => publishPicture(selected.slot, selected.label)}>
        {unsaved ? 'Save & publish only ' : 'Publish only '}{selected.label.toLowerCase()}
      </button>
      <p className="editor-hint">{unsaved ? 'Other settings will be saved privately.' : 'Other saved settings stay private.'}</p>
    </div>}
  </details>;
}

/** Keep each menu a small, keyboard-operable list; moving links needs no dragging. */
function MenuFields({ name, links, disabled, listId, pages, update }: { name: string; links: MenuLink[]; disabled: boolean; listId: string; pages: PageOption[]; update: (links: MenuLink[]) => void }) {
  const [chosenPage, setChosenPage] = useState('');
  function patch(index: number, value: Partial<MenuLink>): void {
    update(links.map((link, i) => i === index ? { ...link, ...value } : link));
  }
  function move(index: number, direction: number): void {
    const next = [...links];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    update(next);
  }
  return <div>
    <p className="editor-hint">Add a website page, change its menu label, or choose a custom link. Draft pages must be published before their menu links can go public.</p>
    <label className="editor-field">Add page to {name.toLowerCase()}<select disabled={disabled || links.length >= 10} value={chosenPage} onChange={event => setChosenPage(event.target.value)}><option value="">Choose a page</option>{pages.map(page => <option key={page.href} value={page.href}>{page.label} · {page.status}</option>)}</select></label>
    <button type="button" className="button-secondary" disabled={disabled || !chosenPage || links.length >= 10 || links.some(link => link.href === chosenPage)} onClick={() => { const page = pages.find(item => item.href === chosenPage); if (page) update([...links, { label: page.label, href: page.href }]); setChosenPage(''); }}>Add selected page to {name.toLowerCase()}</button>
    {links.map((link, index) => <fieldset key={index} disabled={disabled} style={{ minWidth: 0, marginBottom: 12 }}>
      <legend>{name} link {index + 1}</legend>
      <label className="editor-field">Link label<input maxLength={60} value={link.label} onChange={event => patch(index, { label: event.target.value })} /></label>
      <label className="editor-field">Destination page<select value={pages.some(page => page.href === link.href) ? link.href : ''} onChange={event => { if (event.target.value) patch(index, { href: event.target.value }); }}><option value="">Custom link below</option>{pages.map(page => <option key={page.href} value={page.href}>{page.label} · {page.status}</option>)}</select></label>
      <label className="editor-field">Link destination<input list={listId} maxLength={500} value={link.href} onChange={event => patch(index, { href: event.target.value })} placeholder="#/about or https://example.org" /></label>
      <div className="arrange-buttons">
        <button type="button" className="button-secondary" disabled={disabled || index === 0} aria-label={`Move ${link.label || 'link'} up in ${name}`} onClick={() => move(index, -1)}>Move up</button>
        <button type="button" className="button-secondary" disabled={disabled || index === links.length - 1} aria-label={`Move ${link.label || 'link'} down in ${name}`} onClick={() => move(index, 1)}>Move down</button>
        <button type="button" className="button-secondary" disabled={disabled} aria-label={`Remove ${link.label || 'link'} from ${name}`} onClick={() => update(links.filter((_, i) => i !== index))}>Remove link</button>
      </div>
    </fieldset>)}
    <button type="button" className="button-secondary" disabled={disabled || links.length >= 10} onClick={() => update([...links, { label: 'New link', href: '#/about' }])}>Add {name.toLowerCase()} link</button>
    <p className="editor-hint">{links.length} of 10 links</p>
  </div>;
}

export function HostedSettings() {
  const { workspace, error, retry } = useWorkspace();
  if (error) return <p role="alert">{error} <button type="button" onClick={retry}>Retry loading settings</button></p>;
  if (!workspace) return <p role="status">Opening saved website settings…</p>;
  return <ImageLibraryProvider workspace={workspace}><SiteSettingsPanel readOnly={false} standalone /></ImageLibraryProvider>;
}

/** Shared site settings use the same explicit draft/save/publish workflow as pages. */
export function SiteSettingsPanel({ readOnly, standalone = false }: { readOnly: boolean; standalone?: boolean }) {
  const state = useDemoState();
  const [notice, setNotice] = useState('');
  const [confirmation, setConfirmation] = useState<{ picture?: { slot: string; label: string } } | null>(null);
  const listId = useId();
  const settings = state.site.draft;
  const requested = standalone ? new URLSearchParams(window.location.hash.split('?')[1]).get('media') : null;
  const delivery = useEditorDelivery('_website', state.site.usesDefaults ? null : state.site.published);
  const { busy, unconfirmed } = delivery;
  const { uploading } = useMediaLibrary();
  const disabled = readOnly || !canEditWebsiteDraft(state.role) || busy || uploading;
  const publisher = canPublishWebsite(state.role);
  async function persist(publish: boolean, saveFirst = false, picture?: { slot: string; label: string }) {
    const editorRoute = window.location.hash;
    setNotice(publish ? 'Publishing website settings…' : 'Saving website settings…');
    try {
      await delivery.write(publish, () => sendSettings(state.site, publish, saveFirst, picture?.slot));
      if (publish) {
        if (window.location.hash === editorRoute) goToPublishedHome();
        return;
      }
      setNotice(publisher ? 'Website settings saved privately. Review and publish when ready.' :
        'Website settings saved privately for an admin to review.');
    } catch (error) {
      const savedFirst = saveFirst && getDemoState().site.version === (state.site.version ?? 0) + 1;
      setNotice((savedFirst ? 'Website settings saved. ' : '') + editorMessage(error));
    }
  }
  async function recheck() {
    try {
      await delivery.recheck();
      if (unsaved) setNotice('Live website settings verified. Your newer edits are still in the editor.');
      else goToPublishedHome();
    } catch (error) {
      setNotice(editorMessage(error));
    }
  }
  const errors = validateSite(settings);
  const destinationErrors = siteDestinationErrors(settings);
  const unsaved = JSON.stringify(settings) !== JSON.stringify(state.site.saved);
  useDraftWarning(hostedEditor && unsaved);
  const publishedSettings = state.site.published;
  const unpublished = JSON.stringify(state.site.saved) !== JSON.stringify(publishedSettings);
  const settingsChanges = ([
    [settings.brand !== publishedSettings.brand || settings.tagline !== publishedSettings.tagline, 'Website name or tagline'],
    [settings.actionLabel !== publishedSettings.actionLabel || settings.actionHref !== publishedSettings.actionHref, 'Header button'],
    [JSON.stringify(settings.navigation) !== JSON.stringify(publishedSettings.navigation), 'Main navigation'],
    [settings.footer !== publishedSettings.footer || JSON.stringify(settings.footerLinks) !== JSON.stringify(publishedSettings.footerLinks), 'Footer'],
    [JSON.stringify(settings.pictures) !== JSON.stringify(publishedSettings.pictures), 'Logos or menu photos'],
  ] as const).filter(([changed]) => changed).map(([, label]) => label);
  const pageOptions: PageOption[] = Object.values(state.editor).filter(page => !page.draft.meta?.archived).map(page => ({ href: `#${page.draft.meta!.slug}`, label: page.draft.meta!.label, status: (state.site.destinations?.includes(page.draft.meta!.slug) ??
    (page.publishedRevision > 0 && !page.published.meta?.archived && page.published.meta?.slug === page.draft.meta?.slug)) ? 'Published' : 'Draft' }));
  const patch = (value: Partial<SiteSettings>): void => { if (!disabled) { changeSite(value); setNotice('Website settings changed in draft. Save when ready.'); } };
  const Container = standalone ? 'section' : 'details';
  const saveState = delivery.pending || (unsaved ? 'Unsaved changes' : unconfirmed ? 'Live status unknown' :
    unpublished ? 'Ready to publish' : 'Up to date');
  return <Container className="editor-history site-settings-panel" {...(standalone ? {} : { open: true })}>
    {standalone ? <p className="settings-save-state">{saveState}</p> : <summary>Website settings <span>{saveState}</span></summary>}
    <p className="editor-hint">Logos, navigation and footer settings apply across the website. Edit page photos on the canvas.</p>
    {(readOnly || !canEditWebsiteDraft(state.role)) && <p className="editor-hint">Viewer mode: you can inspect settings, but cannot change them.</p>}
    <datalist id={listId}>
      {pageOptions.map(page => <option key={page.href} value={page.href}>{page.label} · {page.status}</option>)}
      <option value="#/about">About SR&amp;C</option><option value="#/contact">Contact</option><option value="#/impact">Accountability</option>
      <option value="#/inquiry?type=donor">Donor inquiry (form)</option><option value="#/inquiry?type=volunteer%2Fmentor">Volunteer inquiry (form)</option>
    </datalist>
    <SitePictureFields key={requested} settings={settings} published={state.site.published}
      disabled={disabled} patch={patch} requested={requested} unsaved={unsaved}
      publishPicture={hostedEditor && publisher && !unconfirmed && !errors.length
        ? (slot, label) => setConfirmation({ picture: { slot, label } }) : undefined} />
    <details open={standalone && !requested}><summary>Name and message</summary>
      <label className="editor-field">Website name<input disabled={disabled} maxLength={180} value={settings.brand} onChange={event => patch({ brand: event.target.value })} /></label>
      <label className="editor-field">Short tagline<input disabled={disabled} maxLength={180} value={settings.tagline} onChange={event => patch({ tagline: event.target.value })} /></label>
      <label className="editor-field">Footer message<textarea disabled={disabled} maxLength={180} value={settings.footer} onChange={event => patch({ footer: event.target.value })} /></label>
      <p className="editor-hint">The organization’s full name and photo credits remain attached to the website.</p>
    </details>
    <details><summary>Header button</summary>
      <label className="editor-field">Button label<input disabled={disabled} maxLength={180} value={settings.actionLabel} onChange={event => patch({ actionLabel: event.target.value })} /></label>
      <label className="editor-field">Button destination<input disabled={disabled} list={listId} maxLength={500} value={settings.actionHref} onChange={event => patch({ actionHref: event.target.value })} /></label>
    </details>
    <div className="arrange-buttons settings-save-actions">
      {delivery.reloadRequired ? <button type="button" className="button-secondary" disabled={busy} onClick={() => window.location.reload()}>Reload settings</button> :
        unconfirmed && <button type="button" className="button-secondary" disabled={busy} onClick={recheck}>Check live version</button>}
      {publisher && unsaved && <button type="button" disabled={disabled || unconfirmed || errors.length > 0 || destinationErrors.length > 0}
        onClick={() => hostedEditor ? setConfirmation({}) : setNotice(saveSite() && publishSite() ? 'Website settings published to this local demo.' : 'Settings could not be published. Check the fields above.')}>
        Save &amp; publish
      </button>}
      <button type="button" className="button-secondary settings-private" disabled={disabled || errors.length > 0 || !unsaved} onClick={() => hostedEditor ? void persist(false) : setNotice(saveSite() ? 'Website settings saved. Publish to apply them to the local website.' : 'Settings could not be saved. Check the fields above.')}>Save website settings</button>
      {publisher && !unsaved && <button type="button" className="button-secondary" disabled={disabled || unconfirmed || errors.length > 0 || destinationErrors.length > 0 || !unpublished} onClick={() => hostedEditor ? setConfirmation({}) : setNotice(publishSite() ? 'Website settings published to this local demo.' : 'Save your changes before publishing.')}>Publish website settings</button>}
    </div>
    {confirmation && <PublishConfirmation
      title={confirmation.picture ? 'Publish ' + confirmation.picture.label + '?' : 'Publish website settings?'}
      unsaved={unsaved} onCancel={() => setConfirmation(null)} onPublish={() => {
        const { picture } = confirmation;
        setConfirmation(null);
        if (publisher && !disabled && !unconfirmed && !errors.length && (picture || !destinationErrors.length))
          void persist(true, unsaved, picture);
      }}>
      <p>{confirmation.picture ? 'Only this image slot will go live across the website.' :
        'The current website settings, including shared navigation and footer, will go live across the website.'}</p>
      {!confirmation.picture && settingsChanges.length > 0 && <ul>
        {settingsChanges.map(label => <li key={label}>{label}</li>)}
      </ul>}
      {confirmation.picture && unsaved && <p>Other settings edits will be saved as a private draft.</p>}
    </PublishConfirmation>}
    <p className="editor-hint" role="status">{notice || (!publisher ? 'Save a private draft for an admin to review.' : (unsaved ? 'Save your draft or publish all website settings.' : unpublished ? 'Saved settings are ready to publish.' : hostedEditor ? 'Save a private draft or publish changes to visitors.' : 'Changes stay in this session; Reset or reload clears them.'))}</p>
    <details className="settings-recovery"><summary>Undo or revert website settings</summary><p className="editor-hint">These controls restore the header, navigation and footer draft together. Reverting can be undone. Public settings stay unchanged until you save and publish.</p><div className="arrange-buttons">
      <button type="button" className="button-secondary" disabled={disabled || !state.site.past.length} onClick={() => { travelSite('undo'); setNotice('Last website settings change undone.'); }}>Undo website settings</button>
      <button type="button" className="button-secondary" disabled={disabled || !state.site.future.length} onClick={() => { travelSite('redo'); setNotice('Website settings change redone.'); }}>Redo website settings</button>
      <button type="button" className="button-secondary" disabled={disabled || !unsaved} onClick={() => { revertSiteDraft('saved'); setNotice('Last saved website settings restored to draft. You can undo this.'); }}>Revert to saved settings</button>
      <button type="button" className="button-secondary" disabled={disabled || JSON.stringify(settings) === JSON.stringify(state.site.published)} onClick={() => { revertSiteDraft('published'); setNotice('Published website settings restored to draft. You can undo this.'); }}>Revert to published settings</button>
    </div></details>
    <details open={!standalone}><summary>Main navigation</summary><MenuFields name="Main navigation" links={settings.navigation} disabled={disabled} listId={listId} pages={pageOptions} update={navigation => patch({ navigation })} /></details>
    <details><summary>Footer links</summary><MenuFields name="Footer" links={settings.footerLinks} disabled={disabled} listId={listId} pages={pageOptions} update={footerLinks => patch({ footerLinks })} /></details>

    {!!destinationErrors.length && <div className="editor-validation"><strong>Before publishing navigation</strong><ul>{destinationErrors.map((error, index) => <li key={index}>{error}</li>)}</ul><p>You can save this draft now and publish the linked pages first.</p></div>}
    {!!errors.length && <div className="editor-validation" role="status"><strong>Before saving</strong><ul>{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}

  </Container>;
}
