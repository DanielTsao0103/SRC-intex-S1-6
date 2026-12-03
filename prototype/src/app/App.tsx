import { hostedEditor, usePublication } from '../editor/hosted';
import { RenderEditorPage } from '../editor/registry';
import { Mentorship } from '../routes/public/Journeys';
import { useEffect, useRef, useState } from 'react';
import { Layout } from './Layout';
import { navigate, useRoute } from './router';
import { Home, About, WorkWithUs, Volunteer, StaticPage } from '../routes/public/Pages';
import { Inquiry, InquiryDone, type InquiryReceipt } from '../routes/public/Inquiry';
import { Admin } from '../routes/admin';
import { StaffGate } from '../routes/admin/StaffGate';
import { addInquiry, resetDemoState, useDemoState } from '../demo/state';
import { liveInquiries } from '../data/inquiryApi';
import { FieldApp } from '../routes/field';
import { focusAdminHeading } from './focusAdminHeading';
export function App() {
  const route = useRoute();
  const publication = usePublication(route.path);
  const demo = useDemoState();
  const [resetVersion, setResetVersion] = useState<number>(0);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);
  const [resetNotice, setResetNotice] = useState<string>('');
  const previousView = useRef({ key: route.key, resetVersion });
  useEffect(() => {
    if (publication.loading) return;
    const heading = document.querySelector<HTMLHeadingElement>('main h1');
    document.title = `${heading?.textContent || 'Page'} | SR&C prototype`;
    // Compare actual transitions so StrictMode's initial effect replay also leaves focus alone.
    if (previousView.current.key !== route.key || previousView.current.resetVersion !== resetVersion) {
      // The admin menu is already collapsed in the destination render.
      if (route.path.startsWith('/admin')) focusAdminHeading();
      else { heading?.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    }
    previousView.current = { key: route.key, resetVersion };
  }, [route.key, resetVersion, publication.loading]);
  const resetNavigation = useRef(false);
  useEffect(() => {
    if (resetNavigation.current) resetNavigation.current = false;
    else setResetNotice('');
  }, [route.key]);
  function reset(): void {
    resetDemoState(); setReceipt(null); setResetVersion(value => value + 1); setResetNotice('Demo reset. All sample inputs and confirmation cleared.');
    // Strip any prefill as well as typed values so reset really means pristine.
    if (route.path.startsWith('/inquiry') && route.key !== '/inquiry') { resetNavigation.current = true; navigate('/inquiry'); }
  }
  const activePage=hostedEditor ? publication.active : Object.values(demo.editor).find(p=>p.publishedRevision>0&&(p.published.meta?.slug===route.path||p.aliases?.includes(route.path)));
  const knownOriginal=['/','/about','/work-with-us','/volunteer','/pillars/education','/pillars/basic-needs','/pillars/job-creation','/businesses','/university-project-board','/impact','/solomon-islands','/mission-video','/privacy','/contact'].includes(route.path);
  const content = publication.loading ? <p role="status">Loading page…</p> :
    publication.failed ? <p role="alert">The website could not load this page. Please refresh to try again.</p> :
    activePage ? (activePage.published.meta?.archived?<><h1 tabIndex={-1}>Page unavailable</h1><p>This page is currently archived.</p><a href="#/">Return home</a></>:<RenderEditorPage id={activePage.id} document={activePage.published}/>) : knownOriginal ? <StaticPage path="/missing"/> : route.path === '/' ? <Home headline={demo.content.published} /> : route.path === '/about' ? <About /> :
    route.path === '/work-with-us' ? <WorkWithUs /> : route.path === '/volunteer' ? <Volunteer /> :
    route.path === '/inquiry' ? <Inquiry key={`${route.key}-${resetVersion}`} initialType={route.query.get('type') || ''} source={route.source} onSubmit={(value, created) => { if (!liveInquiries) addInquiry(value);
      setReceipt({ type: value.type, source: value.source, created });
      navigate('/inquiry/done');
      if (created) window.history.replaceState({ inquiryReference: created.id }, ''); }} /> :
    route.path === '/inquiry/done' ? <InquiryDone receipt={receipt} /> : (route.path === '/admin' || route.path.startsWith('/admin/')) ? <StaffGate><Admin key={resetVersion} route={route} /></StaffGate> :
    route.path === '/login' ? <StaffGate /> :
    route.path === '/mentorship' && demo.mentorship ? <Mentorship /> :
    (route.path === '/field' || route.path.startsWith('/field/')) ? <FieldApp key={resetVersion} path={route.path} /> : <StaticPage path={route.path} />;
  return <Layout path={route.path} hiddenPages={publication.hidden} publishedSite={publication.site} destinations={publication.destinations} onReset={reset}><p className="reset-notice" role="status">{resetNotice}</p>{content}</Layout>;
}
