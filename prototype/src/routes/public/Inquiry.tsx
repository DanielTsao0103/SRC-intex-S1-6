import { useGiftLimit } from '../../data/SiteNumbersContext';
import type { InquiryCreated, InquirySubmission } from '../../data/inquiries';
import { liveInquiries, liveInquiryApi, secureInquiries } from '../../data/inquiryApi';
import { isInquiryEmail } from '../../data/partnershipFields';
import { ApiError } from '../../data/http';
import { StaffDemoNotice } from './Pages';
import { useContext, useEffect, useRef, useState, type FormEvent } from 'react';
import { useDraftWarning } from '../../editor/useDraftWarning';
import { Field, CheckboxGroup, type FormErrors } from '../../components/FormControls';
import { ErrorSummary } from '../../components/ErrorSummary';
import { DonorPageVisible, giving, givingPath } from '../../config/donations';
import { InquiryPrivacyLink } from '../../components/InquiryPrivacyLink';
import { inquiryTypes, pillars, supportTypes, typeLabels, type InquiryType } from '../../fixtures/public';

export interface InquiryReceipt { type: InquiryType; source: string; individual: boolean; reported?: boolean; reference?: string }

/** An inquiry and a gift are independent. Never navigate away from an unfinished message. */
function DonorGivingOption({ completed = false }: { completed?: boolean }) {
  const directGiftLimit = useGiftLimit();
  const visible = useContext(DonorPageVisible);
  if (!visible || !giving) return null;
  return <aside className="donor-giving-option" aria-label="Optional donation">
    {completed ? <>
      <p>No donation was made with this inquiry.</p>
      <p>For gifts over {directGiftLimit}, please work directly with SR&amp;C instead of using Zeffy.</p>
    </> : <>
      <p>You can send an inquiry without making a donation.</p>
      <p><strong>Gifts over {directGiftLimit} require an inquiry.</strong> Use the form below instead of Zeffy to discuss becoming a major donor or partner.</p>
      <p>Prefer to donate directly?</p>
    </>}
    <a href={givingPath} target={completed ? undefined : '_blank'} rel={completed ? undefined : 'noopener noreferrer'}>
      {giving.setupPending ? 'Open the Zeffy form' : giving.interactive ? 'Donate with Zeffy' : 'Preview a Zeffy donation'}{!completed && ' (opens in a new tab)'}
    </a>
  </aside>;
}

