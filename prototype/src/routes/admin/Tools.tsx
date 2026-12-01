import { useLayoutEffect, useRef, useState } from 'react';
import { historyLine, updateDemo, useDemoState } from '../../demo/state';
import { StatusBadge } from '../../components/StatusBadge';
import { Control, History, Panel, Table, timestamp, Title } from './shared';

export function Content() {
  const { content, role } = useDemoState(); const editable = role !== 'Viewer'; const [notice, setNotice] = useState('');
  function save(): void {
    if (!editable || !content.draft.trim()) return;
    const event = historyLine('Draft saved in memory');
    updateDemo(old => ({ ...old, content: { ...old.content, savedDraft: content.draft, revisions: [...old.content.revisions, { ...event, text: content.draft }], history: [...old.content.history, event] } })); setNotice('Draft saved in memory. Public Home is unchanged.');
  }
  return <><Title>Content (front-end edit)</Title><p>SIMULATED CMS: one Home headline. The full visual editor in PRD §22 is a separate spike. Reload and Reset erase all demo edits.</p>
    <Panel title="Home headline"><p>Published: <strong>{content.published}</strong></p><p>Demo text only; never enter impact figures or unverified claims. Derived results use reviewed source data.</p>
      <Control label="Headline draft"><textarea name="headline" autoComplete="off" maxLength={160} readOnly={!editable} value={content.draft} onChange={e => updateDemo(old => ({ ...old, content: { ...old.content, draft: e.target.value } }))} /></Control>
      <p>{content.draft === content.savedDraft ? 'Draft matches last in-memory save.' : 'Unsaved draft changes; retained only in this session.'}</p>
      {editable && <div className="admin-actions"><button disabled={!content.draft.trim()} onClick={save}>Save draft</button><button disabled={!content.savedDraft.trim() || content.draft !== content.savedDraft} onClick={() => {
        const event = historyLine('Saved headline published in demo');
        updateDemo(old => ({ ...old, content: { ...old.content, published: old.content.savedDraft, history: [...old.content.history, event] } })); setNotice('Saved headline published to demo Home. Nothing saved to a server.');
      }}>Publish (demo)</button></div>}
      <p role="status">{notice}</p><a className="cta-link" href="#/">View public Home</a>
    </Panel><Panel title="Revision list"><p>Restore changes only the draft. A later publish is required. Text revisions cannot restore withdrawn media consent.</p>
      <ol>{content.revisions.map((rev, i) => <li key={i}><p>{rev.text}</p><p>{rev.actor} · {timestamp(rev.at)}</p>{editable && <button className="button-secondary" onClick={() => {
        updateDemo(old => ({ ...old, content: { ...old.content, draft: rev.text, history: [...old.content.history, historyLine('Earlier headline restored to draft')] } })); setNotice('Revision restored to draft; save it before publishing. Withdrawn media stays hidden.');
      }}>Restore revision {i + 1} to draft</button>}</li>)}</ol></Panel><Panel title="Content history"><History items={content.history} /></Panel>
  </>;
}
export function Consent() {
  const state = useDemoState(); const [notice, setNotice] = useState(''); const [confirmId, setConfirmId] = useState<string | null>(null);
  const headings = useRef(new Map<string, HTMLHeadingElement>());
  const [focusId, setFocusId] = useState<string | null>(null);
  useLayoutEffect(() => { if (focusId) headings.current.get(focusId)?.focus(); }, [focusId, notice, confirmId]);
  return <><Title>Image consent</Title><p>SIMULATED consent records. No real photos or people are used; all public photo slots remain empty placeholders. Removing cached or stored media requires production services.</p><p role="status">{notice}</p>
    {state.consents.map(record => <Panel key={record.id} title={record.item} headingRef={node => { if (node) headings.current.set(record.id, node); else headings.current.delete(record.id); }}><dl><dt>Person label</dt><dd>{record.person}</dd><dt>Consent giver / date</dt><dd>{record.giver} / {record.date}</dd><dt>Scope</dt><dd>{record.scope}</dd><dt>Minor / guardian consent</dt><dd>{record.minor ? 'Yes' : 'No'} / {record.guardianConsent ? 'Yes' : 'No'}</dd><dt>Status</dt><dd>{record.status}</dd></dl>
      {record.minor && !record.guardianConsent && <StatusBadge>cannot be published: minor missing guardian consent</StatusBadge>}
      {record.status === 'Withdrawn' ? <p>hidden from public pages (demo). A later content restore never re-shows withdrawn media.</p> : state.role !== 'Viewer' && (confirmId === record.id ? <div className="admin-actions"><p>Withdraw consent for this demo item?</p><button onClick={() => {
        updateDemo(old => ({ ...old, consents: old.consents.map(c => c.id === record.id ? { ...c, status: 'Withdrawn', consent: false, history: [...c.history, historyLine('Consent withdrawn; demo item hidden')] } : c) })); setConfirmId(null); setFocusId(record.id); setNotice(`${record.item}: consent withdrawn, hidden from public pages (demo).`);
      }}>Confirm withdrawal (demo)</button><button className="button-secondary" onClick={() => { setConfirmId(null); setFocusId(record.id); setNotice(`${record.item}: withdrawal cancelled.`); }}>Cancel withdrawal</button></div> : <button className="button-secondary" onClick={() => { setConfirmId(record.id); setFocusId(record.id); setNotice(`${record.item}: confirm or cancel withdrawal below.`); }}>Withdraw consent (demo)</button>)}
      <History items={record.history} />
    </Panel>)}
  </>;
}
export function Employees() {
  const { role } = useDemoState();
  return <><Title>Employees &amp; roles</Title><p>Demo staff labels only. Managing real users is production work.</p>
    <Table caption="Synthetic staff" headings={['Staff label', 'Role / capability']}>
      {['Admin', 'Editor', 'Viewer'].map(r => <tr key={r}><th scope="row">Demo {r}</th><td>{r}</td></tr>)}<tr><th scope="row">Demo Field Officer</th><td>Proposed narrowed Editor capability; not a fourth role. Final privileges need clarification.</td></tr>
    </Table>
    <Table caption="PRD §6 proposed mapping" headings={['Action', 'Admin', 'Editor', 'Viewer']}>
      {[['View allowed staff dashboard', 'Yes', 'Yes', 'Read only, restricted fields'], ['Create assigned field entries', 'Yes', 'Yes', 'No'], ['Edit assigned CRM records and drafts', 'Yes', 'Yes', 'No'], ['Approve entries and publish', 'Yes', 'Yes', 'No'], ['Export CRM', 'Yes', 'No', 'No'], ['Manage users and roles', 'Yes', 'No', 'No']].map(([action, ...permissions]) => <tr key={action}><th scope="row">{action}</th>{permissions.map((p, i) => <td key={i}>{p}</td>)}</tr>)}
    </Table><p>Proposed mapping, not server permissions. Field-recording privileges need clarification; recorders must not automatically gain publishing or donor access. Reviewer remains unresolved (D005).</p>
    {role === 'Admin' ? <><button disabled>Manage users (Admin only)</button><p>User management is not in this prototype.</p></> : <p>Only Admin would manage users. This demo provides no user-management control for {role}.</p>}
  </>;
}
const metrics = [
  ['Monthly funding', 'Actual receipts by month in a selected reporting currency.', 'Separate gross receipts, fees, net resources and restricted balances. Define receipt versus recognition month.'],
  ['Next-month projection', 'Scenario using recurring support, dated commitments and labeled assumptions.', 'Never count projections as cash. Show method, forecast date and low/base/high cases.'],
  ['Runway', 'Unrestricted available cash ÷ monthly net cash burn under constant assumptions.', 'Include wages, delivery, hosting, maintenance, fundraising/admin and fees; exclude unavailable restricted cash. Burn ≤ 0 means no finite runway under these assumptions. Lumpy flows need a dated schedule.'],
  ['Employees sustainable', 'Affordable paid roles or FTE over a stated funding horizon using local employment costs.', 'State horizon, hours/FTE, recurring and non-payroll costs. A one-time donation does not imply permanent jobs.'],
  ['Local jobs supported', 'Unique paid local people, roles or FTE for a defined period.', 'Separate SRCA/mentor payroll from external placements, new jobs from existing jobs, and current counts from projections. Deduplicate.'],
  ['People helped', 'Verified unique recipients or service events according to an approved metric.', 'People and visits are different units. Define timeframe and deduplication.'],
  ['Money raised publicly', 'Approved period total with labeled currency and accountability link.', 'Reconcile to the ledger. Never disclose donor identities or restricted internal details.'],
];
export function Dashboard() {
  return <><Title>Dashboard (KPI concept)</Title><p>Daniel/team idea with assistant-proposed definitions (PRD §23). No approved data, reporting currency, period or as-of date is available. These are not validated forecasts.</p>
    <div className="admin-metrics">{metrics.map(([name, definition, safeguard]) => <section className="admin-panel" key={name}><h2>{name}</h2><StatusBadge>No approved data</StatusBadge><dl><dt>Proposed definition</dt><dd>{definition}</dd><dt>Safeguard</dt><dd>{safeguard}</dd></dl></section>)}</div>
    <Panel title="Dollar-to-impact ledger · placeholder"><p>PRD §21 concept: receipt → transfer → allocation → expense → approved delivery → outcome evidence. Projected, funded and delivered support remain separate. Internal transfers are not new donations. No ledger, calculator, wage inputs or financial values are implemented.</p></Panel>
    <Panel title="University board · placeholder"><p>University inquiries use the existing inquiry path; scoring and milestone funding are not implemented. Applicant access, rubric, currency and funding authority need decisions.</p></Panel>
    <p>Chart filters, source drill-down, ledger reconciliation, currency conversion and real financial permissions are deferred to production. Text comes first; no invented chart data.</p>
  </>;
}
export function Settings() {
  const state = useDemoState(); const [notice, setNotice] = useState('');
  return <><Title>Settings</Title><Panel title="Mentorship hub"><StatusBadge>Concept</StatusBadge><p>Admin-only switch in this demo, not enforced or audited. Production needs server permission checks and an audit trail.</p>
    <label className="check-label"><input type="checkbox" disabled={state.role !== 'Admin'} checked={state.mentorship} onChange={e => { if (state.role !== 'Admin') return; updateDemo(old => ({ ...old, mentorship: e.target.checked })); setNotice(`Mentorship concept ${e.target.checked ? 'on' : 'off'} in memory only.`); }} />Enable proposed mentorship hub (demo)</label><p role="status">{notice}</p><a className="cta-link" href="#/mentorship">View mentorship route</a><p>Navigation stays unchanged. No candidate profiles, enrollment, hiring decisions or promised jobs.</p>
    </Panel></>;
}
export function Email() { return <><Title>Email</Title><Panel title="Acknowledgment and notification concept"><p>No email is sent by this prototype.</p><p>Production would queue one fixed acknowledgment and one staff notification per inquiry, with retry-safe processing and an intake fallback. Acknowledgment is not staff follow-up.</p><p>Delivery-failure visibility, recovery and sender configuration are production work. AI replies require human approval.</p></Panel></>; }
