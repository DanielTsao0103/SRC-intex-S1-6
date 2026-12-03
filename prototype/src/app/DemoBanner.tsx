import { useLayoutEffect, useRef } from 'react';
export function DemoBanner({ onReset, editor=false, staff=false, login=false }: { onReset: () => void; editor?: boolean; staff?: boolean; login?: boolean }) {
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
    <p>{login ? 'Reset demo clears sample data only. Your staff password and authenticator stay the same.'
      : editor ? 'Prototype — edits stay in this session. Download a backup to keep your work.'
      : staff ? 'Inquiries, field reviews and website edits use practice data.'
      : 'Prototype — demo data only. Nothing you enter is sent or saved.'}</p>
    <button type="button" onClick={onReset}>Reset demo</button>
  </aside>;
}
