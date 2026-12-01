import { SocialLinks } from '../components/SocialPresence';
import { Wordmark } from '../components/Wordmark';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { DemoBanner } from './DemoBanner';
import { navigation, footerLinks } from './nav';
import { useDemoState } from '../demo/state';
import { safeHref } from '../editor/model';

export function Layout({ path, onReset, children, preview=false }: { path: string; onReset: () => void; children: ReactNode; preview?: boolean }) {
  const state = useDemoState();
  const settings = preview ? state.site.draft : state.site.published;
  const isPublic = !/^\/(admin|field)(\/|$)/.test(path);
  // External resources and inquiry forms are destinations, not editable page records.
  // Resolve editable pages from their published address so drafts never expose navigation.
  function visibleLink(href: string): boolean {
    if (!safeHref(href)) return false;
    if (/^https:\/\//i.test(href)) return true;
    const target = href.slice(1).split('?')[0];
    if (target === '/inquiry' || target === '/mentorship') return true;
    const entries = Object.values(state.editor);
    const published = entries.find(page => (page.published.meta?.slug === target || page.aliases?.includes(target)) && page.publishedRevision > 0);
    if(preview && entries.some(page=>page.draft.meta?.slug===target&&!page.draft.meta.archived))return true;
    if (published) return !published.published.meta?.archived;
    if (entries.some(page => page.draft.meta?.slug === target || page.published.meta?.slug === target)) return false;
    return false;
  }
  const mainLinks = isPublic ? settings.navigation.filter(link => visibleLink(link.href)) : navigation.map(([href, label]) => ({ href: `#${href}`, label }));
  const bottomLinks = isPublic ? settings.footerLinks.filter(link => visibleLink(link.href)) : footerLinks.map(([href, label]) => ({ href: `#${href}`, label }));
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [path]);
  const headerRef = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  const forceCompact = mainLinks.length > 5 || mainLinks.reduce((count, link) => count + link.label.length, 0) > 75 || settings.actionLabel.length > 24 || settings.brand.length > 18;
  const actionVisible = isPublic && visibleLink(settings.actionHref);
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
  if (path === '/admin'  || path.startsWith('/admin/')) return <div className={`workspace-site staff-site ${path==='/admin/content'?'editor-tab-shell':''}`}>
    <a className="skip-link" href="#main" onClick={event=>{event.preventDefault();document.getElementById('main')?.focus();}}>Skip to main content</a>
    <DemoBanner onReset={onReset} editor={path==='/admin/content'}/><header className="staff-header"><a className="logo" href="#/admin/home">SR&amp;C <span>Workspace</span></a><nav aria-label="Workspace shortcuts"><a href="#/">View website ↗</a><a href="#/field">Field app</a></nav><span className="staff-environment">Local prototype</span></header>
    <main id="main" tabIndex={-1}>{children}</main><footer className="staff-footer">SR&amp;C staff workspace · Demo data only · No server connection</footer>
  </div>;
  if (path === '/field' || path.startsWith('/field/')) return <div className="workspace-site field-site">
    <a className="skip-link" href="#main" onClick={event=>{event.preventDefault();document.getElementById('main')?.focus();}}>Skip to main content</a>
    <DemoBanner onReset={onReset}/><header className="field-site-header"><a href="#/field" className="logo">SR&amp;C <span>Field notes</span></a><nav aria-label="Field workspace shortcuts"><a href="#/admin/field-review">Staff review</a><a href="#/">View website <span aria-hidden="true">↗</span></a></nav></header>
    <main id="main" tabIndex={-1}>{children}</main><footer className="field-site-footer">SR&amp;C field workspace · Local simulation · No device storage or server sync</footer>
  </div>;
  const template=Object.values(state.editor).find(p=>(preview?p.draft:p.published).meta?.slug===path)?.draft.template;
  const immersiveChoice = path === '/get-involved' || template === 'get-involved';
  return <div onClickCapture={preview?event=>{if((event.target as HTMLElement).closest('a'))event.preventDefault();}:undefined} className={isPublic ? `public-site ${immersiveChoice ? 'public-choice' : ''} ${path === '/' || template==='home' ? 'public-home' : ['/work-with-us', '/volunteer', '/get-involved'].includes(path)||['donor','volunteer','get-involved'].includes(template||'') ? 'public-journey' : 'public-inner'}` : 'workspace-site'}>
    <a className="skip-link" href="#main" onClick={(event) => {
      event.preventDefault(); document.getElementById('main')?.focus();
    }}>Skip to main content</a>
    {!preview&&!immersiveChoice&&<DemoBanner onReset={onReset} />}
    <header ref={headerRef} onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setMenuOpen(false); }} className="site-header" data-compact-menu={compact || forceCompact ? true : undefined} onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        event.currentTarget.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();
      }
    }}>
      <a className="logo" href="#/" title={settings.brand}><span className="brand-symbol" aria-hidden="true" /><span className="brand-label">{isPublic ? settings.brand : 'SR&C'}</span><span className="brand-name">Solomon Rise and Care Association</span></a>
      {isPublic && <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="public-navigation" onClick={() => setMenuOpen(open => !open)}>{menuOpen ? 'Close' : 'Menu'} <span aria-hidden="true">{menuOpen ? '−' : '+'}</span></button>}
      <nav id="public-navigation" className={menuOpen ? 'nav-open' : ''} aria-label="Main navigation">{mainLinks.map(({href, label}, index) => <a key={`${href}-${index}`} href={href} onClick={() => setMenuOpen(false)} aria-current={path === href.slice(1).split('?')[0] ? 'page' : undefined}>{label}</a>)}{actionVisible && !mainLinks.some(link => link.href === settings.actionHref) && <a className="compact-action" href={settings.actionHref} onClick={() => setMenuOpen(false)}>{settings.actionLabel} <span aria-hidden="true">↗</span></a>}</nav>
      {actionVisible && <a className="header-action pill pill-dark" href={settings.actionHref}>{settings.actionLabel} <span aria-hidden="true">↗</span></a>}
      <div ref={measureRef} className="header-measure" aria-hidden="true" inert>
        <span className="logo"><span className="brand-symbol" />{settings.brand}</span>
        <nav>{mainLinks.map((link, index) => <a key={index}>{link.label}</a>)}</nav>
        {actionVisible && <span className="header-action pill pill-dark">{settings.actionLabel} <span>↗</span></span>}
      </div>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer>
      <div className="footer-top"><div className="footer-about"><a className="footer-logo" href="#/">{isPublic ? settings.brand : 'SR&C'}</a><p>Solomon Rise and Care Association</p><p style={{whiteSpace:'pre-line'}}>{isPublic ? settings.footer : 'Education. Basic human needs. Job creation.'}</p>{isPublic&&<SocialLinks/>}</div><div className="footer-navigation"><div><h2>Explore</h2><nav aria-label="Explore">{mainLinks.map(({href, label}, index) => <a key={`${href}-${index}`} href={href}>{label}</a>)}</nav></div><div><h2>Stay informed</h2><nav aria-label="Footer navigation">{bottomLinks.map(({href, label}, index) => <a key={`${href}-${index}`} href={href} aria-current={path === href.slice(1).split('?')[0] ? 'page' : undefined}>{label}</a>)}</nav><a className="staff-link" href="#/admin" aria-current={path === '/admin' ? 'page' : undefined}>Staff sign-in (demo)</a></div></div></div>
      <div className="footer-bottom"><p>{isPublic ? settings.tagline : 'Care today. Possibility tomorrow.'}</p><p>Named contact: awaiting client confirmation</p></div>
      {isPublic && <><p className="photo-credit">Solomon Islands photography: Yvonne Green / DFAT, Xplore Dive, Alex DeCiccio and Irene Scott / AusAID. Archival place and education photos, not SR&C projects. International service photos: Eddie Harrison and Brian A. Goyak / U.S. Navy; not SR&C projects. <a href={`${import.meta.env.BASE_URL}images/credits.txt`}>Photo credits</a></p><Wordmark className="footer-wordmark" /></>}
    </footer>
  </div>;
}
