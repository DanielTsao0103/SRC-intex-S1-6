import { useEffect, useRef, useState } from 'react';
import { CanvasPath } from './CanvasPath';
import type { ElementMotion, MotionPath, MotionPoint } from './model';
import { createPathAnimation } from './motionPath';
import './pathControls.css';

/** Resolve the effective motion for each selected layer, including template defaults. */
export interface MotionTarget {
  node: HTMLElement;
  motion: ElementMotion;
}

interface Props {
  path?: MotionPath | false;
  defaultPath?: MotionPath;
  change: (path?: MotionPath | false) => void;
  target: () => HTMLElement | null | undefined;
  targets: (phase: keyof ElementMotion) => MotionTarget[];
  showCanvas: () => void;
  showInspector?: () => void;
}

const initial: MotionPath = {
  trigger: 'scroll', unit: 'px', start: 85, end: 45, duration: 600, delay: 0, easing: 'linear',
  from: { x: 0, y: 64, opacity: 100 }, to: { x: 0, y: 0, opacity: 100 },
};

interface FieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  commit: (value: number) => void;
}
const bounded = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(value)));

function Field({ label, value, min, max, commit }: FieldProps) {
  const [draft, setDraft] = useState<string>();
  return <input type="number" aria-label={label} min={min} max={max} value={draft ?? value}
    onChange={(e) => setDraft(e.target.value)}
    onBlur={() => {
      const next = bounded(Number(draft), min, max);
      if (draft && Number.isFinite(next) && next !== value) commit(next);
      setDraft(undefined);
    }}
    onKeyDown={(e) => {
      if (e.key === 'Escape') setDraft(undefined);
      if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); }
    }}
  />;
}

function convertUnits(path: MotionPath, unit: MotionPath['unit'], node?: HTMLElement | null): MotionPath {
  const bound = unit === 'px' ? 2000 : 300;
  function convert(n: number, size: number) {
    return bounded(unit === '%' ? n * 100 / size : n * size / 100, -bound, bound);
  }
  function point(p: MotionPoint) {
    return { ...p, x: convert(p.x, node?.offsetWidth || 100), y: convert(p.y, node?.offsetHeight || 100) };
  }
  return { ...path, unit, from: point(path.from), to: point(path.to) };
}

