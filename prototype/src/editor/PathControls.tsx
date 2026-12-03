import { useEffect, useRef, useState } from 'react';
import { CanvasPath, type Endpoint } from './CanvasPath';
import { MotionAnchor } from './MotionAnchor';
import type { ElementMotion, MotionPath, MotionPoint } from './model';
import { createPathAnimation } from './motionPath';
import './pathControls.css';

/** Resolve the effective motion for each selected layer, including template defaults. */
export interface MotionTarget {
  node: HTMLElement;
  motion: ElementMotion;
  selected: boolean;
}

interface Props {
  visible: boolean;
  direct: boolean;
  reveal: () => void;
  path?: MotionPath | false;
  defaultPath?: MotionPath;
  change: (path?: MotionPath | false) => void;
  target: () => HTMLElement | null | undefined;
  targets: (phase: keyof ElementMotion) => MotionTarget[];
  showCanvas: () => void;
  showInspector?: () => void;
  editText?: () => void;
}

const initial: MotionPath = {
  trigger: 'scroll', unit: 'px', start: 85, end: 45, duration: 600, delay: 0, easing: 'linear',
  from: { x: 0, y: 64, opacity: 100 }, to: { x: 0, y: 0, opacity: 100 },
};

const starter: MotionPath = { ...initial, trigger: 'enter', from: { ...initial.from, y: 0 } };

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

