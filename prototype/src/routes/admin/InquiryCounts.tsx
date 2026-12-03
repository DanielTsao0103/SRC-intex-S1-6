import { useEffect, useState, type ReactNode } from 'react';
import { liveInquiries, liveInquiryApi, type InquirySummary } from '../../data/inquiryApi';

/** Keep queue links usable during a refresh and never turn missing counts into zeroes. */
export function InquiryCounts({ children }: { children: (counts?: InquirySummary) => ReactNode }) {
  const [totals, setTotals] = useState<InquirySummary | 'loading' | 'failed'>('loading');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    if (!liveInquiries) return;
    const controller = new AbortController();
    liveInquiryApi().summary(controller.signal).then(({ data }) => {
      if (!controller.signal.aborted) setTotals(data);
    }).catch(() => {
      if (!controller.signal.aborted) setTotals('failed');
    });
    return () => controller.abort();
  }, [refresh]);
  return <>
    {liveInquiries ? <div className="inquiry-summary-controls">
      <p role="status">{totals === 'loading' ? 'Loading inquiry counts…' : totals === 'failed'
        ? 'Inquiry counts are unavailable. You can still open the inbox.'
        : !totals.byStatus ? 'Status totals are unavailable. You can still open each queue.'
        : Object.values(totals.byStatus).every(count => count === 0) ? 'No unarchived inquiries yet.'
        : 'Counts exclude archived inquiries.'}</p>
      <button className="button-secondary" disabled={totals === 'loading'} onClick={() => {
        setTotals('loading');
        setRefresh(previous => previous + 1);
      }}>{totals === 'failed' ? 'Retry' : 'Refresh'}<span className="visually-hidden"> inquiry counts</span></button>
    </div> : <p>These counts use this session’s sample inquiries and field entries.</p>}
    {children(typeof totals === 'object' ? totals : undefined)}
  </>;
}
