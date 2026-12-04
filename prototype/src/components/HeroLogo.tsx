import { useEffect, useRef } from 'react';

const base = import.meta.env.BASE_URL;
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * The big logo in the home hero. A fixed copy of it follows the scroll: while the hero is on screen it sits in the
 * hero, then it shrinks and glides up into the small header logo spot. The header's own small logo is hidden on the
 * home page (class `morph-logo-active`) so there is only ever one logo on screen.
 */
export function HeroLogo() {
  const slot = useRef<HTMLDivElement>(null);
  const fly = useRef<HTMLAnchorElement>(null);
  const word = useRef<HTMLImageElement>(null);
  const icon = useRef<HTMLImageElement>(null);

  useEffect(() => {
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
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const late = window.setTimeout(update, 300);
    return () => {
      root.classList.remove('morph-logo-active');
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);
      window.clearTimeout(late); if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <>
    <div className="hero-logo-slot" ref={slot} aria-hidden="true" />
    <a className="hero-logo-fly" ref={fly} href="#/" aria-label="Solomon Rise and Care home" style={{ visibility: 'hidden' }}>
      <img ref={word} className="hero-logo-word" src={`${base}brand/src-wordmark.png`} alt="Solomon Rise and Care" width="1000" height="433" />
      <img ref={icon} className="hero-logo-icon" src={`${base}brand/src-logo.png`} alt="" aria-hidden="true" style={{ opacity: 0 }} />
    </a>
  </>;
}
