import type { InquiryType } from '../fixtures/public';

/** Application input, independent of HTML controls and of future database rows. */
export interface InquirySubmission {
  type: InquiryType;
  name: string;
  email: string;
  phone: string;
  individual: boolean;
  organization: string;
  country: string;
  pillars: string[];
  support: string[];
  range: string;
  university: string;
  message: string;
  newsletter: boolean;
  consent: boolean;
  source: string;
}

/** Future server receipt deliberately excludes contact details. */
export interface InquiryCreated { id: string; receivedAt: string; status: 'New' }
