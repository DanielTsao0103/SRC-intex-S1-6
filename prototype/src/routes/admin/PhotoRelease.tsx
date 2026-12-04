import { useState } from 'react';
import { approvalIssue, newSubject, personIssue, today, type Answer, type Decision,
  type Photo, type Review, type Subject } from '../../editor/photoConsent';

function AnswerField({ label, value, change }: { label: string; value: Answer; change: (v: Answer) => void }) {
  return <label>{label}<select value={value} onChange={e => change(e.target.value as Answer)}>
    <option value="pending">Awaiting response</option><option value="yes">Given</option><option value="no">Declined</option>
  </select></label>;
}

function Person({ person: p, index, change, remove }: {
  person: Subject; index: number; change: (next: Subject) => void; remove: () => void;
}) {
  const minor = p.age === 'minor';
  const patch = (changes: Partial<Subject>) => change({ ...p, ...changes });
  function input(name: keyof Subject, label: string, date = false) {
    return <label>{label}<input type={date ? 'date' : 'text'} max={date ? today() : undefined}
      maxLength={180} value={p[name]} onChange={e => patch({ [name]: e.target.value })} /></label>;
  }
  return <fieldset className="pc-person"><legend>Person {index + 1}</legend>
    <div className="pc-fields">
      {input('label', 'Name or private ID')}
      <label>Age at consent<select value={p.age} onChange={e => {
        const age = e.target.value as Subject['age'];
        if (minor && age !== 'minor' && (p.guardian || p.guardianDate || p.relationship || p.guardianEvidence || p.permission !== 'pending')
            && !confirm('Clear this person’s guardian details?')) return;
        patch({ age, guardian: '', guardianDate: '', guardianEvidence: '', relationship: '', permission: 'pending' });
      }}><option value="unknown">Choose age group</option><option value="adult">18 or older</option>
        <option value="minor">Under 18</option></select></label>
      <AnswerField label={minor ? 'Child’s assent' : 'Personal consent'} value={p.answer} change={answer => patch({ answer })} />
      {input('date', minor ? 'Assent date' : 'Consent date', true)}
      {input('evidence', 'Evidence reference')}{input('scope', 'Permitted use and limits')}
    </div>
    {minor && <><h4>Parent or legal guardian</h4>
      <div className="pc-fields">{input('guardian','Guardian name or ID')}{input('relationship','Relationship')}
        <AnswerField label="Guardian consent" value={p.permission} change={permission => patch({ permission })} />
        {input('guardianDate','Guardian consent date',true)}{input('guardianEvidence','Guardian evidence reference')}
      </div></>}
    <div className="pc-row"><small>{personIssue(p) || 'Details complete'}</small>
      <button type="button" className="pc-link" onClick={remove}>Remove person {index + 1}</button></div>
  </fieldset>;
}

