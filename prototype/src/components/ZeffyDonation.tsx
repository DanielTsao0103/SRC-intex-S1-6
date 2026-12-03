import { useEffect, useState } from 'react';
import { embedUrl, type Campaign } from '../config/donations';
import '../styles/donations.css';

/** Keep payment fields and provider scripts inside Zeffy's own browsing context. */
export function ZeffyDonation({ config }: { config: Campaign }) {
  const [attempt, setAttempt] = useState(0);
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    // Reconnecting must never replace a donor's in-progress form or repeat a payment.
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener('offline', update);
    window.addEventListener('online', update);
    return () => {
      window.removeEventListener('offline', update);
      window.removeEventListener('online', update);
    };
  }, []);
  const [status, setStatus] = useState<'loading' | 'slow' | 'loaded'>('loading');
  useEffect(() => {
    if (status !== 'loading') return;
    const timer = window.setTimeout(() => setStatus('slow'), 12000);
    return () => window.clearTimeout(timer);
  }, [status, attempt]);

  const message = offline ? 'You’re offline. Reconnect before trying again.'
    : status === 'loading' ? 'Loading Zeffy…'
    : status === 'slow' ? 'Zeffy is taking longer than expected. You can wait or ask us about giving.'
    : '';

  return <section className="giving" aria-labelledby="giving-title">
    <div className="giving-intro">
      <p className="section-kicker">Solomon Rise &amp; Care</p>
      <h1 id="giving-title" tabIndex={-1}>Donate to SR&amp;C</h1>
      <p>Support education, clean water and local jobs in the Solomon Islands.</p>
      {config.live
        ? <p className="giving-note">Zeffy processes your gift. You don’t need an SR&amp;C account. Any contribution to Zeffy is optional and separate from your gift.</p>
        : <p className="giving-note"><strong>Online giving isn’t open yet.</strong> You can view the Zeffy form here or ask our team about making a gift.</p>}
      <a className={config.live ? 'text-link' : 'pill pill-dark'} href="#/inquiry?type=donor">Ask about giving <span aria-hidden="true">→</span></a>
    </div>
    <div className="giving-checkout">
      <div className="giving-tools">
        {config.live
          ? <a href={config.url} target="_blank" rel="noopener noreferrer">Open on Zeffy <span aria-hidden="true">↗</span><span className="visually-hidden"> (new tab)</span></a>
          : <strong>Read-only preview</strong>}
        <button type="button" disabled={offline} onClick={() => { setStatus('loading'); setAttempt(n => n + 1); }}>Reload form</button>
      </div>
      <p role="status">{message}</p>
      {!message && <p className="giving-help">{config.live
        ? 'Form missing? Open it on Zeffy. If you already submitted a gift, check your email before trying again.'
        : 'If the preview doesn’t appear, reload the form or ask us about giving.'}</p>}
      {/* A frame load event cannot establish payment success or even campaign readiness. */}
      <iframe key={attempt} src={embedUrl} title="Donate to Solomon Rise & Care through Zeffy"
        inert={!config.live} tabIndex={config.live ? undefined : -1} allow={config.live ? 'payment' : "payment 'none'"} referrerPolicy="no-referrer"
        onLoad={() => setStatus('loaded')} />
    </div>
  </section>;
}
