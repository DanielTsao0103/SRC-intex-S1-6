import { useEffect, useRef, useState } from 'react';
import { Layout } from './Layout';
import { navigate, useRoute } from './router';
import { Home, About, WorkWithUs, Volunteer, StaticPage } from '../routes/public/Pages';
import { Inquiry, InquiryDone, type InquiryReceipt } from '../routes/public/Inquiry';
import { Admin } from '../routes/admin';
import { addInquiry, resetDemoState, useDemoState } from '../demo/state';
import { readDemoSubmission } from './demoBridge';
import { FieldApp } from '../routes/field';
export function App() {
  const route = useRoute();
  const demo = useDemoState();
  const [resetVersion, setResetVersion] = useState<number>(0);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);
  const [resetNotice, setResetNotice] = useState<string>('');
  const previousView = useRef({ key: route.key, resetVersion });
  useEffect(() => {
    const heading = document.querySelector<HTMLHeadingElement>('main h1');
    document.title = `${heading?.textContent || 'Page'} | SRCA prototype`;
    // Compare actual transitions so StrictMode's initial effect replay also leaves focus alone.
    if (previousView.current.key !== route.key || previousView.current.resetVersion !== resetVersion) {
      heading?.focus({ preventScroll: true });
      // The admin menu is collapsed in this render. Root scroll-padding reserves
      // the measured banner; instant scrolling also respects reduced motion.
      if (route.path.startsWith('/admin')) heading?.scrollIntoView({ block: 'start', behavior: 'instant' });
      else window.scrollTo(0, 0);
    }
    previousView.current = { key: route.key, resetVersion };
  }, [route.key, resetVersion]);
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
  const content = route.path === '/' ? <Home headline={demo.content.published} /> : route.path === '/about' ? <About /> :
    route.path === '/work-with-us' ? <WorkWithUs /> : route.path === '/volunteer' ? <Volunteer /> :
    route.path === '/inquiry' ? <Inquiry key={`${route.key}-${resetVersion}`} initialType={route.query.get('type') || ''} source={route.source} onSubmit={value => { const submission = readDemoSubmission(value); if (submission) addInquiry(submission); setReceipt(value); navigate('/inquiry/done'); }} /> :
    route.path === '/inquiry/done' ? <InquiryDone receipt={receipt} /> : (route.path === '/admin' || route.path.startsWith('/admin/')) ? <Admin key={resetVersion} route={route} /> :
    route.path === '/mentorship' && demo.mentorship ? <><h1 tabIndex={-1}>Mentorship</h1><p className="status-badge">Proposed hub · concept</p><p>Enabled in this demo only. Enrollment, matching and program delivery are not implemented. No training or jobs are promised.</p></> :
    (route.path === '/field' || route.path.startsWith('/field/')) ? <FieldApp key={resetVersion} path={route.path} /> : <StaticPage path={route.path} />;
  return <Layout path={route.path} onReset={reset}><p className="reset-notice" role="status">{resetNotice}</p>{content}</Layout>;
}
