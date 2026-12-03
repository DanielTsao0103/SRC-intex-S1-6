import { FrameContext, needsHostInput, openSharedPicture } from './FrameSurface';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CanvasDock } from './CanvasDock';
import { createPortal } from 'react-dom';

/** A real iframe viewport makes the site's existing media queries work in preview. */
export function PreviewFrame({
  width,
  height = 900,
  inspect = false,
  tools,
  children,
}: {
  width: number;
  height?: number;
  inspect?: boolean;
  tools?: Pick<Parameters<typeof CanvasDock>[0], 'focused' | 'toggleFocus' | 'marquee' | 'setMarquee'>;
  children: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [available, setAvailable] = useState(width);
  useEffect(() => {
    const element = host.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  function prepare(): void {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    doc.documentElement.lang = 'en';
    doc.title = 'SR&C page preview';
    doc.body.style.margin = '0';
    doc.body.classList.add('editor-canvas');
    // Copy application styles into the isolated preview; no external editor runtime.
    document
      .querySelectorAll('style,link[rel="stylesheet"]')
      .forEach((node) => doc.head.appendChild(node.cloneNode(true)));
    const style = doc.createElement('style');
    style.textContent =
      '.reveal{opacity:1!important;transform:none!important;animation:none!important}.hero-title,.hero-description,.hero-wordmark{animation:none!important}body{background:#f2f8ff}.canvas-select{position:absolute;top:4px;left:4px;z-index:4;background:#1864e9;color:white;border:0;border-radius:4px;padding:5px 10px;font:12px Figtree,sans-serif;min-height:28px}.cms-section{position:relative}.cms-section[data-selected="true"]{outline:1px solid #bad0fa;outline-offset:-1px}.canvas-inspecting [data-edit-id]{cursor:move;touch-action:pan-x pan-y pinch-zoom} .canvas-inspecting .hero-bubbles [data-edit-id]{pointer-events:auto} .hero-bubbles span{animation:none!important} .cms-text{display:block} .cms-section:hover{outline:none} .canvas-inspecting [data-edit-id]:hover{outline:1px dashed #1864e9;outline-offset:3px}[data-element-selected=true]{outline:2px solid #1864e9!important;outline-offset:3px}';
    doc.head.appendChild(style);
    const hostInput = needsHostInput(doc);
    frame.current!.toggleAttribute('data-host-input', hostInput);
    if (hostInput) frame.current!.tabIndex = -1;
    setTarget(doc.body);
  }
  useEffect(() => {
    target?.classList.toggle('canvas-inspecting', inspect);
  }, [target, inspect]);
  useEffect(() => {
    if (!inspect || !target || import.meta.env?.VITE_WEBSITE_API !== 'true') return;
    function selectSharedPicture(event: MouseEvent) {
      if (!openSharedPicture(event.target as Element)) return;
      event.preventDefault();
      event.stopPropagation();
    }
    target.addEventListener('click', selectSharedPicture, true);
    return () => target.removeEventListener('click', selectSharedPicture, true);
  }, [inspect, target]);
  // The iframe viewport drives responsive styles. Magnification must not change it.
  const [zoom, setZoom] = useState<number | null>(null);
  const fit = Math.min(1, Math.max(available, 1) / width);
  const minScale = Math.min(fit, Math.max(0.25, 280 / width));
  const scale = zoom === null ? fit : Math.max(minScale, zoom);
  const previous = useRef({ width, height });
  const center = useRef<{ x: number; y: number } | null>(null);
  function changeZoom(next: number | null) {
    const pane = host.current;
    if (!pane || zoom === next) return;
    // Read before the browser clamps scroll offsets to the smaller canvas.
    center.current = {
      x: (pane.scrollLeft + Math.min(pane.clientWidth, width * scale) / 2) / scale,
      y: (pane.scrollTop + Math.min(pane.clientHeight, height * scale) / 2) / scale,
    };
    setZoom(next);
  }
  useLayoutEffect(() => {
    const pane = host.current;
    const before = previous.current;
    previous.current = { width, height };
    if (!pane) return;
    if (before.width !== width || before.height !== height) {
      setZoom(null);
      pane.scrollLeft = pane.scrollTop = 0;
    } else if (center.current) {
      pane.scrollLeft = center.current.x * scale - pane.clientWidth / 2;
      pane.scrollTop = center.current.y * scale - pane.clientHeight / 2;
    }
    center.current = null;
  }, [width, height, scale, zoom]);
  return (
    <>
      <div
        className="editor-preview-host"
        ref={host}
        tabIndex={0}
        role="region"
        aria-label="Website preview canvas"
      >
        <div className="editor-frame-space" style={{ width: width * scale, height: height * scale }}>
          <iframe
            ref={frame}
            title="Website preview"
            sandbox="allow-same-origin"
            srcDoc="<!doctype html><html><head></head><body></body></html>"
            onLoad={prepare}
            style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }}
          />
          {target &&
            createPortal(
              <FrameContext.Provider
                value={frame.current?.hasAttribute('data-host-input') ? frame.current : null}
              >
                {children}
              </FrameContext.Provider>,
              target,
            )}
        </div>
      </div>
      {tools && (
        <CanvasDock
          {...tools}
          selecting={inspect}
          scale={scale}
          minScale={minScale}
          zoom={zoom}
          setZoom={changeZoom}
        />
      )}
    </>
  );
}
