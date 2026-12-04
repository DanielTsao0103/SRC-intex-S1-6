import { createApiClient, isRecord, type ApiClient, type ApiResponse } from './http';
import { isParticipant, type Partnership } from './partnership';
import type { InquiryCreated, InquirySubmission } from './inquiries';
import { currentCsrfToken } from './authApi';
import { statuses, type HistoryLine, type InquiryStatus } from '../fixtures/admin';
import { inquiryTypes, type InquiryType } from '../fixtures/public';

export const liveInquiries = import.meta.env?.VITE_WORK_WITH_US_API === 'true';
export const secureInquiries = () => window.location.protocol === 'https:';
export const liveInquiryApi = () => createInquiryApi(createApiClient({ origin: window.location.origin, csrfToken: currentCsrfToken }));

export interface ContactDetails { name: string; email: string; phone: string }
export interface InquiryFormChanges {
  status?: InquiryStatus; ownerStaffId?: string | null; staffResponse?: true;
  note?: { text: string }; contact?: ContactDetails;
}
export type InquiryChange =
  | { kind: 'form'; body: InquiryFormChanges; key: string }
  | { kind: 'status'; status: InquiryStatus }
  | { kind: 'response' }
  | { kind: 'owner'; ownerStaffId: string | null }
  | { kind: 'notes'; body: { text: string }; key: string }
  | { kind: 'contacts'; body: ContactDetails; key: string }
  | { kind: 'contactState'; id: string; archived: boolean };

export interface RelatedInquiry {
  id: string; type: InquiryType; status: InquiryStatus; received: string; archived: boolean;
}
export interface StaffInquiry extends RelatedInquiry {
  // Optional while servers with the previous detail response are still handling requests.
  hasPartnership?: boolean;
  partnership?: Partnership | null;
  messages?: { kind: string; status: string }[];
  related?: { total: number; items: RelatedInquiry[] };
  responseRecordedAt?: string | null;
  limited?: boolean;
  confirmationStatus?: string | null;
  owners?: { id: string; name: string }[]; ownerStaffId?: string | null; hasOwner?: boolean;
  suggestedOwnerStaffId?: string | null;
  notes?: { number: number; actor: string; at: string; text: string }[];
  contacts?: (ContactDetails & { id: string; archived: boolean })[];
  name: string; pillars: string[]; owner: string; overdue: boolean; original?: InquirySubmission; history?: HistoryLine[];
}
function isInquiryReference(value: unknown): value is RelatedInquiry {
  return isRecord(value) && typeof value.id === 'string' && inquiryTypes.some(type => type === value.type) &&
    statuses.some(status => status === value.status) && typeof value.archived === 'boolean' &&
    typeof value.received === 'string' && Number.isFinite(Date.parse(value.received));
}
function decodeItem(value: unknown): StaffInquiry {
  if (isRecord(value) && Object.hasOwn(value, 'confirmationStatus') && !Object.hasOwn(value, 'type')) {
    const { id, name, received, confirmationStatus, responseRecordedAt } = value;
    if (typeof id !== 'string' || typeof name !== 'string' || typeof received !== 'string' || !Number.isFinite(Date.parse(received)) ||
        !(confirmationStatus === null || typeof confirmationStatus === 'string') ||
        !(responseRecordedAt === null || (typeof responseRecordedAt === 'string' && Number.isFinite(Date.parse(responseRecordedAt))))) {
      throw new Error('Invalid inquiry summary.');
    }
    return { id, name, received, confirmationStatus, responseRecordedAt, limited: true,
      type: 'other', status: 'New', archived: false, owner: '', overdue: false, pillars: [] };
  }
  if (!isRecord(value) || !isInquiryReference(value) || typeof value.name !== 'string' || typeof value.owner !== 'string' ||
      typeof value.overdue !== 'boolean' || !Array.isArray(value.pillars) ||
      !value.pillars.every(pillar => typeof pillar === 'string')) throw new Error('Invalid inquiry record.');
  const details = value.partnership;
  if (details != null && (!isRecord(details) || !isParticipant(details.participant) ||
    (details.reportedGift !== undefined && typeof details.reportedGift !== 'boolean') ||
    (details.gift != null && (!isRecord(details.gift) || !Object.values(details.gift).every(v => typeof v === 'string'))) ||
    (details.originalAffiliation != null && typeof details.originalAffiliation !== 'string') ||
    (details.responses !== undefined && (!Array.isArray(details.responses) || !details.responses.every(entry =>
      isRecord(entry) && typeof entry.label === 'string' && typeof entry.answer === 'string'))) ||
    typeof details.goal !== 'string' || typeof details.timing !== 'string' ||
    ![details.organization, details.role, details.details].every(item => item === null || typeof item === 'string') ||
    typeof details.submittedAt !== 'string' || !Number.isFinite(Date.parse(details.submittedAt)))) throw Error('Invalid partnership details.');
  if (value.messages !== undefined && (!Array.isArray(value.messages) || !value.messages.every(message =>
    isRecord(message) && typeof message.kind === 'string' && typeof message.status === 'string'))) throw Error('Invalid email history.');
  const related = value.related;
  if (related !== undefined && (!isRecord(related) || !Array.isArray(related.items) ||
      decodeCount(related.total) < related.items.length || !related.items.every(isInquiryReference))) {
    throw new Error('Invalid related inquiries.');
  }
  if (value.responseRecordedAt !== undefined && value.responseRecordedAt !== null &&
    (typeof value.responseRecordedAt !== 'string' || !Number.isFinite(Date.parse(value.responseRecordedAt)))) {
    throw new Error('Invalid first staff response.');
  }
  if (value.original !== undefined && (
    !Array.isArray(value.owners) || !value.owners.every(o => isRecord(o) && typeof o.id === 'string' && typeof o.name === 'string') ||
    !(value.ownerStaffId === null || typeof value.ownerStaffId === 'string') || typeof value.hasOwner !== 'boolean' ||
    !(value.suggestedOwnerStaffId == null || typeof value.suggestedOwnerStaffId === 'string') ||
    !Array.isArray(value.contacts) || !value.contacts.every(c => isRecord(c) && typeof c.id === 'string' &&
      typeof c.name === 'string' && typeof c.email === 'string' && typeof c.phone === 'string' && typeof c.archived === 'boolean') ||
    !Array.isArray(value.notes) || !value.notes.every(n => isRecord(n) && Number.isInteger(n.number) &&
      typeof n.text === 'string' && typeof n.actor === 'string' && typeof n.at === 'string' && Number.isFinite(Date.parse(n.at)))
  )) throw new Error('Invalid inquiry follow-up.');
  return value as unknown as StaffInquiry;
}
export interface InquirySummary {
  volunteers: number;
  giving: number;
  overdue: number;
  byStatus?: Record<InquiryStatus, number>;
}

