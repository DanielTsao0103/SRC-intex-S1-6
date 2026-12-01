import type { InquiryType } from './public';
import { localFieldDate } from './field';

export const roles = ['Admin', 'Editor', 'Viewer'] as const;
export type DemoRole = typeof roles[number];
export const statuses = ['New', 'Contacted', 'In conversation', 'Partner/Donor', 'Closed'] as const;
export type InquiryStatus = typeof statuses[number];
export const owners = ['Unassigned intake queue', 'Demo Admin', 'Demo Editor'] as const;
export interface HistoryLine { actor: string; at: string; action: string }
export interface Submission {
  type: InquiryType; name: string; email: string; phone: string; individual: boolean;
  organization: string; country: string; pillars: string[]; support: string[];
  range: string; university: string; message: string; newsletter: boolean; consent: boolean; source: string;
}
export interface Triage {
  type: InquiryType; pillar: string; value: 'High' | 'Medium' | 'Low'; spam: boolean; owner: string; rationale: string;
}
export interface DemoInquiry {
  id: string; original: Submission; type: InquiryType; pillars: string[]; status: InquiryStatus; owner: string;
  received: string; spam: boolean; respondedAt?: string; notes: (HistoryLine & { text: string })[];
  contacts: { name: string; email: string; phone: string }[]; history: HistoryLine[];
  suggestion: Triage; triage?: Triage; replyDraft: string;
}
export interface PersonConsent {
  person: string; giver: string; date: string; scope: string; minor: boolean; guardianConsent: boolean; consent: boolean;
}
/** Shared slice-3 contract: values are synthetic and never persisted or synchronized. */
export interface FieldEntryData {
  projectOrBusiness: string; pillar: string; entryType: 'visit' | 'people served' | 'business metrics' | 'story';
  date: string; location: { latitude: number; longitude: number } | null;
  locationStatus: 'unresolved' | 'captured-demo';
  metrics: { peopleServed?: number; employees?: number; hours?: number; monthlyRevenue?: number };
  currency: string | null; reportingPeriod: string | null;
  photos: { id: string; label: string }[]; consents: PersonConsent[]; note: string; recordedBy: string;
}
export interface FieldEntry {
  id: string; clientId: string; baseVersion: number; version: number; data: FieldEntryData;
  reviewStatus: 'pending' | 'approved' | 'rejected'; syncStatus: 'queued' | 'syncing' | 'synced' | 'failed';
  approvedVersion?: FieldEntryData; pendingRevision?: FieldEntryData;
  conflict?: { local: FieldEntryData; incoming: FieldEntryData };
  resolvedConflict?: { local: FieldEntryData; incoming: FieldEntryData }; history: HistoryLine[];
}
export interface ConsentRecord extends PersonConsent { id: string; item: string; status: 'Active' | 'Withdrawn'; history: HistoryLine[] }
export const defaultHeadline = 'Care today. Possibility tomorrow.';
export function makeInquiry(id: string, original: Submission, received: string): DemoInquiry {
  return { id, original, type: original.type, pillars: [...original.pillars], status: 'New', owner: owners[0], received, spam: false,
    notes: [], contacts: [], history: [{ actor: 'Demo intake', at: received, action: 'Inquiry added in memory; fixed acknowledgment and staff notification concept only.' }],
    suggestion: { type: original.type, pillar: original.pillars[0], value: 'Medium', spam: false, owner: 'Demo Editor', rationale: 'Static example: the selected interest matches this pillar. A person must review the original submission.' },
    replyDraft: 'Thank you for your interest. A staff member would review your inquiry before a response. This is fictional demo text; nothing will be sent.' };
}
export function freshInquiries(): DemoInquiry[] {
  const now = new Date();
  const old = new Date(now); old.setUTCDate(old.getUTCDate() - 14);
  const make = (id: string, type: InquiryType, email: string, received: string): DemoInquiry => makeInquiry(id, {
    type, name: `Fictional ${id}`, email, phone: 'Demo phone (not dialable)', individual: true, organization: '', country: 'Solomon Islands',
    pillars: ['Education'], support: [type === 'volunteer/mentor' ? 'mentoring' : 'funding'], range: ['donor', 'funder'].includes(type) ? 'Range 1 (undefined)' : '', university: '',
    message: 'Synthetic inquiry for staff workflow practice. No real person or commitment.', newsletter: false, consent: true, source: '#/inquiry',
  }, received);
  const list = [make('INQ-A', 'volunteer/mentor', 'repeat@example.com', now.toISOString()), make('INQ-B', 'donor', ' REPEAT@EXAMPLE.COM ', old.toISOString()), make('INQ-C', 'funder', 'sample@example.com', now.toISOString()), make('INQ-D', 'other', 'spam@example.com', old.toISOString())];
  list[3].spam = true; list[3].suggestion.spam = true; list[3].suggestion.value = 'Low';
  list[3].suggestion.rationale = 'Static example of a possible spam flag. No spam detection has run.';
  return list;
}
export function freshFieldEntries(): FieldEntry[] {
  const data: FieldEntryData = { projectOrBusiness: 'Fictional project A', pillar: 'Education', entryType: 'visit', date: localFieldDate(), location: null, locationStatus: 'unresolved', metrics: {}, currency: null, reportingPeriod: null, photos: [], consents: [], note: 'Synthetic visit note; location unresolved. No metrics approved for public use.', recordedBy: 'Demo Field Officer' };
  return ['pending', 'approved', 'rejected'].map((status, index) => ({ id: `FIELD-${String.fromCharCode(65 + index)}`, clientId: `demo-field-${index}`, baseVersion: 1, version: 1, data: { ...data, projectOrBusiness: `Fictional project ${String.fromCharCode(65 + index)}` }, reviewStatus: status as FieldEntry['reviewStatus'], syncStatus: 'synced',
    ...(status === 'approved' ? { approvedVersion: { ...data, projectOrBusiness: `Fictional project ${String.fromCharCode(65 + index)}` } } : {}),
    ...(status === 'pending' ? { conflict: { local: { ...data, note: 'Version on this phone: visit needs follow-up.' }, incoming: { ...data, note: 'Version from staff: follow-up was scheduled.' } } } : {}),
    history: [{ actor: 'Demo fixture', at: new Date().toISOString(), action: `${status} fixture; sync is simulated, no network used.` }],
  }));
}
export function freshConsents(): ConsentRecord[] {
  return [false, true].map((minor, i) => ({ id: `CONSENT-${i}`, item: `Story placeholder ${i ? 'B' : 'A'}`, person: `Fictional person ${i ? 'B' : 'A'}`, giver: 'Fictional participant', date: new Date().toISOString().slice(0, 10), scope: 'Demo website story only', minor, guardianConsent: false, consent: true, status: 'Active', history: [] }));
}
