import { useLayoutEffect, useRef } from 'react';
import type { SectionData } from './model';
import './autoElements.css';

/**
 * Makes everything on a page selectable without wrapping each piece in code.
 * After render, untagged text, photos and styled boxes inside a section get a stable
 * `auto-` id. The existing editor then moves, resizes, recolors and reshapes them,
 * and saved text, hide and layout overrides are applied here and on the public page.
 * Nothing is tagged on public pages that have no saved `auto-` overrides.
 */
const TEXT = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'LI', 'FIGCAPTION', 'BLOCKQUOTE', 'A', 'BUTTON',
  'SPAN', 'STRONG', 'EM', 'LABEL', 'DT', 'DD', 'SMALL', 'CITE', 'TIME', 'SUMMARY']);
const BLOCK = new Set(['DIV', 'SECTION', 'ARTICLE', 'FIGURE', 'ASIDE', 'LI', 'A', 'UL', 'OL', 'DL', 'HEADER', 'BLOCKQUOTE', 'DETAILS']);
const SKIP = new Set(['SCRIPT', 'STYLE', 'SVG', 'PATH', 'INPUT', 'SELECT', 'TEXTAREA', 'OPTION', 'BR', 'IFRAME', 'CANVAS',
  'FORM', 'TABLE', 'NOSCRIPT', 'DIALOG', 'TEMPLATE', 'LINK', 'META']);
const AVOID = '.canvas-select,.cms-copies,.visually-hidden,[aria-hidden="true"],[hidden],.report-dashboard,.idash,form,svg,table,dialog,[data-live]';
const MAX_BOXES = 80;

const hash = (text: string) => {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36).slice(0, 6);
};
const clean = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Direct text of a leaf. A leaf has no visible child elements besides line breaks. */
function leafText(el: HTMLElement): { nodes: Text[]; text: string } | null {
  const nodes: Text[] = [];
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === 3) nodes.push(child as Text);
    else if (child.nodeType === 1) {
      const node = child as HTMLElement;
      if (node.tagName === 'BR' || node.getAttribute('aria-hidden') === 'true' || node.matches('.visually-hidden')) continue;
      return null;
    }
  }
  const text = clean(nodes.map(node => node.nodeValue ?? '').join(' '));
  return text ? { nodes, text } : null;
}
function hasOwnText(el: HTMLElement): boolean {
  return Array.from(el.childNodes).some(node => node.nodeType === 3 && !!node.nodeValue?.trim());
}

/** Hand-registered leaf elements already own their contents. */
function covered(el: HTMLElement, root: HTMLElement): boolean {
  const owner = el.parentElement?.closest<HTMLElement>('[data-edit-id]:not([data-auto])');
  if (!owner || !root.contains(owner)) return false;
  return !owner.querySelector('[data-edit-id]:not([data-auto])');
}

