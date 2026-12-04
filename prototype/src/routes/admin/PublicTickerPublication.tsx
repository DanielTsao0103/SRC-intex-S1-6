import { SiteNumberPublication } from './SiteNumberPublication';
import { useState, type FormEvent } from 'react';
import { AuthError, requestJson } from '../../data/authApi';

function publicationMessage(error: unknown) {
  if (error instanceof AuthError) {
    if (error.code === 'ticker_inquiry_month_published') return 'This month already has a public range.';
    if (error.code === 'invalid_ticker_inquiry_cohort')
      return 'Check the closed month and enter at least 10 unarchived inquiry references from different submitters in that month.';
    if (error.code === 'ticker_gift_unavailable') return 'Check the gift reference and its verification status.';
    if (error.code === 'invalid_ticker_gift') return 'Enter a valid gift reference.';
  }
  return 'Publication could not be confirmed. Check the public totals before retrying.';
}

export function PublicTickerPublication() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');

  async function save<T>(path: string, payload: unknown, message: (result: T) => string) {
    if (pending) return;
    setPending(true);
    setStatus('');
    try {
      const result = await requestJson<{ data: T }>('POST', path, payload);
      setStatus(message(result.data));
    } catch (error) {
      setStatus(publicationMessage(error));
    } finally {
      setPending(false);
    }
  }

  function saveGift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const included = fields.get('decision') === 'include';
    void save<{ included: boolean }>('/metrics/tickers/public/donations',
      { giftReference: String(fields.get('gift')).trim(), included },
      result => result.included ? 'Verified gift included in public totals.' : 'Gift removed from public totals.');
  }

  function saveInquiries(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const inquiryReferences = String(fields.get('inquiries')).split(/\s+/).filter(Boolean);
    void save<{ month: string; lowerBound: number }>('/metrics/tickers/public/inquiries',
      { month: fields.get('month'), inquiryReferences },
      result => `Published at least ${result.lowerBound} inquiries for ${result.month}.`);
  }

  return <details className="workspace-experiment" onToggle={event=>setOpen(event.currentTarget.open)}>
    <summary>Manage public totals</summary>
    {open && <SiteNumberPublication />}
    <form onSubmit={saveGift}>
      <fieldset disabled={pending}>
        <legend>Public donation inclusion</legend>
        <p>Include verified receipts approved for public disclosure. Changes can be reflected in the public total.</p>
        <label>Gift reference <input name="gift" required maxLength={128} /></label>
        <label>Public reporting <select name="decision" required defaultValue="">
          <option value="" disabled>Choose a decision</option>
          <option value="include">Include in public totals</option>
          <option value="exclude">Remove from public totals</option>
        </select></label>
        <button type="submit" className="button-secondary">Save donation decision</button>
      </fieldset>
    </form>
    <form onSubmit={saveInquiries}>
      <fieldset disabled={pending}>
        <legend>Public inquiry range</legend>
        <p>Publish once per month, at least seven days after it closes. Include reviewed, genuine inquiries from at least 10 different submitters. Exclude spam and test entries.</p>
        <label>Reporting month <input name="month" type="month" required /></label>
        <label>Reviewed inquiry references <textarea name="inquiries" rows={5} required /></label>
        <button type="submit" className="button-secondary">Publish inquiry range</button>
      </fieldset>
    </form>
    <p role="status">{status}</p>
  </details>;
}
