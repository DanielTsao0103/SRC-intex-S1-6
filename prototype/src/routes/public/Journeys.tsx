import { PageComposer, EditableText, EditableImage, MediaCredit, EditableElement } from '../../editor/PageComposer';
import { Reveal } from '../../components/Reveal';
import { ServicePhoto, servicePhotos } from '../../components/ServicePhoto';
import { pictureCredit, useSectionPictures } from '../../components/SitePictures';
import type { InquiryType } from '../../fixtures/public';
import { giving, givingPath } from '../../config/donations';
import { Marked } from '../../components/Needed';

function DonateAction() {
  return giving && <a className="pill pill-dark" href={givingPath}>Donate <span aria-hidden="true">→</span></a>;
}

function InquiryAction({ type, children, editId }: { type: InquiryType; children: string; editId: string }) {
  return <EditableElement id={editId} as="a" className="pill pill-dark" href={`#/inquiry?type=${encodeURIComponent(type)}`}>{children}<span aria-hidden="true">↗</span></EditableElement>;
}
export function ServiceGallery() {
  const pictureFor = useSectionPictures();
  const gallery = (Object.keys(servicePhotos) as (keyof typeof servicePhotos)[]).map(key => ({
    key, photo: servicePhotos[key], picture: pictureFor(`gallery-${key}`),
  }));
  return <section className="service-gallery section-space journey-section"><Reveal><div className="section-heading"><div><EditableElement id="service-kicker" as="p" className="section-kicker">The human side of service</EditableElement><EditableElement id="service-heading" as="h2">Time shared.<br />Connections made.</EditableElement></div><EditableElement id="service-description" as="p">Moments from SR&amp;C work in the Solomon Islands.</EditableElement></div></Reveal>
    <div className="service-grid">{gallery.map(({ key, photo, picture }) => <Reveal key={key}>
      <figure>
        <div className="service-frame">
          <ServicePhoto photo={key} picture={picture} />
          {!picture && <span>{photo.label}</span>}
        </div>
        <figcaption>
          <h3>{picture?.name ?? photo.activity}</h3>
          <p>{picture ? pictureCredit(picture) : <>Photo supplied by SR&amp;C. <mark className="needed">ADDITIONAL INFO NEEDED</mark> who, where and when.</>}</p>
        </figcaption>
      </figure>
    </Reveal>)}</div>
    {gallery.some(item => !item.picture) && <p className="content-note">{gallery.some(item => item.picture) ? 'Original photos' : 'Photos'} supplied by the SR&amp;C team. <mark className="needed">ADDITIONAL INFO NEEDED</mark> photographer, locations, dates and consent from the people shown.</p>}
  </section>;
}
const workPaths: { id: string; label: string; title: string; copy: string; points: { text: string; key?: string }[]; type: InquiryType; action: string; extra?: { type: InquiryType; label: string }; read?: { href: string; label: string } }[] = [
  { id: 'donor', label: 'Donors and funders', title: 'Fund the work.', copy: 'Help pay for school fees, clean water, home repairs and local jobs. Funding so far has come mainly from the Lindley family and Orchard Charities, and SR&C is growing its donor base.', points: [
    { key: 'fees', text: 'School fees from nursery to Form 7' },
    { key: 'water', text: 'Water, sanitation and home repair' },
    { key: 'wages', text: 'Wages for local crews and staff' },
  ], type: 'donor', action: 'Start a donor inquiry', extra: { type: 'funder', label: 'Representing an institutional funder?' } },
  { id: 'university', label: 'Universities', title: 'Work on real problems.', copy: 'SR&C is setting up a project board where student teams apply to work on open problems. Reviewers score each application, and approved teams receive funding at milestones, with a progress report at each one.', points: [
    { text: 'ADDITIONAL INFO NEEDED: the open problems' },
    { text: 'ADDITIONAL INFO NEEDED: how and when teams apply' },
    { text: 'ADDITIONAL INFO NEEDED: scoring rubric and milestone funding' },
  ], type: 'university', action: 'Start a university inquiry', read: { href: '#/university-project-board', label: 'How the project board works' } },
  { id: 'business', label: 'Businesses and NGOs', title: 'Build it together.', copy: 'Offer expertise, in-kind support or a partnership. SR&C is planning businesses of its own, such as a café and shave ice shop and a farming project, and welcomes partners who can help them grow.', points: [
    { key: 'training', text: 'Expertise and training' },
    { key: 'in-kind', text: 'In-kind support' },
    { key: 'partnerships', text: 'Partnerships for SR&C businesses' },
  ], type: 'business', action: 'Start a partner inquiry' },
];
function WorkPaths() {
  return <section className="work-paths section-space" id="work-paths" aria-label="Choose your path"><Reveal><EditableElement id="work-paths-kicker" as="p" className="section-kicker">Choose your path</EditableElement><EditableElement id="work-paths-heading" as="h2" field="title">Three ways to work with SR&amp;C.</EditableElement><EditableElement id="work-paths-description" as="p" field="body" className="work-paths-lead">Choose a path to start an inquiry with your interests already selected.</EditableElement></Reveal>
    <div className="work-path-grid">{workPaths.map((path, index) => <Reveal key={path.id}><article className="work-path-card"><span className="work-path-number">Path {index + 1} of {workPaths.length}</span><EditableElement id={`work-path-${path.id}-label`} as="p" className="work-path-label">{path.label}</EditableElement><EditableElement id={`work-path-${path.id}-title`} as="h3">{path.title}</EditableElement><EditableElement id={`work-path-${path.id}-copy`} as="p" className="work-path-copy">{path.copy}</EditableElement><ul>
      {path.points.map(({ key, text }) => <li key={key ?? text}>
        <span aria-hidden="true">↗</span>
        {key
          ? <EditableElement id={`work-path-${path.id}-point-${key}`} as="span" keepDisplay><Marked text={text} /></EditableElement>
          : <span><Marked text={text} /></span>}
      </li>)}
    </ul>
    <InquiryAction type={path.type} editId={`work-path-${path.id}-action`}>{path.action}</InquiryAction>
    {path.read && <EditableElement id={`work-path-${path.id}-read`} as="a" className="text-link" href={path.read.href}>{path.read.label} <span aria-hidden="true">→</span></EditableElement>}{path.extra && <EditableElement id={`work-path-${path.id}-extra`} as="a" className="text-link" href={`#/inquiry?type=${encodeURIComponent(path.extra.type)}`}>{path.extra.label} <span aria-hidden="true">→</span></EditableElement>}</article></Reveal>)}</div>
    {giving && <p className="work-paths-note">
      Would you rather donate directly? <a className="text-link" href={givingPath}>
        {giving.live ? 'Donate with Zeffy' : 'Preview the Zeffy form'} <span aria-hidden="true">→</span>
      </a>
    </p>}
    <p className="work-paths-note">Want to volunteer instead? <EditableElement id="work-path-volunteer" as="a" className="text-link" href="#/volunteer">See the volunteer page <span aria-hidden="true">→</span></EditableElement></p>
  </section>;
}
export function WorkWithUs() {
  return <div className="journey-page donor-page"><PageComposer page="donor">
    <section className="journey-hero section-space"><Reveal><EditableElement id="donor-kicker" as="p" className="section-kicker">Work With Us</EditableElement><h1 tabIndex={-1}><EditableText field="title">Help families in the Solomon Islands.</EditableText></h1><p><EditableText field="body">Donors, universities and businesses each have a path. Choose yours and send an inquiry.</EditableText></p><div className="action-row"><DonateAction /><EditableElement as="button" id="choose-path-action" type="button" className={giving ? 'pill journey-secondary giving-paths' : 'pill pill-dark'} onClick={() => document.getElementById('work-paths')?.scrollIntoView({ block: 'start' })}>Choose your path <span aria-hidden="true">↓</span></EditableElement></div><small className="content-note">{giving?.live ? 'No account or inquiry needed to donate.' : giving ? 'Donate opens a preview. Online giving isn’t open yet.' : 'Online giving is not available yet.'} <a href="#/inquiry?type=donor">Ask about giving</a></small></Reveal><div className="journey-hero-photo"><EditableImage fallback="beach-gathering" eager /><span><MediaCredit fallback="beach-gathering" /></span></div></section>
    <WorkPaths />
    <section className="mission-panel section-space"><Reveal><EditableElement id="donor-mission-kicker" as="p" className="section-kicker">Jobs, not just aid</EditableElement><h2><EditableText field="title">Local people. Local jobs.</EditableText></h2><p>About 9,000 young Solomon Islanders enter the job market each year, but only about 2,100 formal jobs are created. SR&C employs 110 local people and is starting businesses of its own.</p><EditableElement id="donor-mission-description" as="p">Local SR&C crews do the building, so water, housing and school work also creates jobs.</EditableElement><span className="journey-status">Business pilots are being planned</span></Reveal><Reveal><div className="funding-card"><EditableElement id="funding-heading" as="h3">What funding pays for</EditableElement><ul><li>School fees, uniforms and books</li><li>Water tanks, toilets, showers and sinks</li><li>Home repairs and food support</li><li>Wages for local SR&C crews and staff</li></ul><p>ADDITIONAL INFO NEEDED: what each item costs (for example a school year, or one WASH station).</p><InquiryAction type="funder" editId="funder-inquiry-action">Send a funder inquiry</InquiryAction></div></Reveal></section>
    <section className="section-space journey-section"><Reveal><EditableElement id="donor-evidence-kicker" as="p" className="section-kicker">Accountability</EditableElement><EditableElement id="donor-evidence-heading" as="h2">Know what your support means.</EditableElement></Reveal><div className="journey-cards">{[
      ['Received', 'Funding comes primarily from the Lindley family, supplemented by other donors and potential Church grants.'], ['Used', 'Cash-based accounting. Every expenditure is reviewed and approved.'], ['Reported', 'Monthly reports go to donors and authorities.'],
    ].map(([title, copy]) => <Reveal key={title}><article className="journey-card"><h3>{title}</h3><p>{copy}</p></article></Reveal>)}</div><p className="content-note">See Impact & Accountability for results. ADDITIONAL INFO NEEDED: annual reports, governance documents and funding amounts.</p></section>
    <section className="journey-connect section-space"><Reveal><EditableElement id="donor-connect-kicker" as="p" className="section-kicker">Not sure which path fits?</EditableElement><h2><EditableText field="title">Find your place in what comes next.</EditableText></h2><div className="action-row"><EditableElement id="donor-general-action" as="a" className="pill pill-dark" href="#/inquiry?type=other">Send a general inquiry <span aria-hidden="true">↗</span></EditableElement><EditableElement id="donor-contact-action" as="a" className="pill journey-secondary" href="#/contact">Contact details <span aria-hidden="true">→</span></EditableElement></div></Reveal></section>
  </PageComposer></div>;
}
export function Volunteer() {
  return <div className="journey-page volunteer-page"><PageComposer page="volunteer">
    <section className="journey-hero section-space"><Reveal><EditableElement id="volunteer-kicker" as="p" className="section-kicker">Become a volunteer</EditableElement><h1 tabIndex={-1}><EditableText field="title">Your time. Someone’s next step.</EditableText></h1><p><EditableText field="body">Share what you know.</EditableText></p><div className="action-row"><InquiryAction type="volunteer/mentor" editId="volunteer-inquiry-action">Become a volunteer</InquiryAction></div><small className="content-note">ADDITIONAL INFO NEEDED: open volunteer roles and availability.</small></Reveal><figure className="journey-hero-photo"><EditableImage fallback="volunteer-hero" eager className="service-photo" /><figcaption><MediaCredit fallback="volunteer-hero" /></figcaption></figure></section>
    <section className="section-space journey-section"><Reveal><EditableElement id="volunteer-options-kicker" as="p" className="section-kicker">A place for your strengths</EditableElement><h2><EditableText field="title">Choose how you’d like to help.</EditableText></h2></Reveal><div className="journey-cards">
      <Reveal><article className="journey-card featured"><span className="card-number">01 / Give your time</span><EditableElement id="volunteer-card-heading" as="h3">Become a volunteer</EditableElement><EditableElement id="volunteer-card-description" as="p">Tell us about your experience, interests and the kind of contribution you have in mind.</EditableElement><InquiryAction type="volunteer/mentor" editId="volunteer-options-action">Volunteer inquiry</InquiryAction><small>General interest · no placement guaranteed</small></article></Reveal>
      <Reveal><article className="journey-card"><span className="card-number">02 / Explore service</span><EditableElement id="program-card-heading" as="h3">Service trips for teens</EditableElement><EditableElement id="program-card-description" as="p">Looking for humanitarian service for a teenager? Independent organizations run trips for teens in other countries. SR&amp;C does not run these trips, and they do not go to the Solomon Islands.</EditableElement><EditableElement id="hxp-explore-action" as="a" className="text-link" href="https://hxp.org/" target="_blank" rel="noreferrer">Explore HXP <span aria-hidden="true">↗</span></EditableElement><small>Check eligibility with each organizer</small></article></Reveal>
    </div><Reveal><aside className="journey-card volunteer-fit-guide"><EditableElement id="volunteer-fit-heading" as="h3">Find a fit for your time.</EditableElement><EditableElement id="volunteer-fit-description" as="p">Start with what you can share: your skills, available time, preferred location or interest in helping remotely, and any budget limits. Ask what local teams need before making travel plans.</EditableElement><p className="content-note">ADDITIONAL INFO NEEDED: roles, schedules, costs and remote options. An inquiry is a conversation, not a travel or funding commitment.</p></aside></Reveal></section>
    <section className="service-programs section-space journey-section"><Reveal><div className="section-heading"><div><EditableElement id="programs-kicker" as="p" className="section-kicker">More ways to serve</EditableElement><EditableElement id="programs-heading" as="h2">A wider world<br />of opportunity.</EditableElement></div><EditableElement id="programs-description" as="p">Explore these organizations directly for current destinations, eligibility and availability.</EditableElement></div></Reveal><div className="program-grid">
      <a className="program-card" href="https://hxp.org/" target="_blank" rel="noreferrer"><EditableElement id="hxp-category" as="span" className="program-label">Humanitarian experiences</EditableElement><h3>HXP <small>formerly HEFY</small></h3><EditableElement id="hxp-description" as="p">Humanitarian trips for teens ages 14 to 19 in other countries. HXP is an independent nonprofit that follows Church of Jesus Christ standards, but it is not sponsored by the Church and is not an SR&amp;C program.</EditableElement><EditableElement id="hxp-visit" as="span" className="text-link" keepDisplay>Visit HXP <span aria-hidden="true">↗</span></EditableElement></a>
      <a className="program-card" href="https://www.justserve.org/" target="_blank" rel="noreferrer"><EditableElement id="justserve-category" as="span" className="program-label">Community service</EditableElement><h3>JustServe</h3><EditableElement id="justserve-description" as="p">Explore local or remote volunteer opportunities with community organizations, and look for a fit with your time and skills.</EditableElement><EditableElement id="justserve-visit" as="span" className="text-link" keepDisplay>Visit JustServe <span aria-hidden="true">↗</span></EditableElement></a>
    </div><p className="content-note">Independent resources, not SR&C partners. HXP and HEFY are the same organization; HXP adopted its current name in 2021. None of these programs place volunteers in the Solomon Islands.</p></section>
    <ServiceGallery />
    <section className="journey-connect section-space"><Reveal><EditableElement id="volunteer-connect-kicker" as="p" className="section-kicker">Service starts with listening</EditableElement><h2><EditableText field="title">Bring your care. Build on local strengths.</EditableText></h2><p><EditableText field="body">Support the work of SR&C’s local team.</EditableText></p><InquiryAction type="volunteer/mentor" editId="volunteer-connect-action">Share your interest</InquiryAction></Reveal></section>
  </PageComposer></div>;
}
export function Mentorship() {
  return <><h1 tabIndex={-1}>Mentoring</h1><p>Mentoring is part of SR&C’s education work. It encourages both academic success and spiritual growth for the children and youth SR&C supports.</p><p>ADDITIONAL INFO NEEDED: open volunteer and mentor roles, who can apply, and the time commitment.</p><div className="action-row"><a className="pill pill-dark" href="#/inquiry?type=volunteer%2Fmentor">Share your mentoring interest <span aria-hidden="true">↗</span></a><a className="cta-link" href="#/volunteer">Back to volunteer options <span aria-hidden="true">→</span></a></div><p className="content-note">An inquiry is a conversation, not a commitment.</p></>;
}
