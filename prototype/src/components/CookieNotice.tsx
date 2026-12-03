import { useEffect, useState } from 'react';

const KEY = 'src-cookie-choice';

/** Small cookie notice. The site only sets essential cookies (staff sign-in), so the choice is stored just to stop asking again. */
export function CookieNotice() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { setOpen(!localStorage.getItem(KEY)); } catch { setOpen(true); }
  }, []);
  if (!open) return null;
  const choose = (value: string) => {
    try { localStorage.setItem(KEY, value); } catch { /* private mode: just hide for this visit */ }
    setOpen(false);
  };
  return <aside className="cookie-notice" role="region" aria-label="Cookie notice">
    <p>We use only the cookies this site needs to work, such as the staff sign-in cookie. No advertising or tracking cookies. <a href="#/privacy">Read our privacy policy</a>.</p>
    <div><button type="button" className="cookie-accept" onClick={() => choose('accepted')}>Accept</button><button type="button" className="cookie-decline" onClick={() => choose('declined')}>Decline optional</button></div>
  </aside>;
}
