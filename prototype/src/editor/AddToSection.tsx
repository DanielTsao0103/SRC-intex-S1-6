import { useState } from 'react';
import { numberFields, historicalLabels, programLabels } from '../data/siteNumbers';
import { media, safeHref, trackerMetrics, type ElementValue, type SectionData } from './model';

type Kind = 'text' | 'link' | 'image' | 'box' | 'tracker';
const names: Record<Kind, string> = { text: 'Text', link: 'Button', image: 'Picture', box: 'Shape', tracker: 'Data tracker' };
const metricName = (key: string): string => (historicalLabels as Record<string, string>)[key] ?? (programLabels as Record<string, string>)[key]
  ?? (numberFields as unknown as Record<string, readonly [string]>)[key]?.[0] ?? key;

/** Adds a new item to any existing section. It lands at the end of the section, where it can be dragged anywhere. */
export function AddToSection({ section, disabled, update, notify, select }: {
  section: SectionData; disabled: boolean;
  update: (patch: Partial<SectionData>) => void; notify: (message: string) => void;
  select: (id: string, kind: 'text' | 'decoration') => void;
}) {
  const [kind, setKind] = useState<Kind>('text');
  const [text, setText] = useState('');
  const [href, setHref] = useState('#/contact');
  const [photo, setPhoto] = useState(media.find(item => item.id === 'group-house')?.id ?? media[0].id);
  const [metric, setMetric] = useState<string>('wash_stations');
  const full = Object.keys(section.elements ?? {}).length >= 100;
  function add() {
    const id = 'copy-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
    const value: ElementValue =
      kind === 'text' ? { copy: 'text', text: text.trim() || 'New text. Double-click to edit.' }
      : kind === 'link' ? { copy: 'link', text: text.trim() || 'New button', href }
      : kind === 'image' ? { copy: 'image', image: photo, text: media.find(item => item.id === photo)?.alt ?? 'Photo' }
      : kind === 'tracker' ? { copy: 'tracker', metric, text: text.trim() || metricName(metric) }
      : { copy: 'box', text: text.trim() };
    if (kind === 'link' && !safeHref(href)) { notify('Use a page address starting with #/ or a full https:// link.'); return; }
    update({ elements: { ...section.elements, [id]: value } });
    setText('');
    notify(`${names[kind]} added at the end of this section. Drag it where you want it, then use Appearance to restyle it. Undo removes it.`);
    requestAnimationFrame(() => select(id, kind === 'image' ? 'decoration' : 'text'));
  }
  return (
    <details className="builder-details add-to-section">
      <summary>Add to this section</summary>
      <div className="arrange-buttons" role="group" aria-label="What to add">
        {(Object.keys(names) as Kind[]).map(item => (
          <button key={item} type="button" aria-pressed={kind === item} disabled={disabled}
            className={kind === item ? '' : 'button-secondary'} onClick={() => setKind(item)}>{names[item]}</button>
        ))}
      </div>
      {kind === 'tracker' && (
        <label className="editor-field">Live figure
          <select value={metric} disabled={disabled} onChange={event => setMetric(event.target.value)}>
            {trackerMetrics.map(key => <option key={key} value={key}>{metricName(key)}</option>)}
          </select>
          <small>The number updates by itself when SR&amp;C releases new field figures. Nothing is typed in by hand.</small>
        </label>
      )}
      {kind !== 'image' && kind !== 'tracker' && (
        <label className="editor-field">
          {kind === 'link' ? 'Button label' : kind === 'box' ? 'Words inside (optional)' : 'Text'}
          <textarea value={text} maxLength={300} disabled={disabled} onChange={event => setText(event.target.value)} />
        </label>
      )}
      {kind === 'link' && (
        <label className="editor-field">Where it goes
          <input value={href} disabled={disabled} onChange={event => setHref(event.target.value)} />
        </label>
      )}
      {kind === 'image' && (
        <label className="editor-field">SR&amp;C photo
          <select value={photo} disabled={disabled} onChange={event => setPhoto(event.target.value)}>
            {media.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <small>Only the approved photo library. Upload new photos from Image library.</small>
        </label>
      )}
      <button type="button" disabled={disabled || full} onClick={add}>Add {kind === 'tracker' ? 'tracker' : names[kind].toLowerCase()}</button>
      {kind === 'box' && <small>A colored shape. Pick its fill, corner radius and size below after adding.</small>}
    </details>
  );
}
