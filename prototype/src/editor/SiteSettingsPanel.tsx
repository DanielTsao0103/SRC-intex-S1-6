import { editorMessage, hostedEditor, sendSettings, useWorkspace } from './hosted';
import { useDraftWarning } from './useDraftWarning';
import { useId, useState } from 'react';
import { useDemoState } from '../demo/state';
import { changeSite, publishSite, saveSite, travelSite, revertSiteDraft, siteDestinationErrors } from './actions';
import { validateSite, type SiteSettings } from './model';

type MenuLink = SiteSettings['navigation'][number];
type PageOption = { href: string; label: string; status: string };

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
  return <SiteSettingsPanel readOnly={false} standalone />;
}

/** Shared site settings use the same explicit draft/save/publish workflow as pages. */
export function SiteSettingsPanel({ readOnly, standalone = false }: { readOnly: boolean; standalone?: boolean }) {
  const state = useDemoState();
  const [notice, setNotice] = useState('');
  const listId = useId();
  const settings = state.site.draft;
  const [busy, setBusy] = useState(false);
  const disabled = readOnly || state.role === 'Viewer' || busy;
  async function persist(publish: boolean) {
    setBusy(true);
    setNotice(publish ? 'Publishing website settings…' : 'Saving website settings…');
    try {
      await sendSettings(state.site, publish);
      setNotice(publish ? 'Website settings published.' : 'Website settings saved privately. Publish when ready.');
    } catch (error) {
      setNotice(editorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  const errors = validateSite(settings);
  const destinationErrors = siteDestinationErrors(settings);
  const unsaved = JSON.stringify(settings) !== JSON.stringify(state.site.saved);
  useDraftWarning(hostedEditor && unsaved);
  const unpublished = JSON.stringify(state.site.saved) !== JSON.stringify(state.site.published);
  const pageOptions: PageOption[] = Object.values(state.editor).filter(page => !page.draft.meta?.archived).map(page => ({ href: `#${page.draft.meta!.slug}`, label: page.draft.meta!.label, status: (state.site.destinations?.includes(page.draft.meta!.slug) ??
    (page.publishedRevision > 0 && !page.published.meta?.archived && page.published.meta?.slug === page.draft.meta?.slug)) ? 'Published' : 'Draft' }));
  const patch = (value: Partial<SiteSettings>): void => { if (!disabled) { changeSite(value); setNotice('Website settings changed in draft. Save when ready.'); } };
  const Container = standalone ? 'section' : 'details';
  const saveState = unsaved ? 'Unsaved changes' : unpublished ? 'Ready to publish' : 'Up to date';
  return <Container className="editor-history site-settings-panel" {...(standalone ? {} : { open: true })}>
    {standalone ? <p className="settings-save-state">{saveState}</p> : <summary>Website settings <span>{saveState}</span></summary>}
    <p className="editor-hint">Change the shared header and footer across public pages. Page content is edited on the canvas.</p>
    {(readOnly || state.role === 'Viewer') && <p className="editor-hint">Viewer mode: you can inspect settings, but cannot change them.</p>}
    <datalist id={listId}>
      {pageOptions.map(page => <option key={page.href} value={page.href}>{page.label} · {page.status}</option>)}
      <option value="#/about">About SR&amp;C</option><option value="#/contact">Contact</option><option value="#/impact">Accountability</option>
      <option value="#/inquiry?type=donor">Donor inquiry (form)</option><option value="#/inquiry?type=volunteer%2Fmentor">Volunteer inquiry (form)</option>
    </datalist>
    <details open={standalone}><summary>Name and message</summary>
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
      <button type="button" disabled={disabled || errors.length > 0 || !unsaved} onClick={() => hostedEditor ? void persist(false) : setNotice(saveSite() ? 'Website settings saved. Publish to apply them to the local website.' : 'Settings could not be saved. Check the fields above.')}>Save website settings</button>
      <button type="button" className="button-secondary" disabled={disabled || errors.length > 0 || destinationErrors.length > 0 || unsaved || !unpublished} onClick={() => hostedEditor ? void persist(true) : setNotice(publishSite() ? 'Website settings published to this local demo.' : 'Save your changes before publishing.')}>Publish website settings</button>
    </div>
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

    <p className="editor-hint" role="status">{notice || (unsaved ? 'Save changes before publishing.' : unpublished ? 'Saved settings are ready to publish.' : hostedEditor ? 'Save a private draft before publishing to visitors.' : 'Changes stay in this session; Reset or reload clears them.')}</p>
  </Container>;
}
