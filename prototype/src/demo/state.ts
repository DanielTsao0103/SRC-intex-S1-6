import { useSyncExternalStore } from 'react';
import { defaultHeadline, freshConsents, freshFieldEntries, freshInquiries, makeInquiry, type DemoRole, type FieldEntry, type HistoryLine, type Submission } from '../fixtures/admin';
export type { FieldEntry, FieldEntryData } from '../fixtures/admin';

function initialState() {
  return { role: 'Admin' as DemoRole, inquiries: freshInquiries(), fieldEntries: freshFieldEntries(), consents: freshConsents(), mentorship: false,
    content: { draft: defaultHeadline, savedDraft: defaultHeadline, published: defaultHeadline, revisions: [{ text: defaultHeadline, actor: 'Demo fixture', at: new Date().toISOString(), action: 'Initial published headline' }], history: [] as HistoryLine[] } };
}
export type DemoState = ReturnType<typeof initialState>;
let state = initialState();
const listeners = new Set<() => void>();
export function getDemoState(): DemoState { return state; }
export function updateDemo(update: (previous: DemoState) => DemoState): void {
  state = update(state); listeners.forEach(listener => listener());
}
export function useDemoState(): DemoState {
  return useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener); }; }, getDemoState);
}
export function resetDemoState(): void { state = initialState(); listeners.forEach(listener => listener()); }
export function historyLine(action: string): HistoryLine { return { actor: `Demo ${state.role}`, at: new Date().toISOString(), action }; }
export function addInquiry(submission: Submission): void {
  updateDemo(old => ({ ...old, inquiries: [...old.inquiries, makeInquiry(`INQ-SESSION-${old.inquiries.length + 1}`, submission, new Date().toISOString())] }));
}
/** Slice 3 can add a synthetic synced entry here; review remains pending. No storage or API. */
export function addFieldEntry(entry: FieldEntry): void {
  updateDemo(old => old.fieldEntries.some(existing => existing.clientId === entry.clientId) ? old : ({ ...old, fieldEntries: [...old.fieldEntries, { ...entry, reviewStatus: 'pending', approvedVersion: undefined }] }));
}
/** Provisional UTC weekday rule, preserving time of day; holidays are intentionally unresolved. */
export function businessDayDeadline(received: string): Date {
  const date = new Date(received);
  for (let days = 0; days < 5;) { date.setUTCDate(date.getUTCDate() + 1); if (![0, 6].includes(date.getUTCDay())) days++; }
  return date;
}
export function isOverdue(inquiry: DemoState['inquiries'][number], now = new Date()): boolean {
  return !inquiry.respondedAt && now > businessDayDeadline(inquiry.received);
}
export function normalizedEmail(email: string): string { return email.trim().toLowerCase(); }
