import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CaptureFields } from '../CaptureFields';
import { captureLocation, compressPhoto, MAX_PHOTOS } from '../capture';
import { pillarNames, matchingTargets, draftProblems, newDraft, newPerson, type Draft, type Options, type Target } from './model';

const demoNotes = {
  visit: '[Demo] Walked through the site and discussed materials for the next visit.',
  people_served: '[Demo] Group learning session.',
  business_metrics: '[Demo] Practice monthly business report.',
  story: '[Demo] A learner described how they practice reading with a friend after class.',
};
const demoSources = {
  people_served: '[Demo] Class register for this session, counting each service once.',
  business_metrics: '[Demo] Monthly timesheet and cashbook for this workshop only.',
};

function fillDemoEntry(draft: Draft): Draft {
  const next = { ...draft, date: draft.date || newDraft().date };
  const [kind, id, pillar] = draft.target.split(':');
  const business = draft.entryType === 'business_metrics' || kind === 'business';
  const demoProject = draft.targetName === 'Demo learning project';
  if (id === 'new' && (!draft.targetName?.trim() || (business && demoProject))) {
    const defaultPillar = business ? 'JOB' : 'EDU';
    next.target = (business ? 'business:new:' : 'project:new:') + (demoProject ? defaultPillar : pillar || defaultPillar);
    next.targetName = business ? 'Demo workshop' : 'Demo learning project';
  }
  if (!next.note || Object.values(demoNotes).includes(next.note)) next.note = demoNotes[draft.entryType];
  if ((draft.entryType === 'people_served' || draft.entryType === 'business_metrics') &&
      (!next.source || Object.values(demoSources).includes(next.source))) {
    next.source = demoSources[draft.entryType];
  }
  switch (draft.entryType) {
    case 'visit':
      next.minutes ||= '45';
      break;
    case 'people_served':
      next.count ||= '12';
      break;
    case 'business_metrics': {
      const previousMonth = new Date();
      previousMonth.setUTCDate(0);
      next.month ||= previousMonth.toISOString().slice(0, 7);
      next.employees ||= '3';
      next.paidMinutes ||= '14400';
      next.volunteerMinutes ||= '360';
      next.revenue ||= '3200';
      next.donations ||= '0';
      next.grants ||= '0';
      next.basis ||= 'cash_collections';
      break;
    }
  }
  return next;
}

