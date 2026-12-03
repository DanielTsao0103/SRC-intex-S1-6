import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { AuthError, authMessage, login, refreshSession, staffSignInError, staffSignInMethod, startStaffSignIn, subscribeAuth } from '../../data/authApi';
import '../../styles/login.css';

function AuthenticatorGuide() {
  return <details className="login-guide">
    <summary>I need an authenticator app</summary>
    <ol>
      <li>
        <strong>Install the free app on your phone.</strong>
        <p>Search your phone’s app store for <strong>Google Authenticator</strong> by Google LLC, or use a link below. You can use it without a Google account.</p>
        <div className="login-stores">
          <a href="https://apps.apple.com/us/app/google-authenticator/id388497605" target="_blank" rel="noopener noreferrer">iPhone · App Store<span className="visually-hidden"> (opens in a new tab)</span></a>
          <a href="https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2" target="_blank" rel="noopener noreferrer">Android · Google Play<span className="visually-hidden"> (opens in a new tab)</span></a>
        </div>
      </li>
      <li>
        <strong>Connect your staff account.</strong>
        <p>On a computer, choose <strong>Set up authenticator</strong> below and follow the sign-in prompts. When the QR code appears, open Google Authenticator on your phone, tap <strong>+</strong>, then <strong>Scan a QR code</strong>. Allow camera access and point it at the screen.</p>
        <p><strong>Using just your phone?</strong> If the sign-in page shows a setup key, choose <strong>Enter a setup key</strong> in the app, name it SR&amp;C, and enter the key as time-based. Otherwise, open staff sign-in on a computer or ask your administrator for help.</p>
      </li>
      <li>
        <strong>Confirm the six-digit code.</strong>
        <p>Return to the sign-in page and enter the code beside your staff account. If it changes, use the new code. Next time, choose <strong>Continue to staff sign-in</strong> and open the app for a fresh code.</p>
      </li>
    </ol>
    <p>Keep your QR code, setup key and six-digit codes private. If you can’t install an app, contact your staff administrator before starting.</p>
  </details>;
}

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
          <h2 id="login-enroll-title">First time or replacing a phone?</h2>
          <p>An authenticator app makes six-digit codes on your phone, even without cell service. If you already have one, you can use it here.</p>
          <AuthenticatorGuide />
          <p><strong>New staff</strong> use the temporary password in the invitation. <strong>After an approved reset</strong>, use your current password.</p>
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
