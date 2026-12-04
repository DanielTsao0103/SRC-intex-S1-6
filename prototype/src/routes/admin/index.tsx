import { liveInquiries, type InquirySummary } from '../../data/inquiryApi';
import { hostedEditor } from '../../editor/hosted';
import { confirmDraftSignOut } from '../../editor/useDraftWarning';
import { InquiryCounts } from './InquiryCounts';
import { KpiOverview } from './KpiDashboard';
import { SiteNumberPublication } from './SiteNumberPublication';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { roles, type DemoRole } from '../../fixtures/admin';
import { isOverdue, updateDemo, useDemoState } from '../../demo/state';
import { navigate, type Route } from '../../app/router';
import { Inquiries, InquiryDetail, type InboxPosition } from './Inquiries';
import { PendingFieldCount } from './PendingFieldCount';
import { StartupsEditor } from './StartupsEditor';
import { FieldReview } from './FieldReview';
import { Consent, Content, Dashboard, Email, Employees, Settings } from './Tools';
import { BrandPage } from './BrandPage';
import { Control, Title } from './shared';
import './admin.css';
import './workspace.css';
import { staffRoleLabel, authMessage, currentUser, logout, subscribeAuth } from '../../data/authApi';
import { focusAdminHeading } from '../../app/focusAdminHeading';
const navigation = [
  { label: 'Daily work', links: [['home', 'Home'], ['inquiries', 'Inquiries (Forms)'], ['email', 'Email'], ['field-review', 'Field review']] },
  { label: 'Website', links: [['content', 'Website editor'], ['numbers', 'Website numbers'], ['startups', 'SR&C Startups'], ['consent', 'Image consent']] },
  { label: 'Administration', links: [['dashboard', 'KPI dashboard'], ['employees', 'Employees & roles'], ['settings', 'Settings']] },
];

function Welcome({ canManageStaff, canReadVisits }: { canManageStaff: boolean; canReadVisits: boolean }) {
  const state = useDemoState();
  return <>
    <Title>Staff overview</Title>
    <nav className="workspace-actions" aria-label="Staff shortcuts">
      <a className="pill pill-dark" href="#/admin/inquiries">Open inbox</a>
      {canManageStaff && <a className="button-secondary" href="#/admin/employees?task=add">Add staff member</a>}
      {state.role !== 'Viewer' && <a className="button-secondary" href="#/admin/content">Open website editor</a>}
      {(liveInquiries || state.role === 'Viewer') && <a className="button-secondary" href="#/admin/dashboard">View KPI dashboard</a>}
      {!(hostedEditor && liveInquiries) && <a className="button-secondary" href="#/admin/settings">Settings</a>}
    </nav>
    <section className="work-queues" aria-labelledby="work-queues-title">
      <h2 id="work-queues-title">Work queues</h2>
      <InquiryCounts>{counts => <WorkQueues counts={counts} canReadVisits={canReadVisits} />}</InquiryCounts>
    </section>
    {!liveInquiries && <KpiOverview />}
  </>;
}

function WorkQueues({ counts, canReadVisits }: { counts?: InquirySummary; canReadVisits: boolean }) {
  const state = useDemoState();
  const metrics = [
    ...(liveInquiries ? [{ label: 'All new inquiries', title: 'All new inquiries', detail: 'Ready to follow up', count: counts?.byStatus?.New, href: 'inquiries?status=New' }] : []),
    { label: 'New volunteer / mentor inquiries', title: 'Volunteers & mentors', detail: 'New inquiries', count: liveInquiries ? counts?.volunteers : state.inquiries.filter(i => i.status === 'New' && i.type === 'volunteer/mentor').length, href: 'inquiries?type=volunteer%2Fmentor&status=New' },
    { label: 'New donor / funder inquiries', title: 'Donors & funders', detail: 'New inquiries', count: liveInquiries ? counts?.giving : state.inquiries.filter(i => i.status === 'New' && ['donor', 'funder'].includes(i.type)).length, href: 'inquiries?type=donor-funder&status=New' },
    { label: 'Overdue inquiries', title: 'Overdue inquiries', detail: 'Awaiting a response', count: liveInquiries ? counts?.overdue : state.inquiries.filter(i => isOverdue(i)).length, href: 'inquiries?overdue=true' },
    ...(!liveInquiries || canReadVisits ? [{
      label: 'Field entries pending review', title: 'Field review', detail: 'Pending entries', href: 'field-review?status=pending',
      count: liveInquiries ? undefined : state.fieldEntries.filter(e => e.syncStatus === 'synced' && e.reviewStatus === 'pending').length,
    }] : []),
  ];
  return <div className="admin-metrics" data-queue-count={metrics.length}>{metrics.map(metric =>
    <section className="admin-panel" key={metric.label}>
      <h2><a href={`#/admin/${metric.href}`} aria-label={metric.label}><span className="queue-label">{metric.title}</span><span className="queue-detail">{metric.detail}</span></a></h2>
      {!metric.href.startsWith('field-review') || !liveInquiries ? <p className="admin-count">{metric.count ?? <span className="queue-count-unavailable" aria-label="Count unavailable">—</span>}{!liveInquiries && <span> demo data</span>}</p> : null}
      {liveInquiries && metric.href.startsWith('field-review') && <PendingFieldCount />}
    </section>
  )}</div>;
}

