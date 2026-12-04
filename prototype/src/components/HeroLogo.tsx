import { useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { EditableElement, PreviewContext, SectionContext } from '../editor/PageComposer';

const base = import.meta.env.BASE_URL;
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Keep both logos still on phones. On larger screens, the hero logo follows its edited
 * position into the header unless the editor supplies custom motion, hidden content or text.
 */
export function HeroLogo() {
  const title = useContext(SectionContext)?.elements?.['hero-wordmark'];
  const inspect = !!useContext(PreviewContext)?.inspect;
  const selected = useContext(PreviewContext)?.element === 'hero-wordmark';
  if (title?.text !== undefined) {
    return <EditableElement id="hero-wordmark" as="div" className="hero-wordmark hero-wordmark-text">
      Solomon Rise and Care
    </EditableElement>;
  }
  if (title?.motion || title?.hidden) {
    return <EditableElement id="hero-wordmark" as="div" className="hero-logo-slot" data-image-label="Solomon Rise and Care">
      <img className="hero-logo-word" src={`${base}brand/src-wordmark.png`} alt="Solomon Rise and Care" draggable={false} />
    </EditableElement>;
  }
  return <AnimatedLogo inspect={inspect} selected={selected} />;
}

/**
 * On desktop, a fixed copy follows the scroll from the hero into the header, whose
 * own logo is hidden by `morph-logo-active`. Mobile shows the static image in the slot
 * and the normal header logo independently, including after a viewport resize.
 */
function AnimatedLogo({ inspect, selected }: { inspect: boolean; selected: boolean }) {
  // The slot is the editable logo. Its saved position and size are the start of the animation.
  const marker = useRef<HTMLSpanElement>(null);
  const slot = useRef<HTMLElement | null>(null);
  const [path, setPath] = useState<{ x1: number; y1: number; x2: number; y2: number; r: number } | null>(null);
  const fly = useRef<HTMLAnchorElement>(null);
  const word = useRef<HTMLImageElement>(null);
  const icon = useRef<HTMLImageElement>(null);
  // The moving logo is placed on the page body (of whichever document we are in) so the header fade cannot cover it.
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    slot.current = marker.current!.previousElementSibling as HTMLElement;
    setHost(marker.current!.ownerDocument.body);
  }, []);

  // In the editor, show where the logo will travel while it is selected.
  useEffect(() => {
    if (!host || !inspect || !selected) { setPath(null); return; }
    const doc = host.ownerDocument;
    const measure = () => {
      const box = slot.current, target = doc.querySelector('.site-bar .bar-logo');
      if (!box || !target) return;
      const s = box.getBoundingClientRect(), t = target.getBoundingClientRect();
      setPath({ x1: s.left + s.width / 2, y1: s.top + s.height / 2, x2: t.left + t.width / 2, y2: t.top + t.height / 2, r: Math.min(t.width, t.height) / 2 });
    };
    measure();
    const timer = doc.defaultView!.setInterval(measure, 150);
    return () => doc.defaultView!.clearInterval(timer);
  }, [host, inspect, selected]);

  useEffect(() => {
    if (!host || inspect) return;
    // Preview frames have their own header and scroll position.
    const document = slot.current!.ownerDocument;
    const window = document.defaultView!;
    const root = document.documentElement;
    const phone = window.matchMedia?.('(max-width: 760px)');
    let frame = 0;
    const update = () => {
      frame = 0;
      // Recheck on resize as well as startup: phones show the normal header and static hero.
      if (phone?.matches) {
        root.classList.remove('morph-logo-active');
        if (fly.current) fly.current.style.visibility = 'hidden';
        return;
      }
      root.classList.add('morph-logo-active');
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
  }, [host, inspect]);

  return <>
    <EditableElement id="hero-wordmark" as="div" className="hero-logo-slot" data-image-label="Solomon Rise and Care" aria-hidden={inspect ? undefined : 'true'}>
      <img className={`hero-logo-word${inspect ? '' : ' hero-logo-static'}`} src={`${base}brand/src-wordmark.png`} alt="Solomon Rise and Care" draggable={false} />
    </EditableElement>
    <span ref={marker} hidden />
    {host && inspect && path && createPortal(<svg className="hero-logo-path" aria-hidden="true" width="100%" height="100%">
      <line x1={path.x1} y1={path.y1} x2={path.x2} y2={path.y2} />
      <circle cx={path.x2} cy={path.y2} r={path.r + 4} />
    </svg>, host)}
    {host && !inspect && createPortal(<a className="hero-logo-fly" ref={fly} href="#/" aria-label="Solomon Rise and Care home" style={{ visibility: 'hidden' }}>
      <img ref={word} className="hero-logo-word" src={`${base}brand/src-wordmark.png`} alt="Solomon Rise and Care" width="1600" height="688" />
      <img ref={icon} className="hero-logo-icon" src={`${base}brand/src-logo.png`} alt="" aria-hidden="true" style={{ opacity: 0 }} />
    </a>, host)}
  </>;
}
