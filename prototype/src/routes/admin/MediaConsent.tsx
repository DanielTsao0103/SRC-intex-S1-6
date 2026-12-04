import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AuthError, currentUser, requestJson, subscribeAuth } from '../../data/authApi';
import { PhotoRegister } from './PhotoRegister';
import { Panel, timestamp, Title } from './shared';

interface Grant {
  id: string;
  practicePath?: string;
  reference: string;
  subject: string;
  giver: string;
  minor: boolean;
  relationship: string | null;
  scope: string;
  grantedAt: string;
  withdrawnAt: string | null;
  withdrawnBy: string | null;
  images: { reference: string; description: string }[];
}

interface GrantPage { practiceEnabled: boolean; items: Grant[]; next: string | null }

export function MediaConsent() {
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  return <><Title>Image consent</Title>
    {user?.role === 'Admin' ? <div key={user.id}>
      <details><summary>Linked personal grants and withdrawals</summary><GrantList /></details>
      <PhotoRegister />
    </div> : <p>Only an administrator can review or withdraw image consent.</p>}
  </>;
}

function GrantList() {
  const [page, setPage] = useState<GrantPage | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement | null>(null);
  const confirmation = useRef<HTMLParagraphElement | null>(null);
  useEffect(() => {
    let active = true;
    setPage(null);
    setError('');
    setConfirm(null);
    requestJson<GrantPage>('GET', '/consents').then(result => {
      if (active) setPage(result);
    }).catch(() => { if (active) setError('Could not load consent records.'); });
    return () => { active = false; };
  }, [refresh]);
  useEffect(() => { if (confirm) confirmation.current?.focus(); }, [confirm]);

  async function more() {
    if (busy || !page?.next) return;
    setBusy(true);
    setError('');
    try {
      const next = await requestJson<GrantPage>('GET', '/consents?before=' + page.next);
      setPage({ ...next, items: [...page.items, ...next.items.filter(item => !page.items.some(row => row.id === item.id))] });
    } catch { setError('Could not load older records. Try again.'); }
    finally { setBusy(false); }
  }

  async function practice() {
    if (busy || confirm || !page?.practiceEnabled) return;
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const { item } = await requestJson<{ item: Grant }>('POST', '/consents/practice', { confirmPractice: true });
      if (!item.practicePath) throw Error('Unknown exercise');
      setPage(old => old && { ...old, items: [item, ...old.items.filter(row => row.id !== item.id)] });
      setNotice(item.withdrawnAt ? 'Practice consent is already withdrawn. The exercise cannot be reset.' :
        'Practice consent is ready. Open the exercise page before withdrawing it.');
    } catch (error) {
      setError(error instanceof AuthError && error.code === 'practice_unavailable' ?
        'The enrolled training identities are unavailable. Ask the course administrator to check the training setup.' :
        error instanceof AuthError && error.code === 'practice_conflict' ?
        'The exercise address or reference is in use. Existing records were left alone.' :
        'Could not confirm setup. Reload consent records or retry the same exercise.');
    } finally { setBusy(false); }
  }

  async function withdraw(grant: Grant) {
    if (busy || confirm !== grant.id) return;
    setBusy(true);
    setError('');
    try {
      const { item } = await requestJson<{ item: Grant }>('POST', '/consents/' + grant.id + '/withdraw',
        { reference: grant.reference, confirmWithdrawal: true });
      if (!item.withdrawnAt || item.id !== grant.id) throw Error('Unknown result');
      setPage(old => old && { ...old, items: old.items.map(row => row.id === item.id ? item : row) });
      setNotice(item.practicePath ? 'Practice withdrawal recorded. Reload the public exercise page to check it is hidden.' :
        'Withdrawal recorded. Check any separately distributed copies with the media custodian.');
      heading.current?.focus();
      setConfirm(null);
    } catch {
      setError('Could not confirm withdrawal. Reload the records to check the status before trying again.');
      setConfirm(null);
    } finally { setBusy(false); }
  }

  return <>
    <p>These records cover images linked to a person’s consent. Field records use the field review process.
      The licensed website photo library is managed separately.</p>
    <button type="button" className="button-secondary" disabled={busy}
      onClick={() => { setNotice(''); setRefresh(value => value + 1); }}>Reload consent records</button>
    {page?.practiceEnabled && !page.items.some(row => row.practicePath) && <Panel title="Course exercise">
      <p>Create one fictional consent record and publish an unlisted text page. Anyone with its link can read it
        until you withdraw practice consent. No photo is uploaded. The record is permanent and cannot be reset.</p>
      <button type="button" disabled={busy || !!confirm} onClick={() => void practice()}>
        Create or reopen the public practice page</button>
    </Panel>}
    {error && <p role="alert">{error}</p>}
    <p role="status">{notice || (!page && !error ? 'Loading consent records…' : '')}</p>
    {page?.items.length === 0 && <p>No image consent records are available for this workflow.</p>}
    {page?.items.map(grant => <Panel key={grant.id} title={grant.subject}
      headingRef={confirm === grant.id ? heading : undefined}>
      {grant.practicePath && (grant.withdrawnAt ? <p>Practice consent was permanently withdrawn. This exercise cannot be reset.</p> :
        <p><a href={'#' + grant.practicePath} target="_blank" rel="noopener noreferrer">Open the public practice page</a> (new tab).
          Only the training record below belongs to this exercise.</p>)}
      <dl className="admin-details">
        <div><dt>Consent reference</dt><dd>{grant.reference}</dd></div>
        <div><dt>Given by</dt><dd>{grant.giver}</dd></div>
        <div><dt>Granted</dt><dd>{timestamp(grant.grantedAt)}</dd></div>
        <div><dt>Scope</dt><dd>{grant.scope}</dd></div>
        <div><dt>Guardian relationship</dt><dd>{grant.minor ? grant.relationship || 'Missing' : 'Not applicable'}</dd></div>
        <div><dt>Status</dt><dd>{grant.withdrawnAt ?
          <>Withdrawn on {timestamp(grant.withdrawnAt)}{grant.withdrawnBy && <> by {grant.withdrawnBy}</>}</> :
          grant.practicePath ? 'Practice consent active.' : 'Recorded. Publication requires separate review.'}</dd></div>
      </dl>
      <p>{grant.practicePath ? 'Simulated media' : 'Linked images'}</p>
      <ul>{grant.images.map(image => <li key={image.reference}>{image.description} ({image.reference})</li>)}</ul>
      {!grant.withdrawnAt && (confirm === grant.id ? <>
        <p ref={confirmation} tabIndex={-1}>{grant.practicePath ?
          'Permanently withdraw practice consent and hide the public exercise page? The exercise cannot be reset.' :
          <>Withdraw {grant.subject}’s consent for {grant.images.length === 1 ? 'the linked image' : `all ${grant.images.length} linked images`}?
            This permanently withdraws the grant and hides website pages that depend on it. It cannot recall copies already downloaded.</>}</p>
        <div className="admin-actions">
          <button type="button" disabled={busy} onClick={() => void withdraw(grant)}>Confirm withdrawal</button>
          <button type="button" className="button-secondary" disabled={busy}
            onClick={() => { heading.current?.focus(); setConfirm(null); }}>Cancel withdrawal</button>
        </div>
      </> : <button type="button" className="button-secondary" disabled={busy || !!confirm}
        onClick={() => { setConfirm(grant.id); setNotice(''); setError(''); }}>{grant.practicePath ? 'Withdraw practice consent' : 'Withdraw consent'}</button>)}
    </Panel>)}
    {page?.next && <button type="button" disabled={busy || !!confirm} onClick={() => void more()}>Load older records</button>}
  </>;
}