export function PathControls({ path: override, defaultPath, change, target, targets, showCanvas, showInspector }: Props) {
  const path = override ?? defaultPath;
  const [canvas, setCanvas] = useState<HTMLElement>();
  const [scrub, setScrub] = useState<number>();
  const [note, setNote] = useState('');
  const cancel = useRef<() => void>(() => {});
  const active = useRef<Animation[]>([]);
  const identity = JSON.stringify(path);
  useEffect(() => {
    cancel.current();
    setScrub(undefined);
    setNote('');
    if (!identity || identity === 'false') setCanvas(undefined);
    return () => cancel.current();
  }, [identity]);

  function seek(progress: number) {
    // Each path has its own duration. Scrub the same fraction of every timeline.
    for (const animation of active.current) {
      animation.currentTime = Number(animation.effect?.getTiming().duration) * progress / 100;
    }
  }

  function stopPreview() {
    cancel.current();
    setScrub(undefined);
  }
  function close() {
    setCanvas(undefined);
    showInspector?.();
  }
  function edit() {
    stopPreview();
    const node = target();
    if (!node || !node.isConnected) return;
    showCanvas();
    setCanvas(node);
  }
  function preview(progress?: number) {
    const node = target();
    if (!node || !path) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      setNote('Your device has Reduce Motion on. The page stays still.');
      return;
    }
    setCanvas(undefined);
    setNote('');
    if (progress === undefined || scrub === undefined || !active.current.length) {
      stopPreview();
      if (progress === undefined) showCanvas();
      const doc = node.ownerDocument;
      let cancelled = false;
      const frame = requestAnimationFrame(() => {
        if (!node.isConnected) return;
        if (progress === undefined) node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
        doc.body.dataset.playingMotion = 'true';
        active.current = targets('path').flatMap(({ node: item, motion }) =>
          motion.path && !item.closest('.visually-hidden')
            ? [createPathAnimation(item, motion.path, progress !== undefined)]
            : [],
        );
        if (progress === undefined) {
          active.current.forEach((a) => a.play());
          void Promise.allSettled(active.current.map((a) => a.finished)).then(() => {
            if (!cancelled) stopPreview();
          });
        } else seek(progress);
      });
      const outside = (e: Event) => {
        if (e.type === 'keydown' && (e as KeyboardEvent).key !== 'Escape' && progress !== undefined) return;
        if (e.type === 'pointerdown' && (e.target as Element).closest('.path-scrub,.path-stop')) return;
        stopPreview();
      };
      for (const source of [document, doc]) {
        source.addEventListener('pointerdown', outside, true);
        source.addEventListener('keydown', outside, true);
      }
      media.addEventListener('change', stopPreview);
      cancel.current = () => {
        cancelled = true;
        cancelAnimationFrame(frame);
        active.current.forEach((a) => a.cancel());
        active.current = [];
        delete doc.body.dataset.playingMotion;
        for (const source of [document, doc]) {
          source.removeEventListener('pointerdown', outside, true);
          source.removeEventListener('keydown', outside, true);
        }
        media.removeEventListener('change', stopPreview);
        cancel.current = () => {};
      };
    } else seek(progress);
    setScrub(progress);
  }

  const limit = path && path.unit === '%' ? 300 : 2000;
  const scroll = path && path.trigger === 'scroll';
  return (
    <div className="path-controls">
      <label className="editor-field">
        Move
        <select aria-label="Movement trigger" value={path ? path.trigger : ''}
          onChange={(e) => {
            const trigger = e.target.value as MotionPath['trigger'] | '';
            if (!trigger) return change(defaultPath ? false : undefined);
            change({ ...(path || defaultPath || initial), trigger });
          }}>
          <option value="">No path</option>
          <option value="load">On page load</option>
          <option value="enter">On first appearance</option>
          <option value="threshold">At a scroll threshold</option>
          <option value="scroll">While scrolling</option>
        </select>
      </label>
      {path ? (
        <>
          {(scroll || path.trigger === 'threshold') && (
            <>
              <div className="geometry-grid path-timing">
                <label>Start line (%)
                  <Field label="Start line (%)" min={1} max={100} value={path.start}
                    commit={(start) => change({ ...path, start, end: Math.min(start - 1, path.end) })} />
                </label>
                {scroll && <label>End line (%)
                  <Field label="End line (%)" min={0} max={path.start - 1} value={path.end}
                    commit={(end) => change({ ...path, end })} />
                </label>}
              </div>
              <p className="editor-hint">{defaultPath ? 'Row' : 'Element'} center, measured from the top of the screen.{scroll && ' Scroll back to reverse.'}</p>
            </>
          )}
          {!scroll && (
            <div className="geometry-grid path-timing">
              <label>Duration (ms)<Field label="Duration (ms)" value={path.duration} min={100} max={5000}
                commit={(duration) => change({ ...path, duration })} /></label>
              <label>Delay (ms)<Field label="Delay (ms)" value={path.delay} min={0} max={3000}
                commit={(delay) => change({ ...path, delay })} /></label>
            </div>
          )}
          <div className="path-options">
            <label className="editor-field">Easing
              <select value={path.easing} onChange={(e) => change({ ...path, easing: e.target.value as MotionPath['easing'] })}>
                <option value="linear">Linear</option>
                <option value="ease-out">Ease out</option>
                <option value="ease-in-out">Ease in and out</option>
              </select>
            </label>
            <label className="editor-field">Units
              <select value={path.unit} onChange={(e) => change(convertUnits(path, e.target.value as MotionPath['unit'], target()))}>
                <option value="px">px</option><option value="%">%</option>
              </select>
            </label>
          </div>
          <div className="path-points">
            <span /><span>X</span><span>Y</span><span>Opacity</span>
            {(['from', 'to'] as const).map((key) => {
              const name = key === 'from' ? 'Start' : 'End';
              return <div key={key}>
                <span>{name}</span>
                {(['x', 'y', 'opacity'] as const).map((axis) => {
                  const opacity = axis === 'opacity';
                  return <Field key={axis} label={name + ' ' + (opacity ? 'opacity (%)' : axis.toUpperCase())}
                    min={opacity ? 0 : -limit} max={opacity ? 100 : limit} value={path[key][axis]}
                    commit={(n) => change({ ...path, [key]: { ...path[key], [axis]: n } })} />;
                })}
              </div>;
            })}
          </div>
          <p className="editor-hint">Offsets from the resting position{path.unit === '%' ? ', relative to width and height' : ''}. Opacity is a percentage.</p>
          {defaultPath && <p className="editor-hint">At 900 px and below, the Mission columns stack and stay in place.</p>}
          <button type="button" className="button-secondary path-edit" aria-pressed={!!canvas}
            onClick={canvas ? close : edit}>{canvas ? 'Finish editing points' : 'Edit points on canvas'}</button>
          {canvas && <CanvasPath node={canvas} path={path} change={change} close={close} />}
          <label className="path-scrub">Preview <span>{scrub === undefined ? 'At rest' : scrub + '%'}</span>
            <input type="range" min="0" max="100" aria-label="Path progress" value={scrub ?? 0}
              onChange={(e) => preview(Number(e.target.value))} />
          </label>
          <div className="motion-actions">
            <button type="button" onClick={() => preview()}>Play path</button>
            {scrub !== undefined && <button type="button" className="button-secondary path-stop" onClick={stopPreview}>Stop</button>}
            <button type="button" className="button-secondary" onClick={() => change(defaultPath ? false : undefined)}>Remove</button>
          </div>
          {note && <p className="editor-hint" role="status">{note}</p>}
        </>
      ) : <p className="editor-hint">Choose when to move, then drag the start and end points on the canvas.</p>}
      {defaultPath && override !== undefined && (
        <button type="button" className="button-secondary path-edit" onClick={() => change()}>Restore Mission path</button>
      )}
    </div>
  );
}
