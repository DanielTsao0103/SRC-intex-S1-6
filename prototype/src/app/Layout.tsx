import { SocialLinks } from '../components/SocialPresence';
import { InquiryPrivacyLink } from '../components/InquiryPrivacyLink';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { StaffGate } from '../routes/admin/StaffGate';
import { DemoBanner } from './DemoBanner';
import { useDemoState } from '../demo/state';
import { safeHref, type SiteSettings } from '../editor/model';
import { hostedEditor } from '../editor/hosted';
import { liveInquiries } from '../data/inquiryApi';

const workPillars = [
  { label: 'Education', href: '#/pillars/education', image: 'education-kids', position: 'center 30%', line: 'School fees, uniforms and books from nursery to Form 7.' },
  { label: 'Basic human needs', href: '#/pillars/basic-needs', image: 'water-tank-workers', position: 'center 76%', line: 'Clean water, safe homes and food support.' },
  { label: 'Job creation', href: '#/pillars/job-creation', image: 'field-officers', position: 'center 26%', line: 'Local jobs, and new SR&C-owned businesses.' }
] as const;
export function Layout({ path, onReset, children, preview=false, hiddenPages=[], publishedSite, destinations }: { publishedSite?: SiteSettings | null; destinations?: string[]; hiddenPages?: string[]; path: string; onReset: () => void; children: ReactNode; preview?: boolean }) {
  const state = useDemoState();
  const settings = preview ? state.site.draft : publishedSite ?? state.site.published;
  const isPublic = !/^\/(admin|field)(\/|$)/.test(path);
  const liveInquiryPage = liveInquiries && (/^\/inquiry(\/|$)/.test(path) || ['/work-with-us', '/privacy'].includes(path));
  // External resources and inquiry forms are destinations, not editable page records.
  // Resolve editable pages from their published address so drafts never expose navigation.
  function visibleLink(href: string): boolean {
    if (!safeHref(href)) return false;
    if (/^https:\/\//i.test(href)) return true;
    const target = href.slice(1).split('?')[0];
    if (destinations) {
      if (href === '#/our-work') return workPillars.some(pillar => destinations.includes(pillar.href.slice(1)));
      return target === '/inquiry' || destinations.includes(target);
    }
    if (target === '/inquiry' || target === '/mentorship' || target === '/our-work') return true;
    const entries = Object.values(state.editor);
    const published = entries.find(page => (page.published.meta?.slug === target || page.aliases?.includes(target)) && page.publishedRevision > 0);
    if(preview && entries.some(page=>page.draft.meta?.slug===target&&!page.draft.meta.archived))return true;
    if (published) return !hiddenPages.includes(published.id) && !published.published.meta?.archived;
    if (entries.some(page => page.draft.meta?.slug === target || page.published.meta?.slug === target)) return false;
    return false;
  }
  const customButton = publishedSite && (settings.actionHref !== '#/work-with-us' || settings.actionLabel !== 'Get involved');
  const buttonHref = customButton ? settings.actionHref : '#/work-with-us';
  const headerMenu = customButton
    ? [...settings.navigation.filter(link => link.href !== buttonHref), { label: settings.actionLabel, href: buttonHref }]
    : settings.navigation;
  const mainLinks = isPublic ? headerMenu.filter(link => visibleLink(link.href)) : [];
  const bottomLinks = isPublic ? settings.footerLinks.filter(link => visibleLink(link.href)) : [];
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const accountLabel = hasProfile ? 'My profile' : 'Log in';
  function openAccount() {
    if (preview) return;
    setMenuOpen(false);
    setAccountOpen(true);
  }
  const [workOpen, setWorkOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const workOpener = useRef<HTMLButtonElement>(null);
  function openWork(opener: HTMLButtonElement) {
    workOpener.current = opener;
    setMenuOpen(false);
    setWorkOpen(true);
  }
  useEffect(() => { setMenuOpen(false); setWorkOpen(false); setAccountOpen(false); }, [path]);
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!workOpen || !panel) return;
    const opener = workOpener.current;
    const body = panel.ownerDocument.body;
    const previous = body.style.overflow;
    body.style.overflow = 'hidden';
    panel.showModal();
    return () => {
      panel.close();
      body.style.overflow = previous;
      // On narrow screens the opener is inside the now-collapsed navigation.
      const target = opener?.getClientRects().length ? opener : headerRef.current?.querySelector<HTMLButtonElement>('.menu-toggle');
      target?.focus({ preventScroll: true });
    };
  }, [workOpen]);
  const measureRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  const forceCompact = mainLinks.length > 7 || mainLinks.reduce((count, link) => count + link.label.length, 0) > 75 || settings.brand.length > 18;
  // Measure real fonts and labels in the preview's own document, rather than guessing by character count.
  useLayoutEffect(() => {
    const header = headerRef.current;
    const measure = measureRef.current;
    if (!header || !measure) return;
    const view = header.ownerDocument.defaultView;
    let active = true;
    const update = () => {
      if (!active || !header.clientWidth || !measure.scrollWidth) return;
      const needsCompact = measure.scrollWidth + 42 > header.clientWidth;
      setCompact(needsCompact);
      if (!needsCompact && !forceCompact && (view?.innerWidth ?? 0) > 809) setMenuOpen(false);
    };
    const observer = view?.ResizeObserver ? new view.ResizeObserver(update) : null;
    observer?.observe(header);
    observer?.observe(measure);
    view?.addEventListener('resize', update);
    header.ownerDocument.fonts?.ready.then(update);
    update();
    return () => { active = false; observer?.disconnect(); view?.removeEventListener('resize', update); };
  }, [isPublic, settings, forceCompact, mainLinks.map(link => link.label + link.href).join('|')]);
  useLayoutEffect(() => {
    const header = headerRef.current;
    const nav = header?.querySelector<HTMLElement>('#public-navigation');
    const view = header?.ownerDocument.defaultView;
    if (!menuOpen || !header || !nav || !view) return;
    const fitMenu = () => nav.style.setProperty('--menu-available-height', `${Math.max(44, view.innerHeight - nav.getBoundingClientRect().top - 16)}px`);
    const observer = view.ResizeObserver ? new view.ResizeObserver(fitMenu) : null;
    observer?.observe(header);
    view.addEventListener('resize', fitMenu);
    view.addEventListener('scroll', fitMenu, { passive: true });
    fitMenu();
    return () => { observer?.disconnect(); view.removeEventListener('resize', fitMenu); view.removeEventListener('scroll', fitMenu); };
  }, [menuOpen]);
  const hostedStaff = hostedEditor && liveInquiries;
  if (path === '/admin' || path.startsWith('/admin/')) return <div
    className={`workspace-site staff-site ${path === '/admin/content' ? 'editor-tab-shell' : ''}`}
    data-hosted={hostedStaff || undefined}>
    <a className="skip-link" href="#main" onClick={event=>{event.preventDefault();(document.querySelector<HTMLElement>('.staff-site main h1') ?? document.getElementById('main'))?.focus();}}>Skip to main content</a>
    {!hostedStaff && <DemoBanner onReset={onReset} staff editor={path === '/admin/content'} />}
    <header className="staff-header">
      <a className="logo" href="#/admin/home">SR&amp;C <span>Workspace</span></a>
      <nav aria-label="Workspace shortcuts"><a href="#/">View website ↗</a><a href="./field/">Field app</a></nav>
    </header>
    <main id="main" tabIndex={-1}>{children}</main><footer className="staff-footer">SR&amp;C staff workspace</footer>
  </div>;
  if (path === '/field' || path.startsWith('/field/')) return <div className="workspace-site field-site">
    <a className="skip-link" href="#main" onClick={event=>{event.preventDefault();document.getElementById('main')?.focus();}}>Skip to main content</a>
    <DemoBanner onReset={onReset}/><header className="field-site-header"><a href="#/field" className="logo">SR&amp;C <span>Field notes</span></a><nav aria-label="Field workspace shortcuts"><a href="#/admin/field-review">Staff review</a><a href="#/">View website <span aria-hidden="true">↗</span></a></nav></header>
    <main id="main" tabIndex={-1}>{children}</main><footer className="field-site-footer">SR&amp;C field workspace · Local simulation · No device storage or server sync</footer>
  </div>;
  const template=Object.values(state.editor).find(p=>(preview?p.draft:p.published).meta?.slug===path)?.draft.template;
  return <div onClickCapture={preview?event=>{if((event.target as HTMLElement).closest('a'))event.preventDefault();}:undefined} className={`public-site ${path === '/' || template==='home' ? 'public-home' : ['/work-with-us', '/volunteer'].includes(path)||['donor','volunteer'].includes(template||'') ? 'public-journey' : 'public-inner'} page-${path === '/' ? 'home' : path.replace(/^\/+/, '').replace(/[^a-z0-9]+/gi, '-')}`}>
    <a className="skip-link" href="#main" onClick={(event) => {
      event.preventDefault(); document.getElementById('main')?.focus();
    }}>Skip to main content</a>
    {!preview && !hostedEditor && !liveInquiryPage && <DemoBanner onReset={onReset} login={path === '/login'} />}
    <header ref={headerRef} onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setMenuOpen(false); }} className="site-header" data-compact-menu={compact || forceCompact ? true : undefined} onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        event.currentTarget.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();
      }
    }}>
      <a className="logo" href="#/" title="Home"><span className="brand-symbol" aria-hidden="true" /><span className="brand-label">{settings.brand}</span></a>
      {path !== '/login' && <button type="button" className="account-open" aria-haspopup="dialog" onClick={openAccount}>{accountLabel}</button>}
      <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="public-navigation" onClick={() => setMenuOpen(open => !open)}>{menuOpen ? 'Close' : 'Menu'} <span aria-hidden="true">{menuOpen ? '−' : '+'}</span></button>
      <nav id="public-navigation" className={menuOpen ? 'nav-open' : ''} aria-label="Main navigation">{mainLinks.map(({href, label}, index) => href === '#/our-work' ? <button key={`${href}-${index}`} type="button" className="nav-work-button" aria-haspopup="dialog" aria-expanded={workOpen} aria-controls={workOpen ? "work-panel" : undefined} onClick={event => openWork(event.currentTarget)}>{label} <span aria-hidden="true">{workOpen ? '\u2191' : '\u2193'}</span></button> : <a key={`${href}-${index}`} className={href === buttonHref ? 'login-pill' : undefined} href={href} onClick={() => { setMenuOpen(false); setWorkOpen(false); }} aria-current={path === href.slice(1).split('?')[0] ? 'page' : undefined}>{label}</a>)}</nav>
      <div ref={measureRef} className="header-measure" aria-hidden="true" inert>
        <span className="logo"><span className="brand-symbol" />{settings.brand}</span>
        <span className="account-open">{accountLabel}</span>
        <nav>{mainLinks.map((link, index) => <a key={index}>{link.label}</a>)}</nav>
      </div>
    </header>
    {accountOpen && <AccountDialog close={() => setAccountOpen(false)} onSession={setHasProfile} />}
    {workOpen && <dialog ref={panelRef} id="work-panel" className="work-panel" aria-label="Our work"
      onCancel={event => { event.preventDefault(); setWorkOpen(false); }}
      onKeyDown={event => {
        if (event.key !== 'Tab') return;
        // Native modal dialogs isolate the page, but Tab at either end can still enter browser chrome.
        const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]');
        const first = controls[0], last = controls[controls.length - 1];
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}>
      <button type="button" className="work-panel-close pill pill-white" onClick={() => setWorkOpen(false)}>
        Close <span aria-hidden="true">×</span>
      </button>
      {workPillars.filter(pillar => visibleLink(pillar.href)).map(pillar => <a key={pillar.href} className="work-panel-item" href={pillar.href} onClick={() => setWorkOpen(false)} style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/${pillar.image}.webp)`, backgroundPosition: pillar.position }}>
        <span className="work-panel-shade" aria-hidden="true" /><span className="work-panel-copy"><strong>{pillar.label}</strong><span>{pillar.line}</span><span className="pill pill-white">Open {pillar.label} <span aria-hidden="true">{'\u2197'}</span></span></span>
      </a>)}
    </dialog>}
    <main id="main" tabIndex={-1}>{children}</main>
    <footer>
      <div className="footer-top"><div className="footer-about"><a className="footer-logo" href="#/">{settings.brand}</a><p>Solomon Rise and Care Association</p><p style={{whiteSpace:'pre-line'}}>{settings.footer}</p><SocialLinks/></div><div className="footer-navigation"><div><h2>Explore</h2><nav aria-label="Explore">{mainLinks.map(({href, label}, index) => href === '#/our-work' ? <button key={`${href}-${index}`} type="button" className="footer-work-button" aria-haspopup="dialog" onClick={event => openWork(event.currentTarget)}>{label}</button> : <a key={`${href}-${index}`} href={href}>{label}</a>)}</nav></div><div><h2>Stay informed</h2><nav aria-label="Footer navigation">{bottomLinks.map(({href, label}, index) => (
        path === '/inquiry' && href === '#/privacy'
          ? <InquiryPrivacyLink key={index} label={label} />
          : <a key={index} href={href} aria-current={path === href.slice(1).split('?')[0] ? 'page' : undefined}>{label}</a>
      ))}</nav>{path !== '/login' && <button type="button" className="staff-link account-link" aria-haspopup="dialog" onClick={openAccount}>{accountLabel}</button>}</div></div></div>
      <div className="footer-bottom"><p>{settings.tagline}</p><p>Unit F, ACE Compound, Kukum Highway, Honiara, Solomon Islands · +677 715 0132 · solomonriseandcare@gmail.com</p><p>Named contact: <mark className="needed">ADDITIONAL INFO NEEDED</mark></p></div>
      <p className="photo-credit">Solomon Islands photography: Yvonne Green / DFAT, Xplore Dive, Alex DeCiccio and Irene Scott / AusAID. Archival place and education photos, not SR&C projects. International service photos: Eddie Harrison and Brian A. Goyak / U.S. Navy; not SR&C projects. <a href={`${import.meta.env.BASE_URL}images/credits.txt`}>Photo credits</a></p>
    </footer>
  </div>;
}

/** Native dialog keeps the page, form values and scroll position in place during sign-in. */
function AccountDialog({ close, onSession }: { close: () => void; onSession: (active: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const body = dialog.ownerDocument.body;
    const previous = body.style.overflow;
    dialog.showModal();
    body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      body.style.overflow = previous;
    };
  }, []);
  return <dialog ref={ref} className="account-dialog" aria-label="SR&C account"
    onCancel={event => { event.preventDefault(); close(); }}>
    <button type="button" className="account-close" aria-label="Close account window" onClick={close}>×</button>
    <StaffGate embedded onSession={onSession} />
  </dialog>;
}
