import { useLayoutEffect, useState } from 'react';
import { EditorIcon } from './EditorIcon';
import { createPortal } from 'react-dom';

export interface CanvasBox {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  hostWidth: number;
  left: number;
  top: number;
  bottom: number;
}

/** The preview has its own scroll position inside a second, scaled scroll pane. */
export function useCanvasBox(node: HTMLElement, editing = false) {
  const [box, setBox] = useState<CanvasBox>();
  const view = node.ownerDocument.defaultView;
  const frame = view?.frameElement;
  const host = frame?.parentElement;
  useLayoutEffect(() => {
    if (!view || !frame || !host) return;
    const pane = host.parentElement;
    const surface = host.querySelector('.canvas-input');
    function measure() {
      if (!frame || !host || !node.isConnected || !frame.clientWidth || !host.clientWidth) return;
      const scale = frame.getBoundingClientRect().width / frame.clientWidth;
      // Measure the resting layout even while the active point is translated.
      const pose = editing && node.getAnimations().find((a) => a.id === 'editor-pose');
      if (pose) pose.currentTime = 0;
      const rect = node.getBoundingClientRect();
      if (pose) pose.currentTime = 1;
      const top = pane?.scrollTop ?? 0;
      setBox({
        x: (rect.left + rect.width / 2) * scale,
        y: (rect.top + rect.height / 2) * scale,
        width: rect.width * scale,
        height: rect.height * scale,
        scale,
        hostWidth: Math.min(host.clientWidth, pane?.clientWidth ?? host.clientWidth),
        left: pane?.scrollLeft ?? 0,
        top,
        bottom: Math.min(host.clientHeight, top + (pane?.clientHeight ?? host.clientHeight)),
      });
    }
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    for (const item of [host, pane, node, frame]) if (item) resize?.observe(item);
    // A normal layout drag can move the selected item without resizing it.
    const changes = new MutationObserver(measure);
    changes.observe(node, { attributes: true, attributeFilter: ['style'] });
    const rules = node.closest('[data-section-id]')?.querySelector('style');
    if (rules) changes.observe(rules, { childList: true, characterData: true, subtree: true });
    const sources = [pane, surface, view];
    for (const item of sources) item?.addEventListener('scroll', measure);
    measure();
    return () => {
      changes.disconnect();
      resize?.disconnect();
      for (const item of sources) item?.removeEventListener('scroll', measure);
    };
  }, [editing, frame, host, node, view]);
  return { host, box };
}

/** Prefer the space above an item, then below it, keeping controls within reach. */
export function anchor(box: CanvasBox, x: number, y: number, width: number, height: number) {
  const above = y - box.height / 2 - height - 10;
  const below = y + box.height / 2 + 10;
  const preferred = above >= box.top + 5 || below + height > box.bottom - 5 ? above : below;
  return {
    left: Math.max(box.left + 5, Math.min(x - width / 2, box.left + box.hostWidth - width - 5)),
    top: Math.max(box.top + 5, Math.min(preferred, box.bottom - height - 5)),
  };
}

export function MotionAnchor({
  node,
  animate,
  inspect,
  editText,
}: {
  node: HTMLElement;
  animate: () => void;
  inspect?: () => void;
  editText?: () => void;
}) {
  const { host, box } = useCanvasBox(node);
  if (
    !host ||
    !box ||
    !box.width ||
    !box.height ||
    box.x + box.width / 2 < box.left ||
    box.x - box.width / 2 > box.left + box.hostWidth ||
    box.y + box.height / 2 < box.top ||
    box.y - box.height / 2 > box.bottom
  )
    return null;
  const small = window.matchMedia('(max-width: 900px)').matches;
  const inline = editText && !small;
  const position = anchor(box, box.x, box.y, inline ? 196 : 164, small ? 50 : 42);
  return createPortal(
    <div className="motion-anchor" style={position}>
      <button type="button" className="motion-edit" onClick={inline ? editText : inspect}>
        <EditorIcon name={inline ? 'edit' : 'inspect'} size={15} />
        {inline ? 'Edit text' : 'Edit'}
      </button>
      <button type="button" className="motion-launch" onClick={animate}>
        <svg
          width="15"
          height="15"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <circle cx="3" cy="12" r="2" />
          <path d="M5 12C12 12 4 4 11 4M10 1l4 3-4 3" />
        </svg>
        Animate
      </button>
    </div>,
    host,
  );
}
