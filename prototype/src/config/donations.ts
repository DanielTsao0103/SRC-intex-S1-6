import { createContext } from 'react';

/** Public destinations from SR&C's Zeffy Share dialog. */
const campaign = 'https://www.zeffy.com/en-US/donation-form/solomon-rise-and-care';
export const embedUrl = 'https://www.zeffy.com/embed/donation-form/solomon-rise-and-care';
// SR&C's routing policy. The website cannot set a limit in Zeffy's hosted form.
export const directGiftLimit = 'US$10,000';
export const givingPath = '#/work-with-us?donate=1';
export const DonorPageVisible = createContext(true);

export interface Campaign {
  url: string;
  interactive: boolean;
  setupPending: boolean;
}

/** A URL alone cannot switch on checkout. Never enable payments in the local practice app. */
function donationConfig(): Campaign | null {
  const mode = import.meta.env.VITE_ZEFFY_MODE;
  if (import.meta.env.VITE_ZEFFY_DONATION_URL?.trim() !== campaign) return null;
  if (mode === 'preview') return { url: campaign, interactive: false, setupPending: false };
  const hosted = import.meta.env.VITE_WEBSITE_API === 'true' && import.meta.env.VITE_WORK_WITH_US_API === 'true';
  if (!hosted || window.location.protocol !== 'https:' || (mode !== 'hosted' && mode !== 'live')) return null;
  // Hosted exposes the actual form while the nonprofit finishes setup with Zeffy.
  return { url: campaign, interactive: true, setupPending: mode === 'hosted' };
}

export const giving = donationConfig();
