import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { Landscape } from '../../components/Landscape';
import { InquiryPrivacyLink } from '../../components/InquiryPrivacyLink';
import { ApiError } from '../../data/http';
import { isParticipant, participantLabels, partnershipRequest, type Participant } from '../../data/partnership';
import { useDraftWarning } from '../../editor/useDraftWarning';
import type { InquiryType } from '../../fixtures/public';
import { giftError, giftFields, latestGiftDate, partnershipProfile } from '../../data/partnershipFields';
import './partnership.css';

type Values = Record<string, string>;
const regionNames = new Intl.DisplayNames('en', { type: 'region' });
const currencyNames = new Intl.DisplayNames('en', { type: 'currency' });
function optionName(code: string, value: string) {
  if (code === 'giftCurrency') return value + ' · ' + currencyNames.of(value);
  if (code.endsWith('Country') && value.length === 2) return regionNames.of(value) ?? value;
  return value;
}

export function Partnership({ token }: { token: string }) {
  const [state, setState] = useState<'loading' | 'ready' | 'complete' | 'used' | 'invalid' | 'error'>('loading');
  const [participant, setParticipant] = useState<Participant>('person');
  const [type, setType] = useState<InquiryType>('other');
  const [step, setStep] = useState<1 | 2>(1);
  const [values, setValues] = useState<Values>({});
  const [canReuse, setCanReuse] = useState(false);
  const [reuse, setReuse] = useState(false);
  const [reportGift, setReportGift] = useState(false);
  const profile = partnershipProfile(type, participant);
  const giftQuestions = reportGift ? giftFields(values) : [];
  const questions = reportGift ? profile.questions.filter(field => field.code === 'nextStep') : profile.questions;
  const original = canReuse && participant !== 'person' && reuse;
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [invalidGift, setInvalidGift] = useState<{ code: string; message: string } | null>(null);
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
      setReportGift(Boolean(data.reportGift));
      setCanReuse(data.canReuse);
      setReuse(data.canReuse);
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
  }, [state, step]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    setError('');
    if (step === 1) {
      const form = event.currentTarget;
      for (const control of Array.from(form.elements)) {
        if ((control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) &&
            control.required && !control.value.trim()) {
          control.focus();
          setError('Please fill in the required fields using more than spaces.');
          return;
        }
      }
      setStep(2);
      return;
    }
    const answers: Record<string, string | boolean> = {
      participant, useOriginal: original,
    };
    if (reportGift) {
      answers.reportGift = true;
      for (const field of giftQuestions) {
        const problem = giftError(field, values);
        if (problem) {
          setInvalidGift({ code: field.code, message: problem });
          const input = event.currentTarget.elements.namedItem(field.code);
          if (input instanceof HTMLElement) {
            input.focus();
            input.scrollIntoView({ block: 'center' });
          }
          return;
        }
        if (values[field.code]?.trim()) answers[field.code] = values[field.code].trim();
      }
    } else {
      answers.goal = values.goal.trim();
      answers.timing = values.timing.trim();
      answers.details = values.details?.trim() ?? '';
    }
    if (participant !== 'person' && !original) {
      answers.organization = values[participant + '-organization'].trim();
      answers.role = values[participant + '-role'].trim();
    }
    // Only send fields from the currently visible path, even after switching roles.
    for (const { code } of questions) {
      if (values[code]?.trim()) answers[code] = values[code].trim();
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
      <p>{saved ? 'We saved your details with your original inquiry. Our team can follow up at the email address you provided.'
        : 'If you need help, contact SR&C and include your inquiry reference.'}</p>
      {saved && reportGift && <p>Staff will check the gift and who can issue a receipt. This message does not confirm payment or tax deductibility.</p>}
      {state === 'error' ? <button className="pill pill-dark" onClick={() => setReload(n => n + 1)}>Try again</button>
        : <a className="pill pill-dark" href={saved ? "#/" : "#/contact"}>{saved ? "Return home" : "Contact SR&C"}</a>}
    </section>;
  }

  const organization = participant === 'university' ? 'University or college' : participant === 'business' ? 'Business name' : 'Organization name';
  function bind(key: string) {
    return {
      value: values[key] ?? '',
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setValues(previous => ({ ...previous, [key]: event.target.value })),
    };
  }

  return <div className="partner-page">
    <section className="partner-intro">
      <p className="partner-eyebrow">{reportGift ? 'Gift details' : 'Partnership details'}</p>
      <h1 ref={heading} tabIndex={-1}>{reportGift ? (step === 1 ? 'Your receipt request' : 'Review a past gift') : step === 1 ? 'Let’s work together.' : profile.title}</h1>
      <p>{step === 1 && reportGift ? 'We have your inquiry and email address. Tell us who you represent, then add the details of one gift for review.'
        : step === 1 ? 'We have your message and contact details. Tell us what you have in mind so our team can plan the next step with you.'
        : reportGift ? 'We’ll compare your report with our records and check who can issue a receipt. This form does not collect a payment or establish tax deductibility.'
        : 'Share what you know so far. You can skip anything you’ve already told us or haven’t decided yet.'}</p>
      <figure><Landscape eager /><figcaption>Uepi, Solomon Islands · Yvonne Green / DFAT · <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a></figcaption></figure>
    </section>
    <form onSubmit={submit} onChange={() => { setDirty(true); setError(''); setInvalidGift(null); }}>
      <div className="partner-progress">
        <span>Step {step} of 2</span><span>{step === 1 ? 'About you' : reportGift ? 'Gift details' : 'Project details'}</span>
        <div aria-hidden="true"><i /><i className={step === 2 ? 'complete' : ''} /></div>
      </div>
      <fieldset disabled={busy} className="partner-fields">
        {step === 1 ? <>
          <fieldset className="partner-options">
            <legend>Who are you representing?</legend>
            {Object.entries(participantLabels).map(([key, label]) => <label key={key}>
              <input type="radio" name="participant" value={key} checked={participant === key}
                onChange={() => { if (isParticipant(key)) setParticipant(key); }} />{label}
            </label>)}
          </fieldset>
          {participant !== 'person' && canReuse && <label className="partner-reuse">
            <input type="checkbox" checked={reuse} onChange={e => setReuse(e.target.checked)} />
            Use the organization and role from my inquiry
          </label>}
          {participant !== 'person' && !original && <div className="partner-org">
            <label>{organization}<input name="organization" autoComplete="organization" required maxLength={200}
              {...bind(participant + '-organization')} /></label>
            <label>Your role<input name="role" autoComplete="organization-title" required maxLength={120}
              {...bind(participant + '-role')} /></label>
          </div>}
          <label className="partner-reuse gift-choice">
            <input type="checkbox" name="reportGift" checked={reportGift} onChange={e => setReportGift(e.target.checked)} />
            I already gave and want help with a receipt or gift record
          </label>
          {reportGift ? <p>On the next step, enter one gift for staff review. You’ll need the date and any confirmation reference you have.</p> : <>
          <label>What would you like to do together?
            <textarea name="goal" required maxLength={1000} rows={3} {...bind('goal')}
              placeholder="Describe the project, question, or outcome you have in mind." />
          </label>
          <label>When would you like to start?
            <input name="timing" required maxLength={160} {...bind('timing')} placeholder="July or just exploring" />
          </label>
          </>}
        </> : <>
          {reportGift ? <>
            <p>Complete each field unless marked optional. Leave out tax IDs, bank details and card numbers. Administrators use these answers to match the gift. AI receives only review signals.</p>
            {giftQuestions.map(field => <Fragment key={field.code}>
              {field.section && <h2 className="gift-section">{field.section}</h2>}
              <label>{field.label}{field.optional && <span> (optional)</span>}
                {field.options ? <select {...bind(field.code)} name={field.code} required={!field.optional}
                  aria-invalid={invalidGift?.code === field.code} aria-describedby={invalidGift?.code === field.code ? 'gift-error' : undefined}>
                  <option value="">Choose an option</option>
                  {field.options.map(option => <option key={option} value={option}>{optionName(field.code, option)}</option>)}
                </select> : <input name={field.code} required={!field.optional}
                  aria-invalid={invalidGift?.code === field.code} aria-describedby={invalidGift?.code === field.code ? 'gift-error' : undefined} maxLength={field.limit}
                  type={field.code === 'giftDate' ? 'date' : 'text'} max={field.code === 'giftDate' ? latestGiftDate() : undefined}
                  inputMode={field.code === 'giftAmount' ? 'decimal' : undefined}
                  placeholder={field.hint} {...bind(field.code)} />}
                {invalidGift?.code === field.code && <span id="gift-error" className="field-error" role="alert">{invalidGift.message}</span>}
              </label>
            </Fragment>)}
          </> : <p className="partner-optional">All questions on this step are optional.</p>}
          {questions.map(field => <label key={field.code}>{field.label}{reportGift && <span> (optional)</span>}
            {field.options ? <select {...bind(field.code)} name={field.code}>
              <option value="">Choose an option</option>
              {field.options.map(option => <option key={option}>{option}</option>)}
            </select> : <input name={field.code} maxLength={field.limit} {...bind(field.code)} placeholder={field.hint} />}
          </label>)}
          {!reportGift && <label>Anything else you’d like us to know?
            <textarea name="details" maxLength={1000} rows={3} {...bind('details')} />
          </label>}
        </>}
        <p>These answers stay with your inquiry. Please leave out sensitive personal or payment details. <InquiryPrivacyLink label="Privacy" /></p>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="partner-actions">
          {step === 2 && <button type="button" className="partner-back" onClick={() => { setError(''); setInvalidGift(null); setStep(1); }}>Back</button>}
          <button key={step} type="submit">{step === 1 ? 'Continue' : busy ? 'Sending…' : 'Send details'}</button>
        </div>
      </fieldset>
    </form>
  </div>;
}
