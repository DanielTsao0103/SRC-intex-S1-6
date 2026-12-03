import { useEffect, useState } from 'react';
import { requestJson } from '../../data/authApi';

type TickerData = {
  asOf: string;
  inquiries: string;
  donations: { currency: string; grossAmount: string; adjustedAmount: string }[];
};

export function MeasurementTickers() {
  const [data, setData] = useState<TickerData | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const result = await requestJson<{ data: TickerData }>('GET', '/metrics/tickers', undefined, controller.signal);
        if (!controller.signal.aborted) {
          setData(result.data);
          setFailed(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setFailed(true);
        }
      } finally {
        pending = false;
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, 30_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [attempt]);

  return <section className="admin-panel" aria-labelledby="measurement-tickers-title">
    <h2 id="measurement-tickers-title">Live donation and inquiry preview</h2>
    {failed ? <>
      <p role="status">Live totals are unavailable.</p>
      <button type="button" className="button-secondary" onClick={() => {
        setFailed(false);
        setAttempt(value => value + 1);
      }}>Retry loading totals</button>
    </> : !data ? <p role="status">Loading live totals…</p> : <>
      <dl>
        <dt>Unarchived inquiries</dt>
        <dd>{data.inquiries}</dd>
      </dl>
      <h3>Verified donations by currency</h3>
      {data.donations.length ? data.donations.map(row => <dl key={row.currency}>
        <dt>Original gross receipts</dt><dd>{row.currency} {row.grossAmount}</dd>
        <dt>After fees and adjustments</dt><dd>{row.currency} {row.adjustedAmount}</dd>
      </dl>) : <p>No verified donation receipts yet.</p>}
      <p>Updated <time dateTime={data.asOf}>{new Date(data.asOf).toLocaleString()}</time></p>
    </>}
  </section>;
}
