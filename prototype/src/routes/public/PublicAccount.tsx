import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AuthError, requestJson } from '../../data/authApi';
import { Login, Pairing } from './Login';

const choices = { donor: 'I’m a donor', university: 'I represent a university', organization: 'I represent another organization' };
type Interest = keyof typeof choices;
type Profile = { email: string; name: string; interests: Interest[] | null; university: string; organization: string };
type Challenge = { step: 'setup' | 'code'; flow: string; qr?: string; key?: string };
type Response = { profile: Profile | null } | Challenge;
const headings = {
  login: 'Log in', register: 'Create an account', setup: 'Set up your app', code: 'Enter your code',
  welcome: 'Tell us about yourself', profile: 'My profile', edit: 'Edit profile',
};
type Step = keyof typeof headings;
const issues: Record<string, string> = {
  invalid_credentials: 'Check your email and password and try again.',
  invalid_code: 'Wait for a new code in your app and try again.',
  rate_limited: 'Please wait a minute before trying again.',
  registered: 'This email already has a demo account. Choose Log in to continue.',
  restart: 'Your session expired. Please log in again.',
  validation: 'Check your details and fill in each required field.',
};

/** A public profile never supplies a staff role or a verified affiliation. */
export function PublicAccount({ embedded, onSession }: { embedded: boolean; onSession?: (active: boolean) => void }) {
  const [step, setStep] = useState<Step>('login');
  const [checking, setChecking] = useState(true);
  const [staff, setStaff] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [retry, setRetry] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const digits = useRef<HTMLInputElement>(null);
  const pairing = step === 'setup' || step === 'code';
  const registering = step === 'register';
  const editing = step === 'welcome' || step === 'edit';

  useEffect(() => {
    let live = true;
    requestJson<{ profile: Profile | null }>('GET', '/public-account').then(({ profile }) => {
      if (!live) return;
      setProfile(profile);
      onSession?.(Boolean(profile));
      setStep(profile ? profile.interests ? 'profile' : 'welcome' : 'login');
    }).catch(() => { if (live) setError('We couldn’t check your profile. Close this window and try again.'); })
      .finally(() => { if (live) setChecking(false); });
    return () => { live = false; };
  }, [onSession]);

  useEffect(() => {
    if (checking || staff) return;
    if (step === 'code' || (step === 'setup' && retry)) digits.current?.focus();
    else heading.current?.focus();
    if (embedded && !retry && heading.current) heading.current.closest('dialog')?.scrollTo(0, 0);
    if (!embedded) document.title = headings[step] + ' | SR&C';
  }, [step, checking, staff, embedded, retry]);

  function change(next: Step) {
    setError(''); setShow(false); setRetry(0); setChallenge(null); setStep(next);
  }
  useEffect(() => {
    if (!challenge) return;
    const timer = window.setTimeout(() => {
      change('login'); setError('Setup expired. Start again to get a fresh code.');
    }, 600_000);
    return () => window.clearTimeout(timer);
  }, [challenge]);

  async function send(body: object) {
    if (busy) return;
    setBusy(true); setError(''); setShow(false);
    try {
      const result = await requestJson<Response>('POST', '/public-account', body);
      if ('profile' in result) {
        setProfile(result.profile);
        onSession?.(Boolean(result.profile));
        if (!result.profile) setEmail('');
        change(result.profile ? result.profile.interests ? 'profile' : 'welcome' : 'login');
      } else {
        setChallenge(result); setStep(result.step);
      }
    } catch (cause) {
      const code = cause instanceof AuthError ? cause.code : '';
      if (code === 'restart' || (pairing && code === 'registered')) {
        setProfile(null); onSession?.(false); change('login');
      }
      if (code === 'invalid_code') setRetry(n => n + 1);
      setError(issues[code] || 'We couldn’t finish that step. Try again.');
    } finally { setBusy(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (pairing) {
      const code = fields.get('code');
      if (digits.current) digits.current.value = '';
      void send({ step: 'verify', code, flow: challenge?.flow });
    } else if (editing) {
      void send({ step: 'profile', name: fields.get('name'), interests: fields.getAll('interests'),
        university: fields.get('university'), organization: fields.get('organization') });
    } else {
      const password = fields.get('password');
      event.currentTarget.querySelector<HTMLInputElement>('input[name=password]')!.value = '';
      void send({ step, name: fields.get('name'), email: email.trim(), password });
    }
  }

  if (checking) return <p role="status">Checking your profile…</p>;
  if (staff) return <Login embedded={embedded} onBack={() => setStaff(false)} />;
  return <div className="login-page login-in-app public-account">
    {(registering || pairing) && <p className="login-back"><button type="button" disabled={busy}
      onClick={() => change('login')}>← Back to log in</button></p>}
    <h1 ref={heading} tabIndex={-1}>{headings[step]}</h1>
    <p className="login-lead">{step === 'login' ? 'Use your email to access your SR&C profile.' :
      registering ? 'After this, you’ll connect an authenticator app to protect your account.' :
      step === 'setup' ? 'Connect an authenticator once. It can make codes even without cell service.' :
      step === 'code' ? <>Enter the six-digit code for <strong>{email}</strong> from your authenticator.</> :
      step === 'welcome' ? 'Choose any that apply. You can change these later.' : profile?.email}</p>
    <div className="login-card">
      {step === 'setup' && <Pairing qr={challenge?.qr} setupKey={challenge?.key} visitor />}
      {step === 'profile' && profile ? <>
        <h2>{profile.name}</h2>
        <ul>{profile.interests?.includes('donor') && <li>Donor</li>}
          {profile.university && <li>University · {profile.university}</li>}
          {profile.organization && <li>Organization · {profile.organization}</li>}</ul>
        {(profile.organization || profile.university) && <p className="login-note">This affiliation is unverified. Only approved representatives can manage an organization’s page.</p>}
        <button type="button" className="login-setup" disabled={busy} onClick={() => change('edit')}>Edit profile</button>
      </> : <form key={step} onSubmit={submit}>
        {editing && profile ? <ProfileFields profile={profile} /> : pairing ?
          <label className="login-field">Six-digit code
            <input ref={digits} name="code" className="login-digits" pattern="[0-9]{6}" autoComplete="one-time-code"
              inputMode="numeric" placeholder="000 000" required onInput={event => {
                event.currentTarget.value = event.currentTarget.value.replace(/[^0-9]/g, '').slice(0, 6);
              }} />
          </label> : <>
          {registering && <label className="login-field">Full name<input name="name" autoComplete="name" maxLength={100} required pattern=".*\S.*" /></label>}
          <label className="login-field">Email<input name="email" autoComplete="username" type="email" autoCapitalize="none"
            spellCheck={false} maxLength={254} required value={email} onChange={event => setEmail(event.target.value)} /></label>
          <div className="login-field"><label htmlFor="public-password">Password</label>
            <span className="login-password">
              <input id="public-password" name="password" type={show ? 'text' : 'password'} autoComplete={registering ? 'new-password' : 'current-password'}
                required minLength={registering ? 12 : 1} maxLength={128} aria-describedby={registering ? 'public-password-help' : undefined} />
              <button type="button" className="login-show" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}<span className="visually-hidden"> password</span></button>
            </span>
            {registering && <span className="login-note" id="public-password-help">Use at least 12 characters.</span>}
          </div>
        </>}
        {pairing && <p className="login-note">Codes change every 30 seconds. Use the newest one in your app.</p>}
        <button className="login-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : editing ? 'Save profile' :
          registering ? 'Continue to setup' : step === 'setup' ? 'Verify and continue' : step === 'code' ? 'Verify and log in' : 'Log in'}</button>
      </form>}
      <div role="alert">{error && <p className="login-error">{error}</p>}</div>
      {step === 'login' && <>
        <p className="account-create">New here? <button className="account-link" disabled={busy} onClick={() => change('register')}>Create an account</button></p>
        <div className="account-staff"><button type="button" className="account-link" disabled={busy} onClick={() => { change('login'); setStaff(true); }}>Staff log in</button>
          <span>Use the invitation from your manager.</span></div>
      </>}
      {step === 'edit' && <button type="button" className="account-link" disabled={busy} onClick={() => change('profile')}>Cancel</button>}
      {profile && <button type="button" className="account-link" disabled={busy} onClick={() => void send({ step: 'logout' })}>Sign out</button>}
    </div>
    <p className="account-demo">Use test details. Demo profiles last until the server stops.</p>
  </div>;
}

function ProfileFields({ profile }: { profile: Profile }) {
  const [selected, setSelected] = useState(profile.interests ?? []);
  return <>
    <label className="login-field">Full name<input name="name" autoComplete="name" maxLength={100} required pattern=".*\S.*" defaultValue={profile.name} /></label>
    <fieldset><legend>How are you involved? (optional)</legend>
      {(Object.keys(choices) as Interest[]).map(item => <div key={item}>
        <label className="account-choice"><input type="checkbox" name="interests" value={item}
          checked={selected.includes(item)} onChange={e => setSelected(e.target.checked ? [...selected, item] : selected.filter(x => x !== item))} />{choices[item]}</label>
        {item !== 'donor' && selected.includes(item) && <label className="login-field">{item === 'university' ? 'University name' : 'Organization name'}
          <input required maxLength={100} pattern=".*\S.*" name={item} defaultValue={profile[item]} /></label>}
      </div>)}
    </fieldset>
    {selected.some(x => x !== 'donor') && <p className="login-note">This adds a private affiliation to your profile. SR&amp;C must verify it before you can manage an organization’s page.</p>}
  </>;
}
