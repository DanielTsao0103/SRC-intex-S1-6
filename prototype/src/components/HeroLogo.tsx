import { useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { EditableElement, PreviewContext, SectionContext } from '../editor/PageComposer';

const base = import.meta.env.BASE_URL;
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const ease = (t: number) => t * t * (3 - 2 * t);

/** Keep the existing title layer and saved overrides when the template uses artwork. */
export function HeroLogo() {
  const title = useContext(SectionContext)?.elements?.['hero-wordmark'];
  const inspect = useContext(PreviewContext)?.inspect;
  if (title?.text !== undefined) {
    return <EditableElement id="hero-wordmark" as="div" className="hero-wordmark hero-wordmark-text">
      Solomon Rise and Care
    </EditableElement>;
  }
  // A fixed overlay would detach from the layer while dragging or playing custom motion. A saved size or position
  // alone keeps the scroll animation: the slot below takes those values and the moving copy starts from its box.
  if (inspect || title?.motion || title?.hidden) {
    return <EditableElement id="hero-wordmark" as="div" className="hero-logo-slot" data-image-label="Solomon Rise and Care">
      <img className="hero-logo-word" src={`${base}brand/src-wordmark.png`} alt="Solomon Rise and Care" draggable={false} />
    </EditableElement>;
  }
  return <AnimatedLogo />;
}

/**
 * The big logo in the home hero. A fixed copy of it follows the scroll: while the hero is on screen it sits in the
 * hero, then it shrinks and glides up into the small header logo spot. The header's own small logo is hidden on the
 * home page (class `morph-logo-active`) so there is only ever one logo on screen.
 */
function AnimatedLogo() {
  const slot = useRef<HTMLElement>(null);
  const fly = useRef<HTMLAnchorElement>(null);
  const word = useRef<HTMLImageElement>(null);
  const icon = useRef<HTMLImageElement>(null);
  // The moving logo is placed on the page body (of whichever document we are in) so the header fade cannot cover it.
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => { setHost(slot.current!.ownerDocument.body); }, []);

  useEffect(() => {
    if (!host) return;
    // Preview frames have their own header and scroll position.
    const document = slot.current!.ownerDocument;
    const window = document.defaultView!;
    const root = document.documentElement;
    root.classList.add('morph-logo-active');
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = slot.current, el = fly.current, target = document.querySelector('.site-bar .bar-logo');
      if (!box || !el || !target) return;
      const s = box.getBoundingClientRect(), t = target.getBoundingClientRect();
      const tw = Math.min(t.width, t.height) || 56;
      const p = ease(clamp(window.scrollY / Math.max(120, s.height * 1.15)));
      const cx = s.left + s.width / 2, cy = s.top + s.height / 2;
      const tx = t.left + t.width / 2, ty = t.top + t.height / 2;
      const w = s.width + (tw - s.width) * p, h = s.height + (tw - s.height) * p;
      el.style.width = `${w}px`; el.style.height = `${h}px`;
      el.style.transform = `translate(${cx + (tx - cx) * p - w / 2}px, ${cy + (ty - cy) * p - h / 2}px)`;
      const swap = clamp((p - 0.55) / 0.35);
      if (word.current) word.current.style.opacity = String(1 - swap);
      if (icon.current) icon.current.style.opacity = String(swap);
      el.style.pointerEvents = p > 0.95 ? 'auto' : 'none';
      el.style.visibility = 'visible';
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const late = window.setTimeout(update, 300);
    return () => {
      root.classList.remove('morph-logo-active');
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);
      window.clearTimeout(late); if (frame) window.cancelAnimationFrame(frame);
    };
  }, [host]);

  return <>
    <EditableElement id="hero-wordmark" as="div" className="hero-logo-slot" data-image-label="Solomon Rise and Care" aria-hidden="true" ref={slot} />
    {host && createPortal(<a className="hero-logo-fly" ref={fly} href="#/" aria-label="Solomon Rise and Care home" style={{ visibility: 'hidden' }}>
      <img ref={word} className="hero-logo-word" src={`${base}brand/src-wordmark.png`} alt="Solomon Rise and Care" width="1600" height="688" />
      <img ref={icon} className="hero-logo-icon" src={`${base}brand/src-logo.png`} alt="" aria-hidden="true" style={{ opacity: 0 }} />
    </a>, host)}
  </>;
}
