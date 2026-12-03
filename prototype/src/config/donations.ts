import { createContext } from 'react';

/** Public destinations from SR&C's Zeffy Share dialog. */
const campaign = 'https://www.zeffy.com/en-US/donation-form/solomon-rise-and-care';
export const embedUrl = 'https://www.zeffy.com/embed/donation-form/solomon-rise-and-care';
export const givingPath = '#/work-with-us?donate=1';
export const DonorPageVisible = createContext(true);

export interface Campaign {
  url: string;
  live: boolean;
}

/** A URL alone cannot switch on checkout. Never enable payments in the local practice app. */
function donationConfig(): Campaign | null {
  const mode = import.meta.env.VITE_ZEFFY_MODE;
  if (import.meta.env.VITE_ZEFFY_DONATION_URL?.trim() !== campaign) return null;
  if (mode === 'preview') return { url: campaign, live: false };
  const hosted = import.meta.env.VITE_WEBSITE_API === 'true' && import.meta.env.VITE_WORK_WITH_US_API === 'true';
  return mode === 'live' && hosted && window.location.protocol === 'https:' ? { url: campaign, live: true } : null;
}

export const giving = donationConfig();
