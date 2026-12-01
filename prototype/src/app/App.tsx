import { useEffect, useRef, useState } from 'react';
import { Layout } from './Layout';
import { navigate, useRoute } from './router';
import { Home, About, WorkWithUs, Volunteer, StaticPage } from '../routes/public/Pages';
import { Inquiry, InquiryDone, type InquiryReceipt } from '../routes/public/Inquiry';
import { AdminPlaceholder } from '../routes/admin';
import { FieldPlaceholder } from '../routes/field';
export function App() {
  const route = useRoute();
  const [resetVersion, setResetVersion] = useState<number>(0);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);
  const [resetNotice, setResetNotice] = useState<string>('');
  const previousView = useRef({ key: route.key, resetVersion });
  useEffect(() => {
    const heading = document.querySelector<HTMLHeadingElement>('main h1');
    document.title = `${heading?.textContent || 'Page'} | SRCA prototype`;
    // Compare actual transitions so StrictMode's initial effect replay also leaves focus alone.
    if (previousView.current.key !== route.key || previousView.current.resetVersion !== resetVersion) {
      heading?.focus(); window.scrollTo(0, 0);
    }
    previousView.current = { key: route.key, resetVersion };
  }, [route.key, resetVersion]);
  useEffect(() => { setResetNotice(''); }, [route.key]);
  function reset(): void {
    setReceipt(null); setResetVersion(value => value + 1); setResetNotice('Demo reset. All sample inputs and confirmation cleared.');
    // Strip any prefill as well as typed values so reset really means pristine.
    if (route.path.startsWith('/inquiry')) navigate('/inquiry');
  }
  const content = route.path === '/' ? <Home /> : route.path === '/about' ? <About /> :
    route.path === '/work-with-us' ? <WorkWithUs /> : route.path === '/volunteer' ? <Volunteer /> :
    route.path === '/inquiry' ? <Inquiry key={`${route.key}-${resetVersion}`} initialType={route.query.get('type') || ''} source={route.source} onSubmit={value => { setReceipt(value); navigate('/inquiry/done'); }} /> :
    route.path === '/inquiry/done' ? <InquiryDone receipt={receipt} /> : route.path === '/admin' ? <AdminPlaceholder /> :
    route.path === '/field' ? <FieldPlaceholder /> : <StaticPage path={route.path} />;
  return <Layout path={route.path} onReset={reset}><p className="reset-notice" role="status">{resetNotice}</p>{content}</Layout>;
}
