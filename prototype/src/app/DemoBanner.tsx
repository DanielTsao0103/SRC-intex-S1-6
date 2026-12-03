import { useLayoutEffect, useRef } from 'react';
import { hostedEditor } from '../editor/hosted';
import { liveInquiries } from '../data/inquiryApi';
export function DemoBanner({ onReset, editor=false, staff=false, login=false }: { onReset: () => void; editor?: boolean; staff?: boolean; login?: boolean }) {
  const banner = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    // Text wrapping and zoom change the notice height; measure instead of reserving 11rem.
    const updateHeight = (): void => {
      document.documentElement.style.setProperty('--banner-height', `${banner.current?.getBoundingClientRect().height || 0}px`);
    };
    updateHeight();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateHeight);
    if (banner.current) observer?.observe(banner.current);
    return () => {
      observer?.disconnect();
      // Leaving staff tools must not offset scroll targets on visitor pages.
      document.documentElement.style.removeProperty('--banner-height');
    };
  }, []);
  return <aside ref={banner} className="demo-banner" aria-label="Demo notice">
    <p>{hostedEditor ? (editor ? 'Save draft keeps edits private. Publish updates the public website.' : 'Staff accounts, website pages and submitted inquiries use the database.') : login ? 'Reset demo clears sample data only. Your staff password and authenticator stay the same.' : editor?'Prototype — edits stay in this session. Download a backup to keep your work.':liveInquiries ? 'Staff accounts and submitted inquiries use the database. Website editor changes stay in this tab.' : staff?'Inquiries, field reviews and website edits use practice data.':'Prototype — use test details only. Reset demo clears sample content and keeps accounts.'}</p>
    {!hostedEditor && <button type="button" onClick={onReset}>Reset demo</button>}
  </aside>;
}
