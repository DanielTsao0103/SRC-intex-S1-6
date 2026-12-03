import { useState } from 'react';
import { bounded, layoutBounds, type ElementLayout } from './elementLayout';

/** Preserve partial numbers while typing. Clamp only on commit, so 1 can become 128. */
export function MeasurementInput({
  name,
  label,
  ariaLabel = 'Element ' + label.toLowerCase(),
  step = 1,
  value,
  hint,
  commit,
}: {
  name: keyof ElementLayout;
  label: string;
  ariaLabel?: string;
  step?: number;
  value?: number;
  hint?: number;
  commit: (value?: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  // A placeholder is invisible to the browser's number stepper. Seed the control
  // with the preview size, but don't write an override until a user edits it.
  const measured = hint !== undefined && Number.isFinite(hint) ? Math.round(hint * 100) / 100 : undefined;
  return (
    <label>
      {label}
      <input
        type="number"
        aria-label={ariaLabel}
        min={layoutBounds[name][0]}
        max={layoutBounds[name][1]}
        step={step}
        value={draft ?? value ?? measured ?? ''}
        data-inherited={draft === null && value === undefined && measured !== undefined}
        placeholder="Auto"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (draft !== null) {
            const next = draft === '' ? undefined : bounded(name, Number(draft));
            if (next !== value) commit(next);
            setDraft(null);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.blur();
          }
          if (e.key === 'Escape') {
            e.preventDefault();
            setDraft(null);
          }
        }}
      />
    </label>
  );
}
