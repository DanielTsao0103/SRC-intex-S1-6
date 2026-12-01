import { useLayoutEffect, useRef } from 'react';
export function DemoBanner({ onReset }: { onReset: () => void }) {
  const banner = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    // Text wrapping and zoom change the notice height; measure instead of reserving 11rem.
    const updateHeight = (): void => {
      document.documentElement.style.setProperty('--banner-height', `${banner.current?.getBoundingClientRect().height || 0}px`);
    };
    updateHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateHeight);
    if (banner.current) observer.observe(banner.current);
    return () => observer.disconnect();
  }, []);
  return <aside ref={banner} className="demo-banner" aria-label="Demo notice">
    <p>Prototype — demo data only. Nothing you enter is sent or saved.</p>
    <button type="button" onClick={onReset}>Reset demo</button>
  </aside>;
}
