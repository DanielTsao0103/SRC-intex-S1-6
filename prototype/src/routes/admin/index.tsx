import { KpiOverview } from './KpiDashboard';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { roles, type DemoRole } from '../../fixtures/admin';
import { isOverdue, updateDemo, useDemoState } from '../../demo/state';
import { navigate, type Route } from '../../app/router';
import { Inquiries, InquiryDetail } from './Inquiries';
import { FieldReview } from './FieldReview';
import { Consent, Content, Dashboard, Email, Employees, Settings } from './Tools';
import { Control, Title } from './shared';
import './admin.css';
import './workspace.css';
import { currentUser, subscribeAuth } from '../../data/authApi';
import { focusAdminHeading } from '../../app/focusAdminHeading';
const navigation = [
  { label: 'Daily work', links: [['home', 'Home'], ['inquiries', 'Inquiries (Forms)'], ['field-review', 'Field review']] },
  { label: 'Publishing', links: [['content', 'Website editor'], ['consent', 'Image consent'], ['email', 'Email']] },
  { label: 'Administration', links: [['employees', 'Employees & roles'], ['dashboard', 'KPI dashboard'], ['settings', 'Settings']] },
];

function Welcome({ canManageStaff }: { canManageStaff: boolean }) {
  const state = useDemoState();
  const metrics = [
    { label: 'New volunteer / mentor inquiries', count: state.inquiries.filter(i => i.status === 'New' && i.type === 'volunteer/mentor').length, href: 'inquiries?type=volunteer%2Fmentor&status=New' },
    { label: 'New donor / funder inquiries', count: state.inquiries.filter(i => i.status === 'New' && ['donor', 'funder'].includes(i.type)).length, href: 'inquiries?type=donor-funder&status=New' },
    { label: 'Overdue inquiries', count: state.inquiries.filter(i => isOverdue(i)).length, href: 'inquiries?overdue=true' },
    { label: 'Field entries pending review', count: state.fieldEntries.filter(e => e.syncStatus === 'synced' && e.reviewStatus === 'pending').length, href: 'field-review?status=pending' },
  ];
  return <>
    <Title>Staff overview</Title>
    <nav className="workspace-actions" aria-label="Staff shortcuts">
      <a className="pill pill-dark" href="#/admin/inquiries">Open inbox</a>
      {canManageStaff && <a className="button-secondary" href="#/admin/employees">Add staff member</a>}
      <a className="cta-link" href="#/admin/content">Open website editor</a>
    </nav>
    <h2>Needs your attention</h2>
    <p>These counts use this session’s sample inquiries and field entries.</p>
    <div className="admin-metrics">{metrics.map(metric =>
      <section className="admin-panel" key={metric.label}>
        <h2>{metric.label}</h2>
        <p className="admin-count">{metric.count} <span>demo data</span></p>
        <a className="cta-link" aria-label={`Take me there: ${metric.label}`} href={`#/admin/${metric.href}`}>Take me there</a>
      </section>
    )}</div>
    <KpiOverview />
  </>;
}
export function Admin({ route }: { route: Route }) {
  // A destination renders with its menu already collapsed, before App focuses h1.
  const [navOpenKey, setNavOpenKey] = useState<string | null>(null);
  const navOpen = navOpenKey === route.key;
  useEffect(() => { setNavOpenKey(null); }, [route.key]);
  const sidebar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const state = useDemoState();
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

  let page;
  if (route.path === '/admin' && !user) page = <><Title>Staff area (demo)</Title><p>Explore sample inquiries, field reports and the website editor.</p><button onClick={() => navigate('/admin/home')}>Enter staff demo</button></>;
  else if (route.path === '/admin' || route.path === '/admin/home') page = <Welcome canManageStaff={user?.role === 'Admin'} />;
  else if (route.path === '/admin/inquiries') page = <Inquiries query={route.query} />;
  else if (/^\/admin\/inquiries\/[^/]+$/.test(route.path)) page = <InquiryDetail id={route.path.split('/')[3]} query={route.query} />;
  else if (route.path === '/admin/field-review') page = <FieldReview pendingOnly={route.query.get('status') === 'pending'} />;
  else if (route.path === '/admin/content') page = <Content />;
  else if (route.path === '/admin/consent') page = <Consent />;
  else if (route.path === '/admin/email') page = <Email />;
  else if (route.path === '/admin/employees') page = <Employees />;
  else if (route.path === '/admin/dashboard') page = <Dashboard />;
  else if (route.path === '/admin/settings') page = <Settings />;
  else page = <><Title>Page not found</Title><p>Unknown staff route.</p><a href="#/admin/home">Return to staff home</a></>;
  return <div className={`admin-shell staff-workspace-shell ${section === 'content' ? 'admin-editor-shell' : ''}`}>
    <aside className="admin-sidebar" aria-label="Staff tools" ref={sidebar}>
      <div className="workspace-menu-bar">
        <button ref={trigger} className="admin-nav-toggle button-secondary" aria-expanded={navOpen}
          aria-controls="admin-nav-content" aria-describedby="workspace-location"
          onClick={() => setNavOpenKey(navOpen ? null : route.key)}>Staff navigation</button>
        <span id="workspace-location">{location}</span>
      </div>
      <div id="admin-nav-content" className="admin-nav-content" data-open={navOpen}>
        <nav aria-label="Admin navigation">{navigation.map(group =>
          <div className="workspace-group" key={group.label}>
            <p className="workspace-group-label">{group.label}</p>
            {group.links.map(([slug, label]) => <a key={slug} href={`#/admin/${slug}`}
              aria-current={section === slug ? 'page' : undefined} onClick={() => {
                setNavOpenKey(null);
                if (route.key === `/admin/${slug}`) requestAnimationFrame(focusAdminHeading);
              }}>{label}</a>)}
          </div>
        )}</nav>
        {user && <div className="workspace-profile">
          <strong>{user.displayName || user.username}</strong>
          <span>{user.role}</span><a href="#/login">My account</a>
        </div>}
        <details className="workspace-demo-controls" open={user ? undefined : true}>
          <summary>Demo controls</summary>
          <Control label="View as"><select value={state.role} onChange={e => updateDemo(old => ({ ...old, role: e.target.value as DemoRole }))}>
            {roles.map(role => <option key={role}>{role}</option>)}
          </select></Control>
          <p>Illustration only — not access control.</p><p role="status">Viewing as {state.role} (demo).</p>
        </details>
      </div>
    </aside>
    <div className="admin-workspace">
      <div key={`${route.key}-${state.role}`}>{page}</div>
    </div>
  </div>;
}
