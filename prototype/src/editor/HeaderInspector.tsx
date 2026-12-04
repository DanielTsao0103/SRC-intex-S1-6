import { useState } from 'react';
import { headerLabels } from './HeaderActions';
import { safeHref, type Breakpoint, type EditorPage, type HeaderKey, type HeaderOrder,
  type PageHeader, type SiteSettings } from './model';

interface MoveProps {
  targets: EditorPage[];
  disabled: boolean;
  move: (page: string, section: string, text: string, href: string) => void;
}

export function MoveLink({ targets, disabled, move, text, href }: MoveProps & { text:string; href:string }) {
  const [page, setPage] = useState('');
  const [section, setSection] = useState('');
  const target = targets.find(row => row.id === page);
  const sections = target?.draft.sections.filter(row => !row.hidden && !['accountability','evidence'].includes(row.slot)) ?? [];
  const destination = sections.find(s => s.id === section) ?? sections[0];
  return <details className="editor-media">
    <summary>Move to another page</summary>
    <label className="editor-field">Destination page
      <select value={page} onChange={e => { setPage(e.target.value); setSection(''); }}>
        <option value="">Choose a page</option>
        {targets.map(row => <option key={row.id} value={row.id}>{row.draft.meta?.label}</option>)}
      </select>
    </label>
    {target && <label className="editor-field">Destination section
      <select value={destination?.id ?? ''} onChange={e => setSection(e.target.value)}>
        {sections.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
      </select>
    </label>}
    <p className="editor-hint">The button goes at the end of that section. Save and publish each page separately. Undo works on each page.</p>
    <button type="button" className="button-secondary"
      disabled={disabled || !destination || !safeHref(href) || !text.trim()}
      onClick={() => move(page, destination.id, text, href)}>Move button</button>
  </details>;
}

export function HeaderInspector({ selected, header, settings, breakpoint, select, change, close, ...move }: MoveProps & {
  selected: HeaderKey; header?: PageHeader; settings: SiteSettings; breakpoint: Breakpoint;
  select: (key: HeaderKey) => void; change: (header?: PageHeader) => void; close: () => void;
}) {
  const item = header?.[selected];
  const { text, href } = { ...headerLabels(settings)[selected], ...item };
  const set = (patch: {text?:string;href?:string;hidden?:true}) =>
    change({ ...header, [selected]: { ...item, ...patch } });
  const order = header?.layout?.[breakpoint];
  const arrange = (value: HeaderOrder | '') => {
    const layout = { ...header?.layout };
    if (value) layout[breakpoint] = value;
    else delete layout[breakpoint];
    change({ ...header, layout });
  };
  return <>
    <div className="inspector-heading"><h2 tabIndex={-1}>Page header</h2>
      <button className="button-secondary" onClick={close}>Section</button>
    </div>
    <fieldset className="header-controls" disabled={move.disabled}>
      <label className="editor-field">Header button
        <select value={selected} onChange={e => select(e.target.value as HeaderKey)}>
          <option value="login">Login</option><option value="work">Work With Us</option>
        </select>
      </label>
      <label className="editor-field">Arrangement · {breakpoint}
        <select value={order ?? ''} onChange={e => arrange(e.target.value as HeaderOrder | '')}>
          <option value="">{breakpoint === 'desktop' ? 'Original layout' : 'Use larger screen layout'}</option>
          <option value="row">Side by side, login first</option>
          <option value="row-reverse">Side by side, login last</option>
          <option value="column">Stacked, login above</option>
          <option value="column-reverse">Stacked, login below</option>
        </select>
      </label>
      <p className="editor-hint">Drag left or right to put buttons side by side. Drag up or down to stack them. Changes apply to every page once Home is published.</p>
      {item?.hidden ? <button className="button-secondary" onClick={() => set({hidden:undefined})}>Restore button</button> : <>
        <label className="editor-field">Element text
          <input maxLength={40} value={text} aria-invalid={!text.trim()} onChange={e => set({text:e.target.value})} />
        </label>
        <label className="editor-field">Link destination
          <input list="editor-page-links" value={href} aria-invalid={!safeHref(href)} onChange={e => set({href:e.target.value})} />
          <small>Choose a page or enter an https:// link.</small>
        </label>
        <MoveLink key={selected} {...move} text={text} href={href}/>
      </>}
      <button className="button-secondary" disabled={!header} onClick={() => change(undefined)}>Reset page header</button>
      <a className="editor-site-link" href="#/admin/settings?task=website">Edit shared navigation and footer</a>
    </fieldset>
  </>;
}
