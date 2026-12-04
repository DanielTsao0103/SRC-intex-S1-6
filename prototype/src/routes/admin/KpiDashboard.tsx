import { useId } from 'react';
import { currentUser } from '../../data/authApi';
import { FinancialOverview, MeasurementTickers } from './MeasurementTickers';
import { useDemoState } from '../../demo/state';
import { InquiryCharts } from './InquiryCharts';
import { liveInquiries } from '../../data/inquiryApi';
import { InquiryCounts } from './InquiryCounts';
import { WebsiteKpis } from './SiteNumberPublication';
import { Title } from './shared';
import './kpi.css';

export function KpiOverview() {
  const id = useId();
  return <section className="kpi-overview" aria-labelledby={`${id}-title`}><div className="kpi-section-heading"><div><p className="kpi-eyebrow">THE BIG PICTURE</p><h2 id={`${id}-title`}>See the story taking shape.</h2><p>Funding, community outcomes and a more sustainable future.</p></div><a className="kpi-dashboard-link" href="#/admin/dashboard">Open KPI dashboard <span aria-hidden="true">↗</span></a></div><div className="kpi-overview-grid"><div className="kpi-overview-chart"><div><h3>Actual vs projected funding</h3><span>0 / 0 · placeholders</span></div><svg viewBox="0 0 480 110" role="img" aria-label="Funding preview: actual and projected series overlap at placeholder zero. No data connected."><line x1="4" x2="476" y1="22" y2="22" className="kpi-grid-line"/><line x1="4" x2="476" y1="62" y2="62" className="kpi-grid-line"/><path d="M4 96 H476" className="kpi-actual-line"/><path d="M4 96 H476" className="kpi-projection-line"/></svg><div className="kpi-legend"><span><i className="kpi-key-actual"/>Actual</span><span><i className="kpi-key-forecast"/>Projected</span><span>No data connected</span></div></div><div className="kpi-overview-goal"><p className="kpi-eyebrow">LONG-TERM SELF-SUFFICIENCY</p><h3>Built to keep going.</h3><p>Track operating-cost coverage as local income grows.</p><div className="kpi-goal-track" aria-hidden="true"><span/></div><div><span>Not calculated</span><strong>100% goal</strong></div></div></div></section>;
}

export function KpiDashboard() {
  const demo = useDemoState();
  const sample = liveInquiries && currentUser()?.role === 'Admin';
  return <div className="kpi-dashboard"><div className="kpi-snapshot">
    <div className="workspace-heading"><Title>KPI dashboard</Title>{sample && <a href="#/admin/numbers">Website numbers →</a>}</div>
    {sample ? <><MeasurementTickers /><WebsiteKpis /></> : <>
      <InquiryCounts autoRefresh>{counts => <InquiryCharts counts={counts} />}</InquiryCounts>
      {!liveInquiries && demo.role === 'Admin' && <section className="kpi-panel kpi-donations"><FinancialOverview demo /></section>}
    </>}
  </div></div>;
}
