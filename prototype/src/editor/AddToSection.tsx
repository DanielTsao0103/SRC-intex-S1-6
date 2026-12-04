import { useEffect, useState } from 'react';
import { numberFields, historicalLabels, programLabels } from '../data/siteNumbers';
import { media, safeHref, trackerMetrics, type ElementValue } from './model';

type Kind = 'text' | 'link' | 'image' | 'box' | 'tracker';
const names: Record<Kind, string> = { text: 'Text', link: 'Button', image: 'Picture', box: 'Shape', tracker: 'Data tracker' };
const metricName = (key: string): string => (historicalLabels as Record<string, string>)[key] ?? (programLabels as Record<string, string>)[key]
  ?? (numberFields as unknown as Record<string, readonly [string]>)[key]?.[0] ?? key;
const src = (id: string) => (import.meta.env?.BASE_URL ?? '/') + 'images/' + id + '.webp';

/**
 * Adds an item on top of any section on the page. Pictures can also be dragged straight onto the page.
 * Items are placed by percentage of the section, so they keep their place at every window size.
 */
export function AddToSection({ sections, current, disabled, add }: {
  sections: { id: string; name: string }[]; current: string; disabled: boolean;
  add: (sectionId: string, value: ElementValue) => void;
}) {
  const [kind, setKind] = useState<Kind>('image');
  const [target, setTarget] = useState(current);
  const [text, setText] = useState('');
  const [href, setHref] = useState('#/contact');
  const [photo, setPhoto] = useState(media.find(item => item.id === 'group-house')?.id ?? media[0].id);
  const [metric, setMetric] = useState<string>('wash_stations');
  // Following the selected section is the natural default, and the menu can still override it.
  useEffect(() => { if (sections.some(item => item.id === current)) setTarget(current); }, [current, sections]);
  const where = sections.some(item => item.id === target) ? target : sections[0]?.id;
  function submit() {
    if (!where) return;
    if (kind === 'link' && !safeHref(href)) return;
    add(where,
      kind === 'text' ? { copy: 'text', text: text.trim() || 'New text. Double-click to edit.' }
      : kind === 'link' ? { copy: 'link', text: text.trim() || 'New button', href }
      : kind === 'image' ? { copy: 'image', image: photo, text: media.find(item => item.id === photo)?.alt ?? 'Photo' }
      : kind === 'tracker' ? { copy: 'tracker', metric, text: text.trim() || metricName(metric) }
      : { copy: 'box', text: text.trim() });
    setText('');
  }
  return (
    <details className="builder-details add-to-section" open>
      <summary>Add to the page</summary>
      <label className="editor-field">Put it on
        <select value={where} disabled={disabled} onChange={event => setTarget(event.target.value)}>
          {sections.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <div className="arrange-buttons" role="group" aria-label="What to add">
        {(Object.keys(names) as Kind[]).map(item => (
          <button key={item} type="button" aria-pressed={kind === item} disabled={disabled}
            className={kind === item ? '' : 'button-secondary'} onClick={() => setKind(item)}>{names[item]}</button>
        ))}
      </div>
      {kind === 'image' && (
        <>
          <p className="editor-hint">Drag a photo onto the page, or pick one and press Add. It lands where you drop it.</p>
          <div className="add-photo-grid" role="listbox" aria-label="SR&C photos">
            {media.map(item => (
              <button key={item.id} type="button" role="option" aria-selected={photo === item.id} disabled={disabled}
                className="add-photo" draggable={!disabled} title={item.name}
                onClick={() => setPhoto(item.id)}
                onDragStart={event => {
                  event.dataTransfer.setData('text/x-src-photo', item.id);
                  event.dataTransfer.effectAllowed = 'copy';
                  setPhoto(item.id);
                }}>
                <img src={src(item.id)} alt="" draggable={false} />
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {kind === 'tracker' && (
        <label className="editor-field">Live figure
          <select value={metric} disabled={disabled} onChange={event => setMetric(event.target.value)}>
            {trackerMetrics.map(key => <option key={key} value={key}>{metricName(key)}</option>)}
          </select>
          <small>Updates automatically from published website figures and reports. Empty figures show clearly labeled sample data.</small>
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
      <button type="button" disabled={disabled || !where} onClick={submit}>Add {kind === 'tracker' ? 'tracker' : names[kind].toLowerCase()}</button>
      <small>Approved SR&amp;C photos only. Placed by percentage, so it stays put when the window gets smaller.</small>
    </details>
  );
}
