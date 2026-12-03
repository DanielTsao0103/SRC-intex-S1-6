import { useEffect, useRef, useState } from 'react';
import { playMotion } from './elementMotion';
import type { ElementMotion, MotionEffect, MotionPath, MotionStep } from './model';
import { PathControls, type MotionTarget } from './PathControls';

const effects: Record<MotionEffect, string> = {
  fade: 'Fade',
  up: 'Slide up',
  down: 'Slide down',
  left: 'Slide left',
  right: 'Slide right',
  zoom: 'Zoom',
};
type Phase = 'enter' | 'exit';
type Timing = 'duration' | 'delay' | 'distance';
const fields = {
  duration: ['Duration (ms)', 100, 1200],
  delay: ['Delay (ms)', 0, 1000],
  distance: ['Distance (px)', 4, 120],
} as const;
const slides = (effect: MotionEffect) => effect !== 'fade' && effect !== 'zoom';

interface Props {
  motion?: ElementMotion;
  disabled: boolean;
  direct: boolean;
  change: (value?: ElementMotion, phase?: keyof ElementMotion) => void;
  defaultPath?: MotionPath;
  targets: (phase: keyof ElementMotion) => MotionTarget[];
  showInspector?: () => void;
  editText?: () => void;
  target: () => HTMLElement | null | undefined;
  showCanvas: () => void;
}

