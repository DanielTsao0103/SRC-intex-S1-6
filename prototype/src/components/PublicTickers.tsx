import { useTickerSnapshot } from '../data/measurementTickers';
import '../styles/publicTickers.css';

type PublicTotals = {
  donations: { currency: string; amount: string }[];
  inquiries: { month: string; lowerBound: number } | null;
};

const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export function PublicTickers() {
  const { data, failed, retry } = useTickerSnapshot<PublicTotals>('/public/tickers', 60_000);
  return <section className="public-tickers" aria-labelledby="public-tickers-title">
    <h2 id="public-tickers-title">Support and participation</h2>
    {failed ? <>
      <p role="status">Public totals are unavailable.</p>
      <button type="button" className="pill pill-dark" onClick={retry}>Retry loading totals</button>
    </> : !data ? <p role="status">Loading public totals…</p> : <div className="public-tickers-grid">
      <section>
        <h3>Verified donations</h3>
        {data.donations.length > 0 ? <>
          <p>After fees and adjustments, in the original currencies.</p>
          <dl>{data.donations.map(({ currency, amount }) => <div key={currency}>
            <dt>{currency}</dt><dd>{amount}</dd>
          </div>)}</dl>
        </> : <p>No verified donation totals published yet.</p>}
      </section>
      <section>
        <h3>Reviewed inquiries</h3>
        {data.inquiries ? <>
          <p><strong>At least {data.inquiries.lowerBound}</strong> in <time dateTime={data.inquiries.month}>
            {monthLabel.format(new Date(data.inquiries.month + '-01T00:00:00Z'))}
          </time></p>
          <p>Published monthly in ranges to protect individual privacy.</p>
        </> : <p>No inquiry totals published yet.</p>}
      </section>
    </div>}
  </section>;
}
