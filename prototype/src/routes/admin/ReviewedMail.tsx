import { useState } from 'react';
import { currentCsrfToken, currentUser } from '../../data/authApi';
import { createApiClient, isRecord } from '../../data/http';
import { Control, Panel, timestamp } from './shared';
import './reviewedMail.css';

type Draft = { run: string; version: number; subject: string; at: string };
type Message = {
  id: string; version: number; at: string; recipient: string; subject: string; status: string; attempts: number;
  events: { state: string; reason: string; at: string; number: number | null; providerId: string | null }[];
};
type Workspace = {
  mode: 'off' | 'capture' | 'ses'; drafts: Draft[]; subscribers: { id: string; email: string }[]; history: Message[];
};
type Preview = { recipient: string; subject: string; text: string; proof: string };
const states: Record<string, string> = {
  queued: 'Queued', dispatching: 'Sending', accepted: 'Accepted by provider', unknown: 'Uncertain · check with provider',
  failed: 'Failed', suppressed: 'Held by delivery rules', delivered: 'Delivered', captured: 'Local capture only', sent: 'Sent',
};

export function ReviewedMail({ inquiry }: { inquiry?: string }) {
  const [data, setData] = useState<Workspace>();
  const [run, setRun] = useState('');
  const [subscriber, setSubscriber] = useState('');
  const [preview, setPreview] = useState<Preview>();
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const admin = currentUser()?.role === 'Admin';
  if (!inquiry && !admin) return null;
  const api = createApiClient({ origin: window.location.origin, csrfToken: currentCsrfToken });
  const selected = data?.drafts.find(draft => draft.run === run);
  const choice = { run, version: selected?.version, subscriber: subscriber || undefined };
  async function load() {
    const result = await api.request({ path: '/api/v1/mail/workspace', query: { inquiry }, decode(value) {
      if (!isRecord(value) || !Array.isArray(value.drafts) || !Array.isArray(value.history) ||
          !Array.isArray(value.subscribers) || !['ses','capture','off'].includes(String(value.mode))) throw Error();
      return value as unknown as Workspace;
    } });
    setData(result.data);
    setRun(result.data.drafts.length === 1 ? result.data.drafts[0].run : '');
    setSubscriber('');
    setPreview(undefined);
  }
  async function perform(action: 'load' | 'preview' | 'queue' | 'retry', item?: Message) {
    setBusy(true);
    setNotice('');
    try {
      if (action === 'load') { await load(); return; }
      const body = item ? { id: item.id, version: item.version } : { ...choice, proof: preview?.proof };
      const { data: result } = await api.request({ path: '/api/v1/mail/' + action, method: 'POST', body,
        idempotencyKey: crypto.randomUUID(), decode(value) {
          if (!isRecord(value)) throw Error();
          return value;
        } });
      if (action === 'preview') {
        if (['recipient','subject','text','proof'].some(key => typeof result[key] !== 'string')) throw Error();
        setPreview(result as unknown as Preview);
      } else {
        setPreview(undefined);
        setNotice(result.duplicate ? 'Already queued. No duplicate was created.' :
          data?.mode === 'capture' ? 'Queued for local capture only.' : 'Queued. Refresh delivery history for the latest status.');
        await load();
      }
    } catch {
      setPreview(undefined);
      setNotice(action === 'load' ? 'Could not load email history. Please try again.' : action === 'preview'
        ? 'Preview unavailable. Check the current approval, recipient permission and source records.'
        : 'Could not confirm the request. Refresh delivery history before trying again.');
    } finally { setBusy(false); }
  }
  return <Panel title={inquiry ? 'Send an approved reply' : 'Send an approved donor update'}>
    <div className="reviewed-mail">
      <p>{inquiry ? 'Approve a reply above. We use the address saved with this inquiry.'
        : 'Approve an update above, then choose a subscribed recipient. Each send goes to one person.'}</p>
      <button type="button" className="button-secondary" disabled={busy} onClick={() => perform('load')}>
        {data ? 'Refresh drafts and history' : 'Load approved drafts and history'}</button>
      {data && <>
        {!data.drafts.length ? <p>No approved drafts yet.</p> : <>
          <Control label="Approved draft"><select disabled={busy} value={run}
            onChange={e => { setRun(e.target.value); setPreview(undefined); setNotice(''); }}>
            <option value="">Choose a draft</option>
            {data.drafts.map(d => <option key={d.run} value={d.run}>{d.subject} · {timestamp(d.at)}</option>)}
          </select></Control>
          {!inquiry && <Control label="Newsletter recipient"><select disabled={busy} value={subscriber}
            onChange={e => { setSubscriber(e.target.value); setPreview(undefined); setNotice(''); }}>
            <option value="">{data.subscribers.length ? 'Choose a subscriber' : 'No eligible subscribers'}</option>
            {data.subscribers.map(s => <option key={s.id} value={s.id}>{s.email}</option>)}
          </select></Control>}
          <button type="button" className={preview ? 'button-secondary' : undefined} disabled={busy || !selected || (!inquiry && !subscriber)} onClick={() => perform('preview')}>Preview email</button>
        </>}
        {preview && <section className="mail-proof" aria-label="Email preview">
          <div>To <strong>{preview.recipient}</strong></div>
          <h3>{preview.subject}</h3>
          <p>{preview.text}</p>
          <small>The private preference token is hidden in this preview.</small>
          {data.mode === 'off' ? <p>Sending is off. You can still copy the approved draft above.</p> :
            <button type="button" disabled={busy} onClick={() => perform('queue')}>
              {data.mode === 'capture' ? 'Queue local capture' : 'Send email to ' + preview.recipient}</button>}
        </section>}
      </>}
      <p role="status">{notice}</p>
      {data && <><h3>Delivery history</h3>
        {!data.history.length && <p>No email attempts yet.</p>}
        {data.history.map(m => <details key={m.id}>
          <summary>{m.subject} · {states[m.status] ?? m.status}</summary>
          <p>{m.recipient} · {timestamp(m.at)}</p>
          {m.events.map((event, i) => <p key={i}>{event.number && 'Attempt ' + event.number + ' · '}
            {states[event.state] ?? event.state} · {timestamp(event.at)}
            {event.reason !== event.state && ' · ' + event.reason.replaceAll('_',' ')}
            {event.providerId && ' · Provider ID ' + event.providerId}</p>)}
          {admin && data.mode !== 'off' && m.status === 'failed' && m.attempts === 3 && m.events[0]?.reason === 'throttled' &&
            <button type="button" disabled={busy} onClick={() => perform('retry', m)}>Retry throttled email once</button>}
        </details>)}
      </>}
    </div>
  </Panel>;
}
