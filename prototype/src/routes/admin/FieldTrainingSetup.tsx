import { useEffect, useState, type FormEvent } from 'react';
import { listAccounts, type StaffAccount } from '../../data/authApi';
import { useDraftWarning } from '../../editor/useDraftWarning';
import { api } from '../../field/connection';
import { Control, Panel } from './shared';

interface TrainingSetup {
  enabled: boolean;
  configured: boolean;
  recorderId?: string;
  reviewerId?: string;
  project?: string;
}

function isEligible(account: StaffAccount): boolean {
  return account.active && account.role === 'Editor' && /^training\./i.test(account.username);
}

const directory = <a href="#/admin/employees?task=directory">Employees &amp; roles</a>;

/** Only the signed-in administrator can select the two practice accounts. */
export function FieldTrainingSetup({ adminId }: { adminId: string }) {
  const [setup, setSetup] = useState<TrainingSetup | null>(null);
  const [accounts, setAccounts] = useState<StaffAccount[]>([]);
  const [recorderId, setRecorderId] = useState('');
  const [reviewerId, setReviewerId] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [attempted, setAttempted] = useState(false);

  useDraftWarning(Boolean((recorderId || reviewerId) && !setup?.configured),
    'Leave and discard the training account choices? Cancel to keep editing.');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const saved = await api<TrainingSetup>('/field-training');
        const directoryAccounts = saved.enabled ? await listAccounts() : [];
        if (!active) return;
        // A drop after sending can mean success. Trust the readback and retain only still-eligible choices.
        const eligibleIds = new Set(directoryAccounts.filter(isEligible).map(account => account.id));
        setRecorderId(id => !saved.configured && eligibleIds.has(id) ? id : '');
        setReviewerId(id => !saved.configured && eligibleIds.has(id) ? id : '');
        setAccounts(directoryAccounts);
        setSetup(saved);
      } catch {
        if (active) setLoadFailed(true);
      }
    }
    void load();
    return () => { active = false; };
  }, [refresh]);

  function reload() {
    setLoadFailed(false);
    setSetup(null);
    setConfirmed(false);
    setRefresh(value => value + 1);
  }

  const eligible = accounts.filter(isEligible);
  const completePair = recorderId !== reviewerId && [recorderId, reviewerId].every(id =>
    eligible.some(account => account.id === id)
  );

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!completePair || !confirmed || saving || !setup?.enabled || setup.configured) return;
    setSaving(true);
    try {
      await api('/field-training', { recorderId, reviewerId }, adminId);
    } catch {
      // A lost response can still mean the pair was saved. Read the authoritative setup below.
    } finally {
      setAttempted(true);
      setSaving(false);
      reload();
    }
  }

  function accountName(id?: string) {
    const account = accounts.find(item => item.id === id);
    if (!account) return 'Account unavailable';
    if (!account.active) return `${account.username} (disabled)`;
    return account.role === 'Editor' ? account.username : `${account.username} (Editor role required)`;
  }

  if (loadFailed) return <Panel title="Field training">
    <p role="alert">Could not verify the saved training pair. Check again before setting up training.</p>
    <button type="button" onClick={reload}>Check training setup again</button>
  </Panel>;
  if (!setup?.enabled) return null;
  if (setup.configured) return <Panel title="Field training">
    <p role="status">The training pair is saved for {setup.project || 'the private training project'}.</p>
    <dl>
      <dt>Training recorder</dt><dd>{accountName(setup.recorderId)}</dd>
      <dt>Training reviewer</dt><dd>{accountName(setup.reviewerId)}</dd>
    </dl>
    <p>The pair is fixed. Disable or re-enable either account in {directory}.</p>
  </Panel>;

  return <Panel title="Field training">
    <p>Use two active Editors with usernames starting with <code>training.</code> for private practice visits.
      Create or re-enable them in {directory}. General field access is managed separately.</p>
    {attempted && <p role="alert">The server has no saved pair. Check the accounts and try again.</p>}
    {eligible.length < 2 ? <p role="status">Two eligible accounts are required to set up training.</p> :
      <form aria-label="Set up field training" onSubmit={save}>
        <Control label="Training recorder">
          <select required disabled={saving} value={recorderId} onChange={event => {
            setRecorderId(event.target.value);
            setConfirmed(false);
          }}>
            <option value="">Choose a recorder</option>
            {eligible.filter(account => account.id !== reviewerId).map(account =>
              <option key={account.id} value={account.id}>{account.username}</option>)}
          </select>
        </Control>
        <Control label="Training reviewer">
          <select required disabled={saving} value={reviewerId} onChange={event => {
            setReviewerId(event.target.value);
            setConfirmed(false);
          }}>
            <option value="">Choose a reviewer</option>
            {eligible.filter(account => account.id !== recorderId).map(account =>
              <option key={account.id} value={account.id}>{account.username}</option>)}
          </select>
        </Control>
        <label className="check-label">
          <input type="checkbox" required disabled={saving || !completePair} checked={confirmed}
            onChange={event => setConfirmed(event.target.checked)} />
          I confirm this creates an isolated private training project and links only these two practice accounts.
          The pair is permanent.
        </label>
        <div className="admin-actions">
          <button type="submit" disabled={saving || !confirmed || !completePair}>
            {saving ? 'Saving training setup…' : 'Set up field training'}
          </button>
        </div>
      </form>}
  </Panel>;
}
