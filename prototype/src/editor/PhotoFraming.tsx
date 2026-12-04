import { useMediaLibrary } from './ImageLibrary';
import { useId, useState, type PointerEvent } from 'react';
import { MeasurementInput } from './MeasurementInput';
import { bounded, effectiveLayout } from './elementLayout';
import type { Breakpoint, ElementValue } from './model';
import { clearFocus, type FramedPhoto } from './photoFrame';

interface Props {
  photo: FramedPhoto;
  value?: ElementValue;
  disabled: boolean;
  breakpoint: Breakpoint;
  change: (next: ElementValue) => void;
}

type Point = { x: number; y: number };

/** The full uncropped source is the coordinate plane. Only the final point enters undo history. */
export function PhotoFraming({ photo, value, disabled, breakpoint, change }: Props) {
  const { resolve } = useMediaLibrary();
  const description = useId();
  const [drag, setDrag] = useState<Point | null>(null);
  const own = value?.layout?.[breakpoint] ?? {};
  const source =
    breakpoint === 'mobile' && value?.layout?.tablet?.focalX !== undefined
      ? 'tablet'
      : breakpoint !== 'desktop' && value?.layout?.desktop?.focalX !== undefined
        ? 'desktop'
        : 'original';
  // Keyboard repeats can arrive before the preview has remeasured the last edit.
  const layout = effectiveLayout(value?.layout, breakpoint);
  const current = { x: layout.focalX ?? photo.x, y: layout.focalY ?? photo.y };
  const point = drag ?? current;
  const zoom = layout.zoom ?? 100;
  const width = photo.width * 100 / zoom;
  const height = photo.height * 100 / zoom;
  const reset = () => change({ ...value, layout: { ...value?.layout, [breakpoint]: clearFocus(own) } });
  function set(x: number, y: number) {
    const focalX = bounded('focalX', x);
    const focalY = bounded('focalY', y);
    if (focalX === own.focalX && focalY === own.focalY) return;
    change({ ...value, layout: { ...value?.layout, [breakpoint]: { ...own, focalX, focalY } } });
  }
  function position(event: PointerEvent<HTMLButtonElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: bounded('focalX', (100 * (event.clientX - rect.left)) / rect.width),
      y: bounded('focalY', (100 * (event.clientY - rect.top)) / rect.height),
    };
  }
  return (
    <fieldset className="photo-framing" disabled={disabled}>
      <legend>
        Photo framing <span>{breakpoint}</span>
      </legend>
      <p><strong>{resolve(photo.id)?.name}</strong> · Adjust this photo without uploading. Drag the point to choose what stays in view.</p>
      <button
        type="button"
        className="focal-picker"
        aria-label="Photo focal point. Use arrow keys to adjust or Enter to center."
        aria-describedby={description}
        style={{ maxWidth: photo.aspect * 260 + 'px' }}
        onPointerDown={(event) => {
          if (disabled || event.button !== 0 || !event.isPrimary) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          setDrag(position(event));
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) setDrag(position(event));
        }}
        onPointerUp={(event) => {
          if (disabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const { x, y } = position(event);
          setDrag(null);
          set(x, y);
        }}
        onLostPointerCapture={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
        onClick={(event) => {
          if (event.detail === 0) set(50, 50);
        }}
        onKeyDown={(event) => {
          if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          const step = event.shiftKey ? 10 : 1;
          set(
            current.x + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0),
            current.y + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0),
          );
        }}
      >
        <img src={resolve(photo.id)?.src} alt="" draggable={false} />
        <span
          className="focal-crop"
          style={{
            width: width + '%',
            height: height + '%',
            left: ((100 - width) * point.x) / 100 + '%',
            top: ((100 - height) * point.y) / 100 + '%',
          }}
        />
        <span className="focal-point" style={{ left: point.x + '%', top: point.y + '%' }} />
      </button>
      <span className="visually-hidden" id={description} role="status">
        {current.x}% from the left, {current.y}% from the top
      </span>
      <label className="editor-field">Zoom {zoom}%
        <input type="range" min="100" max="300" aria-label="Photo zoom" value={zoom}
          onChange={event => change({ ...value, layout: { ...value?.layout, [breakpoint]: {
            ...own, focalX: current.x, focalY: current.y, zoom: Number(event.target.value),
          } } })} />
      </label>
      <div className="geometry-grid">
        <MeasurementInput
          label="X (%)"
          ariaLabel="Focal X (%)"
          name="focalX"
          value={point.x}
          step={0.01}
          commit={(x) => (x === undefined ? reset() : set(x, current.y))}
        />
        <MeasurementInput
          label="Y (%)"
          ariaLabel="Focal Y (%)"
          name="focalY"
          value={point.y}
          step={0.01}
          commit={(y) => (y === undefined ? reset() : set(current.x, y))}
        />
      </div>
      <div className="focal-source">
        <small>
          {own.focalX === undefined
            ? source === 'original'
              ? 'Original framing'
              : 'From ' + source
            : 'Custom framing'}
        </small>
        <button
          type="button"
          className="button-secondary"
          disabled={own.focalX === undefined}
          onClick={reset}
        >
          {source === 'original' ? 'Reset framing' : 'Use ' + source}
        </button>
      </div>
    </fieldset>
  );
}
