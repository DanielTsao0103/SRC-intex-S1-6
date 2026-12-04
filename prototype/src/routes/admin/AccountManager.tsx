import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { useDraftWarning } from '../../editor/useDraftWarning';
import { filterStaffAccounts, type EmployeeStatus, type LoginPeriod } from './employeeFilters';
import { AuthError, authMessage, createAccount, currentUser, deleteAccount, listAccounts, refreshSession, setEmployeePassword, staffInvitationsEnabled, staffManagementEnabled, staffSignInMethod, staffRoleLabel, staffRoles, subscribeAuth, updateAccount, type StaffAccount, type StaffRole } from '../../data/authApi';

const emptyForm = { username: '', displayName: '', role: 'Editor' as StaffRole, password: '', email: '' };
const usernameHint = '3–32 characters. Use letters, numbers, dots, dashes or underscores.';
const passwordHint = 'Use 8–128 characters.';
type FieldErrors = Record<string, string>;

/** Keep the field name stable while its associated instructions change to an error. */
function AccountField({ id, label, hint, error, children }: {
  id: string; label: string; hint?: string; error?: string; children: ReactNode;
}) {
  return <div className="account-form-field">
    <label htmlFor={id}>{label}</label>
    {children}
    {(error || hint) && <small id={`${id}-help`} className={error ? 'field-error' : undefined}>{error || hint}</small>}
  </div>;
}

// A saved role may no longer match the search. Keep focus on the same row
// when possible, or return to the filter if the entire row disappeared.
function restoreDirectoryFocus(id: string) {
  requestAnimationFrame(() => {
    if (document.activeElement !== document.body) return;
    (document.getElementById(id) ?? document.getElementById('staff-directory-search'))?.focus();
  });
}

