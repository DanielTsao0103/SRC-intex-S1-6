import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { AuthError, authMessage, login, refreshSession, requestJson, staffSignInError, staffSignInMethod, startStaffSignIn, subscribeAuth } from '../../data/authApi';
import appStoreQr from './authenticator-app-store.png';
import googlePlayQr from './authenticator-google-play.png';
import '../../styles/login.css';

const stores = {
  apple: { label: 'Apple', name: 'App Store', qr: appStoreQr, url: 'https://apps.apple.com/us/app/google-authenticator/id388497605' },
  android: { label: 'Android', name: 'Google Play', qr: googlePlayQr, url: 'https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2' },
};
type Platform = keyof typeof stores;

// Browser hints only choose a starting view. A narrow desktop window still needs a phone QR.
function installDevice(): { kind: 'phone' | 'tablet' | 'desktop'; platform: Platform | null } {
  const { userAgent, maxTouchPoints } = navigator;
  // iPadOS can identify as a Mac when requesting desktop pages.
  if (/iPad/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)) {
    return { kind: 'tablet', platform: 'apple' };
  }
  if (/iPhone|iPod/i.test(userAgent)) return { kind: 'phone', platform: 'apple' };
  if (/Android/i.test(userAgent)) return { kind: /Mobile/i.test(userAgent) ? 'phone' : 'tablet', platform: 'android' };
  return { kind: 'desktop', platform: null };
}

// Reveal the result without moving keyboard focus away from the selected control.
function revealSetup(target: HTMLElement | null) {
  if (!target?.getClientRects().length) return;
  const { top, bottom } = target.getBoundingClientRect();
  if (top < 0 || bottom > window.innerHeight) target.scrollIntoView({ block: 'center' });
}

function AuthenticatorGuide({ mode }: { mode: 'managed' | 'login' | 'pairing' }) {
  const [device] = useState(installDevice);
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [otherDevice, setOtherDevice] = useState(false);
  const summary = useRef<HTMLElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const choosing = !device.platform || otherDevice;
  const selected = choosing ? platform : device.platform;
  const store = selected && stores[selected];

  useEffect(() => {
    revealSetup(result.current);
  }, [platform, otherDevice]);

  return <details className="login-guide" onToggle={event => {
    if (event.target !== event.currentTarget) return;
    if (event.currentTarget.open) revealSetup(result.current);
    else if (mode === 'pairing') revealSetup(event.currentTarget.parentElement?.querySelector('.login-account img') ?? null);
  }}>
    <summary ref={summary}>{mode === 'pairing' ? 'Don’t have an authenticator app?' : 'I need an authenticator app'}</summary>
    <p>Install <strong>Google Authenticator</strong> by Google LLC. You can use it without a Google account.</p>
    {choosing && <div className="login-platforms" role="group" aria-label="Choose your device">
      {(['apple', 'android'] as const).map(id =>
        <button key={id} type="button" aria-pressed={platform === id} onClick={() => setPlatform(id)}>
          {stores[id].label}
        </button>)}
    </div>}
    <div ref={result} aria-live="polite" aria-atomic="true">
      {store && <div className="login-store">
        {choosing && <>
          <p>Scan with your phone’s camera to install the app.</p>
          <img src={store.qr} alt={store.name + ' download QR code'} width="180" height="180" />
        </>}
        <a href={store.url} target="_blank" rel="noopener noreferrer">
          Open {store.name}<span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </div>}
    </div>
    {device.platform && <button className="login-device-switch" type="button" onClick={() => {
      setOtherDevice(!otherDevice);
      setPlatform(null);
    }}>{otherDevice ? 'Install on this ' + device.kind : 'Install on another device'}</button>}
    {mode === 'pairing' ? <button className="login-continue" type="button" onClick={() => {
      // Close the native disclosure and keep keyboard focus on its visible control.
      summary.current?.click();
      summary.current?.focus();
    }}>Continue to account setup</button> : <details className="login-connect">
      <summary>How to connect your account</summary>
      <p>{mode === 'login' ? 'Sign in with your staff username and password.' : <>Choose <strong>Set up authenticator</strong> below and sign in.</>}</p>
      <p>In the app, tap <strong>+</strong>. Choose <strong>Scan a QR code</strong> for the private account code on another screen, or <strong>Enter a setup key</strong> to use the key on this device.</p>
      <p>Return here and enter the six-digit code. Keep your QR code, setup key and sign-in codes private.</p>
    </details>}
  </details>;
}

