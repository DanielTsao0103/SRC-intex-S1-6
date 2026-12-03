import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';
import { AuthError, authMessage, currentUser, login, logout, refreshSession, sessionChecked, sessionError, subscribeAuth } from '../../data/authApi';
import '../../styles/login.css';

export function Login() {
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const checked = useSyncExternalStore(subscribeAuth, sessionChecked);
  const checkError = useSyncExternalStore(subscribeAuth, sessionError);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { refreshSession().catch(() => {}); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(null);
    try { await login(username.trim(), password); setPassword(''); }
    catch (caught) { setError(caught); if (caught instanceof AuthError && caught.code === 'invalid_credentials') setPassword(''); }
    finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true); setError(null);
    try { await logout(); }
    catch (caught) { setError(caught); }
    finally { setBusy(false); }
  }

  if (user) return <div className="login-page">
    <h1 tabIndex={-1}>You&rsquo;re signed in</h1>
    <p className="login-lead">Signed in as <strong>{user.displayName || user.username}</strong> ({user.role}).</p>
    <div className="login-card login-signed-in">
      <div className="login-actions">
        <a className="pill pill-dark" href="#/admin">Open staff area <span aria-hidden="true">↗</span></a>
        {user.role === 'Admin' && <a className="pill pill-white" href="#/admin/employees">Manage employee accounts</a>}
        <button type="button" className="button-secondary" disabled={busy} onClick={() => void signOut()}>Sign out</button>
      </div>
      {error != null && <p className="login-error" role="alert">{authMessage(error)}</p>}
    </div>
  </div>;

  const invalidCredentials = error instanceof AuthError && ['invalid_credentials', 'validation'].includes(error.code);
  const message = error != null ? authMessage(error) : busy ? null : checkError;
  return <div className="login-page">
    <h1 tabIndex={-1}>Employee log in</h1>
    <p className="login-lead">For SR&amp;C staff. Accounts are created by an administrator, so there is no sign up.</p>
    <div className="login-card">
      <form onSubmit={submit} noValidate>
        <label className="login-field">Username
          <input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={username} onChange={event => setUsername(event.target.value)} aria-invalid={invalidCredentials} aria-describedby={invalidCredentials ? 'login-error' : undefined} />
        </label>
        <label className="login-field">Password
          <input name="password" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} aria-invalid={invalidCredentials} aria-describedby={invalidCredentials ? 'login-error' : undefined} />
        </label>
        <div role="alert">{message && <p id="login-error" className="login-error">{message}</p>}</div>
        <button className="login-submit" type="submit" disabled={busy || !username.trim() || !password}>{busy ? 'Signing in…' : 'Log in'}</button>
      </form>
      <p className="login-note">{checked ? 'Forgot your password? Ask an administrator to reset it.' : 'Checking for an existing session…'}</p>
    </div>
  </div>;
}
