import { useEffect, useState } from 'react';
import { roles, type DemoRole } from '../../fixtures/admin';
import { isOverdue, updateDemo, useDemoState } from '../../demo/state';
import { navigate, type Route } from '../../app/router';
import { Inquiries, InquiryDetail } from './Inquiries';
import { FieldReview } from './FieldReview';
import { Consent, Content, Dashboard, Email, Employees, Settings } from './Tools';
import { Control, Title } from './shared';
import './admin.css';
const links = [['home', 'Home'], ['inquiries', 'Inquiries (Forms)'], ['field-review', 'Field review'], ['content', 'Content (front-end edit)'], ['consent', 'Image consent'], ['email', 'Email'], ['employees', 'Employees & roles'], ['dashboard', 'Dashboard (KPI concept)'], ['settings', 'Settings']];
function Welcome() {
  const state = useDemoState();
  const metrics = [
    { label: 'New volunteer / mentor inquiries', count: state.inquiries.filter(i => i.status === 'New' && i.type === 'volunteer/mentor').length, href: 'inquiries?type=volunteer%2Fmentor&status=New' },
    { label: 'New donor / funder inquiries', count: state.inquiries.filter(i => i.status === 'New' && ['donor', 'funder'].includes(i.type)).length, href: 'inquiries?type=donor-funder&status=New' },
    { label: 'Overdue inquiries', count: state.inquiries.filter(i => isOverdue(i)).length, href: 'inquiries?overdue=true' },
    { label: 'Field entries pending review', count: state.fieldEntries.filter(e => e.syncStatus === 'synced' && e.reviewStatus === 'pending').length, href: 'field-review?status=pending' },
  ];
  return <><Title>Welcome to the staff demo</Title><p>The sketch's “just logged in” view is simulated. These meaningful metrics are computed from this session's in-memory data, not a database.</p><div className="admin-metrics">{metrics.map(metric => <section className="admin-panel" key={metric.label}><h2>{metric.label}</h2><p className="admin-count">{metric.count} <span>demo data</span></p><a className="cta-link" aria-label={`Take me there: ${metric.label}`} href={`#/admin/${metric.href}`}>Take me there</a></section>)}</div><p>Public demo inquiries and staff changes update these counts. Reset demo restores synthetic fixtures.</p></>;
}
export function Admin({ route }: { route: Route }) {
  // A destination renders with its menu already collapsed, before App focuses h1.
  const [navOpenKey, setNavOpenKey] = useState<string | null>(null);
  const navOpen = navOpenKey === route.key;
  useEffect(() => { setNavOpenKey(null); }, [route.key]);
  const state = useDemoState();
  let page;
  if (route.path === '/admin') page = <><Title>Staff area (demo)</Title><p>Explore synthetic staff workflows. No login occurs. Real login, MFA and server-side role checks are production work (ADM01, IS403-02).</p><button onClick={() => navigate('/admin/home')}>Enter staff demo</button></>;
  else if (route.path === '/admin/home') page = <Welcome />;
  else if (route.path === '/admin/inquiries') page = <Inquiries query={route.query} />;
  else if (/^\/admin\/inquiries\/[^/]+$/.test(route.path)) page = <InquiryDetail id={route.path.split('/')[3]} />;
  else if (route.path === '/admin/field-review') page = <FieldReview pendingOnly={route.query.get('status') === 'pending'} />;
  else if (route.path === '/admin/content') page = <Content />;
  else if (route.path === '/admin/consent') page = <Consent />;
  else if (route.path === '/admin/email') page = <Email />;
  else if (route.path === '/admin/employees') page = <Employees />;
  else if (route.path === '/admin/dashboard') page = <Dashboard />;
  else if (route.path === '/admin/settings') page = <Settings />;
  else page = <><Title>Page not found</Title><p>Unknown staff route.</p><a href="#/admin/home">Return to staff home</a></>;
  return <div className="admin-shell"><aside className="admin-sidebar" aria-label="Staff tools"><p className="eyebrow">Staff workspace · demo</p><button className="admin-nav-toggle button-secondary" aria-expanded={navOpen} aria-controls="admin-nav-content" onClick={() => setNavOpenKey(navOpen ? null : route.key)}>Staff navigation</button><div id="admin-nav-content" className="admin-nav-content" data-open={navOpen}><nav aria-label="Admin navigation">{links.map(([slug, label]) => <a key={slug} href={`#/admin/${slug}`} onClick={() => {
      setNavOpenKey(null);
      // A same-destination link has no route transition to trigger App's focus effect.
      if (route.key === `/admin/${slug}`) requestAnimationFrame(() => {
        const heading = document.querySelector<HTMLHeadingElement>('main h1');
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    }} aria-current={route.path === `/admin/${slug}` || (slug === 'inquiries' && route.path.startsWith('/admin/inquiries/')) ? 'page' : undefined}>{label}</a>)}</nav>
    <Control label="View as"><select value={state.role} onChange={e => updateDemo(old => ({ ...old, role: e.target.value as DemoRole }))}>{roles.map(role => <option key={role}>{role}</option>)}</select></Control>
    <p>Illustration only — not access control. Production enforces roles on the server.</p><p role="status">Viewing as {state.role} (demo).</p><p>Reviewer needs clarification (D005); it is not a role here.</p>
  </div></aside><div className="admin-workspace"><p className="admin-simulation">SIMULATED · Nothing is sent, durably saved or secured. Use fictional data only.</p><div key={`${route.key}-${state.role}`}>{page}</div></div></div>;
}