export function Admin({ route }: { route: Route }) {
  // A destination renders with its menu already collapsed, before App focuses h1.
  const [navOpenKey, setNavOpenKey] = useState<string | null>(null);
  const navOpen = navOpenKey === route.key;
  useEffect(() => { setNavOpenKey(null); }, [route.key]);
  const sidebar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  async function signOut() {
    if (!confirmDraftSignOut()) return;
    setSigningOut(true);
    setSignOutError('');
    try { window.location.replace(await logout()); }
    catch (error) { setSignOutError(authMessage(error)); setSigningOut(false); }
  }
  const state = useDemoState();
  // Signed-in staff use their assigned role throughout the sample workflows.
  useLayoutEffect(() => {
    if (user && state.role !== user.role) updateDemo(old => ({ ...old, role: user.role }));
  }, [user, state.role]);

  // A session check can finish after the route change. Preserve any focus the
  // user has already moved, and wait for the role-specific workspace to mount.
  const signedInRole = user?.role;
  useEffect(() => {
    if (signedInRole === state.role && document.activeElement === document.body) focusAdminHeading();
  }, [signedInRole, state.role]);

  function showTool(slug: string): boolean {
    if (slug === 'numbers') return liveInquiries && user?.role === 'Admin';
    if (slug === 'startups') return user?.role === 'Admin' || user?.role === 'Editor';
    if (!user) return true;
    if (slug === 'employees' || (hostedEditor && slug === 'consent')) return user.role === 'Admin';
    if ((hostedEditor && slug === 'content') || (liveInquiries && slug === 'field-review')) return user.role !== 'Viewer';
    return true;
  }

  const task = route.query.get('task');
  useEffect(() => {
    if (route.path !== '/admin/employees' || user?.role !== 'Admin') return;
    const id = task === 'add' ? 'staff-username' : task === 'directory' ? 'staff-directory-search' : null;
    if (!id) return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(id) ?? document.getElementById('staff-enrollment-help');
      target?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [route.key, route.path, task, user?.role]);
  const section = route.path.split('/')[2] || 'home';
  const location = navigation.flatMap(group => group.links).find(([slug]) => slug === section)?.[1] || 'Staff workspace';

  useEffect(() => {
    if (!navOpen) return;
    function dismiss(event: PointerEvent | FocusEvent) {
      if (event.target instanceof Node && !sidebar.current?.contains(event.target)) setNavOpenKey(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setNavOpenKey(null);
      trigger.current?.focus();
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [navOpen]);

  // Related inquiries may fall outside these filters. Keep the original queue row
  // through that detail chain, then release it as soon as staff leave the chain.
  const [inboxPosition, setInboxPosition] = useState<InboxPosition | null>(null);
  useEffect(() => {
    setInboxPosition(previous => previous && /^\/admin\/inquiries\/[^/]+$/.test(route.path)
      && previous.query === route.query.toString() ? previous : null);
  }, [route.path, route.query]);

  let page;
  if (route.path === '/admin' && !user) page = <><Title>Staff area (demo)</Title><p>Explore sample inquiries, field reports and the website editor.</p><button onClick={() => navigate('/admin/home')}>Enter staff demo</button></>;
  else if (route.path === '/admin' || route.path === '/admin/home') page = <Welcome key={user?.id} canManageStaff={user?.role === 'Admin'} canReadVisits={user?.role === 'Admin' || user?.role === 'Editor'} />;
  else if (route.path === '/admin/inquiries') page = <Inquiries query={route.query} position={inboxPosition} onOpen={setInboxPosition} />;
  else if (/^\/admin\/inquiries\/[^/]+$/.test(route.path)) page = <InquiryDetail id={route.path.split('/')[3]} query={route.query} />;
  else if (route.path === '/admin/field-review') page = <FieldReview pendingOnly={route.query.get('status') === 'pending'} />;
  else if (route.path === '/admin/content') page = <Content />;
  else if (route.path === '/admin/startups' && user && showTool('startups')) page = <StartupsEditor />;
  else if (route.path === '/admin/consent') page = <Consent />;
  else if (route.path === '/admin/email') page = <Email />;
  else if (route.path === '/admin/employees') page = <Employees />;
  else if (route.path === '/admin/dashboard') page = <Dashboard />;
  else if (route.path === '/admin/numbers' && showTool('numbers')) page = <SiteNumberPublication />;
  else if (route.path === '/admin/settings' && task === 'account' && user) page = <>
    <a className="cta-link" href="#/admin/settings">Back to settings</a>
    <Title>My account</Title>
    <dl className="admin-panel">
      <dt>Display name</dt><dd>{user.displayName || user.username}</dd>
      <dt>Username</dt><dd>{user.username}</dd>
      <dt>Role</dt><dd>{staffRoleLabel[user.role]}</dd>
    </dl>
    <button type="button" className="button-secondary account-signout" onClick={signOut} disabled={signingOut}>Sign out of this account</button>
    {signOutError && <p role="alert">{signOutError}</p>}
  </>;
  else if (route.path === '/admin/settings' && task === 'brand' && !(hostedEditor && user?.role === 'Viewer')) page = <BrandPage />;
  else if (route.path === '/admin/settings') page = <Settings website={task === 'website'} user={user} />;
  else page = <><Title>Page not found</Title><p>Unknown staff route.</p><a href="#/admin/home">Return to staff home</a></>;
  return <div className={`admin-shell staff-workspace-shell ${section === 'content' ? 'admin-editor-shell' : ''}`}>
    <aside className="admin-sidebar" aria-label="Staff tools" ref={sidebar}>
      <div className="workspace-menu-bar">
        <button ref={trigger} className="admin-nav-toggle button-secondary" aria-expanded={navOpen}
          aria-controls="admin-nav-content" aria-describedby="workspace-location"
          onClick={() => setNavOpenKey(navOpen ? null : route.key)}>Staff navigation</button>
        <span id="workspace-location">{location}</span>
        {section !== 'settings' && <a className="workspace-settings-shortcut" href="#/admin/settings">Settings</a>}
      </div>
      <div id="admin-nav-content" className="admin-nav-content" data-open={navOpen}>
        <nav aria-label="Admin navigation">{navigation.map(group =>
          group.links.some(([slug]) => showTool(slug)) && <div className="workspace-group" key={group.label}>
            <p className="workspace-group-label">{group.label}</p>
            {group.links.filter(([slug]) => showTool(slug)).map(([slug, label]) => <a key={slug} href={`#/admin/${slug}`}
              aria-current={section === slug ? 'page' : undefined} onClick={() => {
                setNavOpenKey(null);
                if (route.key === `/admin/${slug}`) requestAnimationFrame(focusAdminHeading);
              }}>{label}</a>)}
          </div>
        )}</nav>
        {user && <div className="workspace-profile">
          <strong>{user.displayName || user.username}</strong>
          <span>{staffRoleLabel[user.role]}</span>
          <button type="button" className="button-secondary" disabled={signingOut} onClick={signOut}>Sign out</button>
          {signOutError && <p role="alert">{signOutError}</p>}
        </div>}
        {!user && <details className="workspace-demo-controls" open>
          <summary>Demo controls</summary>
          <Control label="View as"><select value={state.role} onChange={e => updateDemo(old => ({ ...old, role: e.target.value as DemoRole }))}>
            {roles.map(role => <option key={role} value={role}>{staffRoleLabel[role]}</option>)}
          </select></Control>
          <p>Illustration only — not access control.</p><p role="status">Viewing as {staffRoleLabel[state.role]} (demo).</p>
        </details>}
      </div>
    </aside>
    <div className="admin-workspace">
      <div key={`${route.key}-${state.role}`}>{page}</div>
    </div>
  </div>;
}
