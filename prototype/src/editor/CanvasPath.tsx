import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import type { MotionPath, MotionPoint } from './model';

type Endpoint = 'from' | 'to';
interface Props {
  node: HTMLElement;
  path: MotionPath;
  change: (path: MotionPath) => void;
  close: () => void;
}

interface Box {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  scale: number;
  hostWidth: number;
  visibleTop: number;
  visibleHeight: number;
}

const limit = (value: number, bound: number) => Math.max(-bound, Math.min(bound, Math.round(value)));
const clampPin = (value: number, size: number, inset: number) => Math.max(inset, Math.min(value, size - inset));

/** Host-side controls also work when WebKit captures input above the sandboxed preview. */
export function CanvasPath({ node, path, change, close }: Props) {
  const [box, setBox] = useState<Box>();
  const [draft, setDraft] = useState<MotionPath>();
  const drag = useRef<{ id: number; key: Endpoint; x: number; y: number; box: Box } | null>(null);
  const view = node.ownerDocument.defaultView;
  const frame = view?.frameElement;
  const host = frame?.parentElement;
  const finish = useRef(close);
  finish.current = close;
  const cancel = () => {
    drag.current = null;
    setDraft(undefined);
  };
  useLayoutEffect(() => {
    if (!frame || !host || !view) return;
    const doc = node.ownerDocument;
    const viewport = host.parentElement;
    doc.body.dataset.changingPath = 'true';
    function measure() {
      if (!frame || !host || !node.isConnected || !frame.clientWidth || !host.clientWidth) return;
      const scale = frame.getBoundingClientRect().width / frame.clientWidth;
      const rect = node.getBoundingClientRect();
      // On phones the preview pane scrolls independently of the iframe. Keep Done
      // and both grab handles inside the currently visible portion of the canvas.
      const visibleTop = viewport?.scrollTop ?? 0;
      const visibleHeight = Math.min(viewport?.clientHeight ?? host.clientHeight, host.clientHeight - visibleTop);
      setBox({
        centerX: (rect.x + rect.width / 2) * scale, centerY: (rect.y + rect.height / 2) * scale,
        width: node.offsetWidth * scale, height: node.offsetHeight * scale,
        hostWidth: host.clientWidth, visibleTop, visibleHeight, scale,
      });
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      if (drag.current) cancel();
      else finish.current();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(host);
    if (viewport) resize.observe(viewport);
    viewport?.addEventListener('scroll', measure);
    resize.observe(node);
    const surface = host.querySelector('.canvas-input');
    surface?.addEventListener('scroll', measure);
    view.addEventListener('scroll', measure);
    window.addEventListener('blur', cancel);
    for (const source of [document, doc]) source.addEventListener('keydown', escape, true);
    const id = requestAnimationFrame(() => {
      node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      measure();
    });
    return () => {
      cancelAnimationFrame(id);
      delete doc.body.dataset.changingPath;
      resize.disconnect();
      viewport?.removeEventListener('scroll', measure);
      surface?.removeEventListener('scroll', measure);
      view.removeEventListener('scroll', measure);
      window.removeEventListener('blur', cancel);
      for (const source of [document, doc]) source.removeEventListener('keydown', escape, true);
    };
  }, [node, view, frame, host]);

  if (!box || !host) return null;
  const displayed = draft ?? path;
  const bound = path.unit === '%' ? 300 : 2000;
  const units = (b: Box) => path.unit === '%'
    ? { x: b.width / 100, y: b.height / 100 } : { x: b.scale, y: b.scale };
  function move(key: Endpoint, dx: number, dy: number): MotionPath {
    const point = path[key];
    return { ...path, [key]: { ...point, x: limit(point.x + dx, bound), y: limit(point.y + dy, bound) } };
  }
  function position(point: MotionPoint, frameBox: Box) {
    const unit = units(frameBox);
    return { x: frameBox.centerX + point.x * unit.x, y: frameBox.centerY + point.y * unit.y };
  }
  function next(e: PointerEvent) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const unit = units(d.box);
    return move(d.key, (e.clientX - d.x) / (unit.x || 1), (e.clientY - d.y) / (unit.y || 1));
  }
  const a = position(displayed.from, box);
  const b = position(displayed.to, box);
  const pinY = (p: typeof a, inset: number) => box.visibleTop +
    clampPin(p.y - box.visibleTop, box.visibleHeight, inset);
  const pinX = (p: typeof a) => clampPin(p.x, box.hostWidth, 34);
  const separate = Math.abs(pinX(b) - pinX(a)) < 65 && Math.abs(pinY(b, 20) - pinY(a, 20)) < 36;
  return createPortal(
    <div className="canvas-path" role="group" aria-label="Edit motion path">
      <svg width="100%" height="100%" aria-hidden="true">
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="white" strokeWidth={4} />
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1659bd" strokeWidth={2} strokeDasharray="5 4" />
      </svg>
      {(['from', 'to'] as const).map((key) => {
        const p = key === 'from' ? a : b;
        const name = key === 'from' ? 'Start' : 'End';
        const sign = key === 'from' ? -1 : 1;
        const value = displayed[key];
        const left = pinX(p);
        const top = separate ? pinY(a, 42) + sign * 18 : pinY(p, 20);
        return (
          <div className={'path-' + key} key={key}>
            <span className="canvas-path-box" style={{ left: p.x, top: p.y, width: box.width, height: box.height }} />
            <button type="button" className="canvas-path-pin" aria-label={'Move path ' + name.toLowerCase()}
              title={`${value.x}, ${value.y} ${path.unit} · Drag or use arrow keys`} style={{ left, top }}
              onPointerDown={(e) => {
                if (e.button !== 0 || drag.current) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { id: e.pointerId, key, x: e.clientX, y: e.clientY, box };
              }}
              onPointerMove={(e) => { const value = next(e); if (value) setDraft(value); }}
              onPointerCancel={cancel} onLostPointerCapture={cancel}
              onPointerUp={(e) => {
                const value = next(e);
                cancel();
                if (value && (value[key].x !== path[key].x || value[key].y !== path[key].y)) change(value);
              }}
              onKeyDown={(e) => {
                const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
                const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
                if (!dx && !dy) return;
                e.preventDefault();
                e.stopPropagation();
                const step = e.shiftKey ? 10 : 1;
                change(move(key, dx * step, dy * step));
              }}
            >{name}</button>
          </div>
        );
      })}
      <button type="button" className="canvas-path-done" style={{ top: box.visibleTop + 10 }} onClick={close}>Done</button>
    </div>, host,
  );
}
