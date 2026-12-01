import type { FieldEntry, FieldEntryData } from './admin';

export const fieldProjects = ['Fictional project A', 'Fictional project B', 'Fictional business C'] as const;
export const fieldTypes = ['visit', 'people served', 'business metrics', 'story'] as const;
export const fieldOfficer = 'Demo Field Officer';
export const unresolvedLocation = 'Location unresolved — the prototype never reads your real location; staff will resolve it';
export interface ConsentInput { id: string; person: string; consent: boolean; minor: boolean; guardianConsent: boolean }
export interface FieldDraft {
  project: string; pillar: string; entryType: FieldEntryData['entryType']; date: string;
  peopleServed: string; employees: string; hours: string; monthlyRevenue: string;
  currency: string; reportingPeriod: string; note: string; consents: ConsentInput[];
}
export function freshFieldDraft(): FieldDraft {
  return { project: '', pillar: '', entryType: 'visit', date: new Date().toISOString().slice(0, 10), peopleServed: '', employees: '', hours: '', monthlyRevenue: '', currency: '', reportingPeriod: '', note: '', consents: [{ id: 'first', person: '', consent: false, minor: false, guardianConsent: false }] };
}
/** One explicitly fictional queued visit makes the send controls discoverable on first use. */
export function freshQueuedFieldEntries(): FieldEntry[] {
  return [{ id: 'FIELD-QUEUED-EXAMPLE', clientId: 'demo-queued-example', version: 1, baseVersion: 1, syncStatus: 'queued', reviewStatus: 'pending',
    data: { projectOrBusiness: fieldProjects[0], pillar: 'Education', entryType: 'visit', date: new Date().toISOString().slice(0, 10), location: null, locationStatus: 'unresolved', metrics: {}, currency: null, reportingPeriod: null, photos: [], consents: [], note: 'Fictional queued visit for testing the simulation. No real observation.', recordedBy: fieldOfficer },
    history: [{ actor: 'Demo fixture', at: new Date().toISOString(), action: 'Queued example; nothing stored on this device.' }] }];
}
