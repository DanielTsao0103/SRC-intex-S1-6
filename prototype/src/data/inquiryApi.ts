import { isRecord, type ApiClient, type ApiResponse } from './http';
import type { InquiryCreated, InquirySubmission } from './inquiries';

/** Future public intake adapter. Do not wire this until server spam/validation gates exist. */
export function createInquiryApi(client: ApiClient) {
  return {
    submit(submission: InquirySubmission, idempotencyKey: string, signal?: AbortSignal): Promise<ApiResponse<InquiryCreated>> {
      return client.request({ path: '/api/v1/inquiries', method: 'POST', publicInquiry: true,
        body: submission, idempotencyKey, signal, decode: value => {
          if (!isRecord(value) || typeof value.id !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(value.id) ||
            value.status !== 'New' || typeof value.receivedAt !== 'string' || !Number.isFinite(Date.parse(value.receivedAt))) throw new Error('Invalid inquiry receipt.');
          return { id: value.id, receivedAt: value.receivedAt, status: value.status };
        } });
    },
  };
}
