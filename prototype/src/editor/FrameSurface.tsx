import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import type { useMarquee } from './useMarquee';
import type { EditingPreview } from './PageComposer';
import { readElement, type useCanvasTransform } from './CanvasTransform';

export const FrameContext = createContext<HTMLIFrameElement | null>(null);

// Navigate from the host document. In WebKit a synthetic click inside the
// sandbox can be ignored even when the mark is visible and correctly targeted.
export function openSharedPicture(target: Element | null): boolean {
  const slot = target?.closest<HTMLElement>('[data-site-picture]')?.dataset.sitePicture;
  if (!slot || import.meta.env?.VITE_WEBSITE_API !== 'true') return false;
  window.location.hash = '/admin/settings?task=website&media=' + encodeURIComponent(slot);
  return true;
}

/** Some browsers also silence the parent app's React listeners inside a
 * sandboxed preview. Keep the sandbox and use controls in the host document. */
export function needsHostInput(doc: Document): boolean {
  const node = doc.createElement('span');
  let received = false;
  node.addEventListener(
    'preview-ready',
    () => {
      received = true;
    },
    { once: true },
  );
  node.dispatchEvent(new Event('preview-ready'));
  return !received;
}

type Transform = ReturnType<typeof useCanvasTransform>;

export function FrameSurface({ editing, transform, marquee }: { editing: EditingPreview; transform: Transform; marquee: ReturnType<typeof useMarquee> }) {
  const frame = useContext(FrameContext);
  const area = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const doc = frame?.contentDocument,
    view = doc?.defaultView;
  const scale = () => (frame ? frame.getBoundingClientRect().width / Math.max(1, frame.offsetWidth) : 1);
  useLayoutEffect(() => {
    const region = area.current,
      spacer = content.current;
    if (!region || !spacer || !doc || !view || !frame) return;
    function sync() {
      if (!region || !spacer || !doc || !view) return;
      spacer.style.height = Math.ceil(doc.documentElement.scrollHeight * scale()) + 'px';
      // WebKit rounds the scaled scroll position. Feeding that fraction back
      // through onScroll on every edit slowly moves the artwork under the pointer.
      const top = view.scrollY * scale();
      if (Math.abs(region.scrollTop - top) >= 1) region.scrollTop = Math.round(top);
    }
    sync();
    const resize = new ResizeObserver(sync);
    resize.observe(doc.body);
    resize.observe(region);
    // Choosing a layer can scroll the iframe independently of the input surface.
    view.addEventListener('scroll', sync);
    return () => {
      view.removeEventListener('scroll', sync);
      resize.disconnect();
    };
  }, [doc, view, frame, editing.selected, editing.page, editing.document, editing.inspect]);
  if (!frame?.parentElement || !doc || !view) return null;
  function hit(event: MouseEvent) {
    const rect = event.currentTarget.getBoundingClientRect();
    return doc?.elementFromPoint((event.clientX - rect.left) / scale(), (event.clientY - rect.top) / scale());
  }
  function down(event: PointerEvent) {
    if (!editing.inspect) return;
    const node = hit(event);
    if (marquee.start(event, node) || event.shiftKey || event.pointerType === 'touch') return;
    const handle = node?.closest<HTMLElement>('.canvas-transform button');
    if (handle && editing.element) {
      const selected = doc?.querySelector<HTMLElement>(
        `[data-section-id="${editing.selected}"] [data-edit-id="${editing.element}"]`,
      );
      const edge = Array.from(handle.classList)
        .find((c) => c.startsWith('handle-'))
        ?.slice(7);
      if (selected) transform.begin(event, editing.selected, selected, edge ? 'resize' : 'move', edge);
      return;
    }
    const el = node?.closest<HTMLElement>('[data-edit-id]');
    const section = el?.closest<HTMLElement>('[data-section-id]')?.dataset.sectionId;
    if (el && section && el.dataset.editKind !== 'image') transform.begin(event, section, el, 'move');
  }
  function choose(event: MouseEvent) {
    if (marquee.consumeClick() || transform.consumeClick()) return;
    const node = hit(event);
    if (editing.inspect && openSharedPicture(node ?? null)) return;
    const section = node?.closest<HTMLElement>('[data-section-id]')?.dataset.sectionId;
    const element = node?.closest<HTMLElement>('[data-edit-id]');
    const details = node?.closest('summary')?.closest('details');
    if (details && (!editing.inspect || !element)) {
      details.open = !details.open;
      return;
    }
    if (!editing.inspect || !section) return;
    if (!element) {
      editing.select(section);
      return;
    }
    const value = readElement(element);
    if (event.shiftKey) editing.toggleElement?.(section, value);
    else if (event.type === 'dblclick') editing.editText?.(section, value);
    else editing.selectElement?.(section, value);
  }
  return createPortal(
    <div
      className="canvas-input"
      data-box-select={editing.inspect && editing.marquee || undefined}
      ref={area}
      aria-hidden="true"
      onScroll={(e) => {
        const factor = scale();
        if (factor && Math.abs(e.currentTarget.scrollTop - view.scrollY * factor) >= 1) {
          view.scrollTo({ top: e.currentTarget.scrollTop / factor, behavior: 'instant' });
        }
        transform.refresh();
      }}
      onPointerDown={down}
      onClick={choose}
      onDoubleClick={choose}
    >
      <div ref={content} />
    </div>,
    frame.parentElement,
  );
}
