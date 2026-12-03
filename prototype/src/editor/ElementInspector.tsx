import { useState } from 'react';
import type { ElementSelection } from './PageComposer';
import type { Breakpoint, ElementValue } from './model';
import { bounded, effectiveLayout, layoutBounds, type ElementLayout } from './elementLayout';
import { ElementAppearance } from './ElementAppearance';

type Measurement = [keyof ElementLayout, string, number?];
const box: Measurement[] = [
  ['x', 'X offset'],
  ['y', 'Y offset'],
  ['width', 'Width'],
  ['height', 'Height'],
];
const type: Measurement[] = [
  ['fontSize', 'Text size'],
  ['lineHeight', 'Line height', 0.05],
  ['tracking', 'Letter spacing', 0.1],
];
const spacing: Measurement[] = [
  ['paddingX', 'Side padding'],
  ['paddingY', 'Vertical padding'],
  ['radius', 'Corner radius'],
  ['opacity', 'Opacity', 0.1],
  ['rotate', 'Rotation'],
  ['layer', 'Layer'],
];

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
  return (
    <label>
      {label}
      <input
        type="number"
        aria-label={ariaLabel}
        min={layoutBounds[name][0]}
        max={layoutBounds[name][1]}
        step={step}
        value={draft ?? value ?? ''}
        placeholder={hint === undefined ? 'Auto' : String(Math.round(hint * 100) / 100)}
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
interface Props {
  element: ElementSelection;
  value?: ElementValue;
  breakpoint: Breakpoint;
  readOnly: boolean;
  change: (value: ElementValue) => void;
}
export function ElementInspector({ element, value, breakpoint, readOnly, change }: Props) {
  const layout = effectiveLayout(value?.layout, breakpoint),
    own = value?.layout?.[breakpoint] || {};
  const update = (next: ElementLayout) =>
    change({ ...value, layout: { ...value?.layout, [breakpoint]: next } });
  const hints: ElementLayout = {
    width: element.width,
    height: element.height,
    fontSize: element.fontSize,
    x: 0,
    y: 0,
    opacity: 1,
    rotate: 0,
    ...layout,
  };
  const decoration = element.kind === 'decoration';
  function measure([key, label, step]: Measurement) {
    return (
      <MeasurementInput
        key={key}
        name={key}
        label={label}
        value={own[key]}
        hint={hints[key]}
        step={step}
        commit={(n) => {
          const next = { ...own };
          if (n === undefined) delete next[key];
          else next[key] = n;
          update(next);
        }}
      />
    );
  }
  return (
    <>
      <ElementAppearance {...{ element, value, breakpoint, readOnly, change, decoration }} />
      <fieldset className="element-geometry" disabled={readOnly}>
        <legend>
          Size & position <span>{breakpoint}</span>
        </legend>
        <div className="geometry-grid">
          {box.map(measure)}
          {!decoration && type.map(measure)}
          {spacing.map(measure)}
        </div>
        <div className="geometry-nudge" role="group" aria-label="Move selected element">
          {(
            [
              ['x', -10, 'left', '←'],
              ['y', -10, 'up', '↑'],
              ['y', 10, 'down', '↓'],
              ['x', 10, 'right', '→'],
            ] as const
          ).map(([key, n, name, icon]) => (
            <button
              type="button"
              key={name}
              onClick={() => update({ ...own, [key]: bounded(key, (layout[key] ?? 0) + n) })}
              aria-label={'Move element ' + name}
            >
              {icon}
            </button>
          ))}
        </div>
        <button
          className="button-secondary"
          disabled={readOnly || !Object.keys(own).length}
          onClick={() => {
            const layouts = { ...value?.layout };
            delete layouts[breakpoint];
            change({ ...value, layout: layouts });
          }}
        >
          Reset {breakpoint} styles
        </button>
        <small>
          Smaller screens inherit these changes unless overridden. Move with arrow keys, or hold Shift for 10
          px.
        </small>
      </fieldset>
    </>
  );
}
