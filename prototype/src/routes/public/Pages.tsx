import type { ReactNode } from 'react';
import { PhotoPlaceholder } from '../../components/PhotoPlaceholder';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { pillars, resultsMessage, type InquiryType } from '../../fixtures/public';

export function InquiryLink({ type, children }: { type?: InquiryType; children: ReactNode }) {
  return <a className="cta-link" href={`#/inquiry${type ? `?type=${encodeURIComponent(type)}` : ''}`}>{children} <span aria-hidden="true">→</span></a>;
}
function Band({ title, children, variant = '' }: { title: string; children: ReactNode; variant?: 'involve' | 'about' | '' }) {
  return <section className={`band${variant ? ` band-${variant}` : ''}`}><h2>{title}</h2>{children}</section>;
}
export function StaffDemoNotice() {
  return <p>Staff demo connection: successful demo submissions remain in memory in the staff queue until Reset or reload, including after leaving the form. Use fictional inputs only; nothing is sent or durably saved.</p>;
}
export function Home({ headline }: { headline: string }) {
  return <>
    <section className="hero"><div><p className="eyebrow">Solomon Rise and Care Association</p><h1 tabIndex={-1}>{headline}</h1><p>Education. Basic human needs. Job creation.</p><p>Mission wording awaiting client approval.</p><a className="cta-link" href="#/mission-video">Learn more <span aria-hidden="true">→</span></a></div><PhotoPlaceholder /></section>
    <Band title="What we do"><div className="cards">{pillars.map(p => <article className="card" key={p.slug}><h3>{p.name}</h3><p>Goals and projects awaiting approved content.</p><a href={`#/pillars/${p.slug}`}>Explore {p.name.toLowerCase()}</a></article>)}</div></Band>
    <Band title="Get involved" variant="involve"><div className="cards two"><a className="card cta-link" href="#/work-with-us">Work with us (donor, funder, partner) <span aria-hidden="true">→</span></a><a className="card cta-link" href="#/volunteer">Volunteer or mentor <span aria-hidden="true">→</span></a></div></Band>
    <Band title="About SR&C" variant="about"><p>Meet the organization and local team. Awaiting verified client facts.</p><a href="#/about">About the association</a></Band>
    <Band title="Results"><EmptyState>{resultsMessage}</EmptyState></Band>
  </>;
}
export function About() {
  return <><h1 tabIndex={-1}>About SR&C</h1><div className="cards two">{['History', 'Leadership', 'Board', 'Local team', 'Legal status', 'Partners (universities, businesses and other NGOs)', 'Named contact'].map(title => <section className="card" key={title}><h2>{title}</h2><p>Awaiting verified client facts</p></section>)}</div><Band title="Money raised, people helped, jobs created"><EmptyState>No approved data — needs metric definitions and as-of dates</EmptyState></Band></>;
}
export function WorkWithUs() {
  return <>
    <section className="hero"><div><p className="eyebrow">Work With Us</p><h1 tabIndex={-1}>Thank you for wanting to help.</h1><p>Explore a donor, funder or partnership conversation with SR&C.</p><InquiryLink>Start a demo inquiry</InquiryLink></div><PhotoPlaceholder /></section>
    <Band title="A story, in their own words"><EmptyState>Awaiting a consented story in the person's own words</EmptyState><InquiryLink>Start a demo inquiry</InquiryLink></Band>
    <Band title="The need and local response"><EmptyState>Awaiting approved details about the need and how local people are responding.</EmptyState></Band>
    <Band title="Approved results"><EmptyState>{resultsMessage}</EmptyState></Band>
    <Band title="What your support does"><div className="cards">
      <article className="card"><h3>Projected support</h3><p>What additional resources could support. Needs approved costs, assumptions and capacity; no guaranteed outcomes.</p></article>
      <article className="card"><h3>Funded support</h3><p>Resources received and allocated. Cash, pledges and restrictions remain separate; funding does not mean delivery.</p></article>
      <article className="card"><h3>Delivered support</h3><p>Approved evidence of completed services. Outcomes need follow-up evidence and as-of dates.</p></article>
    </div><p>These measures are separate and are never summed.</p></Band>
    <Band title="Where money goes"><EmptyState>Awaiting approved allocation details, including program delivery, maintenance and staff costs.</EmptyState><a className="cta-link" href="#/impact">Explore accountability</a></Band>
    <Band title="Find your path"><div className="cards">
      <article className="card"><h3>Donor or funder</h3><p>Explore support for SR&C's work.</p><InquiryLink type="donor">Donor or funder inquiry</InquiryLink><p>You can change the type to Funder in the form.</p></article>
      <article className="card"><h3>University</h3><p>Explore student projects or expertise.</p><InquiryLink type="university">University inquiry</InquiryLink></article>
      <article className="card"><h3>Business or NGO partner</h3><p>Explore a partnership conversation.</p><InquiryLink type="business">Business or NGO partner inquiry</InquiryLink></article>
    </div><p>This demo has no payment or checkout. University scoring and milestone funding are not implemented.</p></Band>
  </>;
}
export function Volunteer() {
  return <><section className="hero"><div><p className="eyebrow">Volunteer or mentor</p><h1 tabIndex={-1}>What you would do</h1><p>Volunteer activities, responsibilities and availability: awaiting approved content.</p></div><PhotoPlaceholder /></section><Band title="Want to join us?"><InquiryLink type="volunteer/mentor">Volunteer or mentor inquiry</InquiryLink></Band></>;
}
export function StaticPage({ path }: { path: string }) {
  const pillar = pillars.find(p => path === `/pillars/${p.slug}`);
  if (pillar) return <><h1 tabIndex={-1}>{pillar.name}</h1>{['Goals', 'Projects', 'Photos', 'Stories', 'Results'].map(title => <Band key={title} title={title}><EmptyState>Awaiting approved content</EmptyState></Band>)}</>;
  if (path === '/businesses') return <><h1 tabIndex={-1}>Businesses</h1><EmptyState>Awaiting approved profiles. Profiles will show activity, employees, start date and self-sustaining progress (definition pending).</EmptyState></>;
  if (path === '/impact') return <><h1 tabIndex={-1}>Impact &amp; Accountability</h1><Band title="Where work happens"><EmptyState>Solomon Islands map placeholder — awaiting approved projects and businesses. A list fallback will provide the same safe public details; no approved list is available yet.</EmptyState></Band><Band title="Where money goes"><EmptyState>Awaiting approved allocations, including maintenance and staff costs.</EmptyState></Band><Band title="Reports and governance"><ul><li>Annual reports: not yet supplied</li><li>Governance documents: not yet supplied</li></ul></Band></>;
  if (path === '/solomon-islands') return <><StatusBadge>Proposed page</StatusBadge><h1 tabIndex={-1}>Solomon Islands</h1><p>An introduction to the islands and people: awaiting approved, locally informed content.</p></>;
  if (path === '/mission-video') return <><h1 tabIndex={-1}>Our mission video</h1><div className="photo-placeholder">Mission video planned — not produced. Will be click-to-play with captions and transcript.</div></>;
  if (path === '/mentorship') return <><h1 tabIndex={-1}>Mentorship</h1><EmptyState>This proposed section is currently turned off by an administrator (demo)</EmptyState></>;
  if (path === '/privacy') return <><h1 tabIndex={-1}>Privacy</h1><StaffDemoNotice /><StatusBadge>Content stub</StatusBadge><p>Approved privacy policy awaiting client review. This prototype keeps demo inputs in memory only until reset or reload. Nothing is sent or saved.</p></>;
  if (path === '/contact') return <><h1 tabIndex={-1}>Contact</h1><StatusBadge>Content stub</StatusBadge><p>Named contact: awaiting client confirmation</p><InquiryLink>Explore the demo inquiry</InquiryLink></>;
  return <><h1 tabIndex={-1}>Page not found</h1><p>This route is not part of the prototype.</p><a href="#/">Return home</a></>;
}