export function tagElements(root: HTMLElement, overrides: SectionData['elements'], inspect: boolean) {
  const view = root.ownerDocument.defaultView;
  if (!view) return;
  const used = new Map<string, number>();
  root.querySelectorAll<HTMLElement>('[data-edit-id]').forEach(node => used.set(node.dataset.editId!, 1));
  const unique = (base: string) => {
    let n = 0, id = base;
    while (used.has(id)) id = `${base}-${++n}`;
    used.set(id, 1);
    return id;
  };
  let boxes = root.querySelectorAll('[data-auto="box"]').length;
  const label = (el: HTMLElement, text: string) => {
    if (text) el.dataset.editLabel = text.slice(0, 60);
  };
  const all = Array.from(root.querySelectorAll<HTMLElement>('*'));
  for (const el of all) {
    if (el.dataset.auto || el.dataset.editId) continue;
    if (SKIP.has(el.tagName.toUpperCase()) || el.closest(AVOID)) continue;
    if (!el.isConnected || covered(el, root)) continue;
    const tag = el.tagName.toLowerCase();
    if (el.tagName === 'IMG' || el.tagName === 'VIDEO') {
      const src = (el.getAttribute('src') || el.getAttribute('poster') || '').split('/').pop() ?? '';
      const id = unique('auto-img-' + hash(tag + src));
      el.dataset.editId = id; el.dataset.editKind = 'decoration'; el.dataset.auto = 'media';
      label(el, el.getAttribute('alt') || 'Photo');
      continue;
    }
    const leaf = TEXT.has(el.tagName) ? leafText(el) : null;
    if (leaf) {
      const id = unique('auto-t-' + hash(tag + leaf.text.slice(0, 80)));
      el.dataset.editId = id; el.dataset.editKind = 'text'; el.dataset.auto = 'text';
      el.dataset.autoOrig = leaf.nodes.map(node => node.nodeValue ?? '').join('\u0000');
      continue;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 24) continue;
    if (TEXT.has(el.tagName) && hasOwnText(el)) {
      // Mixed text and inline links: move and recolor the whole block, but leave its words alone.
      const id = unique('auto-b-' + hash(tag + clean(el.textContent ?? '').slice(0, 60)));
      el.dataset.editId = id; el.dataset.editKind = 'decoration'; el.dataset.auto = 'block';
      label(el, clean(el.textContent ?? ''));
      continue;
    }
    if (!BLOCK.has(el.tagName) || boxes >= MAX_BOXES) continue;
    const style = view.getComputedStyle(el);
    const radius = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius']
      .some(key => parseFloat((style as unknown as Record<string, string>)[key]) > 0);
    const filled = style.backgroundImage !== 'none' || !/rgba?\(\s*0,\s*0,\s*0,\s*0\)|transparent/.test(style.backgroundColor);
    const bordered = parseFloat(style.borderTopWidth) > 0 || parseFloat(style.borderBottomWidth) > 0;
    if (!radius && !filled && !bordered) continue;
    const path: string[] = [];
    for (let node: HTMLElement | null = el; node && node !== root; node = node.parentElement) {
      const siblings = Array.from(node.parentElement?.children ?? []).filter(item => item.tagName === node!.tagName);
      path.push(node.tagName[0] + siblings.indexOf(node));
    }
    const id = unique('auto-x-' + hash(tag + String(el.className).split(' ')[0] + path.join('.')));
    el.dataset.editId = id; el.dataset.editKind = 'decoration'; el.dataset.auto = 'box';
    // Full-width bands are drawn with a huge box-shadow, so they need their own fill and photo handling.
    const look = getComputedStyle(el);
    if (look.clipPath.startsWith('inset(') && look.boxShadow !== 'none') el.dataset.band = '1';
    label(el, String(el.className).split(' ')[0].replace(/[-_]+/g, ' ') || 'Box');
    boxes++;
  }
  // Apply saved text and hide state to every tagged node.
  root.querySelectorAll<HTMLElement>('[data-auto]').forEach(el => {
    const value = overrides?.[el.dataset.editId!];
    if (el.dataset.auto === 'text') {
      const original = (el.dataset.autoOrig ?? '').split('\u0000');
      const nodes = Array.from(el.childNodes).filter((node): node is Text => node.nodeType === 3);
      const wanted = value?.text;
      if (nodes.length) {
        if (wanted !== undefined) {
          // Reuse the text nodes React owns, so a later render can still update them.
          const first = nodes.findIndex(node => !!node.nodeValue?.trim());
          const target = nodes[first < 0 ? 0 : first];
          if (target.nodeValue !== wanted) target.nodeValue = wanted;
          nodes.forEach(node => { if (node !== target && node.nodeValue?.trim()) node.nodeValue = ''; });
          el.dataset.autoEdited = '1';
          el.style.whiteSpace = wanted.includes('\n') ? 'pre-line' : '';
        } else if (el.dataset.autoEdited) {
          nodes.forEach((node, index) => { node.nodeValue = original[index] ?? node.nodeValue; });
          delete el.dataset.autoEdited;
          el.style.whiteSpace = '';
        }
      }
    }
    if (value?.hidden) {
      if (inspect) { el.dataset.autoHidden = '1'; el.removeAttribute('hidden'); } else el.setAttribute('hidden', '');
    } else {
      delete el.dataset.autoHidden;
      if (el.hasAttribute('hidden') && el.dataset.auto) el.removeAttribute('hidden');
    }
  });
}

/** Runs after each render and whenever React adds nodes inside the section. */
export function AutoElements({ section, inspect }: { section: SectionData; inspect: boolean }) {
  const marker = useRef<HTMLSpanElement>(null);
  const saved = JSON.stringify(Object.entries(section.elements ?? {}).filter(([id]) => id.startsWith('auto-')));
  const active = inspect || saved !== '[]';
  useLayoutEffect(() => {
    const node = marker.current?.parentElement;
    if (!node || !active) return;
    const run = () => tagElements(node, section.elements, inspect);
    run();
    let frame = 0;
    const view = node.ownerDocument.defaultView;
    const observer = new (view as unknown as typeof globalThis).MutationObserver(() => {
      if (frame) return;
      frame = view!.requestAnimationFrame(() => { frame = 0; observer.disconnect(); run(); watch(); });
    });
    const watch = () => observer.observe(node, { childList: true, subtree: true });
    watch();
    // Images and fonts change sizes after the first pass, which can reveal more boxes.
    const later = view!.setTimeout(run, 1200);
    return () => { observer.disconnect(); view!.clearTimeout(later); if (frame) view!.cancelAnimationFrame(frame); };
  }, [active, inspect, saved, section.id]);
  return <span ref={marker} hidden data-auto-marker />;
}
