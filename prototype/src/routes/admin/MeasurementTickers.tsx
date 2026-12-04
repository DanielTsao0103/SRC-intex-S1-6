import { useEffect, useId, useRef, useState } from 'react';
import { useTickerSnapshot } from '../../data/measurementTickers';
import type { InquirySummary } from '../../data/inquiryApi';
import { InquiryCharts } from './InquiryCharts';
import { PublicTickerPublication } from './PublicTickerPublication';

export type MonthlyFunding = { currency: string; month: string; grossAmount: string; projectedAmount: string };
export type KpiSnapshot = {
  asOf: string; sample: true; inquirySummary: InquirySummary;
  monthly: MonthlyFunding[];
  planning: { currency: string; projectedFunding: string; monthlyCosts: string; reliableIncome: string; unrestrictedCash: string }[];
};

/** Calculate display totals in cents so decimal dollars do not accumulate rounding errors. */
function cents(value?: string | null): number | null {
  if (!value || !/^\d+(?:\.\d{0,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  const result = Number(whole + fraction.padEnd(2, '0'));
  return Number.isSafeInteger(result) ? result : null;
}
const monthLabel = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const money = (value: number | null, currency: string) => value === null ? '—' :
  new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value / 100);

/** Compare actual and projected funding over identical database reporting months. */
function FundingHistory({ months, currency }: { months: MonthlyFunding[]; currency: string }) {
  const id = useId();
  const figure = useRef<HTMLElement>(null);
  const [width,setWidth] = useState(740);
  useEffect(()=>{
    if (!figure.current || typeof ResizeObserver==='undefined') return;
    const observer=new ResizeObserver(([entry])=>setWidth(Math.max(260,Math.round(entry.contentRect.width))));
    observer.observe(figure.current);
    return ()=>observer.disconnect();
  },[months.length]);
  const [focused, setFocused] = useState<number | null>(null);
  if (!months.length) return <p>Funding history is unavailable.</p>;
  const actual = months.map(item => cents(item.grossAmount));
  const projected = months.map(item => cents(item.projectedAmount));
  const valid = [...actual, ...projected].every(value => value !== null);
  if (!valid) return <p role="status">Funding history is unavailable. Retry loading the database figures.</p>;
  const maximum = Math.max(100, ...[...actual, ...projected].map(value => value ?? 0));
  const ceiling = Math.ceil(maximum / 400_000) * 400_000;
  const x = (index: number) => 64 + index * (width-116) / Math.max(1, months.length - 1);
  const y = (value: number | null) => 210 - (value ?? 0) / ceiling * 180;
  const path = (values: (number | null)[]) => values.map((value,index) => `${index ? 'L' : 'M'}${x(index)} ${y(value)}`).join(' ');
  const labels = months.map(item => monthLabel.format(new Date(item.month + '-01T00:00:00Z')));
  const selected = focused ?? months.length - 1;
  return <figure ref={figure} className="kpi-funding-history" aria-labelledby={`${id}-title`}>
    <figcaption id={`${id}-title`}>Actual and projected funding <span>({currency})</span></figcaption>
    <div className="kpi-funding-values">
      <div><span><i className="kpi-key-actual" />Actual funding</span><strong>{money(actual[selected],currency)}</strong></div>
      <div><span><i className="kpi-key-forecast" />Projected funding</span><strong>{money(projected[selected],currency)}</strong></div>
      <p>{labels[selected]}</p>
    </div>
    <svg className="kpi-funding-line-chart" viewBox={`0 0 ${width} 255`} role="img" aria-labelledby={`${id}-title ${id}-description`}>
      <desc id={`${id}-description`}>Fictional monthly funding in {currency}. Blue is actual funding and the dashed green line is projected funding. The data table lists every amount.</desc>
      {[0,1,2,3,4].map(tick => <g key={tick}>
        <line x1="64" x2={width-40} y1={y(ceiling * tick / 4)} y2={y(ceiling * tick / 4)} className="kpi-grid-line" />
        <text x="54" y={y(ceiling * tick / 4)+5} textAnchor="end" className="kpi-axis-text">{money(ceiling * tick / 4,currency)}</text>
      </g>)}
      <path d={path(actual)} className="kpi-actual-line" />
      <path d={path(projected)} className="kpi-projection-line" />
      {months.map((item,index) => <g key={item.month}>
        <circle cx={x(index)} cy={y(actual[index])} r={selected===index ? 5 : 3} fill="#285dc7" />
        <circle cx={x(index)} cy={y(projected[index])} r={selected===index ? 5 : 3} fill="#087970" />
        <text x={x(index)} y="242" textAnchor="middle" className="kpi-axis-text">{labels[index].split(' ')[0]}</text>
      </g>)}
    </svg>
    <div className="kpi-funding-months" role="group" aria-label="Inspect monthly funding">
      {months.map((item,index) => <button type="button" key={item.month} aria-label={labels[index]}
        aria-pressed={selected===index} onClick={()=>setFocused(index)}>{labels[index].split(' ')[0]}</button>)}
    </div>
    <p className="kpi-funding-reading" aria-live="polite">{labels[selected]} · actual {money(actual[selected],currency)} · projected {money(projected[selected],currency)}</p>
    <details className="kpi-data-table"><summary>View funding data table</summary><div className="kpi-table-scroll"><table>
      <caption>Sample monthly funding in {currency}</caption><thead><tr><th scope="col">Month</th><th scope="col">Actual funding</th><th scope="col">Projected funding</th></tr></thead>
      <tbody>{months.map((item,index)=><tr key={item.month}><th scope="row">{labels[index]}</th><td>{money(actual[index],currency)}</td><td>{money(projected[index],currency)}</td></tr>)}</tbody>
    </table></div></details>
  </figure>;
}

/** All inputs come from the saved database snapshot; there are no editable estimates. */
export function FinancialOverview({ data, demo = false }: { data?: KpiSnapshot; demo?: boolean }) {
  const [selected,setSelected] = useState('');
  const currencies = [...new Set(data?.planning.map(item=>item.currency) ?? [])];
  const currency = currencies.includes(selected) ? selected : currencies[0] ?? 'USD';
  const baseline = data?.planning.find(item=>item.currency===currency);
  const months = data?.monthly.filter(item=>item.currency===currency).sort((a,b)=>a.month.localeCompare(b.month)) ?? [];
  const costs = cents(baseline?.monthlyCosts), income = cents(baseline?.reliableIncome), cash = cents(baseline?.unrestrictedCash);
  const burn = costs !== null && income !== null ? costs-income : null;
  const runway = burn === null || cash === null ? '—' : burn <= 0 ? 'No net burn' :
    `${(cash/burn).toLocaleString('en-US',{maximumFractionDigits:1})} months`;
  return <>
    <h2 id="measurement-tickers-title">Funding &amp; runway</h2>
    {currencies.length > 1 && <div className="kpi-currencies" role="group" aria-label="Funding currency">
      {currencies.map(code=><button key={code} type="button" aria-pressed={code===currency} onClick={()=>setSelected(code)}>{code}</button>)}
    </div>}
    {demo && <p>Connect the staff database to view the saved sample charts.</p>}
    <div className="kpi-funding-layout">
      <FundingHistory key={currency} months={months} currency={currency} />
      <dl className="kpi-financials" aria-live="polite">
        <div><dt>Estimated net burn</dt><dd>{money(burn===null ? null : Math.max(0,burn),currency)}</dd>
          <dd>{burn!==null && burn<0 ? `${money(-burn,currency)} monthly surplus` : 'Monthly expenses less reliable income'}</dd></div>
        <div><dt>Estimated runway</dt><dd>{runway}</dd><dd>{burn!==null && burn<=0 ? 'Income covers monthly expenses' : 'Unrestricted cash at the monthly net burn'}</dd></div>
      </dl>
    </div>
  </>;
}

export function MeasurementTickers() {
  const {data,failed,retry}=useTickerSnapshot<KpiSnapshot>('/metrics/kpi-sample',30_000);
  if (failed) return <div className="kpi-data-status" role="status"><p>Sample data is unavailable.</p><button type="button" onClick={retry}>Retry loading KPI data</button></div>;
  if (!data) return <p className="kpi-data-status" role="status">Loading sample charts…</p>;
  return <>
    <p className="kpi-sample-notice">Sample data · fictional figures for demonstration.</p>
    <InquiryCharts counts={data.inquirySummary} sample />
    <section className="kpi-panel kpi-donations" aria-labelledby="measurement-tickers-title"><FinancialOverview data={data} />
      <p>Sample snapshot saved <time dateTime={data.asOf}>{new Date(data.asOf).toLocaleString()}</time></p>
      <PublicTickerPublication />
    </section>
  </>;
}
