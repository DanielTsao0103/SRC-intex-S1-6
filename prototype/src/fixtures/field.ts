import type { FieldEntry, FieldEntryData } from './admin';

export const fieldProjects = ['Fictional project A', 'Fictional project B', 'Fictional business C'] as const;
export const fieldTypes = ['visit', 'people served', 'business metrics', 'story'] as const;
export const fieldOfficer = 'Demo Field Officer';
export const unresolvedLocation = 'Location unresolved. Practice mode never reads your real location. Staff will resolve it.';
export interface ConsentInput { id: string; person: string; consent: boolean; minor: boolean; guardianConsent: boolean }
export interface FieldDraft {
  project: string; pillar: string; entryType: FieldEntryData['entryType']; date: string;
  peopleServed: string; employees: string; hours: string; monthlyRevenue: string;
  currency: string; reportingPeriod: string; note: string; consents: ConsentInput[];
}
/** Date inputs represent the device's calendar day, not the UTC day. */
export function localFieldDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export const fieldMetricLabels = { peopleServed: 'People served', employees: 'Employees', hours: 'Hours', monthlyRevenue: 'Monthly revenue' } as const;
/** Use the capture form's labels in both phone records and staff comparisons. */
export function formatFieldMetrics(data: FieldEntryData): string {
  return (Object.keys(data.metrics) as (keyof typeof fieldMetricLabels)[])
    .map(key => `${key === 'hours' && data.entryType === 'visit' ? 'Visit hours' : fieldMetricLabels[key]}: ${data.metrics[key]}`).join(', ');
}
export function freshFieldDraft(): FieldDraft {
  return { project: '', pillar: '', entryType: 'visit', date: localFieldDate(), peopleServed: '', employees: '', hours: '', monthlyRevenue: '', currency: '', reportingPeriod: '', note: '', consents: [{ id: 'first', person: '', consent: false, minor: false, guardianConsent: false }] };
}
/** One explicitly fictional queued visit makes the send controls discoverable on first use. */
export function freshQueuedFieldEntries(): FieldEntry[] {
  return [{ id: 'FIELD-QUEUED-EXAMPLE', clientId: 'demo-queued-example', version: 1, baseVersion: 1, syncStatus: 'queued', reviewStatus: 'pending',
    data: { projectOrBusiness: fieldProjects[0], pillar: 'Education', entryType: 'visit', date: localFieldDate(), location: null, locationStatus: 'unresolved', metrics: {}, currency: null, reportingPeriod: null, photos: [], consents: [], note: 'Fictional queued visit for testing the simulation. No real observation.', recordedBy: fieldOfficer },
    history: [{ actor: 'Demo fixture', at: new Date().toISOString(), action: 'Queued example; nothing stored on this device.' }] }];
}
