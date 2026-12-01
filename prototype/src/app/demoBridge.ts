import type { Submission } from '../fixtures/admin';
import type { InquiryReceipt } from '../routes/public/Inquiry';

/** Read a validated demo form at its existing success callback, without changing public pages.
 * This adapter is tied to slice 1's control IDs. A later integrated app should pass typed data.
 * No data is retained for invalid submissions; only the shared in-memory demo store receives it.
 */
export function readDemoSubmission(receipt: InquiryReceipt): Submission | null {
  const form = document.querySelector<HTMLFormElement>('main form');
  if (!form) return null;
  const value = (id: string): string => form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`#${id}`)?.value || '';
  const checked = (id: string): boolean => form.querySelector<HTMLInputElement>(`#${id}`)?.checked || false;
  const choices = (id: string): string[] => Array.from(form.querySelectorAll<HTMLInputElement>(`#${id} input:checked`)).map(input => input.labels?.[0]?.textContent?.trim() || '');
  return { ...receipt, name: value('name'), email: value('email'), phone: value('phone'), individual: !form.querySelector('#organization'), organization: value('organization'), country: value('country'), pillars: choices('pillars'), support: choices('support'), range: value('range'), university: value('university'), message: value('message'), newsletter: checked('newsletter'), consent: checked('consent') };
}