function Pairing({ qr, setupKey }: { qr?: string; setupKey?: string }) {
  const [device] = useState(installDevice);
  return <div className="login-pair">
    <div className="login-account">
      <p>In your authenticator app, tap <strong>+</strong>, then <strong>Scan a QR code</strong>.</p>
      {qr && <img alt="Authenticator enrollment QR code" width="216" height="216" src={qr} />}
      {setupKey && <details>
        <summary>{device.kind === 'desktop' ? 'Use a setup key instead' : 'Show setup key for this ' + device.kind}</summary>
        <p>In the app, tap <strong>+</strong> and choose <strong>Enter a setup key</strong>. Use your staff username as the label, choose <strong>Time based</strong> and enter this private key.</p>
        <code>{setupKey}</code>
      </details>}
      <p className="login-note">Keep your QR code and setup key private.</p>
    </div>
    <AuthenticatorGuide mode="pairing" />
  </div>;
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

  if (method === 'cognito-app') return <EmployeeSignIn />;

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
          <AuthenticatorGuide mode="managed" />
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

type Challenge = {
  step: 'new-password' | 'setup' | 'code';
  flow: string;
  expiresIn: number;
  qr?: string;
  key?: string;
  retry?: boolean;
  code?: string;
};

export function EmployeeSignIn({onFieldLogin}: {onFieldLogin?: () => Promise<void>}) {
  const Heading = onFieldLogin ? 'h2' : 'h1';
  const [username, setUsername] = useState('');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [value, setValue] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);
  const step = challenge?.step ?? 'password';
  const code = step === 'code' || step === 'setup';
  const first = step === 'password';

  function reset(message = '') {
    setChallenge(null); setValue(''); setShow(false); setError(message);
  }
  useEffect(() => {
    // Keep the QR and setup instructions in view on the first pairing screen.
    // Returning staff and anyone retrying a code can start typing immediately.
    if (step === 'code' || (step === 'setup' && challenge?.retry)) codeInput.current?.focus();
    else {
      heading.current?.focus();
      if (step === 'setup') revealSetup(document.querySelector('.login-account img'));
    }
    if (!onFieldLogin) document.title = (heading.current?.textContent ?? 'Employee log in') + ' | SR&C';
  }, [challenge, step]);
  useEffect(() => {
    if (!challenge) return;
    const timer = window.setTimeout(() => reset('Your sign-in expired. Enter your password again.'), challenge.expiresIn * 1000);
    return () => window.clearTimeout(timer);
  }, [challenge]);

  function cancel() {
    if (challenge) void requestJson('POST', '/session/challenge', { step: 'cancel', flow: challenge.flow }).catch(() => {});
    reset();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !value || (code && value.length !== 6)) return;
    setBusy(true); setError(''); setShow(false);
    const fields = first ? { username: username.trim(), password: value } :
      { flow: challenge?.flow, ...(code ? { code: value } : { newPassword: value }) };
    setValue('');
    try {
      const result = await requestJson<Challenge | { step: 'complete' }>('POST', '/session/challenge', { step, ...fields });
      if (result.step === 'complete') {
        if (!await refreshSession()) reset('Unable to open your workspace. Sign in again.');
        else await onFieldLogin?.();
        return;
      }
      setChallenge(result.retry ? { ...challenge, ...result } : result);
      if (result.retry) {
        if (result.code === 'mfa_code_mismatch' && step === 'code') {
          setError('That code didn’t match. Use a fresh code from your current authenticator. If you recently recovered access, use the replacement entry.');
        } else {
          setError(code ? 'That code didn’t work. Wait for a new code and try again.' : 'Choose a new password that meets the requirements above.');
        }
      }
    } catch (caught) {
      const messages: Record<string, string> = {
        restart: 'Sign-in was interrupted or expired. Enter your password again.',
        mfa_required: 'Your authenticator needs a fresh sign-in. Enter your password, then use a new code.',
        staff_access: 'This account isn’t linked to an active employee. Contact your administrator.',
        unavailable: 'Staff sign-in is temporarily unavailable. Please try again.',
      };
      reset((caught instanceof AuthError && messages[caught.code]) || authMessage(caught));
    } finally { setBusy(false); }
  }

  return <div className="login-page login-in-app">
    {(!first || !onFieldLogin) && <p className="login-back">{first ? <a href="#/">&larr; Back to home</a> :
      <button type="button" disabled={busy} onClick={cancel}>&larr; Back to log in</button>}</p>}
    <Heading ref={heading} tabIndex={-1}>{first ? 'Employee log in' : step === 'new-password' ? 'Create a password' :
      step === 'setup' ? 'Connect your app' : 'Enter your code'}</Heading>
    <p className="login-lead" id="login-instructions">{first ? onFieldLogin ? 'Use the same username, password and authenticator you use for the admin page.' : 'Enter your staff username and password. New employees can find them in their invitation.' :
      step === 'new-password' ? 'Replace your temporary password with one only you know.' :
      step === 'setup' ? 'Your authenticator app will generate six-digit codes for signing in to SR&C.' :
      <>Open your authenticator app and find the six-digit code for <strong>{username.trim()}</strong>.</>}</p>
    <div className="login-card">
      {step === 'setup' && <Pairing qr={challenge?.qr} setupKey={challenge?.key} />}
      <form onSubmit={submit} key={step}>
        {first && <label className="login-field">Username
          <input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={32}
            value={username} disabled={busy} onChange={event => setUsername(event.target.value)} />
        </label>}
        {code ? <label className="login-field">Six-digit code
          <input ref={codeInput} className="login-digits" type="text" inputMode="numeric" autoComplete="one-time-code" name="code"
            required pattern="[0-9]{6}" placeholder="000 000" spellCheck={false} value={value} disabled={busy}
            onChange={event => setValue(event.target.value.replace(/\s/g, '').replace(/[^0-9]/g, '').slice(0, 6))}
            aria-invalid={Boolean(error)} aria-describedby="login-instructions login-code-help login-error" />
        </label> : <div className="login-field">
          <label htmlFor="employee-password">{first ? 'Password' : 'New password'}</label>
          <span className="login-password">
            <input id="employee-password" name="password" type={show ? 'text' : 'password'} required maxLength={256}
              autoComplete={first ? 'current-password' : 'new-password'} disabled={busy} value={value} onChange={event => setValue(event.target.value)}
              aria-describedby={first ? 'login-error' : 'password-help login-error'} />
            <button className="login-show" type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}<span className="visually-hidden"> password</span></button>
          </span>
          {!first && <p id="password-help" className="login-note">Use at least 14 characters, including uppercase and lowercase letters, a number and a symbol.</p>}
        </div>}
        {code && <p className="login-note" id="login-code-help">If the code changes, use the newest one. No text message is needed.</p>}
        <div id="login-error" role="alert">{error && <p className="login-error">{error}</p>}</div>
        <button className="login-submit" disabled={busy || !value || (first && !username.trim()) || (code && value.length !== 6)}
          type="submit">{busy ? 'Checking…' : code ? 'Verify and log in' : first ? 'Log in' : 'Save and continue'}</button>
      </form>
      {first && <AuthenticatorGuide mode="login" />}
      <details className="login-help"><summary>Need help signing in?</summary>
        <p>Lost your phone, forgot your password or have an expired invitation? Ask your staff administrator to verify your identity and help you regain access.</p>
        <p>Codes work offline. The device opening this website needs an internet connection.</p>
      </details>
    </div>
  </div>;
}
