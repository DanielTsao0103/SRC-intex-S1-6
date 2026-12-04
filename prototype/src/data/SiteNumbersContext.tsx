import { createContext, useContext } from 'react';
import { originalNumbers, type Highlights, type SiteNumbers } from './siteNumbers';

export const SiteNumbersContext = createContext<SiteNumbers>(originalNumbers);
export const HighlightsContext = createContext<Highlights>({});
export function useSiteNumbers() {
  return useContext(SiteNumbersContext);
}
export function localPhone(number: number) {
  return '+677 ' + String(number).slice(0,3) + ' ' + String(number).slice(3);
}
export function useGiftLimit() {
  return 'US$' + useSiteNumbers().giftLimit.toLocaleString('en');
}
export function employmentContext(values: SiteNumbers) {
  return `About ${values.entrants.toLocaleString('en')} young Solomon Islanders enter the job market each year, but only about ${values.jobs.toLocaleString('en')} formal jobs are created.`;
}
export function islandContext(values: SiteNumbers) {
  return `About ${values.poverty}% of people in the Solomon Islands live on less than $${values.povertyLine.toFixed(2)} a day. Each year about ${values.entrants.toLocaleString('en')} young people enter the job market, but only about ${values.jobs.toLocaleString('en')} formal jobs are created. SR&C works with the families and young people who need that start the most.`;
}
