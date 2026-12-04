import { useEffect, useState } from 'react';
import { appearance, canCombine, withAppearance, withoutMembers } from './layerSelection';
import type { ElementSelection } from './PageComposer';
import { safeHref, type ElementValue, type SectionData } from './model';
import './selectionTools.css';

interface Options {
  section: SectionData;
  selected: ElementSelection[];
  protectedContent: boolean;
  enabled: boolean;
  update: (patch: Partial<SectionData>) => void;
  choose: (items: ElementSelection[]) => void;
  notify: (message: string) => void;
  preview: () => Document | null | undefined;
}

interface Clipboard {
  items?: ElementValue[];
  style?: ElementValue;
  grouped: boolean;
}

function duplicateValue(section: SectionData, item: ElementSelection): ElementValue | undefined {
  if (!canCombine(item) || item.kind === 'decoration' || item.control) return;
  const value = section.elements?.[item.id];
  const text = (item.field ? section[item.field] : value?.text) ?? item.text;
  const href = item.field === 'button' ? section.href : item.href;
  if (!text?.trim() || text.length > 1200 || (href !== undefined && !safeHref(href))) return;
  return href
    ? { ...appearance(value), copy: 'link', text, href }
    : { ...appearance(value), copy: 'text', text };
}

/** The clipboard is scoped to this editor tab and never stores markup or media. */
export function useSelectionTools({ section, selected, protectedContent, enabled, update, choose, notify, preview }: Options) {
  const [clipboard, setClipboard] = useState<Clipboard>();
  const ids = selected.map(item => item.id);
  const grouped = !!section.groups?.some(group => group.length === ids.length && group.every(id => ids.includes(id)));
  const canRemove = ids.length > 0 && ids.every(id => section.elements?.[id]?.copy || id.startsWith('auto-'));
  const items = protectedContent ? [] : selected.map(item => duplicateValue(section, item));
  const canCopy = items.length > 0 && items.every(item => !!item);
  const style = appearance(section.elements?.[ids[0]]);
  const hasStyle = !!(style.motion || style.layout);
  const source: Clipboard = { items: canCopy ? items as ElementValue[] : undefined, style: hasStyle ? style : undefined, grouped };
  const canPaste = !!clipboard?.items && !protectedContent;
  const canApply = !!clipboard?.style && selected.length > 0 && selected.every(canCombine);

  function group(remove: boolean) {
    if (ids.length < 2 || !enabled || remove !== grouped) return;
    const others = withoutMembers(section.groups, ids);
    if (!remove) others.push(ids);
    update({ groups: others.length ? others : undefined });
    notify(remove ? 'Ungrouped. The elements stay selected.' : 'Grouped. Select any member to move the group.');
  }
  function copy() {
    if (!enabled || (!canCopy && !hasStyle)) return;
    setClipboard(source);
    notify(canCopy ? 'Copied. Paste into this section or choose another.' : 'Copied appearance and motion.');
  }
  function paste(from: Clipboard) {
    if (!enabled || protectedContent || !from.items?.length) return;
    const elements = { ...section.elements };
    if (Object.keys(elements).length + from.items.length > 100) {
      notify('This section is full. Try a different section.');
      return;
    }
    const copies = from.items.map((value, index): ElementSelection => {
      const id = 'copy-' + Date.now().toString(36) + '-' + index + '-' + Math.random().toString(36).slice(2, 8);
      elements[id] = structuredClone(value);
      return { id, text: value.text!, href: value.href, kind: 'text' };
    });
    const patch: Partial<SectionData> = { elements };
    if (from.grouped) patch.groups = [...(section.groups ?? []), copies.map(item => item.id)];
    update(patch);
    choose(copies);
    requestAnimationFrame(() => {
      preview()?.querySelector<HTMLElement>('[data-edit-id="' + copies[0].id + '"]')
        ?.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    notify('Added editable copies at the end of this section. Undo removes them.');
  }
  function pasteStyle() {
    if (!enabled || !canApply || !clipboard?.style) return;
    const elements = { ...section.elements };
    for (const id of ids) elements[id] = withAppearance(elements[id], clipboard.style);
    update({ elements });
    notify('Applied the copied appearance and motion. Undo reverses the whole change.');
  }
  function removeCopies() {
    if (!enabled || !canRemove || protectedContent) return;
    const elements = { ...section.elements };
    ids.forEach(id => {
      if (elements[id]?.copy) delete elements[id];
      else elements[id] = { ...elements[id], hidden: true };
    });
    const groups = withoutMembers(section.groups, ids);
    update({ elements: Object.keys(elements).length ? elements : undefined, groups: groups.length ? groups : undefined });
    choose([]);
    notify('Removed. Undo restores it.');
  }

  useEffect(() => {
    if (!enabled) return;
    const frame = preview()?.defaultView;
    const commands = (event: KeyboardEvent) => {
      const node = event.target as HTMLElement;
      if (event.defaultPrevented || event.altKey || event.isComposing || event.repeat ||
        !node.closest || node.closest('input,select,textarea,[contenteditable],dialog')) return;
      // Do not override browser shortcuts outside the editor's focused canvas and inspector.
      if (node.ownerDocument === document && !node.closest('.editor-preview-host,.editor-inspector,.canvas-toolbar')) return;
      const command = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      let run: (() => void) | undefined;
      if (command && key === 'g' && ids.length > 1) run = () => group(event.shiftKey);
      if (command && key === 'd' && canCopy && !event.shiftKey) run = () => paste(source);
      if (command && key === 'c' && (canCopy || hasStyle) && !event.shiftKey && !node.ownerDocument.getSelection()?.toString()) run = copy;
      if (command && key === 'v') run = event.shiftKey
        ? (canApply ? pasteStyle : undefined)
        : (canPaste ? () => paste(clipboard!) : undefined);
      if (!command && (key === 'delete' || key === 'backspace') && canRemove) run = removeCopies;
      if (run) {
        event.preventDefault();
        run();
      }
    };
    window.addEventListener('keydown', commands);
    frame?.addEventListener('keydown', commands);
    return () => {
      window.removeEventListener('keydown', commands);
      frame?.removeEventListener('keydown', commands);
    };
  });

  if (!enabled || (!selected.length && !canPaste)) return null;
  const multiple = selected.length > 1;
  const removable = canRemove && !protectedContent;
  const actions = canCopy || canPaste || hasStyle || canApply || removable;
  if (!multiple && !actions) return null;
  return (
    <div className="layer-tools">
      {multiple && (
        <div className="layer-count">
          <strong>{selected.length} {grouped ? 'grouped' : 'selected'}</strong>
          <button className="button-secondary" type="button" title={grouped ? 'Ungroup (Ctrl or ⌘ + Shift + G)' : 'Group (Ctrl or ⌘ + G)'} onClick={() => group(grouped)}>
            {grouped ? 'Ungroup' : 'Group'}
          </button>
        </div>
      )}
      {actions && <details className="layer-menu">
        <summary>{canPaste || canApply ? 'Copy & paste' : canCopy ? 'Copy & duplicate' : 'Style & motion'}</summary>
        <div className="layer-actions">
          {(canCopy || hasStyle) && <button type="button" onClick={copy}>{canCopy ? 'Copy' : 'Copy style'}</button>}
          {canCopy && <button type="button" onClick={() => paste(source)}>Duplicate selection</button>}
          {canPaste && <button type="button" onClick={() => paste(clipboard!)}>Paste</button>}
          {canApply && <button type="button" onClick={pasteStyle}>Paste style & motion</button>}
          {removable && <button type="button" onClick={removeCopies}>Delete selection</button>}
        </div>
        <p className="editor-hint">Text and links paste at the end of the section. Use Ctrl or ⌘ with C, V or D. Add Shift to V to paste style and motion only.</p>
      </details>}
    </div>
  );
}
