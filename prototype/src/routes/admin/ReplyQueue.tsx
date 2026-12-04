import { useCallback, useEffect, useMemo, useState } from 'react';
import { type AiRun, decodeAiRun } from '../../data/aiApi';
import { currentCsrfToken, currentUser } from '../../data/authApi';
import { createApiClient, isRecord } from '../../data/http';
import { AiRunReview } from './AiReview';
import { Panel, timestamp } from './shared';
import './reviewedMail.css';

type Reply = {
  inquiry: string; name: string; email: string; type: string; message: string; draft: AiRun;
  triage: { inquiryType: string; reason: string; potentialSpam: boolean } | null;
  details: { participant: string; organization?: string; role?: string; goal: string; timing: string;
    notes?: string; answers: { label: string; answer: string }[] } | null;
};
type Proof = { recipient: string; subject: string; text: string; proof: string };

function page(value: unknown) {
  if (!isRecord(value) || !Array.isArray(value.items) ||
      !(value.next === null || typeof value.next === 'string')) throw Error('Invalid reply list');
  const items = value.items.map(item => {
    if (!isRecord(item) || typeof item.inquiry !== 'string' || typeof item.email !== 'string') throw Error('Invalid reply');
    return { ...item, draft: decodeAiRun(item.draft) } as Reply;
  });
  return { items, next: value.next };
}

function SendReply({ row, mode, onSent }: { row: Reply; mode: string; onSent: () => void }) {
  const [proof, setProof] = useState<Proof>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  async function submit(send: boolean) {
    if (busy || (send && !proof)) return;
    setBusy(true);
    setNotice('');
    try {
      const api = createApiClient({ origin: window.location.origin, csrfToken: currentCsrfToken });
      const result = await api.request({ path: send ? '/api/v1/mail/queue' : '/api/v1/mail/preview',
        method: 'POST', idempotencyKey: crypto.randomUUID(),
        body: { run: row.draft.id, version: row.draft.version, ...(send && { proof: proof?.proof }) },
        decode(value) { if (!isRecord(value)) throw Error(); return value; } });
      if (send) {
        if (typeof result.data.duplicate !== 'boolean') throw Error();
        onSent();
      } else {
        const data = result.data;
        if (['recipient','subject','text','proof'].some(key => typeof data[key] !== 'string') ||
          data.recipient !== row.email.trim().toLowerCase()) throw Error();
        setProof(data as unknown as Proof);
      }
    } catch {
      setProof(undefined);
      setNotice(send ? 'Send could not be confirmed. Check the inquiry’s delivery history before retrying.'
        : 'This draft or its permissions changed. Refresh the queue and review the latest inquiry.');
    } finally { setBusy(false); }
  }
  return <div className="reviewed-mail">
    {proof ? <section className="mail-proof" aria-label="Final reply preview">
      <div>To <strong>{proof.recipient}</strong></div>
      <h3>{proof.subject}</h3><p>{proof.text}</p>
      <small>The email preferences link will be filled in when sent.</small>
      <button type="button" disabled={busy} onClick={() => submit(true)}>{mode === 'capture' ? 'Queue local capture' : 'Send reply to ' + proof.recipient}</button>
    </section> : <button type="button" disabled={busy} onClick={() => submit(false)}>Preview approved reply</button>}
    <p role="status">{notice}</p>
  </div>;
}

