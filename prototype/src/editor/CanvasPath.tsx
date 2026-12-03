import { useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { anchor, useCanvasBox, type CanvasBox } from './MotionAnchor';
import type { MotionPath, MotionPoint } from './model';

export type Endpoint = 'from' | 'to';
interface Props {
  node: HTMLElement;
  peers: HTMLElement[];
  path: MotionPath;
  current: Endpoint;
  select: (point: Endpoint) => void;
  draft?: MotionPath;
  preview: (path?: MotionPath) => void;
  change: (path: MotionPath) => void;
  close: () => void;
  play: () => void;
  playing: boolean;
  note: string;
}

interface Drag {
  id: number;
  key: Endpoint;
  x: number;
  y: number;
  unitX: number;
  unitY: number;
  origin: MotionPath;
}

function units(node: HTMLElement, box: CanvasBox, path: MotionPath) {
  const fraction = path.unit === '%';
  return {
    unitX: box.scale * (fraction ? node.offsetWidth / 100 : 1),
    unitY: box.scale * (fraction ? node.offsetHeight / 100 : 1),
  };
}

function move(path: MotionPath, key: Endpoint, dx: number, dy: number): MotionPath {
  const bound = path.unit === '%' ? 300 : 2000;
  const limit = (n: number) => Math.max(-bound, Math.min(bound, Math.round(n)));
  const point = path[key];
  return { ...path, [key]: { ...point, x: limit(point.x + dx), y: limit(point.y + dy) } };
}

/** One paused effect poses the real item without changing its responsive layout.
 * The initial frame gives measurement code a stable origin. Keep faded items
 * visible for editing and leave the authored opacity untouched for playback. */
function usePose(node: HTMLElement, point: MotionPoint, unit: MotionPath['unit'], playing: boolean) {
  const pose = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    if (playing) return;
    const animation = node.animate([], { id: 'editor-pose', duration: 1, fill: 'both', composite: 'add' });
    animation.pause();
    pose.current = animation;
    return () => { animation.cancel(); pose.current = null; };
  }, [node, playing]);
  useLayoutEffect(() => {
    const animation = pose.current;
    if (!animation) return;
    (animation.effect as KeyframeEffect).setKeyframes([
      { transform: 'translate(0, 0)', filter: 'opacity(1)' },
      { transform: `translate(${point.x}${unit}, ${point.y}${unit})`, filter: `opacity(${Math.max(.4, point.opacity / 100)})` },
    ]);
    animation.currentTime = 1;
  }, [node, playing, point.x, point.y, point.opacity, unit]);
}

// Only explicitly selected peers share an edited path. Mission's other column
// participates in playback but keeps its own endpoints when edited separately.
function PeerPose({ node, point, unit }: { node: HTMLElement; point: MotionPoint; unit: MotionPath['unit'] }) {
  usePose(node, point, unit, false);
  return null;
}