/** A focused editor keeps credentials out of the employee list and saved drafts. */
function EmployeeEditor({ account, close, saved }: { account: StaffAccount; close: () => void; saved: (message: string) => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [username, setUsername] = useState(account.username);
  const [displayName, setDisplayName] = useState(account.displayName);
  const [role, setRole] = useState(account.role);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [fields, setFields] = useState<FieldErrors>({});
  const dirty = username !== account.username || displayName !== account.displayName || role !== account.role || Boolean(password);
  useDraftWarning(dirty, 'Leave and discard unsaved employee changes?');
  useEffect(() => {
    dialog.current?.showModal();
    // React's autoFocus runs before a native dialog becomes focusable.
    dialog.current?.querySelector<HTMLInputElement>('#employee-edit-username')?.focus();
  }, []);
  function dismiss() {
    if (!busy && (!dirty || window.confirm('Discard unsaved employee changes?'))) close();
  }
  async function submit(work: () => Promise<unknown>, message: string, finish = false) {
    setBusy(true); setError(''); setFields({}); setNotice('');
    try {
      await work();
      setPassword('');
      if (finish) { close(); await saved(message); }
      else { setNotice(message); await refreshSession(); }
    } catch (problem) {
      setError(authMessage(problem));
      if (problem instanceof AuthError) setFields(problem.fields);
    } finally { setBusy(false); }
  }
  return <dialog ref={dialog} className="employee-dialog" aria-labelledby="employee-editor-title"
    onCancel={event => { event.preventDefault(); dismiss(); }}>
    <div className="employee-dialog-heading"><h2 id="employee-editor-title">Edit employee</h2>
      <button type="button" className="button-secondary" disabled={busy} onClick={dismiss}>Close</button></div>
    <p>{account.username}</p>
    <form onSubmit={event => {
      event.preventDefault();
      void submit(() => updateAccount(account.id, { username: username.trim(), displayName: displayName.trim(), role }), 'Employee updated. Username or role changes sign them out.', true);
    }}>
      <AccountField id="employee-edit-username" label="Username" hint={usernameHint} error={fields.username}>
        <input id="employee-edit-username" autoFocus required minLength={3} maxLength={32} pattern="[A-Za-z0-9._-]+"
          autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={busy} value={username}
          aria-describedby="employee-edit-username-help" aria-invalid={Boolean(fields.username)} onChange={event => setUsername(event.target.value)} />
      </AccountField>
      <AccountField id="employee-edit-name" label="Display name" hint="Optional. Up to 80 characters." error={fields.displayName}>
        <input id="employee-edit-name" maxLength={80} disabled={busy} value={displayName}
          aria-describedby="employee-edit-name-help" onChange={event => setDisplayName(event.target.value)} />
      </AccountField>
      <AccountField id="employee-edit-role" label="Role" error={fields.role}>
        <select id="employee-edit-role" disabled={busy} value={role} aria-invalid={Boolean(fields.role)}
          aria-describedby={fields.role ? 'employee-edit-role-help' : undefined} onChange={event => setRole(event.target.value as StaffRole)}>
          {staffRoles.map(item => <option key={item} value={item}>{staffRoleLabel[item]}</option>)}
        </select>
      </AccountField>
      <p className="employee-help">Changing the username or role signs this employee out. Their history and authenticator stay with the same account.</p>
      <button className="pill pill-dark" disabled={busy || (username === account.username && displayName === account.displayName && role === account.role)}>Save changes</button>
    </form>
    <form onSubmit={event => {
      event.preventDefault();
      void submit(() => setEmployeePassword(account.id, password), 'Temporary password set. Share it privately; the employee must choose a new password at sign-in.');
    }}>
      <h3>Change password</h3>
      <p className="employee-help">Current passwords are private. Set a temporary password to sign them out and require a new one at their next sign-in.</p>
      <AccountField id="employee-edit-password" label="New temporary password" hint="14–128 characters, with uppercase, lowercase, numbers and a symbol." error={fields.password}>
        <input id="employee-edit-password" type="password" required minLength={14} maxLength={128} autoComplete="new-password"
          disabled={busy || account.identityLinked === false} value={password} aria-describedby="employee-edit-password-help"
          aria-invalid={Boolean(fields.password)} onChange={event => setPassword(event.target.value)} />
      </AccountField>
      {account.identityLinked === false && <p className="employee-help">A verified sign-in identity is needed before changing the password.</p>}
      <button className="button-secondary" disabled={busy || password.length < 14 || account.identityLinked === false}>Set temporary password</button>
    </form>
    {error && <p role="alert" className="field-error">{error}</p>}
    <p role="status">{busy ? 'Saving…' : notice}</p>
  </dialog>;
}

/** Real employee accounts. Only a signed-in Admin sees the controls; the server enforces it too. */
export function AccountManager() {
  const method = useSyncExternalStore(subscribeAuth, staffSignInMethod);
  const invitations = useSyncExternalStore(subscribeAuth, staffInvitationsEnabled);
  const management = useSyncExternalStore(subscribeAuth, staffManagementEnabled);
  const localPasswords = method === 'password';
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(() => new URLSearchParams(window.location.hash.split('?')[1]).get('task') === 'add');
  const [loading, setLoading] = useState(true);
  const [directoryError, setDirectoryError] = useState('');
  const [accounts, setAccounts] = useState<StaffAccount[]>([]);
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});
  const [form, setForm] = useState(emptyForm);
  const formRef = useRef<HTMLFormElement>(null);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, StaffRole>>({});
  const [resetFor, setResetFor] = useState<{ id: string; password: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusFilter, setStatusFilter] = useState<EmployeeStatus>('current');
  const [roleFilter, setRoleFilter] = useState<StaffRole | ''>('');
  const [loginFilter, setLoginFilter] = useState<LoginPeriod>('any');
  const [filterTime, setFilterTime] = useState(Date.now);
  const includeDeleted = statusFilter === 'deleted' || statusFilter === 'all';
  useEffect(() => {
    // Keep rolling login windows accurate while the directory stays open.
    const timer = window.setInterval(() => setFilterTime(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const [editFor, setEditFor] = useState<StaffAccount | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const resetInput = useRef<HTMLInputElement>(null);
  const directoryRequest = useRef(0);
  const pendingAccount = (localPasswords || invitations) && Boolean(form.email.trim() || form.username.trim() || form.displayName.trim() ||
    form.password || form.role !== emptyForm.role || resetFor?.password);
  // Search can hide a row without discarding its pending role change.
  const pendingRole = accounts.some(({ id, role }) => roleDrafts[id] && roleDrafts[id] !== role);
  useDraftWarning(user?.role === 'Admin' && (pendingAccount || pendingRole),
    'Leave and discard unsaved staff changes? Cancel to keep editing.');

  const load = useCallback(async () => {
    setLoading(true);
    setDirectoryError('');
    const request = ++directoryRequest.current;
    try {
      const result = await listAccounts(includeDeleted);
      if (request === directoryRequest.current) setAccounts(result);
    }
    catch (error) {
      if (request !== directoryRequest.current) return;
      setDirectoryError(authMessage(error));
      if (error instanceof AuthError && error.status === 401) await refreshSession().catch(() => {});
    } finally { if (request === directoryRequest.current) setLoading(false); }
  }, [includeDeleted]);
  useEffect(() => { refreshSession().catch(() => {}); }, []);
  useEffect(() => { if (user?.role === 'Admin') void load(); }, [user?.role, user?.id, load]);

  if (!user) return <section className="account-manager"><h2>Employee accounts</h2><p>Sign in with an Admin account to create employees and set their roles. <a href="#/login">Go to log in</a></p></section>;
  if (user.role !== 'Admin') return <section className="account-manager"><h2>Employee accounts</h2><p>Only an Admin can create accounts or change roles. You are signed in as {user.username} ({staffRoleLabel[user.role]}).</p></section>;

  async function run(action: () => Promise<unknown>, success: string, onFieldErrors?: (errors: FieldErrors) => void) {
    setBusy(true); setStatus(null);
    try { await action(); setStatus({ kind: 'ok', text: success }); await load(); return true; }
    catch (error) {
      if (error instanceof AuthError && error.status === 401) await refreshSession().catch(() => {});
      if (error instanceof AuthError && Object.keys(error.fields).length) onFieldErrors?.(error.fields);
      setStatus({ kind: 'error', text: authMessage(error) }); return false;
    } finally { setBusy(false); }
  }
  function reportFields(errors: FieldErrors) {
    setFields(errors);
    // Follow visual order even when the API returns its errors in another order.
    const first = Object.keys(emptyForm).find(name => errors[name]);
    if (first) requestAnimationFrame(() => {
      const input = formRef.current?.elements.namedItem(first);
      if (input instanceof HTMLElement) input.focus();
    });
  }
  function editField<K extends keyof typeof emptyForm>(field: K, value: (typeof emptyForm)[K]) {
    setForm(current => ({ ...current, [field]: value }));
    if (fields[field]) setFields(current => ({ ...current, [field]: '' }));
  }
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = { ...form, username: form.username.trim(), displayName: form.displayName.trim() };
    const errors: FieldErrors = {};
    if (!/^[A-Za-z0-9._-]{3,32}$/.test(input.username)) errors.username = `Enter a username. ${usernameHint}`;
    if (input.displayName.length > 80) errors.displayName = 'Shorten the display name to 80 characters or fewer.';
    if (localPasswords && (input.password.length < 8 || input.password.length > 128)) errors.password = `Enter a temporary password. ${passwordHint}`;
    if (invitations && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email.trim())) errors.email = 'Enter the employee’s work email.';
    if (Object.keys(errors).length) {
      setStatus({ kind: 'error', text: 'Check the highlighted account fields.' });
      reportFields(errors);
      return;
    }
    setFields({});
    setShowPassword(false);
    const { password, email, ...staff } = input;
    const done = await run(() => createAccount(invitations ? { ...staff, email: email.trim() } : { ...staff, password }),
      invitations ? `Invitation sent for ${input.username}. They’ll set a password and connect their authenticator at first sign-in.`
        : `Account "${input.username}" created. Share the password privately.`, reportFields);
    if (done) setForm(emptyForm);
  }
  async function applyRole(account: StaffAccount) {
    const role = roleDrafts[account.id];
    if (!role || role === account.role) return;
    const saved = await run(() => updateAccount(account.id, { role }), `Role for "${account.username}" changed to ${staffRoleLabel[role]}.`);
    if (saved) {
      setRoleDrafts(current => {
        const next = { ...current };
        delete next[account.id];
        return next;
      });
      restoreDirectoryFocus(`staff-account-role-${account.id}`);
    }
  }

  function closeReset(id: string) {
    setResetFor(null);
    restoreDirectoryFocus(`staff-reset-${id}`);
  }
  function toggleReset(id: string) {
    if (resetFor?.id === id) {
      closeReset(id);
      return;
    }
    if (resetFor?.password && !window.confirm('Discard the unfinished password reset and switch employees?')) {
      // Bring the original employee back if a directory filter hid their row.
      if (!resetInput.current) {
        setSearch(''); setStatusFilter('current'); setRoleFilter(''); setLoginFilter('any');
      }
    } else {
      setShowResetPassword(false);
      setResetFor({ id, password: '' });
    }
    requestAnimationFrame(() => resetInput.current?.focus());
  }

  const term = search.trim().toLowerCase();
  const matches = filterStaffAccounts(accounts, { search, status: statusFilter, role: roleFilter, login: loginFilter }, filterTime);
  const filtered = Boolean(term || statusFilter !== 'current' || roleFilter || loginFilter !== 'any');

  return <section className="account-manager">
    <div className="workspace-heading">
      <h2>Staff directory</h2>
      {(localPasswords || invitations) && <button type="button" className={adding ? 'button-secondary' : 'pill pill-dark'}
        style={{ minHeight: 44 }} aria-expanded={adding} aria-controls="staff-add-panel" onClick={() => {
          setAdding(!adding);
          requestAnimationFrame(() => document.getElementById(adding ? 'staff-directory-search' : 'staff-username')?.focus());
        }}>{adding ? 'Close staff form' : localPasswords ? 'Add staff member' : 'Invite staff member'}</button>}
    </div>
    <div id="staff-add-panel" hidden={!adding}>
    <h3>{localPasswords ? 'Add staff member' : 'Invite a staff member'}</h3>
    {invitations && <p>Use the employee’s own work email. They’ll receive a temporary password and set up an authenticator on their first sign-in. Every sign-in requires a code.</p>}
    {(localPasswords || invitations) && <form className="account-form" ref={formRef} onSubmit={create} noValidate aria-label="Create employee account">
      <AccountField id="staff-username" label="Username" hint={usernameHint} error={fields.username}>
        <input id="staff-username" name="username" disabled={busy} value={form.username} autoComplete="off" autoCapitalize="none"
          spellCheck={false} required aria-describedby="staff-username-help" aria-invalid={Boolean(fields.username)}
          onChange={event => editField('username', event.target.value)} />
      </AccountField>
      <AccountField id="staff-display-name" label="Display name (optional)" hint="Up to 80 characters." error={fields.displayName}>
        <input id="staff-display-name" name="displayName" disabled={busy} value={form.displayName} autoComplete="off"
          aria-describedby="staff-display-name-help" aria-invalid={Boolean(fields.displayName)}
          onChange={event => editField('displayName', event.target.value)} />
      </AccountField>
      {invitations ? <AccountField id="staff-email" label="Work email" hint="Check the address before sending the invitation." error={fields.email}>
        <input id="staff-email" name="email" type="email" required maxLength={254} disabled={busy} autoComplete="off"
          aria-describedby="staff-email-help" aria-invalid={Boolean(fields.email)} value={form.email}
          onChange={event => editField('email', event.target.value)} />
      </AccountField> : <AccountField id="staff-password" label="Temporary password" hint={passwordHint} error={fields.password}>
        <span className="login-password">
          <input id="staff-password" name="password" type={showPassword ? 'text' : 'password'} disabled={busy} value={form.password} required autoComplete="new-password"
            aria-describedby="staff-password-help" aria-invalid={Boolean(fields.password)}
            onChange={event => editField('password', event.target.value)} />
          <button className="login-show" type="button" disabled={busy} aria-controls="staff-password" onClick={() => setShowPassword(value => !value)}>{showPassword ? 'Hide' : 'Show'}<span className="visually-hidden"> password</span></button>
        </span>
      </AccountField>}
      <AccountField id="staff-role" label="Role" error={fields.role}>
        <select id="staff-role" name="role" disabled={busy} value={form.role} aria-invalid={Boolean(fields.role)}
          aria-describedby={fields.role ? 'staff-role-help' : undefined} onChange={event => editField('role', event.target.value as StaffRole)}>
          {staffRoles.map(role => <option key={role} value={role}>{staffRoleLabel[role]}</option>)}
        </select>
      </AccountField>
      <div className="account-form-actions">
        <button className="pill pill-dark" type="submit" disabled={busy}>{invitations ? 'Send invitation' : 'Create account'}</button>
      </div>
    </form>}
    </div>
    {!localPasswords && <div id="staff-enrollment-help" tabIndex={-1}>
      {!invitations && <p>Ask your identity administrator to invite the employee and link their staff account.
        {method === 'cognito-app' ? ' The employee signs in with the temporary password in their invitation and follows the setup steps here.' :
          <> The employee chooses <strong>Set up authenticator</strong> on the sign-in page and uses their invitation.</>}</p>}
      <details className="login-help">
        <summary>Help an employee replace a lost phone</summary>
        <ol>
          <li>Have another administrator verify the employee’s identity. Choose <strong>Disable</strong> below to end their staff sessions.</li>
          <li>Ask the identity administrator to sign the employee out of Cognito and remove the lost authenticator.</li>
          <li>After the reset is confirmed, restore access and choose <strong>Enable</strong>. {method === 'cognito-app' ? 'Have the employee sign in with their current password and pair their replacement phone.' :
            <>Have the employee select <strong>Set up authenticator</strong> and verify a new code on their own device.</>}</li>
        </ol>
        <p>Keep passwords, QR codes and verification codes private. Disabling an account here does not remove its authenticator.</p>
      </details>
    </div>}
    <p className="account-status" role="status" data-kind={status?.kind}>{status?.text}</p>
    {loading && <p role="status">Loading staff directory…</p>}
    {directoryError && <p role="alert">{directoryError}{' '}
      <button type="button" className="button-secondary" disabled={loading} onClick={() => void load()}>Retry loading staff</button>
    </p>}
    {!loading && !directoryError && !accounts.length && <p role="status">No staff accounts are available.</p>}
    {accounts.some(account => account.active && account.identityLinked === false) &&
      <p>For staff marked “Needs identity link”, ask the identity administrator to verify and link their existing account before sign-in.</p>}
    <div className="employee-directory-tools">
      <label className="admin-control directory-search">Search staff
        <input id="staff-directory-search" type="search" placeholder="Name, username, email or role" value={search} onChange={event => setSearch(event.target.value)} />
      </label>
      <div className="employee-directory-filters" role="group" aria-label="Filter employees">
        <label className="admin-control">Status
          <select aria-label="Status" value={statusFilter} onChange={event => setStatusFilter(event.target.value as EmployeeStatus)}>
            <option value="current">Current employees</option><option value="active">Active</option>
            <option value="disabled">Deactivated</option>
            {management && <><option value="deleted">Deleted</option><option value="all">All including deleted</option></>}
          </select>
        </label>
        <label className="admin-control">Role
          <select aria-label="Role" value={roleFilter} onChange={event => setRoleFilter(event.target.value as StaffRole | '')}>
            <option value="">All roles</option>
            {staffRoles.map(role => <option key={role} value={role}>{staffRoleLabel[role]}</option>)}
          </select>
        </label>
        <label className="admin-control">Last login
          <select aria-label="Last login" value={loginFilter} onChange={event => { setLoginFilter(event.target.value as LoginPeriod); setFilterTime(Date.now()); }}>
            <option value="any">Any time</option><option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option><option value="30d">Last 30 days</option>
            <option value="never">Never logged in</option>
          </select>
        </label>
        <button type="button" className="button-secondary" disabled={busy || loading} onClick={() => { setFilterTime(Date.now()); void load(); }}>Refresh</button>
        {filtered && <button type="button" className="button-secondary" onClick={() => {
          setSearch(''); setStatusFilter('current'); setRoleFilter(''); setLoginFilter('any');
        }}>Clear filters</button>}
      </div>
    </div>
    <p className="employee-help">Deactivated employees keep their records and can be enabled again. Last login shows completed sign-ins, not current online status.</p>
    {!loading && !directoryError && <p role="status">Showing {matches.length} of {accounts.length} employees in this view.</p>}
    {management && <p className="employee-help">2FA shows whether an authenticator is enrolled. Deleting a disabled employee removes access and keeps their past logs and interactions.</p>}
    <div className="admin-table-scroll" role="region" aria-label="Staff directory" aria-busy={loading} tabIndex={0}>
    <table className="account-table">
      <caption>Employee accounts</caption>
      <thead><tr><th scope="col">Username</th>{management && <><th scope="col">Work email</th><th scope="col">2FA</th></>}<th scope="col">Role</th><th scope="col">Status</th><th scope="col">Last log in</th><th scope="col">Actions</th></tr></thead>
      <tbody>{matches.map(account => <tr key={account.id}>
        <th scope="row">{account.username}{account.displayName ? <><br /><small>{account.displayName}</small></> : null}</th>
        {management && <><td data-label="Work email" className="employee-email">{account.email || (account.mfaStatus === 'unknown' ? 'Unable to check' : 'Not recorded')}</td>
          <td data-label="2FA"><span className="employee-mfa" data-state={account.mfaStatus ?? 'unknown'}>
            {account.mfaStatus === 'active' ? 'Active' : account.mfaStatus === 'not_set_up' ? 'Not set up' : account.mfaStatus === 'not_linked' ? 'Needs sign-in setup' : 'Unable to check'}
          </span></td></>}
        <td data-label="Role">
          <select id={`staff-account-role-${account.id}`} aria-label={`Role for ${account.username}`}
            value={roleDrafts[account.id] ?? account.role} disabled={busy || Boolean(account.archivedAt)}
            onChange={event => {
              const role = event.target.value as StaffRole;
              setRoleDrafts(current => ({ ...current, [account.id]: role }));
            }}>
            {staffRoles.map(role => <option key={role} value={role}>{staffRoleLabel[role]}</option>)}
          </select>
          {roleDrafts[account.id] && roleDrafts[account.id] !== account.role && <div className="staff-role-change">
            <small id={`role-help-${account.id}`}>Applying signs this employee out.</small>
            <button type="button" className="button-secondary" disabled={busy} aria-label={`Apply role for ${account.username}`}
              aria-describedby={`role-help-${account.id}`} onClick={() => void applyRole(account)}>Apply role</button>
          </div>}
        </td>
        <td data-label="Status">{account.archivedAt ? 'Deleted' : !account.active ? 'Disabled' : account.identityLinked === false ? 'Needs identity link' : 'Active'}</td>
        <td data-label="Last log in">{account.lastLoginAt ? new Date(account.lastLoginAt).toLocaleString() : 'Never'}</td>
        <td data-label="Actions">
          {!account.archivedAt && <div className="employee-row-actions">
          {management && <button id={`staff-edit-${account.id}`} type="button" className="button-secondary" disabled={busy} aria-label={`Edit ${account.username}`}
            onClick={() => setEditFor(account)}>Edit</button>}
          <button type="button" className="button-secondary employee-disable" disabled={busy} onClick={() => { void run(() => updateAccount(account.id, { active: !account.active }), `"${account.username}" ${account.active ? 'disabled and signed out' : 'enabled'}.`); }}>{account.active ? 'Disable' : 'Enable'}</button>
          {management && <button type="button" className="employee-delete" disabled={busy || account.active}
            aria-label={`Delete ${account.username}`} title={account.active ? 'Disable this employee first' : 'Delete employee and keep history'}
            onClick={() => {
              if (window.confirm(`Delete ${account.username}? They will be removed from the employee list and cannot sign in. Their past logs and interactions will be kept.`))
                void run(() => deleteAccount(account.id), `"${account.username}" deleted. Their history was kept.`)
                  .then(done => { if (done) restoreDirectoryFocus('staff-directory-search'); });
            }}>Delete</button>}
          </div>}
          {localPasswords && <button id={`staff-reset-${account.id}`} type="button" className="button-secondary"
            disabled={busy} aria-expanded={resetFor?.id === account.id} onClick={() => toggleReset(account.id)}>
            {resetFor?.id === account.id ? 'Cancel reset' : 'Reset password'}
          </button>}
          {localPasswords && resetFor?.id === account.id && <form className="inline-reset" onSubmit={event => {
            event.preventDefault();
            setShowResetPassword(false);
            void run(() => updateAccount(account.id, { password: resetFor.password }),
              `Password reset for "${account.username}". They were signed out.`).then(done => {
              if (done) closeReset(account.id);
            });
          }}>
            <AccountField id="staff-reset-password" label="New password" hint={passwordHint}>
              <span className="login-password">
                <input id="staff-reset-password" ref={resetInput} type={showResetPassword ? 'text' : 'password'} aria-label={`New password for ${account.username}`} autoComplete="new-password"
                  required disabled={busy} aria-describedby="staff-reset-password-help" value={resetFor.password}
                  onChange={event => setResetFor({ id: account.id, password: event.target.value })} />
                <button className="login-show" type="button" disabled={busy} aria-controls="staff-reset-password" onClick={() => setShowResetPassword(value => !value)}>{showResetPassword ? 'Hide' : 'Show'}<span className="visually-hidden"> password</span></button>
              </span>
            </AccountField>
            <button type="submit" className="button-secondary"
              disabled={busy || resetFor.password.length < 8 || resetFor.password.length > 128}>Save</button>
          </form>}
        </td>
      </tr>)}</tbody>
    </table></div>
    {filtered && !loading && !directoryError && !matches.length && <p role="status">No employees match these filters. Clear filters to see all current employees.</p>}
    {editFor && <EmployeeEditor key={editFor.id} account={editFor} close={() => {
      setEditFor(null); restoreDirectoryFocus(`staff-edit-${editFor.id}`);
    }} saved={async message => {
      setStatus({ kind: 'ok', text: message });
      setRoleDrafts(current => { const next = { ...current }; delete next[editFor.id]; return next; });
      await refreshSession(); await load();
    }} />}
  </section>;
}
