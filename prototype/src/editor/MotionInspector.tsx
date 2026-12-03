import { useEffect, useRef, useState } from 'react';
import { playMotion } from './elementMotion';
import type { ElementMotion, MotionEffect, MotionStep } from './model';

const effects: Record<MotionEffect, string> = {
  fade: 'Fade',
  up: 'Slide up',
  down: 'Slide down',
  left: 'Slide left',
  right: 'Slide right',
  zoom: 'Zoom',
};
type Phase = keyof ElementMotion;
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
  change: (value?: ElementMotion) => void;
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

export function MotionInspector({ motion, disabled, change, target, showCanvas }: Props) {
  const [phase, setPhase] = useState<Phase>(motion?.exit && !motion.enter ? 'exit' : 'enter');
  const step = motion?.[phase];
  const [note, setNote] = useState('');
  const stop = useRef<() => void>(() => {});
  useEffect(() => {
    setNote('');
    return () => stop.current();
  }, [phase, motion, disabled]);

  function update(next?: MotionStep) {
    const result = { ...motion };
    if (next) result[phase] = next;
    else delete result[phase];
    change(result.enter || result.exit ? result : undefined);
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
      const animation = playMotion(node, phase, step);
      if (!animation) return;
      const doc = node.ownerDocument;
      doc.body.dataset.playingMotion = 'true';
      // A sandboxed WebKit iframe can play an animation but suppress its finish event.
      // Its finished promise still settles. Ignore a late cleanup after the next replay.
      let active = true;
      const cancel = () => {
        if (!active) return;
        active = false;
        if (animation.playState !== 'finished') animation.cancel();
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
      void animation.finished.then(cancel, cancel);
      stop.current = cancel;
    });
    stop.current = () => cancelAnimationFrame(frame);
  }

  const summary = motion?.enter && motion.exit ? 'In + out' : motion?.enter ? 'In' : motion?.exit ? 'Out' : 'Default';
  return (
    <details className="inspector-fold motion-inspector" onToggle={(e) => { if (!e.currentTarget.open) stop.current(); }}>
      <summary>Animation <span>{summary}</span></summary>
      <fieldset disabled={disabled}>
        <legend className="visually-hidden">Element animation</legend>
        <div className="motion-phases" role="group" aria-label="Animation phase">
          <button type="button" aria-pressed={phase === 'enter'} onClick={() => setPhase('enter')}>Entrance</button>
          <button type="button" aria-pressed={phase === 'exit'} onClick={() => setPhase('exit')}>Exit</button>
        </div>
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
      </fieldset>
    </details>
  );
}
