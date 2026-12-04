import { ReplyQueue } from './ReplyQueue';
import { ReviewedMail } from './ReviewedMail';
import { AiDonorUpdates } from './AiReview';
import { liveInquiries } from '../../data/inquiryApi';
import { hostedEditor } from '../../editor/hosted';
import { HostedSettings, SiteSettingsPanel } from '../../editor/SiteSettingsPanel';
import { currentUser, staffRoleLabel, staffRoles, type StaffUser } from '../../data/authApi';
import { AccountManager } from './AccountManager';
import { PhotoRegister } from './PhotoRegister';
import { MediaConsent } from './MediaConsent';
import { mailMode } from '../../data/partnership';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { historyLine, updateDemo, useDemoState } from '../../demo/state';
import { StatusBadge } from '../../components/StatusBadge';
import { History, Panel, Table, Title } from './shared';

export { VisualEditor as Content } from '../../editor/VisualEditor';
export function Consent() {
  return hostedEditor ? <MediaConsent /> : <DemoConsent />;
}

function DemoConsent() {
  const state = useDemoState(); const [notice, setNotice] = useState(''); const [confirmId, setConfirmId] = useState<string | null>(null);
  const headings = useRef(new Map<string, HTMLHeadingElement>());
  const [focusId, setFocusId] = useState<string | null>(null);
  useLayoutEffect(() => { if (focusId) headings.current.get(focusId)?.focus(); }, [focusId, notice, confirmId]);
  return <><Title>Image consent</Title>{state.role === 'Admin' && <PhotoRegister demo />}<details><summary>Other practice grants</summary><p>SIMULATED consent records. These fictional records are separate from the credited public landscape and archival service-photo library. No real beneficiary consent records are stored. Removing cached or stored media requires production services.</p><p role="status">{notice}</p>
    {state.consents.map(record => <Panel key={record.id} title={record.item} headingRef={node => { if (node) headings.current.set(record.id, node); else headings.current.delete(record.id); }}><dl><dt>Person label</dt><dd>{record.person}</dd><dt>Consent giver / date</dt><dd>{record.giver} / {record.date}</dd><dt>Scope</dt><dd>{record.scope}</dd><dt>Minor / guardian consent</dt><dd>{record.minor ? 'Yes' : 'No'} / {record.guardianConsent ? 'Yes' : 'No'}</dd><dt>Status</dt><dd>{record.status}</dd></dl>
      {record.minor && !record.guardianConsent && <StatusBadge>cannot be published: minor missing guardian consent</StatusBadge>}
      {record.status === 'Withdrawn' ? <p>hidden from public pages (demo). A later content restore never re-shows withdrawn media.</p> : state.role !== 'Viewer' && (confirmId === record.id ? <div className="admin-actions"><p>Withdraw consent for this demo item?</p><button onClick={() => {
        updateDemo(old => ({ ...old, consents: old.consents.map(c => c.id === record.id ? { ...c, status: 'Withdrawn', consent: false, history: [...c.history, historyLine('Consent withdrawn; demo item hidden')] } : c) })); setConfirmId(null); setFocusId(record.id); setNotice(`${record.item}: consent withdrawn, hidden from public pages (demo).`);
      }}>Confirm withdrawal (demo)</button><button className="button-secondary" onClick={() => { setConfirmId(null); setFocusId(record.id); setNotice(`${record.item}: withdrawal cancelled.`); }}>Cancel withdrawal</button></div> : <button className="button-secondary" onClick={() => { setConfirmId(record.id); setFocusId(record.id); setNotice(`${record.item}: confirm or cancel withdrawal below.`); }}>Withdraw consent (demo)</button>)}
      <History items={record.history} />
    </Panel>)}</details>
  </>;
}
export function Employees() {
  return <><Title>Employees &amp; roles</Title><AccountManager />
    {!liveInquiries && <details className="staff-role-reference"><summary>View proposed staff permissions</summary>
    <Table caption="Synthetic staff" headings={['Staff label', 'Role / capability']}>
      {staffRoles.map(role => <tr key={role}><th scope="row">Demo {staffRoleLabel[role]}</th><td>{staffRoleLabel[role]}</td></tr>)}<tr><th scope="row">Demo Field Officer</th><td>Proposed narrowed Editor capability; not a fourth role. Final privileges need clarification.</td></tr>
    </Table>
    <Table caption="PRD §6 proposed mapping" headings={['Action', ...staffRoles.map(role => staffRoleLabel[role])]}>
      {[['View allowed staff dashboard', 'Yes', 'Yes', 'Read only, restricted fields'], ['Create assigned field entries', 'Yes', 'Yes', 'No'], ['Edit unassigned or self-assigned inquiries', 'Yes', 'Yes', 'No'], ['Approve entries and publish', 'Yes', 'Yes', 'No'], ['View inquiries assigned to other staff', 'Yes', 'No', 'Receipt and reply information'], ['Edit inquiries assigned to others', 'Yes', 'No', 'No'], ['Claim unassigned inquiries', 'Yes', 'Yes', 'No'], ['Assign inquiries to other staff', 'Yes', 'No', 'No'], ['View inquiry names and receipt/reply status', 'Yes', 'Yes', 'Yes'], ['View private inquiry details', 'Yes', 'Yes', 'No'], ['Export CRM', 'Yes', 'No', 'No'], ['Manage users and roles', 'Yes', 'No', 'No']].map(([action, ...permissions]) => <tr key={action}><th scope="row">{action}</th>{permissions.map((p, i) => <td key={i}>{p === 'Yes' || p === 'No' ?
        <span role="img" aria-label={p === 'Yes' ? 'Allowed' : 'Denied'} className={p === 'Yes' ? 'permission-mark permission-allowed' : 'permission-mark permission-denied'}>{p === 'Yes' ? '✓' : '✕'}</span> : p}</td>)}</tr>)}
    </Table><p>Proposed mapping, not server permissions. Field-recording privileges need clarification; recorders must not automatically gain publishing or donor access. Reviewer remains unresolved (D005).</p>
    </details>}
  </>;
}
export { KpiDashboard as Dashboard } from './KpiDashboard';
export function Settings({ website, user }: { website: boolean; user: StaffUser | null }) {
  const state = useDemoState();
  const [notice, setNotice] = useState('');
  const admin = (user?.role ?? state.role) === 'Admin';
  if (website) return <>
    <a className="cta-link" href="#/admin/settings">Back to settings</a>
    <Title>Website settings</Title>
    <div className="workspace-site-settings">{hostedEditor
      ? (user?.role === 'Viewer' ? <p>Private settings are available to Admin and Staff-Editor.</p> : <HostedSettings />)
      : <SiteSettingsPanel readOnly={state.role === 'Viewer'} standalone />}</div>
  </>;

  return <><Title>Settings</Title>
    <nav className="settings-list" aria-label="Settings destinations">
      {(!hostedEditor || user?.role !== 'Viewer') &&
        <a href="#/admin/settings?task=website"><strong>Website settings</strong><span>Name, navigation and footer</span></a>}
      {liveInquiries && user?.role === 'Admin' && <a href="#/admin/numbers"><strong>Website numbers</strong><span>Update public figures and choose which reports to follow</span></a>}
      {(!hostedEditor || user?.role !== 'Viewer') &&
        <a href="#/admin/settings?task=brand"><strong>Brand and logo</strong><span>Logo files, colors, fonts and usage notes</span></a>}
      {admin && <a href="#/admin/employees?task=directory"><strong>Staff directory</strong><span>Find employees and manage their access</span></a>}
      {user && <a href="#/admin/settings?task=account"><strong>My account</strong><span>View your signed-in account or sign out</span></a>}
    </nav>
    {!liveInquiries && <details className="workspace-experiment"><summary>Mentorship hub preview</summary>
      <p>Try the proposed hub for this session. Enrollment is closed.</p>
      <label className="check-label"><input type="checkbox" disabled={!admin} checked={state.mentorship} onChange={e => {
        if (!admin) return;
        updateDemo(old => ({ ...old, mentorship: e.target.checked }));
        setNotice(`Mentorship concept ${e.target.checked ? 'on' : 'off'} in memory only.`);
      }} />Enable proposed mentorship hub (demo)</label>
      <p role="status">{notice}</p><a className="cta-link" href="#/mentorship">View mentorship route</a>
    </details>}
  </>;
}
function InquiryDelivery() {
  const [mode, setMode] = useState('loading');
  useEffect(() => {
    const controller = new AbortController();
    mailMode(controller.signal).then(({ data }) => setMode(data)).catch(() => {
      if (!controller.signal.aborted) setMode('unavailable');
    });
    return () => controller.abort();
  }, []);
  const descriptions: Record<string, string> = {
    loading: 'Checking the email service…',
    unavailable: 'Delivery status is unavailable. Check the inbox for new inquiries.',
    off: 'Automatic acknowledgments and staff notifications are off. Check the inbox for new inquiries.',
    capture: 'Local preview only. Confirmations and staff alerts go to the test mailbox.',
    ses: 'A receipt with an optional form goes out immediately. Staff review the separate reply below before sending.',
  };
  return <><Panel title="Inquiry emails">
    <p role="status">{descriptions[mode]}</p>
    <a className="cta-link" href="#/admin/inquiries?status=New">Open new inquiries</a>
  </Panel><ReplyQueue mode={mode} /></>;
}

export function Email() {
  if (liveInquiries) return <>
    <Title>Email</Title>
    <InquiryDelivery />
    {currentUser()?.role === 'Admin' && <details className="workspace-experiment">
      <summary>Write or send a donor update</summary>
      <AiDonorUpdates />
      <ReviewedMail />
    </details>}
  </>;
  return <><Title>Email</Title><Panel title="Acknowledgment and notification concept"><p>This practice screen sends no email.</p><p>Production would queue one fixed acknowledgment and one staff notification per inquiry, with retry-safe processing and an intake fallback. Acknowledgment is not staff follow-up.</p><p>Delivery-failure visibility, recovery and sender configuration are production work. AI replies require human approval.</p></Panel></>;
}
