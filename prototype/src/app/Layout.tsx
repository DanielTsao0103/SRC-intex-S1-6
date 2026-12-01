import type { ReactNode } from 'react';
import { DemoBanner } from './DemoBanner';
import { navigation, footerLinks } from './nav';
export function Layout({ path, onReset, children }: { path: string; onReset: () => void; children: ReactNode }) {
  return <>
    <a className="skip-link" href="#main" onClick={(event) => {
      // Focus the landmark without replacing the hash route with an anchor.
      event.preventDefault(); document.getElementById('main')?.focus();
    }}>Skip to main content</a>
    <DemoBanner onReset={onReset} />
    <header className="site-header">
      <a className="logo" href="#/" aria-label="SRCA home">SRCA <span>Solomon Rise and Care Association</span></a>
      <nav aria-label="Main navigation">{navigation.map(([href, label]) => <a key={href} href={`#${href}`} aria-current={path === href ? 'page' : undefined}>{label}</a>)}</nav>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer>
      <p><strong>Solomon Rise and Care Association (SRCA)</strong></p>
      <p>Named contact: awaiting client confirmation</p>
      <nav aria-label="Footer navigation">{footerLinks.map(([href, label]) => <a key={label} href={`#${href}`} aria-current={path === href ? 'page' : undefined}>{label}</a>)}</nav>
      <p>Social links appear once SRCA-owned accounts are verified.</p>
      <a className="staff-link" href="#/admin" aria-current={path === '/admin' ? 'page' : undefined}>Staff sign-in (demo)</a>
    </footer>
  </>;
}
