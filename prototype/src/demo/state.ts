import { staticEditorPages } from '../editor/registryData';
import { initialEditor, initialSite } from '../editor/model';
import { createDemoId } from './id';
import { useSyncExternalStore } from 'react';
import { fieldOfficer, freshFieldDraft, freshQueuedFieldEntries } from '../fixtures/field';
import type { FieldEntryData } from '../fixtures/admin';
import { defaultHeadline, freshConsents, freshFieldEntries, freshInquiries, makeInquiry, type DemoRole, type FieldEntry, type HistoryLine, type Submission } from '../fixtures/admin';
export type { FieldEntry, FieldEntryData } from '../fixtures/admin';

function initialState() {
  return { site: initialSite(), editor: {...initialEditor(),...staticEditorPages()}, role: 'Admin' as DemoRole, inquiries: freshInquiries(), fieldEntries: [...freshFieldEntries(), ...freshQueuedFieldEntries()], fieldDraft: freshFieldDraft(),
    fieldSimulation: { online: true, failSend: false, notice: '' }, consents: freshConsents(), mentorship: false,
    content: { draft: defaultHeadline, savedDraft: defaultHeadline, published: defaultHeadline, revisions: [{ text: defaultHeadline, actor: 'Demo fixture', at: new Date().toISOString(), action: 'Initial published headline' }], history: [] as HistoryLine[] } };
}
export type DemoState = ReturnType<typeof initialState>;
let state = initialState();
// Reset cancels outstanding simulated sends so old callbacks cannot change fresh fixtures.
const sendTimers = new Set<ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();
export function getDemoState(): DemoState { return state; }
export function updateDemo(update: (previous: DemoState) => DemoState): void {
  state = update(state); listeners.forEach(listener => listener());
}
export function useDemoState(): DemoState {
  return useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener); }; }, getDemoState);
}
export function resetDemoState(): void { sendTimers.forEach(timer => clearTimeout(timer)); sendTimers.clear(); state = initialState(); listeners.forEach(listener => listener()); }
export function historyLine(action: string): HistoryLine { return { actor: `Demo ${state.role}`, at: new Date().toISOString(), action }; }
export function addInquiry(submission: Submission): void {
  updateDemo(old => ({ ...old, inquiries: [...old.inquiries, makeInquiry(`INQ-SESSION-${old.inquiries.length + 1}`, submission, new Date().toISOString())] }));
}
/** Deduplicate synthetic entries by client ID; new entries always require staff review. */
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

/** Add only to session memory. The wording deliberately distinguishes this from device storage. */
export function queueFieldEntry(data: FieldEntryData): void {
  const clientId = createDemoId();
  const entry: FieldEntry = { id: `FIELD-${clientId}`, clientId, data, baseVersion: 1, version: 1, syncStatus: 'queued', reviewStatus: 'pending', history: [{ actor: fieldOfficer, at: new Date().toISOString(), action: 'Pushed to queue (simulated; nothing stored)' }] };
  addFieldEntry(entry);
  updateDemo(old => ({ ...old, fieldDraft: freshFieldDraft(), fieldSimulation: { ...old.fieldSimulation, notice: `${entry.id}: Saved on this phone (simulated — nothing is stored). Queued for review & send.` } }));
}
/** Deterministic one-second simulation. No automatic/background sync, uploads or network access. */
export function sendFieldEntries(ids?: string[]): void {
  const selected = state.fieldEntries.filter(entry => ['queued', 'failed'].includes(entry.syncStatus) && (!ids || ids.includes(entry.id)));
  if (!selected.length) return;
  const selectedIds = new Set(selected.map(entry => entry.id));
  const online = state.fieldSimulation.online;
  const failSend = state.fieldSimulation.failSend;
  const patch = (status: FieldEntry['syncStatus'], notice: string): void => updateDemo(old => ({ ...old,
    fieldSimulation: { ...old.fieldSimulation, notice },
    fieldEntries: old.fieldEntries.map(entry => selectedIds.has(entry.id) ? { ...entry, syncStatus: status, history: [...entry.history, { actor: fieldOfficer, at: new Date().toISOString(), action: notice }] } : entry),
  }));
  if (!online) { patch('queued', 'Waiting for connection (simulated). Records stay Queued; nothing sent.'); return; }
  patch('syncing', `${selected.length} record(s) Syncing (simulated). Nothing is uploaded.`);
  const timer = setTimeout(() => {
    sendTimers.delete(timer);
    if (!state.fieldSimulation.online) patch('queued', 'Waiting for connection (simulated). Connection switched offline; records stay Queued.');
    else if (failSend) patch('failed', 'Failed (simulated). Turn off “Simulate a failed send” and Retry; records are retained in memory.');
    else patch('synced', `${selected.length} record(s) Synced (simulated); Pending staff review. Nothing was sent or stored.`);
  }, 1000);
  sendTimers.add(timer);
}
