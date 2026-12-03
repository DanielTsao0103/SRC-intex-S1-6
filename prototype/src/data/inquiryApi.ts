import { createApiClient, isRecord, type ApiClient, type ApiResponse } from './http';
import type { InquiryCreated, InquirySubmission } from './inquiries';
import { currentCsrfToken } from './authApi';
import { statuses, type HistoryLine, type InquiryStatus } from '../fixtures/admin';
import { inquiryTypes, type InquiryType } from '../fixtures/public';

export const liveInquiries = import.meta.env?.VITE_WORK_WITH_US_API === 'true';
export const secureInquiries = () => window.location.protocol === 'https:';
export const liveInquiryApi = () => createInquiryApi(createApiClient({ origin: window.location.origin, csrfToken: currentCsrfToken }));

export interface StaffInquiry {
  id: string; type: InquiryType; name: string; status: InquiryStatus;
  pillars: string[]; owner: string; received: string; archived: boolean; overdue: boolean; original?: InquirySubmission; history?: HistoryLine[];
}
function decodeItem(value: unknown): StaffInquiry {
  if (!isRecord(value) || typeof value.id !== 'string' || !inquiryTypes.some(type => type === value.type) ||
      typeof value.name !== 'string' || typeof value.owner !== 'string' || typeof value.archived !== 'boolean' || typeof value.overdue !== 'boolean' ||
      !statuses.some(status => status === value.status) || typeof value.received !== 'string' || !Number.isFinite(Date.parse(value.received)) ||
      !Array.isArray(value.pillars) || !value.pillars.every(pillar => typeof pillar === 'string')) throw new Error('Invalid inquiry record.');
  return value as unknown as StaffInquiry;
}
export interface InquirySummary { volunteers: number; giving: number; overdue: number }

function decodeCount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new Error('Invalid inquiry count.');
  return value;
}

export function createInquiryApi(client: ApiClient) {
  return {
    summary(signal?: AbortSignal): Promise<ApiResponse<InquirySummary>> {
      return client.request({ path: '/api/v1/inquiry-summary', signal, decode: value => {
        if (!isRecord(value)) throw new Error('Invalid inquiry summary.');
        return { volunteers: decodeCount(value.volunteers), giving: decodeCount(value.giving), overdue: decodeCount(value.overdue) };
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
    update(id: string, status: InquiryStatus, etag: string) {
      return client.request({ path: `/api/v1/inquiries/${id}`, method: 'PATCH', body: { status }, etag, decode: decodeItem });
    },
    archive(id: string, etag: string) {
      return client.request({ path: `/api/v1/inquiries/${id}`, method: 'DELETE', etag, decode: () => undefined });
    },
  };
}
