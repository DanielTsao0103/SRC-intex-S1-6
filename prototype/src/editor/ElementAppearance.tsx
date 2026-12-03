import { MeasurementInput } from './MeasurementInput';
import type { ElementSelection } from './PageComposer';
import { useState } from 'react';
import type { Breakpoint, ElementValue } from './model';
import { effectiveLayout, hexColor, type ElementLayout } from './elementLayout';

/** Relative luminance for opaque sRGB swatches. Photos and transparency need visual review. */
function luminance(rgb: number): number {
  const [r, g, b] = [16, 8, 0].map((shift) => {
    const channel = ((rgb >> shift) & 255) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(a: number, b: number): number {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function HexInput({
  value,
  label,
  change,
}: {
  value?: number;
  label: string;
  change: (next?: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const valid = draft === null || draft === '' || /^#?[a-f0-9]{6}$/i.test(draft);
  return (
    <input
      aria-label={label + ' hex'}
      aria-invalid={!valid}
      type="text"
      spellCheck={false}
      className="hex-value"
      maxLength={7}
      placeholder="Inherit"
      title="Six hex digits, e.g. #13243C. Clear to inherit."
      value={draft ?? (value === undefined ? '' : hexColor(value).toUpperCase())}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (draft !== null && valid) change(draft === '' ? undefined : parseInt(draft.replace('#', ''), 16));
        setDraft(null);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') setDraft(null);
      }}
    />
  );
}

interface Props {
  element: ElementSelection;
  value?: ElementValue;
  breakpoint: Breakpoint;
  readOnly: boolean;
  decoration: boolean;
  change: (next: ElementValue) => void;
}
export function ElementAppearance({ element, value, breakpoint, readOnly, decoration, change }: Props) {
  const local = value?.layout?.[breakpoint] ?? {};
  const style = effectiveLayout(value?.layout, breakpoint);
  function set(key: keyof ElementLayout, amount?: number) {
    const next = { ...local };
    if (amount === undefined) delete next[key];
    else next[key] = amount;
    change({ ...value, layout: { ...value?.layout, [breakpoint]: next } });
  }
  // Computed values describe the preview. Never copy them into a saved override.
  const color = style.color ?? element.color;
  const fill = style.fill ?? element.fill;
  const contrast =
    !decoration && color !== undefined && fill !== undefined && (style.opacity ?? 1) === 1
      ? contrastRatio(color, fill)
      : null;
  function swatch(key: 'color' | 'fill', label: string) {
    const paint = key === 'color' ? color : fill;
    return (
      <div className="paint-row">
        <label>
          <span
            className="paint-sample"
            data-clear={paint === undefined}
            title={paint === undefined ? 'No solid color' : hexColor(paint)}
          >
            <input
              aria-label={label}
              type="color"
              value={hexColor(paint ?? 0xffffff)}
              onChange={(e) => set(key, parseInt(e.target.value.slice(1), 16))}
            />
          </span>
          {label}
        </label>
        <HexInput value={style[key]} label={label} change={(value) => set(key, value)} />
        <button
          type="button"
          className="button-secondary"
          disabled={local[key] === undefined}
          aria-label={'Reset ' + label.toLowerCase()}
          onClick={() => set(key)}
        >
          Reset
        </button>
      </div>
    );
  }
  return (
    <fieldset className="element-paint" disabled={readOnly}>
      <legend>
        Appearance <span>{breakpoint}</span>
      </legend>
      {!decoration && (
        <>
          <div className="geometry-grid">
            <MeasurementInput
              label="Text size"
              name="fontSize"
              value={local.fontSize}
              hint={style.fontSize ?? element.fontSize}
              commit={(n) => set('fontSize', n)}
            />
            <label>
              Weight
              <select
                aria-label="Weight"
                value={local.weight ?? ''}
                onChange={(e) => set('weight', e.target.value ? Number(e.target.value) : undefined)}
              >
                <option value="">{element.weight ? 'Inherit (' + element.weight + ')' : 'Inherit'}</option>
                {[400, 500, 600, 700, 800].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <MeasurementInput
              label="Line height"
              name="lineHeight"
              step={0.05}
              value={local.lineHeight}
              hint={style.lineHeight ?? element.lineHeight}
              commit={(n) => set('lineHeight', n)}
            />
            <MeasurementInput
              label="Letter spacing"
              name="tracking"
              step={0.1}
              value={local.tracking}
              hint={style.tracking ?? element.tracking}
              commit={(n) => set('tracking', n)}
            />
          </div>
          <div className="text-alignment" role="group" aria-label="Text alignment">
            {['Inherit', 'Left', 'Center', 'Right'].map((label, index) => {
              const alignment = index === 0 ? undefined : index - 1;
              const active = local.textAlign === alignment;
              return (
                <button
                  type="button"
                  key={label}
                  aria-pressed={active}
                  onClick={() => !active && set('textAlign', alignment)}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </>
      )}
      {!decoration && swatch('color', 'Text color')}
      {swatch('fill', 'Fill')}
      {contrast !== null && (
        <p className="paint-contrast" data-low={contrast < 4.5} role="status">
          {contrast.toFixed(2)}:1 swatch contrast.{' '}
          {contrast < 4.5 ? 'Aim for 4.5:1 for body text.' : 'Check the final background in Preview.'}
        </p>
      )}
    </fieldset>
  );
}