/** Keep partial input out of the draft and commit one Undo entry on blur. */
function NumberField({ name, value, commit }: { name: Timing; value: number; commit: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [label, min, max] = fields[name];
  return (
    <label>
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={draft ?? value}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setDraft(null);
          if (event.key === 'Enter') {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
        onBlur={() => {
          if (draft) {
            const next = Math.min(max, Math.max(min, Math.round(Number(draft))));
            if (next !== value) commit(next);
          }
          setDraft(null);
        }}
      />
    </label>
  );
}

export function MotionInspector({ motion, disabled, direct, change, target, targets, showCanvas, showInspector, editText, defaultPath }: Props) {
  const path = motion?.path ?? defaultPath;
  const [pathTab, setPathTab] = useState(!!path);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDetailsElement>(null);
  function revealPath() {
    stop.current();
    setPathTab(true);
    setOpen(true);
    if (panel.current) panel.current.open = true;
    // Scroll only the inspector. The selected item must stay under the pointer.
    requestAnimationFrame(() => {
      const sheet = panel.current?.closest('.editor-inspector');
      if (sheet && panel.current) {
        const header = sheet.querySelector('.inspector-heading');
        sheet.scrollTop += panel.current.getBoundingClientRect().top - sheet.getBoundingClientRect().top
          - (header?.getBoundingClientRect().height ?? 0);
      }
    });
  }
  const [phase, setPhase] = useState<Phase>(motion?.exit && !motion.enter ? 'exit' : 'enter');
  const step = motion?.[phase];
  const [note, setNote] = useState('');
  const stop = useRef<() => void>(() => {});
  useEffect(() => {
    setNote('');
    return () => stop.current();
  }, [phase, motion, disabled, pathTab]);

  function update(next?: MotionStep) {
    const result = { ...motion };
    if (next) result[phase] = next;
    else delete result[phase];
    change(Object.keys(result).length ? result : undefined, phase);
  }
  function updatePath(next?: MotionPath | false) {
    const result = { ...motion };
    if (next === undefined) delete result.path;
    else result.path = next;
    change(Object.keys(result).length ? result : undefined, 'path');
  }
  function choose(effect: MotionEffect | '') {
    if (!effect) return update();
    update({
      effect,
      duration: step?.duration ?? (phase === 'enter' ? 450 : 250),
      delay: step?.delay ?? 0,
      ...(slides(effect) ? { distance: step?.distance ?? 24 } : {}),
    });
  }
  function replay() {
    stop.current();
    const node = target();
    const view = node?.ownerDocument.defaultView;
    if (!node || !view || !step) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) {
      setNote('Your device has Reduce Motion on. The page stays still.');
      return;
    }
    if (node.closest('.visually-hidden')) {
      setNote('This text is only available to screen readers.');
      return;
    }
    setNote('');
    showCanvas();
    // The phone inspector and canvas share a pane. Wait for the canvas to become visible.
    const frame = requestAnimationFrame(() => {
      if (!node.isConnected) return;
      node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      const animations = targets(phase)
        .map(({ node: item, motion }) => {
          const effect = motion[phase];
          if (effect && !item.closest('.visually-hidden')) return playMotion(item, phase, effect);
        })
        .filter((a): a is Animation => !!a);
      if (!animations.length) return;
      const doc = node.ownerDocument;
      doc.body.dataset.playingMotion = 'true';
      // A sandboxed WebKit iframe can play an animation but suppress its finish event.
      // Its finished promise still settles. Ignore a late cleanup after the next replay.
      let active = true;
      const cancel = () => {
        if (!active) return;
        active = false;
        for (const a of animations) if (a.playState !== 'finished') a.cancel();
        delete doc.body.dataset.playingMotion;
        for (const source of [document, doc]) {
          source.removeEventListener('pointerdown', cancel, true);
          source.removeEventListener('keydown', cancel, true);
        }
        preference.removeEventListener('change', cancel);
      };
      for (const source of [document, doc]) {
        source.addEventListener('pointerdown', cancel, true);
        source.addEventListener('keydown', cancel, true);
      }
      preference.addEventListener('change', cancel);
      void Promise.allSettled(animations.map((a) => a.finished)).then(cancel);
      stop.current = cancel;
    });
    stop.current = () => cancelAnimationFrame(frame);
  }

  const summary = path ? (path.trigger === 'scroll' ? 'Scroll path' : 'Motion path')
    : motion?.enter && motion.exit ? 'In + out' : motion?.enter ? 'In' : motion?.exit ? 'Out' : 'Default';
  return (
    <details ref={panel} className="inspector-fold motion-inspector" onToggle={(e) => { setOpen(e.currentTarget.open); if (!e.currentTarget.open) stop.current(); }}>
      <summary>Animation <span>{open && pathTab && !path ? 'Path' : summary}</span></summary>
      <fieldset disabled={disabled}>
        <legend className="visually-hidden">Element animation</legend>
        <div className="motion-phases" role="group" aria-label="Animation phase">
          <button type="button" aria-pressed={!pathTab && phase === 'enter'} onClick={() => { setPathTab(false); setPhase('enter'); }}>Entrance</button>
          <button type="button" aria-pressed={pathTab} onClick={() => setPathTab(true)}>Path</button>
          <button type="button" aria-pressed={!pathTab && phase === 'exit'} onClick={() => { setPathTab(false); setPhase('exit'); }}>Exit</button>
        </div>
        <PathControls path={motion?.path} defaultPath={defaultPath} change={updatePath}
          visible={open && pathTab} direct={direct && !disabled} reveal={revealPath}
          target={target} targets={targets} showCanvas={showCanvas} showInspector={showInspector} editText={editText} />
        {!pathTab && (
        <>
        <label className="editor-field">
          Effect
          <select aria-label="Effect" value={step?.effect ?? ''} onChange={(e) => choose(e.target.value as MotionEffect | '')}>
            <option value="">{phase === 'enter' ? 'Page default' : 'None'}</option>
            {Object.entries(effects).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        {step && (
          <>
            <div className="geometry-grid" key={phase}>
              {(Object.keys(fields) as Timing[]).map((name) =>
                name === 'distance' && !slides(step.effect) ? null : (
                  <NumberField key={name} name={name} value={step[name] ?? 24}
                    commit={(value) => update({ ...step, [name]: value })} />
                ),
              )}
            </div>
            <div className="motion-actions">
              <button type="button" onClick={replay}>Play {phase === 'enter' ? 'entrance' : 'exit'}</button>
              <button className="button-secondary" type="button" onClick={() => update()}>Remove</button>
            </div>
          </>
        )}
        <p className="editor-hint" role="status">
          {note || (phase === 'enter'
            ? 'Plays as the element comes into view.'
            : 'Plays as you scroll past the element. Preview returns it to its place.')}
        </p>
        </>
        )}
      </fieldset>
    </details>
  );
}
