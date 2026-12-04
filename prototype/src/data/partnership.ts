import { createApiClient, isRecord } from './http';
import { inquiryTypes, type InquiryType } from '../fixtures/public';

export const participantLabels = {
  person: 'Myself', university: 'University or college', business: 'Business', institution: 'Other organization',
};
export type Participant = keyof typeof participantLabels;
export type Partnership = {
  participant: Participant; organization: string | null; role: string | null;
  goal: string; timing: string; details: string | null; submittedAt: string;
  reportedGift?: boolean; gift?: Record<string, string> | null;
  originalAffiliation?: string | null; responses?: { label: string; answer: string }[];
};
type Invitation = { complete: true; alreadySaved: boolean } |
  { complete: false; participant: Participant; type: InquiryType; canReuse: boolean; reportGift?: boolean };

export function isParticipant(value: unknown): value is Participant {
  return typeof value === 'string' && Object.hasOwn(participantLabels, value);
}

export function partnershipRequest(token: string, answers?: Record<string, string | boolean>, signal?: AbortSignal) {
  const client = createApiClient({ origin: window.location.origin });
  return client.request<Invitation>({
    path: '/api/v1/inquiry-partnership', method: 'POST', publicInquiry: true,
    body: { token, answers }, idempotencyKey: crypto.randomUUID(), signal,
    decode(value) {
      if (isRecord(value)) {
        if (value.complete === true && typeof value.alreadySaved === 'boolean') return { complete: true, alreadySaved: value.alreadySaved };
        const type = inquiryTypes.find(t => t === value.type);
        if (value.complete === false && isParticipant(value.participant) && type) {
          return { complete: false, participant: value.participant, type, canReuse: value.canReuse === true, reportGift: value.reportGift === true };
        }
      }
      throw Error('Invalid invitation');
    },
  });
}

export function mailMode(signal: AbortSignal) {
  return createApiClient({ origin: window.location.origin }).request({
    path: '/api/v1/inquiry-mail', signal, decode(value) {
      if (!isRecord(value) || !['ses','capture','off'].includes(String(value.mode))) throw Error('Unknown delivery mode');
      return String(value.mode);
    },
  });
}
