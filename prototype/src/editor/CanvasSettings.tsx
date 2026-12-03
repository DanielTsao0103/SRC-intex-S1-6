import { useEffect, useRef, useState } from 'react';
import { EditorIcon } from './EditorIcon';
import type { CanvasOptions } from './alignment';
import { devices } from './BuilderTools';

interface DimensionProps {
  label: string;
  value: number;
  min: number;
  max: number;
  set: (value: number) => void;
}
/** Don't turn the first digit of a typed phone width into the minimum width. */
function Dimension({ label, value, min, max, set }: DimensionProps) {
  const [draft, setDraft] = useState<string | null>(null);
  function commit(input: string) {
    if (input !== '') set(Math.max(min, Math.min(max, Math.round(Number(input)))));
    setDraft(null);
  }
  return (
    <label>
      {label}
      <input
        aria-label={'Preview ' + label.toLowerCase()}
        type="number"
        min={min}
        max={max}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.blur();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            setDraft(null);
          }
        }}
      />
    </label>
  );
}
interface Props {
  width: number;
  height: number;
  setWidth: (n: number) => void;
  setHeight: (n: number) => void;
  canvasOptions: CanvasOptions;
  setCanvasOptions: (options: CanvasOptions) => void;
}
export function CanvasSettings({
  width,
  height,
  setWidth,
  setHeight,
  canvasOptions,
  setCanvasOptions,
}: Props) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (event: Event) => {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false;
    };
    document.addEventListener('pointerdown', close);
    // The preview lives in a separate document, so clicks there blur the host.
    const blur = () => {
      if (menu.current && document.activeElement instanceof HTMLIFrameElement) menu.current.open = false;
    };
    window.addEventListener('blur', blur);
    return () => {
      document.removeEventListener('pointerdown', close);
      window.removeEventListener('blur', blur);
    };
  }, []);
  return (
    <details
      className="canvas-options"
      ref={menu}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.currentTarget.open = false;
        e.currentTarget.querySelector('summary')?.focus();
      }}
    >
      <summary title="Canvas settings">
        <EditorIcon name="settings" />
        <span>
          {width} × {height}
        </span>
        <span className="visually-hidden">Canvas settings</span>
      </summary>
      <div className="canvas-option-fields">
        <div className="device-preset-row">
          <label>
            Device preview
            <select
              aria-label="Device preview"
              value={devices.find((d) => d[1] === width && d[2] === height)?.[0] || 'Custom'}
              onChange={(e) => {
                const device = devices.find((d) => d[0] === e.target.value);
                if (device) {
                  setWidth(device[1]);
                  setHeight(device[2]);
                }
              }}
            >
              {devices.map(([label]) => (
                <option key={label}>{label}</option>
              ))}
              <option>Custom</option>
            </select>
          </label>
          <Dimension label="Width" value={width} min={280} max={1920} set={setWidth} />
          <Dimension label="Height" value={height} min={400} max={1400} set={setHeight} />
        </div>
        <div className="canvas-alignment-toolbar" role="group" aria-label="Canvas alignment options">
          <label>
            <input
              type="checkbox"
              checked={canvasOptions.snap}
              onChange={(e) => setCanvasOptions({ ...canvasOptions, snap: e.target.checked })}
            />
            Snap
          </label>
          <label>
            <input
              type="checkbox"
              checked={canvasOptions.grid}
              onChange={(e) => setCanvasOptions({ ...canvasOptions, grid: e.target.checked })}
            />
            Grid snap
          </label>
          <label>
            Grid size
            <select
              aria-label="Snap grid size"
              value={canvasOptions.gridSize}
              onChange={(e) => setCanvasOptions({ ...canvasOptions, gridSize: Number(e.target.value) })}
            >
              {[4, 8, 16, 24, 32].map((size) => (
                <option key={size} value={size}>
                  {size}px
                </option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={canvasOptions.measurements}
              onChange={(e) => setCanvasOptions({ ...canvasOptions, measurements: e.target.checked })}
            />
            Distances
          </label>
          <label>
            Units
            <select
              aria-label="Measurement units"
              value={canvasOptions.unit}
              onChange={(e) =>
                setCanvasOptions({ ...canvasOptions, unit: e.target.value as 'px' | 'mm' | 'cm' })
              }
            >
              <option value="px">Pixels</option>
              <option value="mm">CSS mm</option>
              <option value="cm">CSS cm</option>
            </select>
          </label>
        </div>
        {canvasOptions.unit !== 'px' && (
          <p className="canvas-unit-note">
            CSS units are screen-layout conversions, not a physical ruler. 96px = 25.4 CSS mm.
          </p>
        )}
      </div>
    </details>
  );
}