function ProjectFields({ draft, options, onChange }: {
  draft: Draft;
  options: Options;
  onChange: (draft: Draft) => void;
}) {
  // Keep existing links by ID until the recorder actually edits the name or kind.
  const [kind, id, pillar = ''] = (draft.target || 'project:new:').split(':');
  const linked = id !== 'new';
  const targets = options.targets.filter(t => t.kind === kind);
  const assigned = targets.filter(t => t.id === id);
  const name = linked ? assigned[0]?.name ?? '' : draft.targetName ?? '';
  const matches = matchingTargets(targets, name);
  const choices = linked ? assigned.map(t => t.pillar) : Object.keys(pillarNames);
  const unavailable = linked && (!assigned.length || (pillar && !choices.includes(pillar)));
  function update(target: string, targetName: string) {
    onChange({ ...draft, target, targetName });
  }
  function useMatch(match: Target) {
    const pillars = targets.filter(t => t.id === match.id).map(t => t.pillar);
    const next = pillars.includes(pillar) ? pillar : pillars.length === 1 ? pillars[0] : '';
    update(kind + ':' + match.id + ':' + next, match.name);
  }

  return (
    <>
      <label>Record for
        <select id="entry-project" value={kind} onChange={event => update(event.target.value + ':new:' + pillar, name)}>
          <option value="project">Project</option>
          <option value="business">Business</option>
        </select>
      </label>
      <label>{kind === 'business' ? 'Business name' : 'Project name'}
        <input id="entry-name" required maxLength={120} value={name}
          onChange={event => update(kind + ':new:' + pillar, event.target.value)} />
      </label>
      {linked && assigned.length > 0 && <p>Linked to {kind} #{id}.</p>}
      {!linked && <p>Use the official name. Sending will reuse a unique matching {kind} or add {kind === 'project' ? 'an active project' : 'a business'} to the staff list. Leave out personal details.</p>}
      {Array.from(matches.values()).filter(t => t.id !== id).map(t =>
        <button key={t.id} type="button" onClick={() => useMatch(t)}>Use {kind} #{t.id} · {t.name}</button>
      )}
      <label>Pillar
        <select required id="entry-pillar" disabled={!choices.length} value={pillar}
          onChange={event => update(kind + ':' + id + ':' + event.target.value, name)}>
          <option value="">Choose a pillar</option>
          {unavailable && pillar && <option disabled value={pillar}>{pillarNames[pillar] ?? pillar} · unavailable</option>}
          {choices.map(code => <option key={code} value={code}>{pillarNames[code] ?? code}</option>)}
        </select>
      </label>
      {pillar === 'BASIC' && <p>Basic human needs include clean water and shelter.</p>}
      {pillar === 'JOB' && kind === 'project' && <p>Choose Business above to report monthly business metrics.</p>}
      {choices.length === 1 && !unavailable && <p>Only one pillar is assigned to this {kind}.</p>}
      {unavailable && <p role="alert">The assignment for {kind} #{id} changed. Refresh in Settings or correct the name and pillar before sending.</p>}
    </>
  );
}

// The existing draft and reporting API store whole minutes, including confirmed zeroes.
function WorkTime({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (minutes: string) => void;
}) {
  const hours = value === '' ? '' : Math.floor(Number(value) / 60);
  const remainder = Number(value) % 60;
  const [invalid, setInvalid] = useState(false);
  return (
    <div className="work-time">
      <label>
        {label} hours
        <input
          type="number"
          required
          min="0"
          step="1"
          inputMode="numeric"
          id={label === 'Paid work' ? 'entry-paidMinutes' : 'entry-volunteerMinutes'}
          value={hours}
          onChange={(event) => {
            const input = event.target.value;
            const valid = /^\d+$/.test(input) && Number(input) * 60 + remainder <= 2147483647;
            setInvalid(event.target.validity.badInput || (input !== '' && !valid));
            onChange(valid ? String(Number(input) * 60 + remainder) : '');
          }}
        />
      </label>
      <label>
        Extra minutes
        <select
          aria-label={label + ' extra minutes'}
          value={remainder}
          onChange={(event) => {
            setInvalid(false);
            onChange(String(Number(hours) * 60 + Number(event.target.value)));
          }}
        >
          {Array.from({ length: 60 }, (_, minute) => (
            <option key={minute} value={minute}>
              {minute}
            </option>
          ))}
        </select>
      </label>
      {invalid && <p role="alert">Enter whole hours and choose any extra minutes separately.</p>}
    </div>
  );
}

export function EntryForm({
  draft,
  options,
  onChange,
  onPhotoProcessing,
  onSave,
  onQueue,
  saving,
  saveLabel,
  busy,
  reviewStatus,
}: {
  draft: Draft;
  options: Options;
  onChange: (next: Draft, automaticLocation?: boolean) => void;
  onPhotoProcessing: (processing: boolean) => void;
  onSave: () => void;
  onQueue: () => Promise<void>;
  saving: boolean;
  saveLabel: string;
  busy: boolean;
  reviewStatus?: string;
}) {
  const [finding, setFinding] = useState(false),
    [processing, setProcessing] = useState(false),
    [photoError, setPhotoError] = useState('');
  const locationRequest = useRef<AbortController | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [locationWarning, setLocationWarning] = useState('');
  const mounted = useRef(false);
  const handlingPhoto = useRef(false);
  const latest = useRef(draft);
  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (handlingPhoto.current) onPhotoProcessing(false);
    };
  }, []);
  latest.current = draft;
  useEffect(() => {
    if (draft.location.status === 'unresolved' && draft.location.reason === 'Not captured yet.')
      void locate(true);
    return () => locationRequest.current?.abort();
  }, []);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => onChange({ ...draft, [key]: value });
  async function locate(automatic = false) {
    locationRequest.current?.abort();
    const request = new AbortController();
    locationRequest.current = request;
    setFinding(true);
    setRetrying(false);
    setLocationWarning('');
    const location = await captureLocation(request.signal, () => setRetrying(true));
    if (request.signal.aborted || !mounted.current) return;
    setFinding(false);
    setRetrying(false);
    if (location.status === 'unresolved' && latest.current.location.status === 'captured') {
      setLocationWarning(location.reason + ' Kept the previous location. Check that it matches this visit.');
      return;
    }
    onChange({ ...latest.current, location }, automatic);
  }
  async function photos(files: File[]) {
    if (handlingPhoto.current || !files.length) return;
    if (draft.photos.length + files.length > MAX_PHOTOS) {
      setPhotoError('Keep at most four photos per entry.');
      return;
    }
    handlingPhoto.current = true;
    onPhotoProcessing(true);
    setProcessing(true);
    setPhotoError('');
    try {
      const values = [];
      for (const file of files) {
        if (!mounted.current) return;
        values.push(await compressPhoto(file));
      }
      if (mounted.current) onChange({ ...latest.current, photos: [...latest.current.photos, ...values], noPeople: false });
    } catch (error) {
      if (mounted.current) setPhotoError(error instanceof Error ? error.message : 'Photo processing failed.');
    } finally {
      handlingPhoto.current = false;
      if (mounted.current) {
        onPhotoProcessing(false);
        setProcessing(false);
      }
    }
  }
  const number = (
    key: 'minutes' | 'count' | 'employees' | 'revenue' | 'donations' | 'grants',
    label: string,
    required = true,
    decimal = false,
  ) => (
    <label>
      {label}
      <input
        id={'entry-' + key}
        name={key}
        type="number"
        inputMode={decimal ? 'decimal' : 'numeric'}
        min="0"
        step={decimal ? '0.01' : '1'}
        required={required}
        value={draft[key]}
        onChange={(event) => set(key, event.target.value)}
      />
    </label>
  );
  const person = (index: number, key: string, value: unknown) =>
    set(
      'people',
      draft.people.map((p, i) => (i === index ? { ...p, [key]: value } : p)),
    );
  const issues = draftProblems(draft, options);
  return (
    <form
      className="field-entry"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      {/* Autosave must leave the focused control and its selection intact. */}
      <fieldset disabled={busy || processing}>
        <legend>Visit or result</legend>
        <button type="button" onClick={() => onChange(fillDemoEntry(draft))}>Autofill the entry</button>
        <p>Complete the starred fields to send. You can save a draft at any time.</p>
        <button type="button" className="location-shortcut"
          onClick={() => document.getElementById('entry-location')?.focus()}>
          {finding ? 'Finding location…' : draft.location.status === 'captured' ? 'View captured location' : 'Location needed'} ↓
        </button>
        <ProjectFields options={options} draft={draft} onChange={onChange} />
        <label>
          Entry type
          <select
            required
            id="entry-type" value={draft.entryType}
            onChange={(event) => set('entryType', event.target.value as Draft['entryType'])}
          >
            <option value="visit">Visit</option>
            <option value="people_served">People served</option>
            <option value="business_metrics">Business metrics</option>
            <option value="story">Story</option>
          </select>
        </label>
        <label>
          Date
          <input
            required
            type="date"
            id="entry-date" value={draft.date}
            onChange={(event) => set('date', event.target.value)}
          />
        </label>
        {draft.entryType === 'visit' && number('minutes', 'Visit duration in minutes (optional)', false)}
        {draft.entryType === 'people_served' && (
          <>
            {number('count', 'People served')}
            <p>Count each time someone received a service. A person served twice counts twice.</p>
          </>
        )}
        {draft.entryType === 'business_metrics' && (
          <>
            <fieldset>
              <legend>Monthly business metrics</legend>
              {draft.target.startsWith('project:') && (
                <p role="alert">Choose a business above to report monthly figures.</p>
              )}
              <label>
                Reporting month
                <input
                  required
                  type="month"
                  id="entry-month" value={draft.month}
                  onChange={(event) => set('month', event.target.value)}
                />
              </label>
              {number('employees', 'Paid employees at month end')}
              <WorkTime
                label="Paid work"
                value={draft.paidMinutes}
                onChange={(value) => set('paidMinutes', value)}
              />
              <WorkTime
                label="Volunteer"
                value={draft.volunteerMinutes}
                onChange={(value) => set('volunteerMinutes', value)}
              />
              <label>
                Currency
                <select
                  required
                  value={draft.currency}
                  onChange={(event) => set('currency', event.target.value)}
                >
                  <option>SBD</option>
                  <option>USD</option>
                </select>
              </label>
              {number('revenue', 'Monthly sales revenue', true, true)}
              {number('donations', 'Donations received in the month', true, true)}
              {number('grants', 'Grants received in the month', true, true)}
              <p>
                Enter a confirmed zero where appropriate. Staff cannot approve the current unfinished
                reporting month.
              </p>
              <label>
                Revenue basis
                <select required id="entry-basis" value={draft.basis} onChange={(event) => set('basis', event.target.value)}>
                  <option value="">Choose the source’s basis</option>
                  <option value="cash_collections">Cash collections</option>
                  <option value="recognized_sales">Recognized sales</option>
                  <option value="unconfirmed">Unconfirmed — cannot be approved yet</option>
                </select>
              </label>
            </fieldset>
          </>
        )}
        {(draft.entryType === 'business_metrics' || draft.entryType === 'people_served') && (
          <label>
            Source and measurement scope
            <textarea
              required
              maxLength={700}
              id="entry-source" value={draft.source}
              onChange={(event) => set('source', event.target.value)}
              placeholder="Describe the activity or reporting record, time period and how overlap was excluded."
            />
          </label>
        )}
        <CaptureFields
          location={draft.location}
          locating={finding}
          retrying={retrying}
          locationWarning={locationWarning}
          onLocate={() => void locate()}
          photos={draft.photos}
          processing={processing}
          photoError={photoError}
          onPhotos={(files) => void photos(files)}
          onRemove={(id) =>
            set(
              'photos',
              draft.photos.filter((photo) => photo.id !== id),
            )
          }
        />
        <label>
          Take a photo with the camera
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            disabled={processing || draft.photos.length >= MAX_PHOTOS}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              event.target.value = '';
              void photos(files);
            }}
          />
        </label>
        {draft.photos.map((photo, index) => (
          <label key={photo.id}>
            Photo {index + 1} description
            <input
              required
              maxLength={300}
              id={'entry-photo-' + index}
              value={draft.photoAlts[photo.id] ?? ''}
              onChange={(event) => set('photoAlts', { ...draft.photoAlts, [photo.id]: event.target.value })}
            />
          </label>
        ))}
        {(draft.photos.length > 0 || draft.entryType === 'story') && (
          <fieldset id="entry-people" tabIndex={-1}>
            <legend>People and consent</legend>
            <p>
              Add each person shown or described. Record their consent and select at least one permitted use.
              Children need guardian consent. A second staff member verifies the evidence.
            </p>
            {draft.people.map((p, index) => (
              <section className="person" key={p.id}>
                <h3>Person {index + 1}</h3>
                {(
                  ['name', 'giver', 'date', 'scope', 'policyLabel', 'policyText', 'evidenceText'] as const
                ).map((key) => (
                  <label key={key}>
                    {
                      (
                        {
                          name: 'Person’s name',
                          giver: 'Consent giver',
                          date: 'Consent date',
                          scope: 'Agreed scope',
                          policyLabel: 'Policy or script name/version',
                          policyText: 'Exact policy or script wording shown',
                          evidenceText: 'Recorded evidence of the grant',
                        } as Record<string, string>
                      )[key]
                    }
                    {['policyText', 'evidenceText'].includes(key) ? (
                      <textarea
                        required
                        maxLength={4000}
                        id={'entry-person-' + index + '-' + key} value={p[key]}
                        onChange={(event) => person(index, key, event.target.value)}
                      />
                    ) : (
                      <input
                        required
                        type={key === 'date' ? 'date' : 'text'}
                        maxLength={key === 'scope' ? 500 : key === 'policyLabel' ? 120 : 160}
                        id={'entry-person-' + index + '-' + key} value={p[key]}
                        onChange={(event) => person(index, key, event.target.value)}
                      />
                    )}
                  </label>
                ))}
                {(['consented', 'minor', 'allowsStory', 'allowsMedia'] as const).map((key) => (
                  <label className="check" key={key}>
                    <input
                      type="checkbox"
                      required={key === 'consented'}
                      id={'entry-person-' + index + '-' + key} checked={p[key]}
                      onChange={(event) => person(index, key, event.target.checked)}
                    />
                    {
                      (
                        {
                          consented: 'Consent recorded',
                          minor: 'Person is a child',
                          allowsStory: 'Permission includes public story/summary',
                          allowsMedia: 'Permission includes public photo use',
                        } as Record<string, string>
                      )[key]
                    }
                  </label>
                ))}
                {p.minor && (
                  <>
                    <label>
                      Guardian name
                      <input
                        required
                        maxLength={160}
                        id={'entry-person-' + index + '-guardian'} value={p.guardian}
                        onChange={(event) => person(index, 'guardian', event.target.value)}
                      />
                    </label>
                    <label>
                      Guardian relationship
                      <input
                        required
                        maxLength={160}
                        id={'entry-person-' + index + '-relationship'} value={p.relationship}
                        onChange={(event) => person(index, 'relationship', event.target.value)}
                      />
                    </label>
                    <label className="check">
                      <input
                        type="checkbox"
                        required
                        id={'entry-person-' + index + '-guardianConsent'} checked={p.guardianConsent}
                        onChange={(event) => person(index, 'guardianConsent', event.target.checked)}
                      />
                      Guardian consent recorded
                    </label>
                  </>
                )}
                <button
                  type="button"
                  onClick={() =>
                    set(
                      'people',
                      draft.people.filter((_, i) => i !== index),
                    )
                  }
                >
                  Remove person {index + 1}
                </button>
              </section>
            ))}
            <button
              type="button"
              disabled={draft.people.length >= 20}
              onClick={() => onChange({ ...draft, people: [...draft.people, newPerson()], noPeople: false })}
            >
              Add depicted person
            </button>
            {draft.people.length === 0 && draft.entryType !== 'story' && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={draft.noPeople}
                  onChange={(event) => set('noPeople', event.target.checked)}
                />
                I confirm no people are depicted in any attached photo.
              </label>
            )}
          </fieldset>
        )}
        <label>
          {draft.entryType === 'story' ? 'Story' : 'Note (optional)'}
          <textarea
            maxLength={4000}
            rows={4}
            required={draft.entryType === 'story'}
            id="entry-note" value={draft.note}
            onChange={(event) => set('note', event.target.value)}
          />
        </label>
        <fieldset>
          <legend>Staff review</legend>
          <p>
            Recorded by <strong>{options.displayName}</strong>
          </p>
          <label>
            Review status
            <select disabled value={reviewStatus || ''}>
              <option value="">Draft · pending once delivered</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
          <p>
            {reviewStatus
              ? 'This is the last known decision for the submitted entry. Changes need a new review.'
              : 'Staff review starts after delivery.'}
          </p>
        </fieldset>
        <details>
          <summary>Project list updates</summary>
          <p>
            Last checked {new Date(options.refreshedAt).toLocaleString()}. The server rechecks it before
            delivery.
          </p>
        </details>

        {issues.length > 0 ? (
          <section className="entry-issues" id="entry-requirements">
            <strong>Tap to fix before sending ({issues.length})</strong>
            <ul>
              {issues.map(({field, message}) => (
                <li key={field + message}>
                  <button type="button" onClick={() => {
                    const control = document.getElementById('entry-' + field);
                    control?.focus({preventScroll:true});
                    control?.scrollIntoView({block:'center'});
                  }}>{message}</button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p>Queued entries send to staff automatically when you’re online and signed in.</p>
        )}
        <div role="status" aria-atomic="true">
          {saveLabel === 'Saved on this device.' ? (
            <p className="field-feedback success">
              <strong>{saveLabel}</strong> Saved automatically. This draft stays on this device.
            </p>
          ) : (
            <p>{saveLabel}</p>
          )}
        </div>
        <div className="entry-save-actions">
          <button className="primary" type="button" disabled={saving || processing || issues.length > 0}
            aria-describedby={issues.length ? 'entry-requirements' : undefined} onClick={() => void onQueue()}>
            Save and queue
          </button>
          <button type="button" disabled={saving || processing} onClick={onSave}>
            Save to edit later
          </button>
        </div>
      </fieldset>
    </form>
  );
}
