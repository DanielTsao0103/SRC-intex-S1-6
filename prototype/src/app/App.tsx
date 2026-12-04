import { ImageLibraryProvider } from '../editor/ImageLibrary';
import { hostedEditor, usePublication } from '../editor/hosted';
import {FieldRedirect} from '../field/FieldRedirect';

import { RenderEditorPage } from '../editor/registry';
import { ZeffyDonation } from '../components/ZeffyDonation';
import { giving } from '../config/donations';
import { Mentorship } from '../routes/public/Journeys';
import { useEffect, useRef, useState } from 'react';
import { Layout } from './Layout';
import { navigate, useRoute } from './router';
import { PublicPageNotice, StaticPage } from '../routes/public/Pages';
import { EmailPreferences, SourceEvidence } from '../routes/public/MailLinks';
import { Partnership } from '../routes/public/Partnership';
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
  const donationOpen = !!giving && route.path === '/work-with-us' && route.query.get('donate') === '1';
  const demo = useDemoState();
  // Use the same publication for the page content and its surrounding layout.
  const page = hostedEditor ? publication.active : Object.values(demo.editor).find(item =>
    item.publishedRevision > 0 && (item.published.meta?.slug === route.path || item.aliases?.includes(route.path)));
  // One header for every page: whatever was published on Home.
  const sharedHeader = hostedEditor
    ? (publication.homeHeader !== undefined ? publication.homeHeader ?? undefined : page?.id === 'home' ? page.published.header : undefined)
    : demo.editor.home?.published.header;
  const [resetVersion, setResetVersion] = useState<number>(0);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);
  const [resetNotice, setResetNotice] = useState<string>('');
  const previousView = useRef({ key: route.key, resetVersion, failed: false });
  useEffect(() => {
    if (publication.loading) return;
    const heading = document.querySelector<HTMLHeadingElement>('main h1');
    document.title = `${heading?.textContent || 'Page'} | SR&C prototype`;
    // Compare actual transitions so StrictMode's initial effect replay also leaves focus alone.
    const previous = previousView.current;
    // An in-place retry replaces the focused button without changing the URL.
    if (publication.failed || previous.failed || previous.key !== route.key || previous.resetVersion !== resetVersion) {
      // The admin menu is already collapsed in the destination render.
      if (route.path.startsWith('/admin')) focusAdminHeading();
      else { heading?.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    }
    previousView.current = { key: route.key, resetVersion, failed: publication.failed };
  }, [route.key, resetVersion, publication.loading, publication.failed, page?.published]);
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
  function renderRoute() {
    const { path } = route;
    if (path === '/email-preferences') return <EmailPreferences key={route.key} token={route.query.get('token') ?? ''} />;
    if (path === '/impact' && route.query.has('source')) return <SourceEvidence key={route.key} source={route.query.get('source') ?? ''} />;
    if (path === '/inquiry/partnership') return <Partnership key={route.key} token={route.query.get('key') ?? ''} />;
    if (publication.loading) return <p className="public-notice" role="status">Loading page…</p>;
    if (publication.failed) return <PublicPageNotice title="Page could not load">
      <button type="button" className="pill pill-dark" onClick={publication.retry}>Try again</button>
    </PublicPageNotice>;

    // Only an active publication may render an editable template. A missing
    // or withdrawn document must never fall through to a static copy.
    if (page?.published.meta?.archived) return <PublicPageNotice title="Page unavailable" />;
    // Only the published donor page can open checkout. Editor previews stay inert.
    if (page?.id === 'donor' && giving && donationOpen) {
      return <ZeffyDonation config={giving} />;
    }
    if (page) return <RenderEditorPage id={page.id} document={page.published} />;

    if (path === '/inquiry') return <Inquiry key={`${route.key}-${resetVersion}`}
      initialType={route.query.get('type') || ''} source={route.source} onSubmit={(value, created) => {
        if (!liveInquiries) addInquiry(value);
        // Keep the optional giving prompt tied to this receipt without storing donor details in history.
        setReceipt({ type: value.type, source: value.source, individual: value.individual, reported: value.range === 'receipt', reference: created?.id });
        navigate('/inquiry/done');
        if (created) window.history.replaceState({ inquiryReference: created.id }, '');
      }} />;
    if (path === '/inquiry/done') return <InquiryDone receipt={receipt} />;
    if (path === '/admin' || path.startsWith('/admin/')) {
      return <StaffGate><Admin key={resetVersion} route={route} /></StaffGate>;
    }
    if (path === '/login') return <StaffGate />;
    if (path === '/mentorship') return demo.mentorship ? <Mentorship /> : <StaticPage path={path} />;
    if (path === '/field' || path.startsWith('/field/')) return import.meta.env.VITE_REQUIRE_STAFF_LOGIN === 'false' ? <FieldApp key={resetVersion} path={path} /> : <FieldRedirect path={path}/>;
    return <PublicPageNotice title="Page not found" />;
  }

  return <ImageLibraryProvider uploads={publication.uploads}><Layout path={route.path} hiddenPages={publication.hidden} publishedSite={publication.site}
    pageHeader={sharedHeader} publishedTemplate={page?.published.template} destinations={publication.destinations} onReset={reset}>
    <p className="reset-notice" role="status">{resetNotice}</p>
    {renderRoute()}
  </Layout></ImageLibraryProvider>;
}