function decodeCount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new Error('Invalid inquiry count.');
  return value;
}

export function createInquiryApi(client: ApiClient) {
  return {
    summary(signal?: AbortSignal): Promise<ApiResponse<InquirySummary>> {
      return client.request({ path: '/api/v1/inquiry-summary', signal, decode: value => {
        if (!isRecord(value)) throw new Error('Invalid inquiry summary.');
        const totals = { volunteers: decodeCount(value.volunteers), giving: decodeCount(value.giving), overdue: decodeCount(value.overdue) };
        // Older instances may still be serving the three original counts during a rolling release.
        const counts = value.byStatus;
        if (counts === undefined) return totals;
        if (!isRecord(counts)) throw new Error('Invalid inquiry status counts.');
        const byStatus = Object.fromEntries(statuses.map(status => [status, decodeCount(counts[status])])) as Record<InquiryStatus, number>;
        return { ...totals, byStatus };
      } });
    },
    submit(submission: InquirySubmission, idempotencyKey: string, signal?: AbortSignal): Promise<ApiResponse<InquiryCreated>> {
      return client.request({ path: '/api/v1/inquiries', method: 'POST', publicInquiry: true,
        body: submission, idempotencyKey, signal, decode: value => {
          if (!isRecord(value) || typeof value.id !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(value.id) ||
            value.status !== 'New' || typeof value.receivedAt !== 'string' || !Number.isFinite(Date.parse(value.receivedAt))) throw new Error('Invalid inquiry receipt.');
          return { id: value.id, receivedAt: value.receivedAt, status: value.status };
        } });
    },
    list(archived: boolean, cursor?: string, signal?: AbortSignal, filters?: { q: string; type: string; status: string; pillar: string; owner: string; overdue: string }) {
      return client.request({ path: '/api/v1/inquiries', query: { archived: String(archived), cursor, ...filters }, signal, decode: value => {
        if (!isRecord(value) || !Array.isArray(value.items) || !(value.nextCursor === null || typeof value.nextCursor === 'string')) {
          throw new Error('Invalid inquiry list.');
        }
        return { items: value.items.map(decodeItem), nextCursor: value.nextCursor };
      } });
    },
    get(id: string, signal?: AbortSignal) {
      return client.request({ path: `/api/v1/inquiries/${id}`, signal, decode: decodeItem });
    },
    update(id: string, change: InquiryChange, etag: string) {
      const path = `/api/v1/inquiries/${id}`;
      const shared = { etag, decode: decodeItem };
      if (change.kind === 'form') {
        return client.request({ ...shared, path, method: 'PATCH', body: { changes: change.body }, idempotencyKey: change.key });
      }
      if (change.kind === 'contacts' || change.kind === 'notes') {
        return client.request({ ...shared, path: `${path}/${change.kind}`, method: 'POST',
          body: change.body, idempotencyKey: change.key });
      }
      if (change.kind === 'contactState') {
        return client.request({ ...shared, path: `${path}/contacts/${encodeURIComponent(change.id)}`, method: 'PATCH',
          body: { archived: change.archived } });
      }
      const body = change.kind === 'status' ? { status: change.status } :
        change.kind === 'response' ? { staffResponse: true } : { ownerStaffId: change.ownerStaffId };
      return client.request({ ...shared, path, method: 'PATCH', body });
    },
    archive(id: string, etag: string) {
      return client.request({ path: `/api/v1/inquiries/${id}`, method: 'DELETE', etag, decode: () => undefined });
    },
  };
}
