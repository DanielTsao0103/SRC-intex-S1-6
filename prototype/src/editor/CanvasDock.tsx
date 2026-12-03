import { EditorIcon } from './EditorIcon';

interface DockProps {
  scale: number;
  minScale: number;
  zoom: number | null;
  setZoom: (zoom: number | null) => void;
  focused: boolean;
  toggleFocus: () => void;
  marquee: boolean;
  setMarquee: (active: boolean) => void;
  selecting: boolean;
}

/** These are viewport controls. They never write to the page or its undo history. */
export function CanvasDock({
  scale,
  minScale,
  zoom,
  setZoom,
  focused,
  toggleFocus,
  selecting,
  marquee,
  setMarquee,
}: DockProps) {
  const percentage = Math.round(scale * 100);
  const focusLabel = focused ? 'Show side panels' : 'Hide side panels';
  return (
    <div className="canvas-dock" role="group" aria-label="Canvas tools">
      {selecting && (
        <>
          <button
            type="button"
            className="selection-tool"
            aria-label="Select"
            title="Select and move"
            aria-pressed={!marquee}
            onClick={() => setMarquee(false)}
          >
            <EditorIcon name="select" size={18} />
          </button>
          <button
            type="button"
            className="selection-tool"
            aria-label="Box select"
            title="Box select · Drag across items in a section"
            aria-pressed={marquee}
            onClick={() => setMarquee(!marquee)}
          >
            <EditorIcon name="box" size={18} />
          </button>
          <span className="tool-rule" />
        </>
      )}
      <button
        type="button"
        aria-label="Zoom out"
        title="Zoom out"
        disabled={scale <= minScale}
        onClick={() => setZoom(Math.max(minScale, (percentage - 10) / 100))}
      >
        <EditorIcon name="minus" />
      </button>
      <button
        type="button"
        className="canvas-percent"
        aria-label={`${percentage}% zoom. Reset to actual size`}
        title="Actual size (100%)"
        onClick={() => setZoom(1)}
      >
        {percentage}%
      </button>
      <button
        type="button"
        aria-label="Zoom in"
        title="Zoom in"
        disabled={scale >= 1.5}
        onClick={() => setZoom(Math.min(1.5, (percentage + 10) / 100))}
      >
        <EditorIcon name="plus" />
      </button>
      <button
        type="button"
        aria-label="Fit to width"
        title="Fit to width"
        aria-pressed={zoom === null}
        onClick={() => setZoom(null)}
      >
        <EditorIcon name="fit" size={18} />
      </button>
      <span className="tool-rule focus-tool" />
      <button
        type="button"
        className="focus-tool"
        aria-pressed={focused}
        aria-label={focusLabel}
        title={focusLabel}
        onClick={toggleFocus}
      >
        <EditorIcon name={focused ? 'collapse' : 'expand'} size={18} />
      </button>
    </div>
  );
}
