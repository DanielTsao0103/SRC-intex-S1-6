import { SocialLinks } from '../components/SocialPresence';
import { PublicTickers } from '../components/PublicTickers';
import { InquiryPrivacyLink } from '../components/InquiryPrivacyLink';
import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { DemoBanner } from './DemoBanner';
import { useDemoState } from '../demo/state';
import { pages, safeHref, type SiteSettings } from '../editor/model';
import { PreviewContext } from '../editor/PageComposer';
import { additionalPages } from '../editor/registryData';
import { hostedEditor } from '../editor/hosted';
import { liveInquiries } from '../data/inquiryApi';
import { useMediaLibrary } from '../editor/ImageLibrary';
import { SitePictures, pictureCredit } from '../components/SitePictures';
import '../styles/sitePictures.css';

const workPillars = [
  { label: 'Education', href: '#/pillars/education', image: 'education-kids', position: 'center 30%', line: 'School fees, uniforms and books from nursery to Form 7.' },
  { label: 'Basic human needs', href: '#/pillars/basic-needs', image: 'water-tank-workers', position: 'center 76%', line: 'Clean water, safe homes and food support.' },
  { label: 'Job creation', href: '#/pillars/job-creation', image: 'field-officers', position: 'center 26%', line: 'Local jobs, and new SR&C-owned businesses.' }
] as const;
interface LayoutProps {
  path: string;
  onReset: () => void;
  children: ReactNode;
  preview?: boolean;
  publishedTemplate?: string;
  publishedSite?: SiteSettings | null;
  destinations?: string[];
  hiddenPages?: string[];
}

