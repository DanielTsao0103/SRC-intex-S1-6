import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { AuthError, authMessage, login, refreshSession, staffSignInError, staffSignInMethod, startStaffSignIn, subscribeAuth } from '../../data/authApi';
import '../../styles/login.css';

export function Login() {
  const method = useSyncExternalStore(subscribeAuth, staffSignInMethod);
  const providerError = staffSignInError();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try { await login(username.trim(), password); setPassword(''); }
    catch (caught) { setError(authMessage(caught)); if (caught instanceof AuthError && caught.code === 'invalid_credentials') setPassword(''); }
    finally { setBusy(false); }
  }

  return <div className="login-page">
    <p className="login-back"><a href="#/">&larr; Back to home</a></p>
    <h1 tabIndex={-1}>{method === 'cognito' ? 'Staff sign-in' : 'Employee log in'}</h1>
    <p className="login-lead">{method === 'cognito'
      ? 'Use your SR&C account to open the staff dashboard.'
      : 'For SR&C staff. Accounts are created by an administrator, so there is no sign up.'}</p>
    <div className={method === 'cognito' ? 'login-card login-managed' : 'login-card'}>
      {method === 'cognito' ? <>
        {providerError && <p role="alert" className="login-error">{providerError}</p>}
        <p>Enter your password, then get a fresh six-digit code from your authenticator app.</p>
        <button className="login-submit" type="button" onClick={() => startStaffSignIn()}>Continue to staff sign-in</button>
        <section className="login-enroll" aria-labelledby="login-enroll-title">
          <h2 id="login-enroll-title">First time signing in?</h2>
          <p>Use the temporary password in your invitation. You’ll choose a new password and scan a QR code with your phone.</p>
          <button className="login-setup" type="button" onClick={() => startStaffSignIn('enroll')}>Set up authenticator</button>
        </section>
        <details className="login-help">
          <summary>Need help signing in?</summary>
          <p><strong>Limited coverage?</strong> Your app generates codes offline. You still need internet on the device you’re signing in with.</p>
          <p><strong>Lost your phone?</strong> Contact your staff administrator to verify your identity and reset your authenticator. Once approved, choose Set up authenticator with your existing password.</p>
          <p><strong>Invitation expired?</strong> Ask your administrator for a new one. Keep your QR code and sign-in codes private.</p>
        </details>
      </> : method === null ? <>
        <p role="alert">Staff sign-in is temporarily unavailable.</p>
        <button className="login-submit" type="button" disabled={busy} onClick={async () => {
          setBusy(true);
          try { await refreshSession(); } catch { /* The retry state stays visible. */ }
          finally { setBusy(false); }
        }}>{busy ? 'Checking sign-in…' : 'Try again'}</button>
      </> : <>
        <form onSubmit={submit} noValidate>
          <label className="login-field">Username
            <input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={username} onChange={event => setUsername(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? 'login-error' : undefined} />
          </label>
          <div className="login-field">
            <label htmlFor="employee-password">Password</label>
            <span className="login-password">
              <input id="employee-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? 'login-error' : undefined} />
              <button type="button" className="login-show" aria-pressed={showPassword} onClick={() => setShowPassword(shown => !shown)}>{showPassword ? 'Hide' : 'Show'}<span className="visually-hidden"> password</span></button>
            </span>
          </div>
          <div role="alert" aria-live="assertive">{error && <p id="login-error" className="login-error">{error}</p>}</div>
          <button className="login-submit" type="submit" disabled={busy || !username.trim() || !password}>{busy ? 'Signing in…' : 'Log in'}</button>
        </form>
        <p className="login-note">Forgot your password? Ask an administrator to reset it.</p>
      </>}
    </div>
  </div>;
}
