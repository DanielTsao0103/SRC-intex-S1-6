/** Identical rules run in the admin form and on the server before a decision is recorded. */
export type Decision = 'pending' | 'approved' | 'held' | 'withdrawn';
export type Answer = 'pending' | 'yes' | 'no';
export interface Subject {
  label: string;
  age: 'unknown' | 'adult' | 'minor';
  answer: Answer;
  date: string;
  evidence: string;
  scope: string;
  guardian: string;
  relationship: string;
  permission: Answer;
  guardianDate: string;
  guardianEvidence: string;
}
export interface Review {
  subjects: Subject[];
  roster: 'unknown' | 'none' | 'people';
  rights: string;
  expires: string;
  notes: string;
  checked: boolean;
  safe: boolean;
}
export const newSubject = (): Subject => ({
  label: '', age: 'unknown', answer: 'pending', date: '', evidence: '', scope: '',
  guardian: '', relationship: '', permission: 'pending', guardianDate: '', guardianEvidence: '',
});
export const emptyReview = (): Review => ({
  subjects: [], roster: 'unknown', rights: '', expires: '', notes: '', checked: false, safe: false,
});
export function isDate(value: string) {
  return /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value && value >= '0001-01-01';
}
export const today = () => new Date().toISOString().slice(0, 10);
const clean = (value: unknown, max = 180) => typeof value === 'string' && value.length <= max &&
  !/[\u0000-\u0008\u000b-\u001f\u007f]/.test(value);
const answer = (value: Answer) => ['pending','yes','no'].includes(value);
const shape = (value: object, sample: object) => value && typeof value === 'object' &&
  Object.keys(value).length === Object.keys(sample).length && Object.keys(sample).every(key => Object.hasOwn(value, key));

/** Drafts may be incomplete. They may never carry hidden people or an example approval. */
export function validReview(r: Review): boolean {
  return shape(r, emptyReview()) && ['none','people','unknown'].includes(r.roster) &&
    typeof r.checked === 'boolean' && typeof r.safe === 'boolean' && clean(r.rights) && clean(r.notes, 1200) &&
    clean(r.expires) && (!r.expires || isDate(r.expires)) &&
    Array.isArray(r.subjects) && r.subjects.length <= 100 && (r.roster === 'people' || !r.subjects.length) &&
    r.subjects.every(p => shape(p, newSubject()) && Object.values(p).every(s => clean(s)) &&
      ['unknown','adult','minor'].includes(p.age) && answer(p.answer) && answer(p.permission) &&
      [p.date, p.guardianDate].every(d => !d || (isDate(d) && d <= today())) &&
      (p.age === 'minor' || (!p.guardian && !p.relationship && !p.guardianDate && !p.guardianEvidence && p.permission === 'pending')));
}

export function personIssue(p: Subject): string {
  if (!p.label.trim() || p.age === 'unknown') return 'Add a person reference and age group.';
  if (p.answer !== 'yes') return p.answer === 'no' ? 'Permission declined.' : 'Personal permission is missing.';
  if (!p.date || !p.evidence.trim() || !p.scope.trim()) return 'Add the date, evidence and permitted use.';
  if (p.age === 'minor') {
    if (p.permission !== 'yes') return p.permission === 'no' ? 'Guardian declined.' : 'Guardian permission is missing.';
    if (!p.guardian.trim() || !p.relationship.trim() || !p.guardianDate || !p.guardianEvidence.trim())
      return 'Complete the guardian and evidence details.';
    if (p.guardian.trim().toLowerCase() === p.label.trim().toLowerCase()) return 'Use a separate guardian reference.';
  }
  return '';
}
export function approvalIssue(r: Review): string {
  if (!validReview(r)) return 'Check dates and field lengths. Consent dates cannot be in the future.';
  if (r.roster === 'unknown' || (r.roster === 'people' && !r.subjects.length)) return 'Identify who is in this photo.';
  const seen = new Set<string>();
  for (const [index, person] of r.subjects.entries()) {
    const key = person.label.trim().toLowerCase();
    const issue = personIssue(person) || (seen.has(key) && 'Use a unique person reference.');
    if (issue) return 'Person ' + (index + 1) + ' · ' + issue;
    seen.add(key);
  }
  if (!r.rights.trim()) return 'Add the source of your publication rights.';
  if (r.expires && r.expires < today()) return 'Permission has expired.';
  if (!r.safe || !r.checked) return 'Finish both review checks.';
  return '';
}

export type Photo = {
  id: string; name: string; alt: string; credit: string; place: string; src: string;
  source: string; version: number; decision: Decision; review?: Review;
  savedBy?: string; savedAt?: string; uploadedBy?: string; uploadedAt?: string;
  provenance?: string; filename?: string; importedBy?: string; gitCommit?: string; sha256?: string;
  photographer?: string; license?: string; sourceUrl?: string; reportedBy?: string; reportedOn?: string;
  basis?: string; withdrawnAt?: string; permissionRef?: string; practiceRef?: string;
  revision?: string; complete?: boolean;
};

export const photoStatus = (p: Photo) =>
  p.decision === 'approved' && p.review?.expires && p.review.expires < today() ? 'expired' : p.decision;
export const statusLabels = { pending: 'Needs review', approved: 'Approved', held: 'On hold', withdrawn: 'Withdrawn', expired: 'Expired' };

export function bundledPhotos(media: Pick<Photo, 'id' | 'name' | 'credit' | 'alt' | 'place'>[], base = '/'): Photo[] {
  const extras = ['facebook','instagram','linkedin','x','youtube'].map(s => 'social-demo-' + s);
  return [...media, ...extras.map(id => {
    const name = 'Social preview · ' + id.slice(12);
    return { id, name, alt: name, place: '', credit: 'Website artwork' };
  })].map(p => ({
    id: p.id, name: p.name, alt: p.alt, credit: p.credit, place: p.place, version: 0,
    src: base + 'images/' + p.id + (p.id.startsWith('social-demo-') ? '.jpg' : '.webp'),
    source: p.credit.includes('CC BY') ? 'Licensed' : p.credit === 'Website artwork' ? 'Preview' : 'SR&C',
    decision: 'pending',
  }));
}
