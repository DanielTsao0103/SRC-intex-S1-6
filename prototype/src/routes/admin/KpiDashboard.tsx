import { useId, useState } from 'react';
import { currentUser } from '../../data/authApi';
import { MeasurementTickers } from './MeasurementTickers';
import { liveInquiries } from '../../data/inquiryApi';
import { statuses } from '../../fixtures/admin';
import { InquiryCounts } from './InquiryCounts';
import { Title } from './shared';
import './kpi.css';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fundingSources = ['Locally earned resources', 'Reliable recurring support', 'One-time gifts & grants'];

function ChartHeading({ eyebrow, title, status = 'Preview · no data' }: { eyebrow: string; title: string; status?: string }) {
  return <div className="kpi-chart-heading"><div><p className="kpi-eyebrow">{eyebrow}</p><h2>{title}</h2></div><span className="kpi-empty-pill">{status}</span></div>;
}

/** Both series share one reporting window; zeroes preview the chart, never a forecast. */
function FundingChart({ labels }: { labels: string[] }) {
  const [focused, setFocused] = useState<number | null>(null);
  const id = useId();
  const step = 632 / Math.max(labels.length - 1, 1);
  return <section className="kpi-chart-card kpi-funding" aria-labelledby={`${id}-heading`}>
    <div className="kpi-chart-heading"><div><p className="kpi-eyebrow">FUNDING, MONTH BY MONTH</p><h2 id={`${id}-heading`}>What came in. What’s expected.</h2></div><span className="kpi-empty-pill">Same-period comparison</span></div>
    <div className="kpi-funding-topline">
      <div className="kpi-series-total"><span><i className="kpi-key-actual"/>Actual funding received</span><strong>0 <small>placeholder</small></strong></div>
      <div className="kpi-series-total"><span><i className="kpi-key-forecast"/>Projected funding</span><strong>0 <small>not calculated</small></strong></div>
      <p>{labels[0]}–{labels.at(-1)}<br/><span>Reporting currency not selected</span></p>
    </div>
    <div className="kpi-funding-plot">
      <svg className="kpi-line-chart" viewBox="0 0 740 270" role="img" aria-labelledby={`${id}-title ${id}-desc`}>
        <title id={`${id}-title`}>Actual versus projected funding, {labels[0]} through {labels.at(-1)}</title>
        <desc id={`${id}-desc`}>Both series show placeholder zeroes for the same months. No actual receipts or forecast are connected. The lines overlap at zero; this is not evidence that actual funding meets a projection.</desc>
        {[34, 90, 146, 202].map(y => <line key={y} x1="54" x2="700" y1={y} y2={y} className="kpi-grid-line"/>)}
        {focused !== null && <rect x={54 + focused * step - 14} y="24" width="28" height="195" rx="8" className="kpi-selected-month"/>}
        <text x="20" y="222" className="kpi-axis-text">0</text>
        <path d="M54 218 H686" className="kpi-actual-line"/><path d="M54 218 H686" className="kpi-projection-line"/>
        {labels.map((month, index) => <g key={month}><circle cx={54 + index * step} cy="218" r={focused === index ? 6 : 4} className="kpi-data-point"/><text x={54 + index * step} y="250" textAnchor="middle" className="kpi-axis-text kpi-month-label">{month}</text></g>)}
      </svg>
      <div className="kpi-funding-empty" aria-hidden="true"><span className="kpi-empty-glyph">↗</span><strong>A clearer view of every month.</strong><span>Connect receipts and a dated forecast to see how they compare.</span></div>
    </div>
    <div className="kpi-month-controls" role="group" aria-label="Inspect funding preview month">{labels.map((month, index) => <button type="button" key={month} className="kpi-month-button" aria-pressed={focused === index} onClick={() => setFocused(index)} onFocus={() => setFocused(index)}>{month}</button>)}</div>
    <p className="kpi-chart-footnote kpi-month-reading" aria-live="polite">{focused === null ? 'Choose a month to compare actual and projected funding.' : `${labels[focused]} · actual received: 0 placeholder · projected: 0 placeholder, not calculated.`}</p>
    <details className="kpi-data-table"><summary>View funding data table</summary><div className="kpi-table-scroll"><table><caption>Same-period preview. Every zero is a placeholder; currency, reporting year and forecast assumptions are pending.</caption><thead><tr><th scope="col">Month</th><th scope="col">Actual received</th><th scope="col">Projected</th><th scope="col">Status</th></tr></thead><tbody>{labels.map(month => <tr key={month}><th scope="row">{month}</th><td>0</td><td>0</td><td>No data connected</td></tr>)}</tbody></table></div></details>
  </section>;
}

