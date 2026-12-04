import type { ReactNode } from 'react';
import { useTickerSnapshot } from '../../data/measurementTickers';
import { hostedEditor } from '../../editor/hosted';

type PublicationEntry = { id: string; title: string };
type Finance = {
  period: string;
  currency: string;
  received: number;
  byPillar: { name: string; amount: number }[];
};
type Accountability = {
  sample: boolean;
  finance: Finance | null;
  annualReports: PublicationEntry[] | null;
  governanceDocuments: PublicationEntry[] | null;
};

function Card({ title, children }: { title: string; children: ReactNode }) {
  return <article className="story-card"><h3>{title}</h3>{children}</article>;
}

function PublicationEntries({ entries, fallback }: { entries?: PublicationEntry[] | null; fallback: ReactNode }) {
  if (!entries?.length) return <p>{fallback}</p>;
  return <ul>{entries.map(entry => <li key={entry.id}>
    <a href={'/api/v1/public/accountability/document?' + new URLSearchParams({ id: entry.id })}>{entry.title}</a>
  </li>)}</ul>;
}

export function AccountabilityCards() {
  const enabled = hostedEditor || import.meta.env.VITE_REQUIRE_STAFF_LOGIN === 'true';
  const { data, failed, retry } = useTickerSnapshot<Accountability | null>('/public/accountability', 30_000, enabled, true);
  const finance = data?.finance;
  const money = finance && new Intl.NumberFormat('en-SB', {
    style: 'currency',
    currency: finance.currency,
    currencyDisplay: 'code',
    maximumFractionDigits: 2,
  });
  const spent = finance?.byPillar.reduce((total, pillar) => total + pillar.amount, 0);
  const fallback = (copy: string) => failed && !data ? 'Content is temporarily unavailable.' : copy;

  return <section className="story-block">
    <h2>Funds, reports and governance</h2>
    {data?.sample && <p className="story-caption">Sample data</p>}
    {failed && <button type="button" onClick={retry}>Retry loading funds, reports and governance</button>}
    <div className="story-card-grid">
      <Card title="Funds received and spent">
        {finance && money && spent !== undefined ? <>
          <p>{finance.period}</p>
          <ul>
            <li>Received: {money.format(finance.received)}</li>
            <li>Spent: {money.format(spent)}</li>
          </ul>
        </> : <p>{fallback('Amounts and the period they cover.')}</p>}
      </Card>
      <Card title="Where the money goes">
        {finance && finance.byPillar.length > 0 && money ? <ul>
          {finance.byPillar.map(pillar => <li key={pillar.name}>{pillar.name}: {money.format(pillar.amount)}</li>)}
        </ul> : <p>{fallback('Spending shown by pillar.')}</p>}
      </Card>
      <Card title="Annual reports">
        <PublicationEntries entries={data?.annualReports} fallback={fallback('SR&C’s yearly reports.')} />
      </Card>
      <Card title="Governance documents">
        <PublicationEntries entries={data?.governanceDocuments} fallback={fallback('The documents that show how SR&C is governed.')} />
      </Card>
    </div>
  </section>;
}
