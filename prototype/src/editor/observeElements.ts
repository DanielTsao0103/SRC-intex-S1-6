import { readElement } from './CanvasTransform';
import type { ElementSelection } from './PageComposer';

/** Track the rendered section, including late fonts and resizing within a breakpoint.
 * Observe the iframe element from its parent so sandboxed WebKit still reports width changes.
 */
export function observeElements(node: HTMLElement, publish: (elements: ElementSelection[]) => void) {
  const doc = node.ownerDocument;
  const frame = doc.defaultView?.frameElement;
  let active = true;
  let scheduled = 0;
  const measure = () => {
    scheduled = 0;
    if (active) publish(Array.from(node.querySelectorAll<HTMLElement>('[data-edit-id]'), readElement));
  };
  const schedule = () => {
    if (active && !scheduled && typeof requestAnimationFrame === 'function') {
      scheduled = requestAnimationFrame(measure);
    }
  };
  measure();
  const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
  resize?.observe(node);
  if (frame) resize?.observe(frame);
  doc.fonts?.ready.then(schedule);
  doc.fonts?.addEventListener('loadingdone', schedule);
  doc.head.addEventListener('load', schedule, true);
  // A replacement or a lazy photo can finish loading without resizing the section.
  const loaded = (event: Event) => {
    if ((event.target as HTMLElement)?.dataset?.editKind === 'image') schedule();
  };
  node.addEventListener('load', loaded, true);
  return () => {
    active = false;
    if (scheduled) cancelAnimationFrame(scheduled);
    resize?.disconnect();
    doc.fonts?.removeEventListener('loadingdone', schedule);
    doc.head.removeEventListener('load', schedule, true);
    node.removeEventListener('load', loaded, true);
  };
}