export function PhotoRelease({ photo, review, edit, save, busy, demo }: {
  photo: Photo; review: Review; edit: (review: Review) => void; save: (decision: Decision) => void; busy: boolean; demo: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const locked = photo.decision === 'withdrawn';
  const patch = (data: Partial<Review>) => { setConfirming(false); edit({ ...review, ...data }); };
  const issue = approvalIssue(review);
  return <fieldset disabled={busy || locked} className="pc-release">
    <h3>People in the photo</h3>
    <p>Use private IDs when possible. Keep signed forms in secure storage and enter their references here.</p>
    <label>Who can be identified?<select value={review.roster} onChange={e => {
      const roster = e.target.value as Review['roster'];
      if (review.subjects.length && !confirm('Remove all people from this draft?')) return;
      patch({ roster, subjects: roster === 'people' ? [newSubject()] : [], checked: false });
    }}><option value="unknown">Still checking</option><option value="people">One or more people</option>
      <option value="none">No identifiable people</option></select></label>
    {review.roster === 'people' && <>
      {review.subjects.map((person, index) => <Person key={index} person={person} index={index}
        change={next => patch({ subjects: review.subjects.map((p,i) => i === index ? next : p), checked: false })}
        remove={() => { if (confirm('Remove person ' + (index + 1) + ' from this draft?'))
          patch({ subjects: review.subjects.filter((_, i) => i !== index), checked: false }); }} />)}
      <button type="button" className="button-secondary" disabled={review.subjects.length >= 100}
        onClick={() => patch({ subjects: [...review.subjects, newSubject()], checked: false })}>Add another person</button>
    </>}
    <h3>Website permission</h3>
    <div className="pc-fields">
      <label>License or owner release reference<input value={review.rights} maxLength={180}
        onChange={e => patch({ rights: e.target.value, checked: false })} /></label>
      <label>Earliest expiry, if any<input type="date" value={review.expires}
        onChange={e => patch({ expires: e.target.value, checked: false })} /></label>
    </div>
    <label>Review notes or reason for removal<textarea value={review.notes} rows={2} maxLength={1200}
      onChange={e => patch({ notes: e.target.value })} /></label>
    <label className="pc-check"><input type="checkbox" checked={review.safe} onChange={e => patch({ safe: e.target.checked })} />
      I checked the full photo and caption for safety, dignity and private details.</label>
    <label className="pc-check"><input type="checkbox" checked={review.checked} onChange={e => patch({ checked: e.target.checked })} />
      I checked everyone shown and verified the rights and releases for public website use.</label>
    {!locked && <>
      <p role="status" className="pc-feedback">{issue || 'Ready for a decision. Approval allows website use.'}</p>
      {photo.decision === 'approved' && <p>Saving as pending or placing this photo on hold will stop public use.</p>}
      <small>For a hold or withdrawal, enter the reason above. If someone withdraws permission, include their private ID and the request date.</small>
      <div className="pc-actions">
        <button type="button" disabled={!!issue} onClick={() => save('approved')}>{demo ? 'Approve in demo' : 'Approve photo'}</button>
        <button type="button" className="button-secondary" onClick={() => save('pending')}>Save as pending</button>
        <button type="button" className="button-secondary" onClick={() => save('held')}>Place on hold</button>
      </div>
      {confirming ? <div className="pc-warning"><p>Permanently withdraw this photo from website use? Copies already downloaded must be handled separately.</p>
        <div className="pc-actions"><button type="button" className="button-danger" onClick={() => save('withdrawn')}>Confirm photo withdrawal</button>
          <button type="button" className="button-secondary" onClick={() => setConfirming(false)}>Cancel</button></div>
      </div> : <button type="button" className="pc-link pc-danger" onClick={() => setConfirming(true)}>Withdraw photo</button>}
    </>}
  </fieldset>;
}

/** Fictional examples are rendered separately and never enter the editable form or a request. */
function exampleCount(photo: Photo) {
  if (photo.source === 'Licensed') return 0;
  if (['founders','field-officers','water-tank-workers','business-class','office-team','volunteer-hero'].includes(photo.id)) return 2;
  return ['education-kids','group-house','school-group','classroom-visit','beach-gathering','mission-poster'].includes(photo.id) ? 3 : 1;
}
export function exampleRoster(photo: Photo) {
  return ['No people', '1 adult', '2 adults', '2 minors, 1 adult'][exampleCount(photo)];
}

export function Example({ photo }: { photo: Photo }) {
  const count = exampleCount(photo);
  const sample = { rights: 'DEMO-' + photo.id.toUpperCase(), expires: '2027-12-01' };
  return <div className="pc-example">
    <h3>Fictional consent example</h3>
    <p>For presentation only. These entries do not identify anyone in the photo or authorize use.</p>
    <dl><dt>Owner release</dt><dd>{sample.rights}</dd><dt>Permitted use</dt><dd>SR&amp;C website only, through {sample.expires}</dd>
      <dt>Reviewed by</dt><dd>Demo reviewer · Dec 3, 2026</dd></dl>
    {!count && <p>Landscape example · No identifiable people. Source and license checked.</p>}
    {Array.from({length:count},(_,i) => {
      const child = count === 3 && i < 2;
      return <section key={i}><h4>Person {i+1} · {child ? 'Under 18' : '18 or older'}</h4>
        <dl><dt>Private ID</dt><dd>Demo person {i+1}</dd>
          <dt>{child ? 'Child’s assent' : 'Personal consent'}</dt><dd>Given · Dec 1, 2026</dd>
          <dt>Evidence</dt><dd>{sample.rights}-P{i+1}</dd>
          {child && <><dt>Guardian</dt><dd>Demo guardian {i+1} · {i ? 'Legal guardian' : 'Parent'}</dd>
            <dt>Guardian consent</dt><dd>Given · Dec 2, 2026</dd><dt>Guardian evidence</dt><dd>{sample.rights}-G{i+1}</dd></>}
        </dl></section>;
    })}
  </div>;
}
