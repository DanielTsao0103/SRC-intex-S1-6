import { useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { readElement } from './CanvasTransform';
import type { EditingPreview } from './PageComposer';
import { independent } from './layerSelection';

/** Both native iframe input and WebKit's host overlay use unscaled frame pixels.
 * Keep the transient rectangle out of React history and commit only the selection. */
export function useMarquee(editing: EditingPreview | null) {
  const cancel = useRef<(() => void) | undefined>(undefined);
  const suppress = useRef(false);
  useLayoutEffect(() => () => cancel.current?.(), [editing?.inspect, editing?.document, editing?.marquee]);
  function start(event: ReactPointerEvent, hit: Element | null | undefined) {
    suppress.current = false;
    if (!editing?.inspect || !editing.selectMany || event.button !== 0 || !hit) return false;
    if (event.pointerType === 'touch' && !editing.marquee) return false;
    const section = hit.closest<HTMLElement>('[data-section-id]');
    const layer = hit.closest<HTMLElement>('[data-edit-id]');
    if (!section || hit.closest('[data-canvas-ui],.canvas-select')) return false;
    const onPhoto = layer?.dataset.editKind === 'image';
    if (!editing.marquee && !onPhoto && (layer || hit.closest('summary,button,a,input,select,textarea,video'))) return false;

    cancel.current?.();
    const select = editing.selectMany;
    const sectionId = section.dataset.sectionId!;
    const capture = event.currentTarget as HTMLElement;
    const id = event.pointerId;
    const doc = section.ownerDocument;
    const view = doc.defaultView!;
    const receiver = capture.ownerDocument.defaultView!;
    const overlay = receiver !== view ? capture.getBoundingClientRect() : null;
    const scale = overlay ? overlay.width / view.innerWidth : 1;
    if (!scale) return false;
    const x = (event.clientX - (overlay?.left ?? 0)) / scale;
    const y = (event.clientY - (overlay?.top ?? 0)) / scale;
    const pointer = doc.createElement('div');
    pointer.className = 'selection-marquee';
    pointer.setAttribute('aria-hidden', 'true');
    const additive = event.shiftKey;
    // Block native image dragging before it can cancel the pointer. A click still opens the photo.
    if (editing.marquee || onPhoto) event.preventDefault();
    view.frameElement?.closest<HTMLElement>('.editor-preview-host')?.focus({ preventScroll: true });
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = (e.clientX - event.clientX) / scale;
      const dy = (e.clientY - event.clientY) / scale;
      if (!pointer.isConnected) {
        if (Math.abs(dx) + Math.abs(dy) < 5) return;
        doc.getSelection()?.removeAllRanges();
        doc.body.append(pointer);
        try { capture.setPointerCapture(id); } catch { /* Window listeners still handle in-frame drags. */ }
      }
      e.preventDefault();
      Object.assign(pointer.style, {
        left: Math.min(x, x + dx) + 'px', top: Math.min(y, y + dy) + 'px',
        width: Math.abs(dx) + 'px', height: Math.abs(dy) + 'px',
      });
    };
    const cleanup = () => {
      suppress.current = pointer.isConnected;
      pointer.remove();
      if (capture.hasPointerCapture?.(id)) capture.releasePointerCapture(id);
      receiver.removeEventListener('pointermove', move);
      receiver.removeEventListener('pointerup', finish);
      receiver.removeEventListener('pointercancel', cleanup);
      view.removeEventListener('keydown', key, true);
      window.removeEventListener('keydown', key, true);
      receiver.removeEventListener('blur', cleanup);
      receiver.removeEventListener('resize', cleanup);
      view.removeEventListener('scroll', cleanup);
      cancel.current = undefined;
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cleanup();
      }
    };
    const finish = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      if (!pointer.isConnected) return cleanup();
      const box = pointer.getBoundingClientRect();
      const found = Array.from(section.querySelectorAll<HTMLElement>('[data-edit-id]')).filter(node => {
        if (node.dataset.editKind === 'image' || node.closest('.visually-hidden')) return false;
        const rect = node.getBoundingClientRect();
        return rect.width && rect.height && rect.right > box.left && rect.left < box.right &&
          rect.bottom > box.top && rect.top < box.bottom && view.getComputedStyle(node).visibility !== 'hidden';
      });
      cleanup();
      select(sectionId, independent(found.map(readElement)), additive);
    };
    cancel.current = cleanup;
    receiver.addEventListener('pointermove', move);
    receiver.addEventListener('pointerup', finish);
    receiver.addEventListener('pointercancel', cleanup);
    view.addEventListener('keydown', key, true);
    window.addEventListener('keydown', key, true);
    receiver.addEventListener('blur', cleanup);
    receiver.addEventListener('resize', cleanup);
    view.addEventListener('scroll', cleanup);
    return true;
  }
  return { start, consumeClick() { const result = suppress.current; suppress.current = false; return result; } };
}
