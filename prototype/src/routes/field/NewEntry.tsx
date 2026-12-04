import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Field, type FormErrors } from '../../components/FormControls';
import { pillars } from '../../fixtures/public';
import { fieldOfficer, fieldProjects, fieldTypes, unresolvedLocation, type ConsentInput, type FieldDraft } from '../../fixtures/field';
import { queueFieldEntry, updateDemo, useDemoState, type FieldEntryData } from '../../demo/state';
import { createDemoId } from '../../demo/id';
import { navigate } from '../../app/router';

/** Validate only the active entry type: hidden metrics and consent are never queued. */
function validate(draft: FieldDraft): FormErrors {
  const errors: FormErrors = {};
  if (!fieldProjects.some(project => project === draft.project)) errors['field-project'] = 'Choose a demo project or business.';
  if (!pillars.some(pillar => pillar.name === draft.pillar)) errors['field-pillar'] = 'Choose a pillar.';
  if (!fieldTypes.includes(draft.entryType)) errors['field-type'] = 'Choose an entry type.';
  const date = new Date(`${draft.date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== draft.date) errors['field-date'] = 'Enter a valid date.';
  function number(key: 'peopleServed' | 'employees' | 'hours' | 'monthlyRevenue', label: string, required: boolean, integer = false): void {
    const value = draft[key];
    if (!required && !value.trim()) return;
    if (!value.trim() || !Number.isFinite(Number(value)) || Number(value) < 0 || (integer && !Number.isInteger(Number(value)))) errors[`field-${key}`] = `Enter ${label} as a nonnegative ${integer ? 'whole number' : 'number'}.`;
  }
  if (draft.entryType === 'people served') number('peopleServed', 'people served', true, true);
  if (draft.entryType === 'business metrics') {
    number('employees', 'employees', true, true); number('hours', 'hours', true); number('monthlyRevenue', 'monthly revenue', true);
    if (!['SBD', 'USD'].includes(draft.currency)) errors['field-currency'] = 'Choose SBD or USD for monthly revenue.';
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(draft.reportingPeriod)) errors['field-period'] = 'Choose the reporting month.';
  }
  if (draft.entryType === 'visit') number('hours', 'visit hours', false);
  if (draft.entryType === 'story') draft.consents.forEach((person, index) => {
    if (!person.person.trim()) errors[`person-${person.id}`] = `Enter the fictional name of person ${index + 1}.`;
    if (!person.consent) errors[`consent-${person.id}`] = `Confirm story consent for person ${index + 1}.`;
    if (person.minor && !person.guardianConsent) errors[`guardian-${person.id}`] = `Confirm guardian consent for person ${index + 1}, who is a minor.`;
  });
  return errors;
}

export function NewEntry() {
  const { fieldDraft: draft } = useDemoState();
  const [errors, setErrors] = useState<FormErrors>({}); const [attempt, setAttempt] = useState(0);
  const summary = useRef<HTMLDivElement>(null); const submitted = useRef(false);
  const [focusTarget, setFocusTarget] = useState('');
  useEffect(() => { if (attempt) summary.current?.focus(); }, [attempt]);
  useLayoutEffect(() => { if (focusTarget) document.getElementById(focusTarget)?.focus(); }, [focusTarget, draft.consents.length]);
  function update(patch: Partial<FieldDraft>): void { updateDemo(old => ({ ...old, fieldDraft: { ...old.fieldDraft, ...patch } })); }
  function updatePerson(id: string, patch: Partial<ConsentInput>): void { update({ consents: draft.consents.map(person => person.id === id ? { ...person, ...patch } : person) }); }
  const invalid = (id: string) => ({ 'aria-invalid': Boolean(errors[id]), 'aria-describedby': errors[id] ? `${id}-error` : undefined });
  function metric(key: 'peopleServed' | 'employees' | 'hours' | 'monthlyRevenue', label: string, required = true, integer = false) {
    const id = `field-${key}`;
    return <Field id={id} label={label} required={required} error={errors[id]}><input id={id} name={key} type="number" inputMode={integer ? 'numeric' : 'decimal'} min="0" step={integer ? '1' : 'any'} required={required} autoComplete="off" value={draft[key]} {...invalid(id)} onChange={event => update({ [key]: event.target.value })} /></Field>;
  }
  return <><p>Use fictional information only. Inputs stay in session memory while you navigate; Reset or reload clears everything.</p>
    <form className="field-form" noValidate autoComplete="off" onSubmit={event => {
      event.preventDefault(); if (submitted.current) return;
      const next = validate(draft); setErrors(next); setAttempt(value => value + 1);
      if (Object.keys(next).length) return;
      const metrics: FieldEntryData['metrics'] = draft.entryType === 'people served' ? { peopleServed: Number(draft.peopleServed) } : draft.entryType === 'business metrics' ? { employees: Number(draft.employees), hours: Number(draft.hours), monthlyRevenue: Number(draft.monthlyRevenue) } : draft.entryType === 'visit' && draft.hours.trim() ? { hours: Number(draft.hours) } : {};
      submitted.current = true;
      queueFieldEntry({ projectOrBusiness: draft.project, pillar: draft.pillar, entryType: draft.entryType, date: draft.date, location: null, locationStatus: 'unresolved', metrics,
        currency: draft.entryType === 'business metrics' ? draft.currency : null, reportingPeriod: draft.entryType === 'business metrics' ? draft.reportingPeriod : null,
        photos: [], consents: draft.entryType === 'story' ? draft.consents.map(person => ({ person: person.person.trim(), consent: person.consent, minor: person.minor, guardianConsent: person.guardianConsent, giver: 'Not collected during practice', date: draft.date, scope: 'Simulated story consent only; no real permission collected' })) : [],
        note: draft.note.trim(), recordedBy: fieldOfficer });
      navigate('/field');
    }}>
      {Object.keys(errors).length > 0 && <div className="error-summary" ref={summary} tabIndex={-1} aria-labelledby="field-error-heading"><h2 id="field-error-heading">Please check your demo field entry</h2><ul>{Object.entries(errors).map(([id, message]) => <li key={id}><a href={`#${id}`} onClick={event => { event.preventDefault(); document.getElementById(id)?.focus(); }}>{message}</a></li>)}</ul></div>}
      <fieldset><legend>Entry details</legend>
        <Field id="field-project" label="Project or business" error={errors['field-project']}><select id="field-project" name="project" required value={draft.project} {...invalid('field-project')} onChange={event => update({ project: event.target.value })}><option value="">Choose a demo project or business</option>{fieldProjects.map(project => <option key={project}>{project}</option>)}</select></Field>
        <Field id="field-pillar" label="Pillar" error={errors['field-pillar']}><select id="field-pillar" name="pillar" required value={draft.pillar} {...invalid('field-pillar')} onChange={event => update({ pillar: event.target.value })}><option value="">Choose a pillar</option>{pillars.map(pillar => <option key={pillar.slug}>{pillar.name}</option>)}</select></Field>
        <Field id="field-type" label="Entry type" error={errors['field-type']}><select id="field-type" name="entryType" required value={draft.entryType} {...invalid('field-type')} onChange={event => { update({ entryType: event.target.value as FieldDraft['entryType'] }); setErrors({}); }} >{fieldTypes.map(type => <option key={type}>{type}</option>)}</select></Field>
        <Field id="field-date" label="Date" error={errors['field-date']}><input id="field-date" name="date" type="date" required value={draft.date} {...invalid('field-date')} onChange={event => update({ date: event.target.value })} /></Field>
        <Field id="field-location" label="Location" automatic><textarea id="field-location" name="location" readOnly value={unresolvedLocation} /><p>Automatic GPS capture is a production requirement; this unresolved state does not satisfy it.</p></Field>
      </fieldset>
      <fieldset><legend>Type-specific metrics</legend>
        {draft.entryType === 'people served' && metric('peopleServed', 'People served', true, true)}
        {draft.entryType === 'business metrics' && <>{metric('employees', 'Employees', true, true)}{metric('hours', 'Hours')}{metric('monthlyRevenue', 'Monthly revenue')}
          <Field id="field-currency" label="Revenue currency" error={errors['field-currency']}><select id="field-currency" name="currency" required value={draft.currency} {...invalid('field-currency')} onChange={event => update({ currency: event.target.value })}><option value="">Choose currency</option><option>SBD</option><option>USD</option></select></Field>
          <Field id="field-period" label="Reporting period (month)" error={errors['field-period']}><input id="field-period" name="reportingPeriod" type="month" required value={draft.reportingPeriod} {...invalid('field-period')} onChange={event => update({ reportingPeriod: event.target.value })} /></Field>
        </>}
        {draft.entryType === 'visit' && metric('hours', 'Visit hours', false)}
        {draft.entryType === 'story' && <p>No metric inputs for a story.</p>}
      </fieldset>
      <fieldset><legend>Photos and consent</legend>
        <Field id="field-photos" label="Photos" required={false}><input id="field-photos" name="photos" type="file" disabled aria-describedby="field-photos-help" /><p id="field-photos-help">Photo upload is unavailable in practice mode.</p></Field>
        {draft.entryType !== 'story' ? <p>Per-person consent names and checkboxes appear for stories. Photos cannot be added here; production requires consent for every person shown.</p> : <><p>Every person in the fictional story needs a name and consent. No real consent is collected.</p>{draft.consents.map((person, index) => <fieldset key={person.id}><legend>Person {index + 1}</legend>
          <Field id={`person-${person.id}`} label="Fictional consent name" error={errors[`person-${person.id}`]}><input id={`person-${person.id}`} name={`person-${person.id}`} required autoComplete="off" maxLength={100} value={person.person} {...invalid(`person-${person.id}`)} onChange={event => updatePerson(person.id, { person: event.target.value })} /></Field>
          <label className="check-label"><input id={`consent-${person.id}`} name={`consent-${person.id}`} type="checkbox" required checked={person.consent} {...invalid(`consent-${person.id}`)} onChange={event => updatePerson(person.id, { consent: event.target.checked })} />Consent for this person’s story (required, simulated)</label>
          {errors[`consent-${person.id}`] && <p className="field-error" id={`consent-${person.id}-error`}>{errors[`consent-${person.id}`]}</p>}
          <label className="check-label"><input name={`minor-${person.id}`} type="checkbox" checked={person.minor} onChange={event => {
            updatePerson(person.id, { minor: event.target.checked, guardianConsent: false });
            // Conditional errors must never link to a guardian input that is no longer shown.
            setErrors(previous => { const next = { ...previous }; delete next[`guardian-${person.id}`]; return next; });
          }} />This fictional person is a minor</label>
          {person.minor && <><label className="check-label"><input id={`guardian-${person.id}`} name={`guardian-${person.id}`} type="checkbox" required checked={person.guardianConsent} {...invalid(`guardian-${person.id}`)} onChange={event => updatePerson(person.id, { guardianConsent: event.target.checked })} />Guardian consent (required for a minor, simulated)</label>{errors[`guardian-${person.id}`] && <p className="field-error" id={`guardian-${person.id}-error`}>{errors[`guardian-${person.id}`]}</p>}</>}
          {draft.consents.length > 1 && <button className="button-secondary" type="button" onClick={() => { const remaining = draft.consents.filter(item => item.id !== person.id); update({ consents: remaining }); setErrors({}); setFocusTarget(`person-${remaining[Math.min(index, remaining.length - 1)].id}`); }}>Remove person {index + 1}</button>}
        </fieldset>)}<button className="button-secondary" type="button" onClick={() => { const id = createDemoId(); update({ consents: [...draft.consents, { id, person: '', consent: false, minor: false, guardianConsent: false }] }); setFocusTarget(`person-${id}`); }}>Add another person</button></>}
      </fieldset>
      <Field id="field-note" label="Note" required={false}><textarea id="field-note" name="note" maxLength={1500} value={draft.note} onChange={event => update({ note: event.target.value })} /></Field>
      <Field id="field-recorder" label="Recorded by" automatic><input id="field-recorder" name="recordedBy" readOnly value={fieldOfficer} /></Field>
      <Field id="field-review-status" label="Review status" automatic><input id="field-review-status" name="reviewStatus" readOnly value="Pending (automatic)" /></Field>
      <p>Push to Queue keeps the entry in this session only. Nothing is stored on the phone or sent.</p><button type="submit">Push to Queue</button>
    </form></>;
}