/** Missing costs are an undefined denominator, so no percentage is manufactured. */
function SelfSufficiencyChart({ period }: { period: string }) {
  const id = useId();
  return <section className="kpi-chart-card kpi-sufficiency">
    <ChartHeading eyebrow="BUILT TO KEEP GOING" title="A future that sustains itself." status="Long-term goal"/>
    <p className="kpi-card-intro">Grow locally led income, strengthen reliable support, and give each opportunity room to last.</p>
    <div className="kpi-coverage-layout"><div className="kpi-coverage-graphic">
      <svg viewBox="0 0 260 240" role="img" aria-labelledby={`${id}-title ${id}-desc`}><title id={`${id}-title`}>Operating-cost coverage is not calculated</title><desc id={`${id}-desc`}>The empty ring does not represent zero percent. Eligible resources and same-period operating costs are missing. The reference goal is one hundred percent coverage, not an achieved result or dated forecast.</desc><circle cx="130" cy="119" r="91" className="kpi-coverage-track"/><circle cx="130" cy="28" r="5" className="kpi-goal-dot"/><text x="130" y="112" textAnchor="middle" className="kpi-coverage-value">—</text><text x="130" y="140" textAnchor="middle" className="kpi-coverage-label">not calculated</text><text x="130" y="163" textAnchor="middle" className="kpi-coverage-period">{period}</text></svg>
      <span className="kpi-target-caption">100% coverage · reference goal</span>
    </div><div className="kpi-coverage-explanation"><h3>Cover the cost of keeping going.</h3><p>Compare earned resources and reliable unrestricted recurring support with operating costs for the same period.</p><div className="kpi-coverage-equation"><span>Eligible resources</span><span aria-hidden="true">÷</span><span>Operating costs</span><strong>Not calculated</strong></div><p className="kpi-chart-footnote">No approved cost total is connected. Missing or zero costs cannot produce a meaningful coverage percentage.</p></div></div>
    <div className="kpi-goal-note"><span aria-hidden="true">↗</span><p><strong>The long-term aim: locally generated income covers operating costs.</strong> Reliable giving can support the journey; it is shown separately from income earned by local businesses.</p></div>
  </section>;
}

function FundingMix() {
  return <section className="kpi-chart-card kpi-funding-mix"><ChartHeading eyebrow="THE RESOURCES BEHIND IT" title="A healthier funding mix."/>
    <p className="kpi-card-intro">See where support comes from as local income grows.</p>
    <div className="kpi-mix-rows">{fundingSources.map((source, index) => <div className={`kpi-mix-row kpi-mix-${index}`} key={source}><div><span><i aria-hidden="true"/>{source}</span><strong>0 <small>placeholder</small></strong></div><div className="kpi-empty-track" aria-hidden="true"/><small>Share not calculated</small></div>)}</div>
    <p className="kpi-chart-footnote">Empty tracks show missing data, not measured 0% shares. Restricted and one-time funds are not automatically recurring operating resources.</p>
    <details className="kpi-data-table"><summary>View coverage inputs</summary><dl className="kpi-input-list"><dt>Earned operating resources</dt><dd>Not connected</dd><dt>Reliable unrestricted recurring support</dt><dd>Not connected</dd><dt>Same-period operating costs</dt><dd>Not connected</dd><dt>Coverage and earned-income share</dt><dd>Not calculated</dd></dl></details>
  </section>;
}

