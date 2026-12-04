import { liveInquiries, type InquirySummary } from '../../data/inquiryApi';
import { isOverdue, useDemoState } from '../../demo/state';
import { statuses, type DemoInquiry, type InquiryStatus } from '../../fixtures/admin';
import './dashboard.css';

const inbox = '#/admin/inquiries';
const statusHref = (status: InquiryStatus) => `${inbox}?status=${encodeURIComponent(status)}`;
const format = (value?: number) => value?.toLocaleString('en-US') ?? '—';

/** Mirror the demo inbox filters. Live responses never fall back to sample data. */
function sampleCounts(rows: DemoInquiry[]): InquirySummary {
  const fresh = rows.filter(row => row.status === 'New');
  return {
    byStatus: Object.fromEntries(statuses.map(status =>
      [status, rows.filter(row => row.status === status).length])) as Record<InquiryStatus, number>,
    giving: fresh.filter(row => ['donor', 'funder'].includes(row.type)).length,
    volunteers: fresh.filter(row => row.type === 'volunteer/mentor').length,
    overdue: rows.filter(row => isOverdue(row)).length,
  };
}

function NewInquiryMix({ counts, sample = false }: { counts?: InquirySummary; sample?: boolean }) {
  const total = counts?.byStatus?.New;
  const giving = counts?.giving;
  const volunteers = counts?.volunteers;
  // Older servers may only return two type counts. Don't infer a total from those.
  const other = total !== undefined && counts ? total - counts.giving - counts.volunteers : undefined;
  const groups = [
    { label: 'Donors & funders', count: giving, filter: 'donor-funder', color: '#285dc7' },
    { label: 'Volunteers & mentors', count: volunteers, filter: 'volunteer%2Fmentor', color: '#078378' },
    { label: 'All other types', count: other, color: '#ce8725' },
  ];
  const first = total && giving !== undefined ? giving / total * 100 : 0;
  const second = total && other !== undefined ? (total - other) / total * 100 : 0;
  const fill = total && other !== undefined && other >= 0
    ? `conic-gradient(${groups[0].color} ${first}%, ${groups[1].color} ${first}% ${second}%, ${groups[2].color} ${second}%)`
    : undefined;
  return <section className="kpi-panel kpi-mix">
    <h2>New inquiries by type</h2>
    <div className="kpi-donut" aria-hidden="true" style={{ background: fill }}>
      <div><strong>{format(total)}</strong><span>New</span></div>
    </div>
    <ul>
      {groups.map(group => {
        const row = <><i aria-hidden="true" style={{ background: group.color }} />{group.label}
          <strong>{format(group.count !== undefined && group.count >= 0 ? group.count : undefined)}</strong></>;
        return <li key={group.label}>{group.filter && !sample
          ? <a href={`${statusHref('New')}&type=${group.filter}`}>{row}</a>
          : <div>{row}</div>}</li>;
      })}
    </ul>
  </section>;
}

export function InquiryCharts({ counts, sample: sampleData = false }: { counts?: InquirySummary; sample?: boolean }) {
  const sample = useDemoState();
  const Metric = sampleData ? 'div' : 'a';
  const StatusList = sampleData ? 'div' : 'nav';
  const summary = liveInquiries || sampleData ? counts : sampleCounts(sample.inquiries);
  const byStatus = summary?.byStatus;
  const total = byStatus && statuses.reduce((sum, status) => sum + byStatus[status], 0);
  const metrics = [
    { label: 'Total inquiries', value: total, href: inbox, path: 'M3 13l3-9h12l3 9v7H3z M3 13h5l2 3h4l2-3h5' },
    { label: 'New inquiries', value: byStatus?.New, href: statusHref('New'), path: 'M3 5h18v14H3z M3 6l9 7 9-7' },
    { label: 'Partner/Donor', value: byStatus?.['Partner/Donor'], href: statusHref('Partner/Donor'),
      path: 'M15 20v-2a6 6 0 0 0-12 0v2 M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 1 0 0 7 M16 3a3.5 3.5 0 0 1 0 7 M17 13q4 1 4 7' },
    { label: 'Overdue replies', value: summary?.overdue, href: `${inbox}?overdue=true`,
      path: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2' },
  ];
  return <>
    <div className="kpi-totals">
      {metrics.map(metric => <Metric className="kpi-total" key={metric.label} {...(sampleData ? {} : {href:metric.href})}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d={metric.path}/></svg>
        <span>{metric.label}</span><strong>{format(metric.value)}</strong>
      </Metric>)}
    </div>
    <div className="kpi-visuals">
      <section className="kpi-panel kpi-status">
        <h2>Inquiries by status</h2>
        <StatusList className="kpi-status-list" role={sampleData ? "group" : undefined} aria-label={sampleData ? "Sample inquiry statuses" : "Inquiry queues"}>
          {statuses.map(status => {
            const count = byStatus?.[status];
            const share = total && count !== undefined ? count / total * 100 : 0;
            return <Metric className="kpi-status-row" key={status} {...(sampleData ? {} : {href:statusHref(status)})}>
              <span>{status}</span>
              <strong>{format(count)}</strong>
              <small>{total ? `${Number(share.toFixed(1))}%` : '—'}</small>
              <i aria-hidden="true"><i style={{ width: `${share}%` }} /></i>
            </Metric>;
          })}
        </StatusList>
        <p>Overdue replies can appear in any status.</p>
      </section>
      <NewInquiryMix counts={summary} sample={sampleData} />
    </div>
  </>;
}