export function ReplyQueue({ mode }: { mode: string }) {
  const api = useMemo(() => createApiClient({ origin: window.location.origin, csrfToken: currentCsrfToken }), []);
  const [items, setItems] = useState<Reply[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [notice, setNotice] = useState('');
  const [dirty, setDirty] = useState(false);
  const [opened, setOpened] = useState<string | null>(null);
  const allowed = ['Admin', 'Editor'].includes(currentUser()?.role ?? '');
  const load = useCallback(async (before?: string, signal?: AbortSignal) => {
    if (!allowed) return;
    setBusy(true);
    setNotice('');
    try {
      const { data } = await api.request({ path: '/api/v1/mail/replies', query: { before }, signal, decode: page });
      if (signal?.aborted) return;
      setItems(old => before ? [...old, ...data.items] : data.items);
      setNext(data.next);
    } catch {
      if (!signal?.aborted) setNotice('The review queue could not load. Refresh to try again.');
    } finally { if (!signal?.aborted) setBusy(false); }
  }, [api, allowed]);
  useEffect(() => {
    const controller = new AbortController();
    void load(undefined, controller.signal);
    return () => controller.abort();
  }, [load]);
  useEffect(() => {
    if (opened || busy || !allowed || items.length > 25) return;
    const pending = items.some(row => row.draft.state !== 'ready');
    const timer = window.setTimeout(() => { if (!document.hidden) void load(); }, pending ? 10000 : 30000);
    const onVisible = () => { if (!document.hidden) void load(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [items, opened, allowed, busy, load]);
  if (!allowed) return null;
  function remove(id: string, message: string) {
    setItems(old => old.filter(item => item.draft.id !== id));
    setOpened(null);
    setNotice(message);
  }
  return <Panel title="Inquiry replies">
    <div className="reply-queue">
      <div className="reply-queue-bar">
        <p>Check both forms, edit the draft and approve it. Only Send reply contacts the person.</p>
        <button type="button" className="button-secondary" disabled={busy || !!opened} onClick={() => load()}>Refresh replies</button>
      </div>
      <p role="status">{notice || (busy ? 'Loading replies…' : items.length ? '' : 'No replies waiting for review.')}</p>
      {items.map(row => {
        const { draft, details, triage } = row;
        const active = opened === draft.id;
        const stage = draft.status === 'approved' ? 'Ready to send' : draft.template ? 'Needs staff input' : draft.state === 'ready' ? 'Needs review' : 'Drafting';
        return <article className="reply-item" key={draft.id}>
          <button className="reply-summary" type="button" aria-expanded={active} disabled={busy || (!!opened && !active)}
            onClick={() => { if (!dirty || window.confirm('Discard your unsaved reply edits?')) setOpened(active ? null : draft.id); }}>
            <span><strong>{row.name}</strong> · {row.email}<small>{String(draft.output?.subject || 'Preparing a reply…')}</small></span>
            <span className="reply-stage">{stage}</span>
          </button>
          <div className="reply-meta">{timestamp(draft.createdAt)} · {details ? 'Additional details received' : 'Original inquiry'}
            {triage?.potentialSpam && ' · Possible spam'}</div>
          {active && <div className="reply-content">
            <div className="reply-context">
              <h3>Original inquiry</h3><p>{row.message}</p>
              <a href={'#/admin/inquiries/' + row.inquiry}>Open full inquiry</a>
              {details && <><h3>Additional details</h3>
                <p>{[details.participant, details.organization, details.role].filter(Boolean).join(' · ')}</p>
                <dl>{[['Goal', details.goal], ['Timing', details.timing], ...details.answers.map(a => [a.label, a.answer]),
                  ['Notes', details.notes]].map(([label, answer]) => answer && <div key={label}><dt>{label}</dt><dd>{answer}</dd></div>)}</dl>
              </>}
              {triage && <><h3>AI triage · {triage.inquiryType}</h3><p>{triage.reason}</p></>}
            </div>
            <div className="reply-editor">
              <AiRunReview key={draft.id + ':' + draft.version} row={draft} onDirty={setDirty} onChange={updated => {
                if (updated.status === 'rejected') return remove(draft.id, 'Draft rejected. Nothing was sent.');
                setItems(old => old.map(entry => entry.draft.id === draft.id ? { ...entry, draft: updated } : entry));
              }} />
              {draft.status === 'approved' && (mode === 'ses' || mode === 'capture' ?
                <SendReply row={row} mode={mode} onSent={() => remove(draft.id,
                  'Reply queued. Check the inquiry for delivery status.')} /> :
                <p>Sending is unavailable. Your approved reply is saved.</p>)}
            </div>
          </div>}
        </article>;
      })}
      {next && <button type="button" className="button-secondary" disabled={busy || !!opened} onClick={() => load(next)}>Load more replies</button>}
    </div>
  </Panel>;
}
