import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Landscape } from '../../components/Landscape';
import { InquiryPrivacyLink } from '../../components/InquiryPrivacyLink';
import { ApiError } from '../../data/http';
import { isParticipant, participantLabels, partnershipRequest, type Participant } from '../../data/partnership';
import { useDraftWarning } from '../../editor/useDraftWarning';
import type { InquiryType } from '../../fixtures/public';
import './partnership.css';

const prompts = {
  university: 'What would your students or faculty deliver?',
  institution: 'What resources or support could your organization offer?',
  business: 'What could your team contribute?',
  donor: 'Is there a project you’d like to support?',
  funder: 'Are there funding deadlines or reporting requirements?',
  'volunteer/mentor': 'What skills or availability would you like to share?',
  other: 'What else would you like us to know?',
};

export function Partnership({ token }: { token: string }) {
  const [state, setState] = useState<'loading' | 'ready' | 'complete' | 'used' | 'invalid' | 'error'>('loading');
  const [participant, setParticipant] = useState<Participant>('person');
  const [type, setType] = useState<InquiryType>('other');
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  useDraftWarning(dirty && state === 'ready', 'Leave without sending your partnership details?');
  useEffect(() => {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) { setState('invalid'); return; }
    const controller = new AbortController();
    setState('loading');
    partnershipRequest(token, undefined, controller.signal).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (data.complete) { setState('used'); return; }
      setParticipant(data.participant);
      setType(data.type);
      setState('ready');
    }).catch(reason => {
      if (!controller.signal.aborted) setState(reason instanceof ApiError && reason.status === 404 ? 'invalid' : 'error');
    });
    return () => controller.abort();
  }, [token, reload]);
  useEffect(() => {
    if (state === 'loading') return;
    heading.current?.focus({ preventScroll: true });
    document.title = (heading.current?.textContent ?? 'Partnership details') + ' | SR&C';
    window.scrollTo(0, 0);
  }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const fields = new FormData(event.currentTarget);
    const answers = Object.fromEntries(Array.from(fields, ([key, value]) => [key, String(value).trim()]));
    if (!answers.goal || !answers.timing || (participant !== 'person' && (!answers.organization || !answers.role))) {
      setError('Fill in each required field with more than spaces.');
      return;
    }
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      const { data } = await partnershipRequest(token, answers);
      if (data.complete) setState(data.alreadySaved ? 'used' : 'complete');
      else setError('Your details could not be saved. Please try again.');
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 404) setState('invalid');
      else setError('We couldn’t confirm your details. Your answers are still here. Try sending them again.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (state === 'loading') return <p role="status">Opening your invitation…</p>;
  if (state !== 'ready') {
    const saved = state === 'complete' || state === 'used';
    return <section className="partner-result">
      <h1 tabIndex={-1} ref={heading}>{saved ? (state === 'used' ? 'Details already received' : 'Thank you for sharing.')
        : state === 'error' ? 'We couldn’t open the form.' : 'This link is unavailable.'}</h1>
      <p>{saved ? 'Your partnership details are with your original inquiry. Reply to the confirmation email if you’d like to add anything.'
        : 'You can reply to your confirmation email to share more with the team.'}</p>
      {state === 'error' ? <button className="pill pill-dark" onClick={() => setReload(n => n + 1)}>Try again</button>
        : <a className="pill pill-dark" href="#/">Return home</a>}
    </section>;
  }

  const prompt = type === 'funder' || type === 'donor' || type === 'volunteer/mentor'
    ? type : participant === 'person' ? 'other' : participant;
  const organization = participant === 'university' ? 'University or college' : participant === 'business' ? 'Business name' : 'Organization name';
  return <div className="partner-page">
    <section className="partner-intro">
      <p className="partner-eyebrow">Partnership details</p>
      <h1 ref={heading} tabIndex={-1}>Let’s work together.</h1>
      <p>We have your inquiry. Tell us a little more so our team in the Solomon Islands can plan the next step with you.</p>
      <figure><Landscape eager /><figcaption>Uepi, Solomon Islands · Yvonne Green / DFAT · <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a></figcaption></figure>
    </section>
    <form onSubmit={submit} onChange={() => setDirty(true)}>
      <fieldset disabled={busy} className="partner-fields">
        <fieldset className="partner-options">
          <legend>Who are you representing?</legend>
          {Object.entries(participantLabels).map(([key, label]) => <label key={key}>
            <input type="radio" name="participant" value={key} checked={participant === key}
              onChange={() => { if (isParticipant(key)) setParticipant(key); }} />{label}
          </label>)}
        </fieldset>
        {participant !== 'person' && <div className="partner-org">
          <label>{organization}<input name="organization" autoComplete="organization" required maxLength={200} /></label>
          <label>Your role<input name="role" autoComplete="organization-title" required maxLength={120} /></label>
        </div>}
        <label>What would you like to do together?
          <textarea name="goal" required maxLength={1000} rows={3} placeholder="Share your idea or the outcome you hope for." />
        </label>
        <label>When would you like to start?
          <input name="timing" required maxLength={160} placeholder="A date, a season, or just exploring" />
        </label>
        <label key={prompt}>{prompts[prompt]} <span>(optional)</span>
          <textarea name="details" maxLength={1000} rows={2} />
        </label>
        <p>We’ll attach these answers to your inquiry. Please leave out sensitive personal or payment details. <InquiryPrivacyLink label="Privacy" /></p>
        {error && <p className="field-error" role="alert">{error}</p>}
        <button type="submit">{busy ? 'Sending…' : 'Send details'}</button>
      </fieldset>
    </form>
  </div>;
}