export function CanvasPath({ node, peers, path, current, select, draft, preview, change, close, play, playing, note }: Props) {
  const { host, box } = useCanvasBox(node, true);
  const drag = useRef<Drag | null>(null);
  const exit = useRef(close);
  exit.current = playing ? play : close;
  const displayed = draft ?? path;
  const active = displayed[current];
  usePose(node, active, path.unit, playing);

  useLayoutEffect(() => {
    const doc = node.ownerDocument;
    doc.body.dataset.changingPath = 'true';
    function cancel() {
      drag.current = null;
      preview(undefined);
    }
    function key(event: globalThis.KeyboardEvent) {
      if (drag.current && (event.metaKey || event.ctrlKey)) cancel();
      if (event.key !== 'Escape' || (event.target as Element)?.closest?.('input,select,textarea')) return;
      event.preventDefault();
      event.stopPropagation();
      if (drag.current) cancel();
      else exit.current();
    }
    for (const source of [document, doc]) source.addEventListener('keydown', key, true);
    window.addEventListener('blur', cancel);
    return () => {
      delete doc.body.dataset.changingPath;
      for (const source of [document, doc]) source.removeEventListener('keydown', key, true);
      window.removeEventListener('blur', cancel);
    };
  }, [node, preview]);

  if (!host || !box) return null;
  const { unitX, unitY } = units(node, box, path);
  const position = (p: MotionPoint) => ({ x: box.x + p.x * unitX, y: box.y + p.y * unitY });
  const here = position(active);
  const other = position(displayed[current === 'from' ? 'to' : 'from']);
  const compact = box.hostWidth < 400;
  const width = Math.min(box.hostWidth - 10, compact ? 346 : 382);
  const visibleRight = box.left + box.hostWidth;
  // A floating bar at End can cover the entire animation. During playback
  // keep just Stop at the edge farther from the path, then restore the bar.
  const toolbar = playing
    ? {
        left: visibleRight - 6, width: 'max-content', transform: 'translateX(-100%)',
        top: (here.y + other.y) / 2 > (box.top + box.bottom) / 2
          ? box.top + 6 : Math.max(box.top + 6, box.bottom - 56),
      }
    : { ...anchor(box, here.x, here.y, width, compact ? 88 : 72), width };
  const same = here.x === other.x && here.y === other.y;
  const offscreen = here.x < box.left || here.x > visibleRight || here.y < box.top || here.y > box.bottom;
  const label = current === 'from' ? 'Start' : 'End';
  const hint = offscreen ? 'Drag ' + label + ' to bring it back' : 'Drag the element to set ' + label;

  function next(e: PointerEvent) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    return move(d.origin, d.key, (e.clientX - d.x) / (d.unitX || 1), (e.clientY - d.y) / (d.unitY || 1));
  }
  function cancel(e: PointerEvent) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    preview(undefined);
  }
  function handlers(key: Endpoint) {
    return {
      onPointerDown(e: PointerEvent<HTMLButtonElement>) {
        if (e.button !== 0 || drag.current || playing) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        // Keep the button still until click. Moving it under a finger on
        // pointerdown can send the subsequent tap through to the photo below.
        drag.current = { id: e.pointerId, key, x: e.clientX, y: e.clientY, unitX, unitY, origin: path };
      },
      onPointerMove(e: PointerEvent) {
        const value = next(e);
        if (value && (value[key].x !== path[key].x || value[key].y !== path[key].y || draft)) {
          if (current !== key) select(key);
          preview(value);
        }
      },
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
      onPointerUp(e: PointerEvent) {
        const value = next(e);
        cancel(e);
        if (value && (value[key].x !== path[key].x || value[key].y !== path[key].y)) {
          select(key);
          change(value);
        }
      },
      onKeyDown(e: KeyboardEvent) {
        const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
        const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
        if ((!dx && !dy) || drag.current || playing) return;
        e.preventDefault();
        e.stopPropagation();
        select(key);
        const step = e.shiftKey ? 10 : 1;
        change(move(path, key, dx * step, dy * step));
      },
    };
  }

  return createPortal(
    <div className="canvas-path" role="group" aria-label="Edit motion path" data-active={current}>
      {!playing && <>
        {peers.map(peer => <PeerPose key={peer.dataset.editId} node={peer} point={active} unit={path.unit} />)}
        {!same && <>
          <span className="canvas-path-ghost" style={{ left: other.x, top: other.y, width: box.width, height: box.height }} />
          <svg width="100%" height="100%" aria-hidden="true">
            <line x1={here.x} y1={here.y} x2={other.x} y2={other.y} stroke="white" strokeWidth={3} />
            <line x1={here.x} y1={here.y} x2={other.x} y2={other.y} stroke="#1753ac" strokeWidth={2} strokeDasharray="5 4" />
            <circle cx={other.x} cy={other.y} r={4} fill="white" stroke="#1753ac" strokeWidth={2} />
          </svg>
        </>}
        <button type="button" className="canvas-path-object" aria-label="Drag animation position"
          style={{ left: here.x, top: here.y, width: box.width, height: box.height }} {...handlers(current)} />
      </>}
      <div className="motion-bar" style={toolbar} data-playing={playing}>
        <div className="motion-bar-row">
          {(['from','to'] as const).map(key => {
            const name = key === 'from' ? 'Start' : 'End';
            return <button key={key} type="button" className="canvas-path-pin" aria-pressed={current === key}
              aria-label={'Move path ' + name.toLowerCase()} title="Select, drag or use the arrow keys"
              {...handlers(key)} onClick={() => select(key)}>{name}</button>;
          })}
          <select aria-label="Animate when" value={path.trigger}
            onChange={e => change({ ...path, trigger: e.target.value as MotionPath['trigger'] })}>
            <option value="load">Page load</option>
            <option value="enter">On entry</option>
            <option value="threshold">At scroll line</option>
            <option value="scroll">While scrolling</option>
          </select>
          <button type="button" className="motion-play" onClick={play}>{playing ? 'Stop' : 'Play'}</button>
          <button type="button" className="motion-done" onClick={close}>Done</button>
        </div>
        <div className="motion-readout">
          <span>{note || hint}</span>
          <span>X {active.x}{path.unit} · Y {active.y}{path.unit}</span>
        </div>
      </div>
    </div>, host,
  );
}