function ImpactChart({ labels }: { labels: string[] }) {
  const id = useId();
  return <section className="kpi-chart-card kpi-impact"><ChartHeading eyebrow="COMMUNITY IMPACT" title="People. Opportunity. Progress."/>
    <div className="kpi-legend"><span><i className="kpi-key-green"/>People helped</span><span><i className="kpi-key-actual"/>Local jobs supported</span></div>
    <div className="kpi-impact-chart"><svg viewBox="0 0 740 245" role="img" aria-labelledby={`${id}-title ${id}-desc`}><title id={`${id}-title`}>Community impact preview, {labels[0]} through {labels.at(-1)}</title><desc id={`${id}-desc`}>No approved outcomes are connected. People helped and jobs supported each show placeholder zeroes. No positive bars or trends are drawn.</desc>{[35, 90, 145, 200].map(y => <line key={y} x1="42" x2="700" y1={y} y2={y} className="kpi-grid-line"/>)}<text x="16" y="204" className="kpi-axis-text">0</text>{labels.map((month, index) => {const x = 64 + index * (610 / Math.max(labels.length - 1, 1)); return <g key={month}><line x1={x - 9} x2={x - 2} y1="200" y2="200" className="kpi-impact-zero-people"/><line x1={x + 2} x2={x + 9} y1="200" y2="200" className="kpi-impact-zero-jobs"/><text x={x} y="232" textAnchor="middle" className="kpi-axis-text">{month}</text></g>;})}</svg><div className="kpi-impact-empty" aria-hidden="true"><strong>Good things grow in community.</strong><span>Approved, deduplicated outcomes will bring this chart to life.</span></div></div>
    <details className="kpi-data-table"><summary>View impact data table</summary><div className="kpi-table-scroll"><table><caption>Placeholder zeroes only. People and jobs are separate measures, never added together.</caption><thead><tr><th scope="col">Month</th><th scope="col">People helped</th><th scope="col">Local jobs supported</th></tr></thead><tbody>{labels.map(month => <tr key={month}><th scope="row">{month}</th><td>0 · no data</td><td>0 · no data</td></tr>)}</tbody></table></div></details>
  </section>;
}

function FundingFlow() {
  const stages = [['Received', 'receipts'], ['Transferred', 'transfers'], ['Allocated', 'allocations'], ['Spent', 'expenses'], ['Delivered', 'deliveries'], ['Evidenced', 'outcomes']];
  return <section className="kpi-chart-card kpi-flow"><ChartHeading eyebrow="FROM GIVING TO IMPACT" title="Follow the whole journey." status="No records connected"/><ol>{stages.map(([label, unit], index) => <li key={label}><span className="kpi-flow-index">{String(index + 1).padStart(2, '0')}</span><h3>{label}</h3><p><strong>0</strong> {unit}</p></li>)}</ol><p className="kpi-chart-footnote">Placeholder record counts. Transfers are not new donations; spending, delivery and outcome evidence remain separate steps.</p></section>;
}

export function KpiOverview() {
  const id = useId();
  return <section className="kpi-overview" aria-labelledby={`${id}-title`}><div className="kpi-section-heading"><div><p className="kpi-eyebrow">THE BIG PICTURE</p><h2 id={`${id}-title`}>See the story taking shape.</h2><p>Funding, community outcomes and a more sustainable future.</p></div><a className="kpi-dashboard-link" href="#/admin/dashboard">Open KPI dashboard <span aria-hidden="true">↗</span></a></div><div className="kpi-overview-grid"><div className="kpi-overview-chart"><div><h3>Actual vs projected funding</h3><span>0 / 0 · placeholders</span></div><svg viewBox="0 0 480 110" role="img" aria-label="Funding preview: actual and projected series overlap at placeholder zero. No data connected."><line x1="4" x2="476" y1="22" y2="22" className="kpi-grid-line"/><line x1="4" x2="476" y1="62" y2="62" className="kpi-grid-line"/><path d="M4 96 H476" className="kpi-actual-line"/><path d="M4 96 H476" className="kpi-projection-line"/></svg><div className="kpi-legend"><span><i className="kpi-key-actual"/>Actual</span><span><i className="kpi-key-forecast"/>Projected</span><span>No data connected</span></div></div><div className="kpi-overview-goal"><p className="kpi-eyebrow">LONG-TERM SELF-SUFFICIENCY</p><h3>Built to keep going.</h3><p>Track operating-cost coverage as local income grows.</p><div className="kpi-goal-track" aria-hidden="true"><span/></div><div><span>Not calculated</span><strong>100% goal</strong></div></div></div></section>;
}