export function Layout({ path, onReset, children, preview=false, hiddenPages=[], publishedTemplate, publishedSite, destinations }: LayoutProps) {
  const state = useDemoState();
  const canvas = useContext(PreviewContext);
  const settings = preview ? state.site.draft : publishedSite ?? state.site.published;
  const { resolve } = useMediaLibrary();
  const headerLogo = resolve(settings.pictures?.['header-logo']);
  const footerLogo = resolve(settings.pictures?.['footer-logo']);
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
  const customButton = settings.actionHref !== '#/work-with-us' || settings.actionLabel !== 'Get involved';
  const buttonHref = customButton ? settings.actionHref : '#/work-with-us';
  const headerMenu = customButton
    ? [...settings.navigation.filter(link => link.href !== buttonHref), { label: settings.actionLabel, href: buttonHref }]
    : settings.navigation;
  const mainLinks = isPublic ? headerMenu.filter(link => visibleLink(link.href)) : [];
  const bottomLinks = isPublic ? settings.footerLinks.filter(link => visibleLink(link.href)) : [];
  const [menuOpen, setMenuOpen] = useState(false);
  const [workOpen, setWorkOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const workOpener = useRef<HTMLButtonElement>(null);
  function openWork(opener: HTMLButtonElement) {
    workOpener.current = opener;
    setMenuOpen(false);
    setWorkOpen(true);
  }
  useEffect(() => { setMenuOpen(false); setWorkOpen(false); }, [path]);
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
  // The bar has no background, so sample what sits under each side and flip those controls light or dark.
  useEffect(() => {
    const header = headerRef.current;
    const view = header?.ownerDocument.defaultView;
    if (!header || !view || !isPublic) return;
    const doc = header.ownerDocument;
    const luminanceDark = (colour?: string | null) => {
      const match = colour?.match(/[\d.]+/g);
      if (!match || (match.length >= 4 && Number(match[3]) < 0.5)) return null;
      const [r, g, b] = match.map(Number);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
    };
    // Full-width bands are painted as a huge box-shadow spread (invisible to hit testing), so collect them once per page.
    let bands: { el: Element; dark: boolean }[] = [];
    const collectBands = () => {
      bands = [];
      doc.querySelectorAll('main *').forEach(el => {
        const shadow = view.getComputedStyle(el).boxShadow;
        if (shadow === 'none') return;
        const lengths = shadow.replace(/rgba?\([^)]*\)/g, '').match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
        if (Math.max(0, ...lengths) < 300) return;
        const dark = luminanceDark(shadow.match(/rgba?\([^)]*\)/)?.[0]);
        if (dark !== null) bands.push({ el, dark });
      });
    };
    const bandAt = (y: number) => {
      let upcoming: { dark: boolean; gap: number } | null = null;
      for (const band of bands) {
        const r = band.el.getBoundingClientRect();
        if (r.top <= y && r.bottom >= y) return band.dark;
        // Padding above a band's content still belongs to that band, so use the band just below within a short gap.
        const gap = r.top - y;
        if (gap > 0 && gap < 180 && view.scrollY < 300 && (!upcoming || gap < upcoming.gap)) upcoming = { dark: band.dark, gap };
      }
      return upcoming ? upcoming.dark : null;
    };
    const isDark = (x: number, y: number) => {
      // elementsFromPoint already lists the stack top to bottom (ancestors included), so judge each layer on its own.
      for (const el of doc.elementsFromPoint?.(x, y) ?? []) {
        if (header.contains(el) || el === doc.documentElement) continue;
        if (el instanceof view.HTMLImageElement || el instanceof view.HTMLVideoElement) return true;
        const style = view.getComputedStyle(el);
        if (/url\(/.test(style.backgroundImage)) return true;
        const dark = luminanceDark(style.backgroundColor);
        // A page-wide background sits behind full-width bands, so a band at this height wins over it.
        if (dark !== null) return (bands.some(band => band.el !== el && el.contains(band.el)) ? bandAt(y) : null) ?? dark;
        const gradient = style.backgroundImage.match(/rgba?\([^)]*\)/)?.[0];
        const gradientDark = gradient ? luminanceDark(gradient) : null;
        if (gradientDark !== null) return gradientDark;
      }
      return bandAt(y) ?? false;
    };
    const update = () => {
      const bar = header.getBoundingClientRect(), y = Math.max(8, bar.top + 46);
      header.dataset.toneLeft = isDark(Math.min(view.innerWidth - 4, bar.left + 90), y) ? 'dark' : 'light';
      header.dataset.toneRight = isDark(Math.max(4, bar.right - 36), y) ? 'dark' : 'light';
      header.dataset.toneCenter = isDark(bar.left + bar.width / 2, y) ? 'dark' : 'light';
    };
    let frame = 0;
    const schedule = () => { view.cancelAnimationFrame(frame); frame = view.requestAnimationFrame(update); };
    collectBands(); schedule();
    const later = view.setTimeout(() => { collectBands(); update(); }, 400);
    view.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('resize', schedule);
    return () => { view.cancelAnimationFrame(frame); view.clearTimeout(later); view.removeEventListener('scroll', schedule); view.removeEventListener('resize', schedule); };
  }, [isPublic, path]);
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
  // Template CSS follows the design through copies, renames and aliases. Links still use the actual route.
  const template = preview ? canvas?.document.template : publishedTemplate;
  const stylePath = pages.find(item => item.id === template)?.href.slice(1)
    ?? additionalPages.find(([id]) => id === template)?.[2] ?? path;
  const layout = stylePath === '/' ? 'public-home'
    : ['/work-with-us', '/volunteer'].includes(stylePath) ? 'public-journey' : 'public-inner';
  const pageClass = stylePath === '/' ? 'home' : stylePath.replace(/^\/+/, '').replace(/[^a-z0-9]+/gi, '-');
  return <div onClickCapture={preview?event=>{if((event.target as HTMLElement).closest('a'))event.preventDefault();}:undefined} className={`public-site ${layout} page-${pageClass}`}>
    <a className="skip-link" href="#main" onClick={(event) => {
      event.preventDefault(); document.getElementById('main')?.focus();
    }}>Skip to main content</a>
    {!preview && !hostedEditor && !liveInquiryPage && <DemoBanner onReset={onReset} login={path === '/login'} />}
    <header ref={headerRef} onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setMenuOpen(false); }} className="site-bar" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        event.currentTarget.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();
      }
    }}>
      <div className="bar-left">
        <a className="bar-login" href="#/login">SR&amp;C log in</a>
        {visibleLink(buttonHref) && <a className="bar-cta" href={buttonHref}>{customButton ? settings.actionLabel : 'Work With Us'}</a>}
      </div>
      <a className="logo bar-logo" href="#/" title={settings.brand} data-site-picture="header-logo">
        {headerLogo ? <img className="site-header-mark" src={headerLogo.src} alt={headerLogo.alt} /> : <span className="brand-symbol" aria-hidden="true" />}
        <span className="bar-brand-name">{settings.brand}</span>
      </a>
      <div className="bar-right">
        <button className={`menu-toggle${menuOpen ? ' is-open' : ''}`} type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="public-navigation" onClick={() => setMenuOpen(open => !open)}><span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" /></button>
      </div>
      <nav id="public-navigation" className={menuOpen ? 'nav-open' : ''} aria-label="Main navigation">{mainLinks.map(({href, label}, index) => href === '#/our-work' ? <button key={`${href}-${index}`} type="button" className="nav-work-button" aria-haspopup="dialog" aria-expanded={workOpen} aria-controls={workOpen ? "work-panel" : undefined} onClick={event => openWork(event.currentTarget)}>{label} <span aria-hidden="true">{workOpen ? '\u2191' : '\u2193'}</span></button> : <a key={`${href}-${index}`} className={href === buttonHref ? 'login-pill' : undefined} href={href} onClick={() => { setMenuOpen(false); setWorkOpen(false); }} aria-current={path === href.slice(1).split('?')[0] ? 'page' : undefined}>{label}</a>)}</nav>
    </header>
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
      {workPillars.filter(pillar => visibleLink(pillar.href)).map(pillar => {
        const slot = `work-${pillar.href.slice('#/pillars/'.length)}`;
        const picture = resolve(settings.pictures?.[slot]);
        const src = picture?.src ?? `${import.meta.env.BASE_URL}images/${pillar.image}.webp`;
        return <a key={pillar.href} className="work-panel-item" data-site-picture={slot} href={pillar.href} onClick={() => setWorkOpen(false)}
          style={{ backgroundImage: `url(${JSON.stringify(src)})`, backgroundPosition: picture ? 'center' : pillar.position }}>
          <span className="work-panel-shade" aria-hidden="true" />
          <span className="work-panel-copy">
            <strong>{pillar.label}</strong><span>{pillar.line}</span>
            <span className="pill pill-white">Open {pillar.label} <span aria-hidden="true">{'\u2197'}</span></span>
            {picture && <small>{pictureCredit(picture)}</small>}
          </span>
        </a>;
      })}
    </dialog>}
    <main id="main" tabIndex={-1}>
      <SitePictures.Provider value={settings.pictures}>{children}</SitePictures.Provider>
      {!preview && hostedEditor && ['/', '/impact'].includes(path) && <PublicTickers />}
    </main>
    <footer>
      <div className="footer-top"><div className="footer-about"><a className="footer-logo" href="#/" data-site-picture="footer-logo" aria-label={footerLogo ? `${settings.brand} home` : undefined}>
        {footerLogo ? <img className="site-footer-mark" src={footerLogo.src} alt={footerLogo.alt} loading="lazy" /> : settings.brand}
      </a><p>Solomon Rise and Care Association</p><p style={{whiteSpace:'pre-line'}}>{settings.footer}</p><SocialLinks/></div><div className="footer-navigation"><div><h2>Explore</h2><nav aria-label="Explore">{mainLinks.map(({href, label}, index) => href === '#/our-work' ? <button key={`${href}-${index}`} type="button" className="footer-work-button" aria-haspopup="dialog" onClick={event => openWork(event.currentTarget)}>{label}</button> : <a key={`${href}-${index}`} href={href}>{label}</a>)}</nav></div><div><h2>Stay informed</h2><nav aria-label="Footer navigation">{bottomLinks.map(({href, label}, index) => (
        path === '/inquiry' && href === '#/privacy'
          ? <InquiryPrivacyLink key={index} label={label} />
          : <a key={index} href={href} aria-current={path === href.slice(1).split('?')[0] ? 'page' : undefined}>{label}</a>
      ))}</nav><a className="staff-link" href="#/admin" aria-current={path === '/admin' ? 'page' : undefined}>{import.meta.env.VITE_REQUIRE_STAFF_LOGIN === 'false' ? 'Staff sign-in (demo)' : 'Staff sign-in'}</a></div></div></div>
      <div className="footer-bottom"><p>{settings.tagline}</p><p>Unit F, ACE Compound, Kukum Highway, Honiara, Solomon Islands · +677 715 0132 · solomonriseandcare@gmail.com</p><p>Named contact: <mark className="needed">ADDITIONAL INFO NEEDED</mark></p></div>
      <p className="photo-credit">Solomon Islands photography: Yvonne Green / DFAT, Xplore Dive, Alex DeCiccio and Irene Scott / AusAID. Archival place and education photos, not SR&C projects. International service photos: Eddie Harrison and Brian A. Goyak / U.S. Navy; not SR&C projects. <a href={`${import.meta.env.BASE_URL}images/credits.txt`}>Photo credits</a></p>
    </footer>
  </div>;
}
