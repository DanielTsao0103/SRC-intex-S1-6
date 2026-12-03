import { useTickerSnapshot } from '../../data/measurementTickers';
import { PublicTickerPublication } from './PublicTickerPublication';

type TickerData = {
  asOf: string;
  inquiries: string;
  donations: { currency: string; grossAmount: string; adjustedAmount: string }[];
};

export function MeasurementTickers() {
  const { data, failed, retry } = useTickerSnapshot<TickerData>('/metrics/tickers', 30_000);

  return <section className="admin-panel" aria-labelledby="measurement-tickers-title">
    <h2 id="measurement-tickers-title">Live donation and inquiry preview</h2>
    {failed ? <>
      <p role="status">Live totals are unavailable.</p>
      <button type="button" className="button-secondary" onClick={retry}>Retry loading totals</button>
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
    <PublicTickerPublication />
  </section>;
}
