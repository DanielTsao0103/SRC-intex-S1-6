import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';
import { AuthError, authMessage, createAccount, currentUser, listAccounts, refreshSession, staffRoles, subscribeAuth, updateAccount, type StaffAccount, type StaffRole } from '../../data/authApi';

/** Real employee accounts. Only a signed-in Admin sees the controls; the server enforces it too. */
export function AccountManager() {
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const [search, setSearch] = useState('');
  const [accounts, setAccounts] = useState<StaffAccount[]>([]);
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ username: '', displayName: '', role: 'Editor' as StaffRole, password: '' });
  const [resetFor, setResetFor] = useState<{ id: string; password: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setAccounts(await listAccounts()); }
    catch (error) { setStatus({ kind: 'error', text: authMessage(error) }); }
  }, []);
  useEffect(() => { refreshSession().catch(() => {}); }, []);
  useEffect(() => { if (user?.role === 'Admin') void load(); }, [user?.role, load]);

  if (!user) return <section className="account-manager"><h2>Employee accounts</h2><p>Sign in with an Admin account to create employees and set their roles. <a href="#/login">Go to log in</a></p></section>;
  if (user.role !== 'Admin') return <section className="account-manager"><h2>Employee accounts</h2><p>Only an Admin can create accounts or change roles. You are signed in as {user.username} ({user.role}).</p></section>;

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true); setStatus(null); setFields({});
    try { await action(); setStatus({ kind: 'ok', text: success }); await load(); return true; }
    catch (error) {
      if (error instanceof AuthError) setFields(error.fields);
      setStatus({ kind: 'error', text: authMessage(error) }); return false;
    } finally { setBusy(false); }
  }
  async function create(event: FormEvent) {
    event.preventDefault();
    const done = await run(() => createAccount({ ...form, username: form.username.trim(), displayName: form.displayName.trim() }), `Account "${form.username.trim()}" created. Share the password with them in person.`);
    if (done) setForm({ username: '', displayName: '', role: 'Editor', password: '' });
  }

  const term = search.trim().toLowerCase();
  const matches = accounts.filter(account =>
    [account.username, account.displayName, account.role].some(value => value?.toLowerCase().includes(term))
  );

  return <section className="account-manager">
    <h2>Add staff member</h2>
    <p>Signed in as {user.username} (Admin). New accounts are created here; there is no public sign up.</p>
    <form className="account-form" onSubmit={create} noValidate aria-label="Create employee account">
      <label>Username<input value={form.username} autoComplete="off" autoCapitalize="none" spellCheck={false} required onChange={event => setForm({ ...form, username: event.target.value })} aria-invalid={Boolean(fields.username)} />{fields.username && <span className="field-error">{fields.username}</span>}</label>
      <label>Display name (optional)<input value={form.displayName} autoComplete="off" onChange={event => setForm({ ...form, displayName: event.target.value })} /></label>
      <label>Role<select value={form.role} onChange={event => setForm({ ...form, role: event.target.value as StaffRole })}>{staffRoles.map(role => <option key={role}>{role}</option>)}</select>{fields.role && <span className="field-error">{fields.role}</span>}</label>
      <label>Temporary password<input type="password" value={form.password} autoComplete="new-password" required onChange={event => setForm({ ...form, password: event.target.value })} aria-invalid={Boolean(fields.password)} />{fields.password && <span className="field-error">{fields.password}</span>}</label>
      <button className="pill pill-dark" type="submit" disabled={busy || !form.username.trim() || !form.password}>Create account</button>
    </form>
    <p className="account-status" role="status" data-kind={status?.kind}>{status?.text}</p>
    <h2>Staff directory</h2>
    <label className="admin-control directory-search">Search staff
      <input type="search" placeholder="Name, username or role" value={search} onChange={event => setSearch(event.target.value)} />
    </label>
    <div className="admin-table-scroll" role="region" aria-label="Staff directory" tabIndex={0}>
    <table className="account-table">
      <caption>Employee accounts</caption>
      <thead><tr><th scope="col">Username</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col">Last log in</th><th scope="col">Actions</th></tr></thead>
      <tbody>{matches.map(account => <tr key={account.id}>
        <th scope="row">{account.username}{account.displayName ? <><br /><small>{account.displayName}</small></> : null}</th>
        <td data-label="Role"><select aria-label={`Role for ${account.username}`} value={account.role} disabled={busy} onChange={event => { void run(() => updateAccount(account.id, { role: event.target.value as StaffRole }), `Role for "${account.username}" is now ${event.target.value}.`); }}>{staffRoles.map(role => <option key={role}>{role}</option>)}</select></td>
        <td data-label="Status">{account.active ? 'Active' : 'Disabled'}</td>
        <td data-label="Last log in">{account.lastLoginAt ? new Date(account.lastLoginAt).toLocaleString() : 'Never'}</td>
        <td data-label="Actions">
          <button type="button" className="button-secondary" disabled={busy} onClick={() => { void run(() => updateAccount(account.id, { active: !account.active }), `"${account.username}" ${account.active ? 'disabled and signed out' : 'enabled'}.`); }}>{account.active ? 'Disable' : 'Enable'}</button>{' '}
          <button type="button" className="button-secondary" onClick={() => setResetFor(resetFor?.id === account.id ? null : { id: account.id, password: '' })}>Reset password</button>
          {resetFor?.id === account.id && <form className="inline-reset" onSubmit={event => { event.preventDefault(); void run(() => updateAccount(account.id, { password: resetFor.password }), `Password reset for "${account.username}". They were signed out.`).then(done => { if (done) setResetFor(null); }); }}>
            <input type="password" aria-label={`New password for ${account.username}`} autoComplete="new-password" value={resetFor.password} onChange={event => setResetFor({ id: account.id, password: event.target.value })} />
            <button type="submit" className="button-secondary" disabled={busy || resetFor.password.length < 8}>Save</button>
          </form>}
        </td>
      </tr>)}</tbody>
    </table></div>
    {term && !matches.length && <p role="status">No staff match your search.</p>}
  </section>;
}
