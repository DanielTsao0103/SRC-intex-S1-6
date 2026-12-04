import { useEffect, useState } from 'react';
import { api, ConnectionError } from '../../field/connection';

type Summary = { state: 'ready'; pending: number; training: boolean } | { state: 'unlinked' };
type CountState = Summary | { state: 'loading' | 'failed' | 'disabled' | 'forbidden' };

const notices = {
  loading: 'Loading field count…',
  failed: 'Could not load the pending field count.',
  unlinked: 'This staff account is not linked to a field queue.',
  disabled: 'The field connection is disabled.',
  forbidden: 'Field counts are unavailable for this account.',
};

/** A failed request or missing field assignment must never look like an empty queue. */
export function PendingFieldCount() {
  const [count, setCount] = useState<CountState>({ state: 'loading' });
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    void api<Summary>('/field-entries/summary').then(result => {
      if (result?.state !== 'unlinked' && !(result?.state === 'ready' && Number.isSafeInteger(result.pending)
        && result.pending >= 0 && typeof result.training === 'boolean')) throw Error('Invalid field count');
      if (active) setCount(result);
    }).catch(error => {
      if (!active) return;
      const code = error instanceof ConnectionError ? error.code : '';
      setCount({ state: code === 'field_connection_disabled' ? 'disabled' : code === 'forbidden' ? 'forbidden' : 'failed' });
    });
    return () => { active = false; };
  }, [refresh]);

  return <>
    <div role="status">{count.state === 'ready'
      ? <p className="admin-count">{count.pending}{count.training && <span> {count.pending === 1 ? 'training visit' : 'training visits'}</span>}</p>
      : <p>{notices[count.state]}</p>}</div>
    <button type="button" className="button-secondary field-count-refresh" title={count.state === 'failed' ? 'Retry field count' : 'Refresh field count'} disabled={count.state === 'loading'}
      onClick={() => { setCount({ state: 'loading' }); setRefresh(previous => previous + 1); }}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 7a7 7 0 0 1 11.6-1L20 9M4 15l2.3 3A7 7 0 0 0 17.9 17"/></svg>
      <span className="visually-hidden">{count.state === 'failed' ? 'Retry field count' : 'Refresh field count'}</span>
    </button>
  </>;
}
