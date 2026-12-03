import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';
import { AuthError, authMessage, currentUser, login, logout, refreshSession, sessionChecked, subscribeAuth } from '../../data/authApi';
import '../../styles/login.css';

export function Login() {
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const checked = useSyncExternalStore(subscribeAuth, sessionChecked);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => { refreshSession().catch(() => {}); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try { await login(username.trim(), password); setPassword(''); }
    catch (caught) { setError(authMessage(caught)); if (caught instanceof AuthError && caught.code === 'invalid_credentials') setPassword(''); }
    finally { setBusy(false); }
  }

  if (user) return <div className="login-page">
    <p className="login-back"><a href="#/">&larr; Back to home</a></p>
    <h1 tabIndex={-1}>You&rsquo;re signed in</h1>
    <p className="login-lead">Signed in as <strong>{user.displayName || user.username}</strong> ({user.role}).</p>
    <div className="login-card login-signed-in">
      <div className="login-actions">
        <a className="pill pill-dark" href="#/admin">Open staff area <span aria-hidden="true">↗</span></a>
        {user.role === 'Admin' && <a className="pill pill-white" href="#/admin/employees">Manage employee accounts</a>}
        <button type="button" className="button-secondary" onClick={() => { logout().catch(() => {}); }}>Sign out</button>
      </div>
    </div>
  </div>;

  return <div className="login-page">
    <p className="login-back"><a href="#/">&larr; Back to home</a></p>
    <h1 tabIndex={-1}>Employee log in</h1>
    <p className="login-lead">For SR&amp;C staff. Accounts are created by an administrator, so there is no sign up.</p>
    <div className="login-card">
      <form onSubmit={submit} noValidate>
        <label className="login-field">Username
          <input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={username} onChange={event => setUsername(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? 'login-error' : undefined} />
        </label>
        <label className="login-field">Password
          <span className="login-password">
            <input name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? 'login-error' : undefined} />
            <button type="button" className="login-show" aria-pressed={showPassword} onClick={() => setShowPassword(shown => !shown)}>{showPassword ? 'Hide' : 'Show'}<span className="visually-hidden"> password</span></button>
          </span>
        </label>
        <div role="alert" aria-live="assertive">{error && <p id="login-error" className="login-error">{error}</p>}</div>
        <button className="login-submit" type="submit" disabled={busy || !username.trim() || !password}>{busy ? 'Signing in…' : 'Log in'}</button>
      </form>
      <p className="login-note">{checked ? 'Forgot your password? Ask an administrator to reset it.' : 'Checking for an existing session…'}</p>
    </div>
  </div>;
}
