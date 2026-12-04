import { MeasurementInput } from './MeasurementInput';
import type { ElementSelection } from './PageComposer';
import type { Breakpoint, ElementValue } from './model';
import { bounded, effectiveLayout, type ElementLayout } from './elementLayout';
import { ElementAppearance } from './ElementAppearance';
import { ElementLook } from './ElementLook';

type Measurement = [keyof ElementLayout, string, number?];
const box: Measurement[] = [
  ['x', 'X offset'],
  ['y', 'Y offset'],
  ['width', 'Width'],
  ['height', 'Height'],
];
const placed: Measurement[] = [
  ['anchorX', 'Across section (%)'],
  ['anchorY', 'Down section (%)'],
];
const spacing: Measurement[] = [
  ['paddingX', 'Side padding'],
  ['paddingY', 'Vertical padding'],
  ['radius', 'Corner radius'],
  ['opacity', 'Opacity', 0.1],
  ['rotate', 'Rotation'],
  ['layer', 'Layer'],
];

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
      <ElementLook value={value} breakpoint={breakpoint} readOnly={readOnly} photo={element.kind === 'decoration'} backdrop={element.id.startsWith('auto-x-')} change={change} />
      <fieldset className="element-geometry" disabled={readOnly}>
        <legend>
          Size & position <span>{breakpoint}</span>
        </legend>
        <div className="geometry-grid">
          {(layout.anchorX !== undefined || layout.anchorY !== undefined) && placed.map(measure)}
          {box.map(measure)}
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
        {(layout.anchorX !== undefined || layout.anchorY !== undefined) && (
          <button type="button" className="button-secondary" disabled={readOnly}
            onClick={() => update({ ...own, anchorX: 50 })}>
            Center across the section
          </button>
        )}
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
          Clear a number to use the inherited value. Smaller screens follow unless you override them.
        </small>
      </fieldset>
    </>
  );
}