export function PathControls({ direct, visible, reveal, path: override, defaultPath, change, target, targets, showCanvas, showInspector, editText }: Props) {
  const saved = override ?? defaultPath;
  const [origin, setOrigin] = useState<'canvas' | 'inspector'>();
  const [current, setCurrent] = useState<Endpoint>('from');
  const [draft, setDraft] = useState<MotionPath>();
  const [playing, setPlaying] = useState(false);
  const node = direct ? target() : null;
  const canvas = visible && origin && node;
  // Opening Animate is a preview. Do not dirty an unanimated page until the first edit.
  const path = saved || (canvas ? starter : undefined);
  const displayed = draft ?? path;
  useEffect(() => {
    if (!visible || !direct) {
      setOrigin(undefined);
      setDraft(undefined);
      stopPreview();
    }
  }, [visible, direct]);
  const [scrub, setScrub] = useState<number>();
  const [note, setNote] = useState('');
  const cancel = useRef<() => void>(() => {});
  const active = useRef<Animation[]>([]);
  const identity = JSON.stringify(path);
  useEffect(() => {
    cancel.current();
    setScrub(undefined);
    setNote('');
    setPlaying(false);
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
    setPlaying(false);
    setScrub(undefined);
  }
  function close() {
    stopPreview();
    setDraft(undefined);
    setOrigin(undefined);
    if (origin === 'inspector') showInspector?.();
    else if (origin === 'canvas') requestAnimationFrame(() => document.querySelector<HTMLElement>('.motion-anchor .motion-launch')?.focus({ preventScroll: true }));
  }
  function edit(source: 'canvas' | 'inspector') {
    if (!node?.isConnected) return;
    stopPreview();
    setNote('');
    setCurrent('from');
    setOrigin(source);
    reveal();
    showCanvas();
    if (source === 'inspector') requestAnimationFrame(() => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.canvas-path-pin')?.focus({ preventScroll: true }));
  }
  function preview(progress?: number) {
    const node = target();
    if (!node || !path) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      setNote('Your device has Reduce Motion on. The page stays still.');
      return;
    }
    if (!saved || (path.from.x === path.to.x && path.from.y === path.to.y && path.from.opacity === path.to.opacity)) {
      setNote('Drag Start or End first.');
      return;
    }
    setNote('');
    if (progress === undefined || scrub === undefined || !active.current.length) {
      stopPreview();
      if (progress === undefined) showCanvas();
      setPlaying(true);
      const doc = node.ownerDocument;
      let cancelled = false;
      const frame = requestAnimationFrame(() => {
        if (!node.isConnected) return;
        if (progress === undefined && !canvas) node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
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
        if (e.type === 'pointerdown' && (e.target as Element).closest('.path-scrub,.path-stop,.motion-play')) return;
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
  const endpoint = current === 'from' ? 'Start' : 'End';
  const progress = scrub ?? (canvas && current === 'to' ? 100 : 0);
  const status = scrub !== undefined ? scrub + '%' : playing ? 'Playing' : canvas ? endpoint : 'At rest';
  const launcher = node && !canvas && !playing
    ? <MotionAnchor node={node} animate={() => edit('canvas')} inspect={showInspector} editText={editText} /> : null;
  if (!visible) return launcher;
  return (
    <div className="path-controls">
      {launcher}
      <label className="editor-field">
        Move
        <select aria-label="Movement trigger" value={path ? path.trigger : ''}
          onChange={(e) => {
            const trigger = e.target.value as MotionPath['trigger'] | '';
            if (!trigger) { close(); return change(defaultPath ? false : undefined); }
            change({ ...(path || defaultPath || initial), trigger });
          }}>
          <option value="">No path</option>
          <option value="load">Page load</option>
          <option value="enter">On entry</option>
          <option value="threshold">At scroll line</option>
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
              return <div key={key} data-active={!!canvas && key === current}
                onFocus={() => { if (canvas) setCurrent(key); }}>
                <span>{name}</span>
                {(['x', 'y', 'opacity'] as const).map((axis) => {
                  const opacity = axis === 'opacity';
                  return <Field key={axis} label={name + ' ' + (opacity ? 'opacity (%)' : axis.toUpperCase())}
                    min={opacity ? 0 : -limit} max={opacity ? 100 : limit} value={(displayed || path)[key][axis]}
                    commit={(n) => change({ ...path, [key]: { ...path[key], [axis]: n } })} />;
                })}
              </div>;
            })}
          </div>
          <p className="editor-hint">Offsets from the resting position{path.unit === '%' ? ', relative to width and height' : ''}. Opacity is a percentage.</p>
          {defaultPath && <p className="editor-hint">At 900 px and below, the Mission columns stack and stay in place.</p>}
          {node?.isConnected ? (
            <button type="button" className="button-secondary path-edit" aria-pressed={!!canvas}
              onClick={canvas ? close : () => edit('inspector')}>{canvas ? 'Finish editing points' : 'Edit points on canvas'}</button>
          ) : <p className="editor-hint">Return to editing and turn off Box select to move points on the canvas.</p>}
          {canvas && <CanvasPath node={canvas} path={path} change={change} close={close} current={current}
            peers={targets('path').filter(item => item.selected && item.node !== canvas).map(item => item.node)}
            select={key => { setCurrent(key); setNote(''); }} draft={draft} preview={setDraft} playing={playing}
            play={playing ? stopPreview : () => preview()} note={note} />}
          <label className="path-scrub">Preview <span>{status}</span>
            <input type="range" min="0" max="100" aria-label="Path progress" value={progress}
              onChange={(e) => preview(Number(e.target.value))} />
          </label>
          <div className="motion-actions">
            <button type="button" onClick={() => preview()}>Play path</button>
            {scrub !== undefined && !canvas && <button type="button" className="button-secondary path-stop" onClick={stopPreview}>Stop</button>}
            {saved && <button type="button" className="button-secondary" onClick={() => { close(); change(defaultPath ? false : undefined); }}>Remove</button>}
          </div>
          {note && <p className="editor-hint" role="status">{note}</p>}
        </>
      ) : <p className="editor-hint">Choose a trigger here or select Animate on the canvas.</p>}
      {defaultPath && override !== undefined && (
        <button type="button" className="button-secondary path-edit" onClick={() => change()}>Restore Mission path</button>
      )}
    </div>
  );
}