function isReference(value: unknown): value is string {
  return typeof value === 'string' && /^INQ-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(value);
}
type InquiryData = Omit<InquirySubmission, 'type' | 'source'> & { type: InquiryType | '' };
function isType(value: string): value is InquiryType { return inquiryTypes.some(type => type === value); }
// Start with a conversation. Reporting a past gift is always explicit.
function initialRange(type: string): string {
  return liveInquiries && ['donor', 'funder'].includes(type) ? 'discuss' : '';
}
function freshData(type: string): InquiryData {
  return { type: isType(type) ? type : '', name: '', email: '', phone: '', individual: !['university', 'business', 'funder'].includes(type), organization: '', country: '', pillars: [], support: [], range: initialRange(type), university: '', message: '', newsletter: false, consent: false };
}
const demoEmail = liveInquiries ? 'demo.person@example.invalid' : 'demo.person@example.com';
const inquiryExamples = {
  donor: { pillar: 'Education', support: 'funding', message: 'How can I donate toward school supplies?' },
  funder: { pillar: 'Basic human needs', support: 'funding', message: 'Could we discuss a grant for clean water projects and the reporting requirements?' },
  university: { pillar: 'Basic human needs', support: 'student projects', message: 'Could our engineering students research water filters and test a design next semester?' },
  business: { pillar: 'Job creation', support: 'expertise', message: 'Our business would like to offer interview practice. How can we get involved?' },
  'volunteer/mentor': { pillar: 'Education', support: 'mentoring', message: 'I can volunteer as a reading tutor online on Saturday mornings. How do I apply?' },
  other: { pillar: 'Education', support: 'in-kind', message: 'Who can answer questions about sending books for a school library?' },
};
function fillChoice(current: string[], previous: string | undefined, example: string) {
  return !current.length || (current.length === 1 && current[0] === previous) ? [example] : current;
}
function validate(data: InquiryData): FormErrors {
  const sample = liveInquiries ? '' : 'sample ';
  const errors: FormErrors = {};
  if (!data.type) errors.type = 'Choose an inquiry type.';
  if (!data.name.trim()) errors.name = `Enter a ${sample}name.`;
  if (!isInquiryEmail(data.email.trim())) errors.email = `Enter a valid ${sample}email address.`;
  if (!data.individual && !data.organization.trim()) errors.organization = 'Enter your organization and role.';
  if (!data.country) errors.country = 'Choose a country / state.';
  if (!data.pillars.length) errors.pillars = 'Choose at least one pillar of interest.';
  if (!data.support.length) errors.support = 'Choose at least one type of support.';
  if (['donor', 'funder'].includes(data.type) && !data.range) errors.range = 'Choose a giving preference.';
  if (data.type === 'university' && !data.university.trim()) errors.university = `Enter a ${sample}university and program.`;
  if (!data.message.trim()) errors.message = `Enter a ${sample}message.`;
  if (!data.consent) errors.consent = liveInquiries ? 'Consent to be contacted is required.' : 'Consent to be contacted is required for this demo step.';
  return errors;
}
export function Inquiry({ initialType, source, onSubmit }: { initialType: string; source: string; onSubmit: (submission: InquirySubmission, created?: InquiryCreated) => void }) {
  const [data, setData] = useState<InquiryData>(() => freshData(initialType));
  const [attempt, setAttempt] = useState<number>(0);
  // Wait for the first submit, then keep the summary and inline errors in sync.
  const errors: FormErrors = attempt ? validate(data) : {};
  const [notice, setNotice] = useState<string>('');
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');
  const pending = useRef(false);
  const [retry, setRetry] = useState<{ body: string; key: string; uncertain: boolean } | null>(null);
  const [receipt, setReceipt] = useState<{ hash: string; submission: InquirySubmission; created: InquiryCreated } | null>(null);
  useDraftWarning(liveInquiries && !receipt && (sending || Boolean(retry?.uncertain)),
    'Leave without your reference? SR&C may already have received this inquiry. Cancel to stay and check.');

  // Release the exit guard before navigating to the receipt. If a canceled Back
  // is still restoring the form URL, wait for it instead of losing the reply.
  useEffect(() => {
    if (!receipt) return;
    const { hash, submission, created } = receipt;
    function finish() {
      if (hash === window.location.hash) onSubmit(submission, created);
    }
    if (hash === window.location.hash) return finish();
    window.addEventListener('hashchange', finish);
    return () => window.removeEventListener('hashchange', finish);
  }, [receipt, onSubmit]);

  function update<K extends keyof InquiryData>(key: K, value: InquiryData[K]): void { setData(old => ({ ...old, [key]: value })); }
  function changeType(type: string): void {
    // Clear conditional values so invisible answers cannot carry into another inquiry type.
    setData(old => ({ ...old, type: isType(type) ? type : '', individual: !['university', 'business', 'funder'].includes(type), organization: '', range: initialRange(type), university: '' }));
    setAttempt(0);
  }
  function fillSample(): void {
    const type = data.type || 'donor';
    const example = inquiryExamples[type];
    const previous = Object.values(inquiryExamples).find(item => data.message === '[Demo] ' + item.message);
    setData({
      ...data, type,
      name: data.name || 'Demo Person (fictional)',
      email: data.email || demoEmail,
      organization: data.individual ? '' : data.organization || 'Demo organization — coordinator',
      country: data.country || 'Solomon Islands',
      pillars: fillChoice(data.pillars, previous?.pillar, example.pillar),
      support: fillChoice(data.support, previous?.support, example.support),
      range: data.range || (['donor', 'funder'].includes(type) ? 'discuss' : ''),
      university: type === 'university' ? data.university || 'Demo University — Engineering' : '',
      message: !data.message || previous ? '[Demo] ' + example.message : data.message,
    });
    setAttempt(0);
    setNotice('Demo details filled. Review before submitting.');
  }
  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (pending.current) return;
    setFailure('');
    setAttempt(value => value + 1);
    if (!Object.keys(validate(data)).length && data.type) {
      const submission = { ...data, email: data.email.trim(), type: data.type, source,
        organization: data.individual ? '' : data.organization,
        range: ['donor', 'funder'].includes(data.type) ? data.range : '',
        university: data.type === 'university' ? data.university : '',
        pillars: [...data.pillars], support: [...data.support] };
      if (!liveInquiries) { onSubmit(submission); return; }
      const body = JSON.stringify(submission);
      const sameRequest = retry?.body === body;
      if (retry?.uncertain && !sameRequest && !window.confirm(
        'SR&C may already have received your original answers. Sending these changes could create a second inquiry. Send anyway?'
      )) return;
      const key = sameRequest ? retry.key : crypto.randomUUID();
      // A second submit can arrive before React disables the inputs.
      pending.current = true;
      setSending(true);
      const form = event.currentTarget;
      const submittedHash = window.location.hash;
      try {
        const created = await liveInquiryApi().submit(submission, key);
        // The server may have accepted this even if the visitor has moved on.
        if (!form.isConnected) return;
        if (!isReference(created.data.id)) throw new Error('Invalid inquiry reference.');
        setReceipt({ hash: submittedHash, submission, created: created.data });
      } catch (error) {
        if (!form.isConnected) return;
        const rejected = error instanceof ApiError && ['validation', 'rate-limited'].includes(error.kind);
        if (rejected) setFailure(error.message);
        // A rejected correction cannot tell us whether the earlier attempt arrived.
        if (!rejected || !retry?.uncertain) setRetry({ body, key, uncertain: !rejected });
        pending.current = false;
        setSending(false);
      }
    }
  }
  const described = (id: string): string | undefined => errors[id] ? `${id}-error` : undefined;
  function textInput(id: 'name' | 'email' | 'phone' | 'organization' | 'university', label: string, required = true) {
    return <Field id={id} label={label} required={required} error={errors[id]}><input id={id} name={id} type={id === 'email' ? 'email' : id === 'phone' ? 'tel' : 'text'} autoComplete={id === 'email' ? 'email' : undefined} autoCapitalize={id === 'email' ? 'none' : undefined} inputMode={id === 'phone' ? 'tel' : id === 'email' ? 'email' : undefined} value={data[id]} required={required} aria-invalid={Boolean(errors[id])} aria-describedby={described(id)} maxLength={liveInquiries ? (id === 'phone' ? 80 : id === 'email' ? 254 : 200) : 300} onChange={event => update(id, event.target.value)} /></Field>;
  }
  if (liveInquiries && !secureInquiries()) return <><h1 tabIndex={-1}>Send an inquiry</h1><p>Online submissions require a secure connection. Please try again once the secure site is available.</p><a href="#/contact">Contact details</a></>;
  return <><h1 tabIndex={-1}>{liveInquiries ? 'Send an inquiry' : 'Demo inquiry'}</h1>
    <button className="button-secondary" type="button" disabled={sending || retry?.uncertain} onClick={fillSample}>Autofill the entry</button>
    {notice && <p role="status">{liveInquiries && data.email === demoEmail ? 'Demo details filled. Replace the sample email to receive a confirmation.' : notice}</p>}
    {data.type === 'donor' && data.individual && data.range !== 'receipt' && !sending && <DonorGivingOption />}
    {liveInquiries ? <p>Enter an email address you check regularly so SR&amp;C can follow up on your inquiry. Please leave out payment details or sensitive personal information.</p> : <><StaffDemoNotice /><p>Use fictional information only. All fields marked required must be completed. Nothing is sent or saved.</p></>}
    <ErrorSummary errors={errors} attempt={attempt} />
    <form className="inquiry-form" noValidate autoComplete="off" onSubmit={submit}>
      <fieldset className="inquiry-answers" disabled={sending} aria-label="Inquiry details">
        <Field id="type" label="Inquiry type" error={errors.type}><select id="type" name="type" required value={data.type} aria-invalid={Boolean(errors.type)} aria-describedby={described('type')} onChange={event => changeType(event.target.value)}><option value="">Choose a type</option>{inquiryTypes.map(type => <option key={type} value={type}>{typeLabels[type]}</option>)}</select></Field>
        <div className="inquiry-contact">
          {textInput('name', 'Name')}
          {textInput('email', 'Email')}
        </div>
        {textInput('phone', 'Phone', false)}
        <label className="check-label"><input type="checkbox" checked={data.individual}
          onChange={event => update('individual', event.target.checked)} />I am inquiring as an individual</label>
        {!data.individual && textInput('organization', 'Organization and role')}
        <Field id="country" label="Country / state" error={errors.country}><select id="country" required value={data.country} aria-invalid={Boolean(errors.country)} aria-describedby={described('country')} onChange={event => update('country', event.target.value)}><option value="">{liveInquiries ? 'Choose a location' : 'Choose a demo location'}</option><option>United States</option><option>{liveInquiries ? 'United States — Utah' : 'United States — Utah (demo state)'}</option><option>Solomon Islands</option><option>Other</option></select></Field>
        <CheckboxGroup id="pillars" label="Pillars of interest" options={pillars.map(p => p.name)} values={data.pillars} onChange={value => update('pillars', value)} error={errors.pillars} />
        <CheckboxGroup id="support" label="Type of support" options={supportTypes} values={data.support} onChange={value => update('support', value)} error={errors.support} />
        {['donor', 'funder'].includes(data.type) &&
          <Field id="range" label={liveInquiries ? 'Giving preference' : 'Giving range'} error={errors.range}>
            <select id="range" required value={data.range}
              aria-invalid={Boolean(errors.range)} aria-describedby={described('range')}
              onChange={event => update('range', event.target.value)}>
              {!liveInquiries && <option value="">Choose a range or discuss first</option>}
              <option value="discuss">{liveInquiries ? 'Discuss giving with SR&C' : 'I’d like to discuss this first'}</option>
              {liveInquiries && <option value="receipt">I already gave and need help with a receipt</option>}
              {!liveInquiries && ['Range 1', 'Range 2', 'Range 3', 'Range 4'].map(range =>
                <option key={range} value={range}>{range} (to be defined by SR&C)</option>)}
            </select>
            {liveInquiries && <p>Already gave? Use the private link in your confirmation email to share gift details for review. Keep addresses, payment information and tax IDs out of your message.</p>}
          </Field>}
        {data.type === 'university' && textInput('university', 'University and program')}
        <Field id="message" label="Message" error={errors.message}>
          {data.type === 'volunteer/mentor' && <p id="volunteer-message-hint">Tell us what you’d like to do, when you’re available and whether you can help remotely. Include any travel or budget limits. An inquiry doesn’t guarantee a placement.{!liveInquiries && ' Use fictional details in this demo.'}</p>}
          {data.type === 'university' && <p id="university-message-hint">Describe a problem your team would like to explore and how you might test an idea. This inquiry starts a conversation with SR&amp;C.</p>}
        <textarea id="message" required value={data.message} maxLength={3000} rows={5} aria-invalid={Boolean(errors.message)} aria-describedby={[data.type === 'volunteer/mentor' ? 'volunteer-message-hint' : data.type === 'university' ? 'university-message-hint' : '', described('message')].filter(Boolean).join(' ') || undefined} onChange={event => update('message', event.target.value)} />
        </Field>
        {!liveInquiries && <label className="check-label"><input id="newsletter" type="checkbox" checked={data.newsletter} onChange={event => update('newsletter', event.target.checked)} />Newsletter opt-in (optional, demo only)</label>}
        <label className="check-label" htmlFor="consent"><input id="consent" type="checkbox" required checked={data.consent} aria-invalid={Boolean(errors.consent)} aria-describedby={described('consent')} onChange={event => update('consent', event.target.checked)} />{liveInquiries ? 'SR&C may contact me about this inquiry (required)' : 'I consent to be contacted (required, demo only)'}</label>
        {errors.consent && <p id="consent-error" className="field-error">{errors.consent}</p>}
        <input type="hidden" name="sourcePage" value={source} />
      </fieldset>
      <p className="inquiry-privacy"><InquiryPrivacyLink label="Privacy information" />
        {!liveInquiries && ' This demo does not subscribe you or send a contact request.'}</p>
      {!sending && (failure || retry?.uncertain) && <p className="field-error" role="alert">
        {failure}{retry?.uncertain && ' We could not confirm your inquiry. Retry with your original answers to avoid sending it twice.'}
      </p>}
      <button type="submit" disabled={sending}>{liveInquiries ? (sending ? 'Submitting…' : 'Submit inquiry') : 'Preview demo confirmation'}</button>
      {sending && <p role="status">Stay on this page for your inquiry reference.</p>}
    </form></>;
}
export function InquiryDone({ receipt }: { receipt: InquiryReceipt | null }) {
  const savedReference = window.history.state?.inquiryReference;
  // Back and Forward must show only the reference attached to this history entry.
  const reference = isReference(savedReference) ? savedReference : null;
  const individualDonor = receipt?.type === 'donor' && receipt.individual && !receipt.reported;
  if (liveInquiries) return <><h1 tabIndex={-1}>{reference ? 'Inquiry received' : 'Inquiry confirmation'}</h1>
    {reference ? <p>SR&amp;C received your inquiry. Your reference is <strong>{reference}</strong>.</p> : <p>No confirmation is available in this tab. <a href="#/contact">Contact SR&amp;C</a> before resending an inquiry.</p>}
    {reference && <p>The private link in your confirmation email lets you add details or request a receipt review for a past gift. This confirmation is not a donation receipt.</p>}
    {reference && individualDonor && receipt.reference === reference && <DonorGivingOption completed />}
    <a className="cta-link" href="#/work-with-us">Back to Work With Us</a></>;
  return <><h1 tabIndex={-1}>Demo: your inquiry was NOT sent or saved.</h1><StaffDemoNotice />{receipt ? <dl><dt>Type</dt><dd>{typeLabels[receipt.type]}</dd><dt>Source page</dt><dd>{receipt.source}</dd></dl> : <p>No demo confirmation is available. Start a new demo inquiry to preview this state.</p>}
    {individualDonor && <DonorGivingOption completed />}
    <h2>In the real system…</h2><ul><li>The validated inquiry would be saved with status New.</li><li>An owner would be assigned, with a fallback intake queue.</li><li>One acknowledgment would be sent to the submitter, plus one staff notification.</li><li>An acknowledgment is not a staff reply. No partnership or reply date is promised.</li></ul><p>This screen previews the confirmation without sending an inquiry.</p><a className="cta-link" href="#/inquiry">Start a new demo inquiry</a><p><a className="cta-link" href="#/">Return home</a></p></>;
}