export function KpiDashboard() {
  if (!liveInquiries) return <ImpactPreview />;
  return <div className="kpi-dashboard">
    <Title>KPI dashboard</Title>
    {currentUser()?.role === 'Admin' && <MeasurementTickers />}
    <h2>Inquiries by status</h2>
    <p>Open a status to see its inquiries. Overdue replies can appear in any status.</p>
    <InquiryCounts>{counts =>
      <nav className="settings-list inquiry-queues" aria-label="Inquiry queues">
        {statuses.map(status =>
          <a key={status} href={`#/admin/inquiries?status=${encodeURIComponent(status)}`}>
            <strong>{status}</strong><span>{counts?.byStatus?.[status]}</span>
          </a>
        )}
        <a href="#/admin/inquiries?overdue=true"><strong>Overdue replies</strong><span>{counts?.overdue}</span></a>
      </nav>}
    </InquiryCounts>
    <details className="workspace-experiment">
      <summary>Preview funding and impact charts</summary>
      <ImpactPreview />
    </details>
  </div>;
}

function ImpactPreview() {
  const [range, setRange] = useState<'6' | '12'>('6');
  const labels = range === '6' ? months.slice(6) : months;
  const period = `${labels[0]}–${labels.at(-1)}`;
  return <div className="kpi-dashboard"><div className="kpi-section-heading"><div><p className="kpi-eyebrow">YOUR IMPACT, IN VIEW</p>{liveInquiries ? <h2>Funding and impact preview</h2> : <Title>KPI dashboard</Title>}<p>Follow the funding. See the opportunities. Build for the long run.</p></div><label className="kpi-period">Reporting window preview<select value={range} onChange={event => setRange(event.target.value as '6' | '12')}><option value="6">6 months · Jul–Dec</option><option value="12">12 months · Jan–Dec</option></select></label></div>
    <p className="kpi-preview-note"><span aria-hidden="true"/>Preview only · no data connected. Zeroes show the layout, not actual results or forecasts. Ratios stay uncalculated until valid inputs exist.</p>
    <FundingChart key={range} labels={labels}/>
    <div className="kpi-chart-grid"><SelfSufficiencyChart period={period}/><FundingMix/></div>
    <ImpactChart labels={labels}/><FundingFlow/>
    <section className="kpi-planning-inputs" aria-labelledby="kpi-planning-title"><div><p className="kpi-eyebrow">PLAN WITH CONFIDENCE</p><h2 id="kpi-planning-title">The next pieces of the picture.</h2></div><dl><div><dt>Employees sustainable</dt><dd>Not calculated<small>Needs a funding horizon and local employment costs.</small></dd></div><div><dt>Funding runway</dt><dd>Not calculated<small>Needs available unrestricted cash and a valid net burn rate.</small></dd></div><div><dt>Allocation by pillar</dt><dd>No records connected<small>Education, basic human needs and job creation.</small></dd></div></dl></section>
    <details className="kpi-definitions"><summary>How these measures will work</summary><dl><dt>Actual funding received</dt><dd>Approved receipts reconciled to the ledger in one reporting currency and period. Separate restrictions, fees and internal transfers.</dd><dt>Projected funding</dt><dd>A dated scenario for the same months as the actual series, based on recurring support, dated commitments and stated assumptions. A forecast is never cash received. No forecast is calculated in this preview.</dd><dt>Operating-cost coverage</dt><dd>Earned resources available for operations plus reliable unrestricted recurring support, without double-counting, divided by operating costs for the same period and multiplied by 100. Missing or non-positive costs leave the ratio uncalculated. Confirm classifications with the team before using real values.</dd><dt>Long-term self-sufficiency</dt><dd>The aim is for locally generated income to cover operating costs. Recurring giving contributes to financial resilience but is not the same as independence from donations. Show earned-income coverage separately when records are connected. No target date or projected trajectory is claimed.</dd><dt>People helped / local jobs supported</dt><dd>Approved, deduplicated counts with a defined period. People and visits, new jobs and existing jobs, and local payroll and external placements remain distinct.</dd><dt>Funding runway</dt><dd>Available unrestricted cash divided by positive monthly net cash burn. Missing inputs mean not calculated; zero or negative burn means no finite runway under those assumptions, not zero months.</dd></dl><p>PRD §21/§23 concepts. Live data, confirmed currency/year, forecast assumptions, allocation rules, source drill-down and production permissions are not connected.</p></details>
  </div>;
}
