import { useEffect, useState } from 'react';
import { createApiClient, isRecord } from '../../data/http';

export function EmailPreferences({ token }: { token: string }) {
  const [busy, setBusy] = useState(false);
  const [stopped, setStopped] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const options = [['newsletter', 'donor updates'], ['inquiry_followup', 'inquiry follow-ups']];
  async function stop(purpose: string, label: string) {
    setBusy(true);
    try {
      await createApiClient({ origin: window.location.origin }).request({
        path: '/api/v1/email-preferences/withdraw', method: 'POST', publicInquiry: true,
        body: { token, purpose }, idempotencyKey: crypto.randomUUID(),
        decode(value) { if (!isRecord(value) || value.ok !== true) throw Error(); return true; },
      });
      setStopped(previous => [...previous, purpose]);
      setMessage('We’ve stopped ' + label + ' for this address.');
    } catch { setMessage('We couldn’t save that change. Try the link in your latest email or contact SR&C.'); }
    finally { setBusy(false); }
  }
  return <section className="partner-result">
    <h1>Email preferences</h1>
    {/^[a-f0-9]{64}$/.test(token) ? <>
      <p>Choose which emails to stop for the address that received this link. Your other preferences will stay the same.</p>
      {options.map(([purpose,label]) => <p key={purpose}><button className="pill pill-dark"
        disabled={busy || stopped.includes(purpose)} onClick={() => stop(purpose, label)}>
        {stopped.includes(purpose) ? 'Stopped ' : 'Stop '}{label}</button></p>)}
      <p role="status">{message}</p>
    </> : <p>This link is unavailable. Please check the link in your email.</p>}
    <a href="#/contact">Contact SR&C</a>
  </section>;
}

export function SourceEvidence({ source }: { source: string }) {
  const [figure, setFigure] = useState('Checking the published record…');
  useEffect(() => {
    const controller = new AbortController();
    const unavailable = 'This record is no longer available for public verification.';
    if (!/^[a-f0-9-]{36}$/i.test(source)) { setFigure(unavailable); return; }
    void createApiClient({ origin: window.location.origin }).request({
      path: '/api/v1/ai/sources/' + source, signal: controller.signal, decode(value) {
        if (!isRecord(value) || typeof value.figure !== 'string') throw Error();
        return value.figure;
      },
    }).then(result => setFigure(result.data)).catch(() => { if (!controller.signal.aborted) setFigure(unavailable); });
    return () => controller.abort();
  }, [source]);
  return <section className="partner-result"><h1>Source record</h1><p role="status">{figure}</p>
    <a href="#/impact">Explore our impact</a></section>;
}
