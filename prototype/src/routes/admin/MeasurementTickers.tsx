import { useState, type CSSProperties } from 'react';
import { useTickerSnapshot } from '../../data/measurementTickers';
import { PublicTickerPublication } from './PublicTickerPublication';

type MonthlyReceipt = { currency: string; month: string; grossAmount: string };
type TickerData = {
  asOf: string;
  donations: { currency: string; grossAmount: string; adjustedAmount: string }[];
  monthly?: MonthlyReceipt[];
  planning?: { currency: string; projectedFunding: string | null; monthlyCosts: string | null }[];
};

const fields = {
  forecast: 'Next month’s funding',
  costs: 'Monthly expenses',
  income: 'Reliable monthly income',
  cash: 'Unrestricted cash on hand',
};
type Scenario = Partial<Record<keyof typeof fields, string>>;

// Keep exact decimal strings for actuals. Do scenario arithmetic in integer cents.
function amount(value: string) {
  const [whole, fraction = '00'] = value.split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${fraction.padEnd(2, '0')}`;
}

function cents(value?: string | null) {
  if (!value || !/^\d+(?:\.\d{0,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  const result = Number(whole + fraction.padEnd(2, '0'));
  return Number.isSafeInteger(result) ? result : null;
}

function decimal(value: number) {
  return Math.floor(value / 100) + '.' + String(value % 100).padStart(2, '0');
}

const monthLabel = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const reportingDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Pacific/Guadalcanal' });

function FundingHistory({ months, currency, next, forecast }: {
  months: MonthlyReceipt[]; currency: string; next: string; forecast: number | null;
}) {
  const bars = months.map(item => ({
    label: monthLabel.format(new Date(item.month + '-01T00:00:00Z')),
    value: item.grossAmount, projected: false,
  }));
  if (forecast !== null) bars.push({ label: next, value: decimal(forecast), projected: true });
  const peak = Math.max(0, ...bars.map(item => Number(item.value)));
  return <figure>
    <figcaption>Monthly gross funding ({currency}){forecast !== null && ' · striped bar shows the projection'}</figcaption>
    <ol>
      {bars.map(item => <li key={item.label} className={item.projected ? 'kpi-projected' : undefined}>
        <span>{item.label}{item.projected && <span className="visually-hidden"> projected</span>}</span>
        <i aria-hidden="true"><i style={{ '--amount': peak ? `${Number(item.value) / peak * 100}%` : '0%' } as CSSProperties} /></i>
        <strong>{amount(item.value)}</strong>
      </li>)}
    </ol>
  </figure>;
}

/** Scenario inputs stay in memory and never alter verified totals or public figures. */
export function FinancialOverview({ data, demo = false }: { data?: TickerData; demo?: boolean }) {
  const [selected, setSelected] = useState('');
  const [scenarios, setScenarios] = useState<Record<string, Scenario>>({});
  const currencies = [...new Set([
    ...(data?.donations ?? []).map(item => item.currency),
    ...(data?.planning ?? []).map(item => item.currency), 'USD', 'SBD',
  ])];
  const currency = selected || currencies[0];
  const scenario = scenarios[currency] ?? {};
  const row = data?.donations.find(item => item.currency === currency);
  const baseline = data?.planning?.find(item => item.currency === currency);
  const months = data?.monthly?.filter(item => item.currency === currency) ?? [];
  const [year, month] = reportingDate.format(data ? new Date(data.asOf) : new Date()).split('-').map(Number);
  const current = new Date(Date.UTC(year, month - 1, 1));
  const next = monthLabel.format(new Date(Date.UTC(year, month, 1)));
  const actual = months.find(item => item.month === current.toISOString().slice(0, 7));
  const defaults = {
    forecast: baseline?.projectedFunding ?? '', costs: baseline?.monthlyCosts ?? '',
    income: '0', cash: '',
  };
  const forecast = cents(scenario.forecast || defaults.forecast);
  const costs = cents(scenario.costs || defaults.costs);
  // Gross donations can be restricted or one-time. Only count dependable net support here.
  const income = cents(scenario.income || defaults.income);
  const cash = cents(scenario.cash);
  const burn = costs !== null && income !== null ? costs - income : null;
  const runway = burn === null ? '—' : burn <= 0 ? 'No net burn' : cash === null ? '—'
    : cash > 0 && cash / burn < 0.1 ? '< 0.1 months' : `${(cash / burn).toLocaleString('en-US', { maximumFractionDigits: 1 })} months`;
  const money = (value: number | null) => value === null ? '—' : `${currency} ${amount(decimal(value))}`;
  const metrics = [
    { label: 'Actual funding', value: actual ? `${currency} ${amount(actual.grossAmount)}` : '—',
      note: actual ? `${monthLabel.format(current)} to date · verified gross` : !data ? 'No live data' : row ? 'Monthly history unavailable' : 'No verified receipts' },
    { label: 'Projected funding', value: money(forecast),
      note: forecast === null ? 'Enter next month’s estimate' : `${next} · ${scenario.forecast ? 'your estimate' : '3-month average'}` },
    { label: 'Estimated net burn', value: money(burn === null ? null : Math.max(0, burn)),
      note: burn === null ? 'Enter monthly expenses' : burn < 0 ? `${money(-burn)} monthly surplus` : 'Monthly expenses less reliable income' },
    { label: 'Estimated runway', value: runway,
      note: burn === null ? 'Needs a burn estimate' : burn <= 0 ? 'Income covers monthly expenses' : cash === null ? 'Enter unrestricted cash' : 'At the estimated monthly burn' },
  ];

  return <>
    <h2 id="measurement-tickers-title">Funding &amp; runway</h2>
    <div className="kpi-currencies" role="group" aria-label="Donation currency">
      {currencies.map(code => <button type="button" key={code}
        aria-pressed={code === currency} onClick={() => setSelected(code)}>{code}</button>)}
    </div>
    {demo && <p>Practice mode · no live financial records.</p>}
    <dl className="kpi-financials" aria-live="polite">
      {metrics.map(metric => <div key={metric.label}>
        <dt>{metric.label}</dt><dd>{metric.value}</dd><dd>{metric.note}</dd>
      </div>)}
    </dl>
    {row && <div className="kpi-receipts">
      <dl>
        <dt>Gross receipts · all time</dt>
        <dd>{currency} {amount(row.grossAmount)}</dd>
        <dt>After fees and adjustments · all time</dt>
        <dd>{currency} {amount(row.adjustedAmount)}</dd>
      </dl>
      {months.length > 0 && <FundingHistory months={months} currency={currency} forecast={forecast} next={next} />}
    </div>}
    <section className="kpi-assumptions" aria-label="Planning assumptions">
      <div>
        <h3>Estimate inputs ({currency})</h3>
        <button className="button-secondary" type="button" disabled={!Object.values(scenario).some(Boolean)}
          onClick={() => setScenarios({ ...scenarios, [currency]: {} })}>Reset estimates</button>
      </div>
      <p>Funding and expenses default to the last three full months’ average when available. Changes apply only to this view.</p>
      <div className="kpi-inputs">
        {(Object.keys(fields) as (keyof Scenario)[]).map(key => {
          const value = scenario[key] ?? '';
          const invalid = value !== '' && cents(value) === null;
          return <label key={key}>{fields[key]}
            <input type="text" inputMode="decimal" autoComplete="off" maxLength={18}
              placeholder={defaults[key] ? amount(defaults[key]) : 'Enter amount'} value={value}
              aria-invalid={invalid} onChange={event => setScenarios({ ...scenarios,
                [currency]: { ...scenario, [key]: event.target.value } })} />
            {invalid && <small>Use a nonnegative amount with up to two decimal places and no commas.</small>}
          </label>;
        })}
      </div>
      <p>Runway uses unrestricted cash divided by monthly net burn. Only include dependable, unrestricted income after fees. It defaults to zero. Projected gifts never count as cash on hand.</p>
    </section>
  </>;
}

export function MeasurementTickers() {
  const { data, failed, retry } = useTickerSnapshot<TickerData>('/metrics/tickers', 30_000);
  return <section className="kpi-panel kpi-donations" aria-labelledby="measurement-tickers-title">
    <FinancialOverview data={data ?? undefined} />
    {failed ? <>
      <p role="status">Live totals are unavailable. Estimates use your inputs only.</p>
      <button type="button" className="button-secondary" onClick={retry}>Retry loading totals</button>
    </> : !data ? <p role="status">Loading live totals…</p>
      : <p>Updated <time dateTime={data.asOf}>{new Date(data.asOf).toLocaleString()}</time></p>}
    <PublicTickerPublication />
  </section>;
}
