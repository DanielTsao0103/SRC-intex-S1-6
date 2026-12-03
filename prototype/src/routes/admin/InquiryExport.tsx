import { useEffect, useRef, useState } from 'react';

/** Use the full filter, never the list cursor or just the rows visible in this tab. */
export function InquiryExport({ query }: { query: string }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const request = useRef<AbortController | null>(null);
  // The inbox keys this control by its filter. Never download a stale selection.
  useEffect(() => () => request.current?.abort(), []);

  async function download() {
    if (request.current) {
      // Cancel the browser download in place without making staff change a filter.
      request.current.abort('cancelled');
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setNotice('Preparing CSV…');
    const deadline = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch('/api/v1/exports/inquiries' + (query ? '?' + query : ''), {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
        headers: { Accept: 'text/csv' },
      });
      if (response.status === 413) {
        setNotice('More than 5,000 matches. Narrow the filters and try again.');
        return;
      }
      if (response.status === 401 || response.status === 403) {
        setNotice('Sign in as an Admin to export inquiries.');
        return;
      }
      if (
        response.status !== 200 ||
        response.headers.get('content-type')?.split(';')[0].trim() !== 'text/csv'
      ) {
        throw Error('Expected CSV');
      }
      const file = await response.blob();
      controller.signal.throwIfAborted();
      if (!file.size) throw Error('Missing export');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = 'inquiries.csv';
      try {
        link.click();
        setNotice('CSV download started for all matches.');
      } finally {
        // Give the browser time to start reading the file before releasing it.
        setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
      }
    } catch {
      setNotice(
        controller.signal.reason === 'cancelled'
          ? 'CSV download cancelled.'
          : 'Could not download the CSV. Check your connection and try again.',
      );
    } finally {
      clearTimeout(deadline);
      request.current = null;
      setBusy(false);
    }
  }

  return (
    <>
      <button
        className="button-secondary"
        type="button"
        onClick={download}
        aria-describedby="inquiry-export-scope"
      >
        {busy ? 'Cancel download' : 'Export CSV'}
      </button>
      <span id="inquiry-export-scope" className="visually-hidden">
        All matching inquiries, including unloaded pages. Contact details and messages are excluded.
      </span>
      <span aria-live="polite" className="inbox-export-notice">
        {notice}
      </span>
    </>
  );
}
