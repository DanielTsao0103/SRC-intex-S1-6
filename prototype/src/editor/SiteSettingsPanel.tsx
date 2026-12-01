import { useId, useState } from 'react';
import { useDemoState } from '../demo/state';
import { changeSite, publishSite, saveSite } from './actions';
import { validateSite, type SiteSettings } from './model';

type MenuLink = SiteSettings['navigation'][number];

/** Keep each menu a small, keyboard-operable list; moving links needs no dragging. */
function MenuFields({ name, links, disabled, listId, update }: { name: string; links: MenuLink[]; disabled: boolean; listId: string; update: (links: MenuLink[]) => void }) {
  function patch(index: number, value: Partial<MenuLink>): void {
    update(links.map((link, i) => i === index ? { ...link, ...value } : link));
  }
  function move(index: number, direction: number): void {
    const next = [...links];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    update(next);
  }
  return <div>
    <p className="editor-hint">Choose a page or paste an https:// address. Page links appear to visitors after that page is published.</p>
    {links.map((link, index) => <fieldset key={index} disabled={disabled} style={{ minWidth: 0, marginBottom: 12 }}>
      <legend>{name} link {index + 1}</legend>
      <label className="editor-field">Link label<input maxLength={60} value={link.label} onChange={event => patch(index, { label: event.target.value })} /></label>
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

/** Shared site settings use the same explicit draft/save/publish workflow as pages. */
export function SiteSettingsPanel({ readOnly }: { readOnly: boolean }) {
  const state = useDemoState();
  const [notice, setNotice] = useState('');
  const listId = useId();
  const settings = state.site.draft;
  const disabled = readOnly || state.role === 'Viewer';
  const errors = validateSite(settings);
  const unsaved = JSON.stringify(settings) !== JSON.stringify(state.site.saved);
  const unpublished = JSON.stringify(state.site.saved) !== JSON.stringify(state.site.published);
  const pageOptions = Object.values(state.editor).filter(page => page.publishedRevision > 0 && !page.published.meta?.archived);
  const patch = (value: Partial<SiteSettings>): void => { if (!disabled) { changeSite(value); setNotice('Website settings changed in draft. Save when ready.'); } };
  return <details className="editor-history site-settings-panel">
    <summary>Website settings <span>{unsaved ? 'Unsaved changes' : unpublished ? 'Ready to publish' : 'Up to date'}</span></summary>
    <p className="editor-hint">Change the shared header and footer across public pages. Page content is edited on the canvas.</p>
    {disabled && <p className="editor-hint">Viewer mode: you can inspect settings, but cannot change them.</p>}
    <datalist id={listId}>
      {pageOptions.map(page => <option key={page.id} value={`#${page.published.meta?.slug || '/'}`}>{page.published.meta?.label || page.id}</option>)}
      <option value="#/get-involved">Choose donor or volunteer</option><option value="#/about">About SR&amp;C</option><option value="#/contact">Contact</option><option value="#/impact">Accountability</option>
      <option value="#/inquiry?type=donor">Donor inquiry (form)</option><option value="#/inquiry?type=volunteer%2Fmentor">Volunteer inquiry (form)</option>
    </datalist>
    <details><summary>Name and message</summary>
      <label className="editor-field">Website name<input disabled={disabled} maxLength={180} value={settings.brand} onChange={event => patch({ brand: event.target.value })} /></label>
      <label className="editor-field">Short tagline<input disabled={disabled} maxLength={180} value={settings.tagline} onChange={event => patch({ tagline: event.target.value })} /></label>
      <label className="editor-field">Footer message<textarea disabled={disabled} maxLength={180} value={settings.footer} onChange={event => patch({ footer: event.target.value })} /></label>
      <p className="editor-hint">The organization’s full name and photo credits remain attached to the website.</p>
    </details>
    <details><summary>Header button</summary>
      <label className="editor-field">Button label<input disabled={disabled} maxLength={180} value={settings.actionLabel} onChange={event => patch({ actionLabel: event.target.value })} /></label>
      <label className="editor-field">Button destination<input disabled={disabled} list={listId} maxLength={500} value={settings.actionHref} onChange={event => patch({ actionHref: event.target.value })} /></label>
    </details>
    <details><summary>Main navigation</summary><MenuFields name="Main navigation" links={settings.navigation} disabled={disabled} listId={listId} update={navigation => patch({ navigation })} /></details>
    <details><summary>Footer links</summary><MenuFields name="Footer" links={settings.footerLinks} disabled={disabled} listId={listId} update={footerLinks => patch({ footerLinks })} /></details>
    {!!errors.length && <div className="editor-validation" role="status"><strong>Before saving</strong><ul>{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
    <div className="arrange-buttons">
      <button type="button" disabled={disabled || errors.length > 0 || !unsaved} onClick={() => setNotice(saveSite() ? 'Website settings saved. Publish to apply them to the local website.' : 'Settings could not be saved. Check the fields above.')}>Save website settings</button>
      <button type="button" className="button-secondary" disabled={disabled || errors.length > 0 || unsaved || !unpublished} onClick={() => setNotice(publishSite() ? 'Website settings published to this local demo.' : 'Save your changes before publishing.')}>Publish website settings</button>
    </div>
    <p className="editor-hint" role="status">{notice || (unsaved ? 'Save changes before publishing.' : unpublished ? 'Saved settings are ready to publish.' : 'Changes stay in this session; Reset or reload clears them.')}</p>
  </details>;
}
