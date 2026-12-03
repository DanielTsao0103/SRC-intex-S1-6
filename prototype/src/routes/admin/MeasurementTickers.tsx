import { useState, type CSSProperties } from 'react';
import { useTickerSnapshot } from '../../data/measurementTickers';
import { PublicTickerPublication } from './PublicTickerPublication';

type TickerData = {
  asOf: string;
  donations: { currency: string; grossAmount: string; adjustedAmount: string }[];
  monthly?: { currency: string; month: string; grossAmount: string }[];
};

// Keep the API's decimal strings exact. Only bar heights need floating-point math.
function amount(value: string) {
  const [whole, fraction = '00'] = value.split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${fraction}`;
}

function DonationChart({ data }: { data: TickerData }) {
  const [selected, setSelected] = useState('');
  const row = data.donations.find(item => item.currency === selected) ?? data.donations[0];
  if (!row) return <p>No verified donation receipts yet.</p>;
  const months = data.monthly?.filter(item => item.currency === row.currency);
  const peak = Math.max(0, ...(months ?? []).map(item => Number(item.grossAmount)));
  const monthLabel = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });

  return <>
    {data.donations.length > 1 && <div className="kpi-currencies" role="group" aria-label="Donation currency">
      {data.donations.map(item => <button type="button" key={item.currency}
        aria-pressed={item.currency === row.currency} onClick={() => setSelected(item.currency)}>
        {item.currency}
      </button>)}
    </div>}
    <div className="kpi-receipts">
      <dl>
        <dt>Gross receipts · all time</dt>
        <dd>{row.currency} {amount(row.grossAmount)}</dd>
        <dt>After fees and adjustments · all time</dt>
        <dd>{row.currency} {amount(row.adjustedAmount)}</dd>
      </dl>
      {months?.length ? <figure>
        <figcaption>Monthly gross receipts ({row.currency}) · current month to date</figcaption>
        <ol>
          {months.map(item => <li key={item.month}>
            <span>{monthLabel.format(new Date(item.month + '-01T00:00:00Z'))}</span>
            <i aria-hidden="true"><i style={{ '--amount': peak ? `${Number(item.grossAmount) / peak * 100}%` : '0%' } as CSSProperties} /></i>
            <strong>{amount(item.grossAmount)}</strong>
          </li>)}
        </ol>
      </figure> : <p>Monthly receipt history is unavailable.</p>}
    </div>
  </>;
}

export function MeasurementTickers() {
  const { data, failed, retry } = useTickerSnapshot<TickerData>('/metrics/tickers', 30_000);

  return <section className="kpi-panel kpi-donations" aria-labelledby="measurement-tickers-title">
    <h2 id="measurement-tickers-title">Verified donations</h2>
    {failed ? <>
      <p role="status">Live totals are unavailable.</p>
      <button type="button" className="button-secondary" onClick={retry}>Retry loading totals</button>
    </> : !data ? <p role="status">Loading live totals…</p> : <>
      <DonationChart data={data} />
      <p>Updated <time dateTime={data.asOf}>{new Date(data.asOf).toLocaleString()}</time></p>
    </>}
    <PublicTickerPublication />
  </section>;
}
