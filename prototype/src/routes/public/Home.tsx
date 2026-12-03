import { SocialPresence } from '../../components/SocialPresence';
import { ProspectiveCollaborators } from '../../components/ProspectiveCollaborators';
import { PageComposer, EditableText, EditableImage, MediaCredit, EditableElement } from '../../editor/PageComposer';
import { ServiceGallery } from './Journeys';
import { useContext, useId, useState } from 'react';
import { Landscape } from '../../components/Landscape';
import { Reveal } from '../../components/Reveal';
import { pillars, resultsMessage, type InquiryType } from '../../fixtures/public';
import { DonorPageVisible, giving, givingPath } from '../../config/donations';
import { Marked } from '../../components/Needed';

const paths: { id: string; name: string; detail: string; title: string; description: string; items: string[]; type: InquiryType }[] = [
  { id: 'donor', name: 'Donors & funders', detail: 'Make possibility practical', title: 'Help families stay in school, safe and at work.', description: 'Support school fees, clean water, housing repair and local jobs. Funding so far has come mainly from the Lindley family and Orchard Charities, and SR&C is growing its donor base.', items: ['Choose the pillars you care about', 'Share the kind of support you have in mind', 'Start a conversation with the team'], type: 'donor' },
  { id: 'university', name: 'Universities', detail: 'Bring ideas into the world', title: 'Student teams, real problems.', description: 'SR&C is planning a project board where university teams can apply to work on open problems, with funding released at milestones. ADDITIONAL INFO NEEDED: the list of open problems and how teams apply.', items: ['Tell us about your university and program', 'Explore a pillar that fits your expertise', 'Discuss a possible collaboration'], type: 'university' },
  { id: 'business', name: 'Businesses & NGOs', detail: 'Build something together', title: 'Different strengths. Shared purpose.', description: 'Offer expertise, in-kind support or a partnership. SR&C is planning its own businesses, including a café and shave ice shop and a farming and gardens project.', items: ['Introduce your organization', 'Share your interests and capabilities', 'Explore the right partnership'], type: 'business' },
  { id: 'volunteer', name: 'Volunteers', detail: 'Give your time', title: 'Your time could open a door.', description: 'Tell us how you could volunteer. ADDITIONAL INFO NEEDED: open volunteer roles and availability.', items: ['Tell us what you would like to contribute', 'Share your skills and interests', 'Ask about future opportunities'], type: 'volunteer/mentor' },
];
const descriptions = ['977 children and youth in school this year, with school fees paid from nursery to Form 7.', '105 water and sanitation stations built, serving 450+ people, plus home repair and food support.', '110 local employees, and new SR&C-owned businesses being planned.'];
const photos = ['education-kids', 'water-tank-workers', 'field-officers'] as const;
const questions = (live: boolean) => [
  ['about', 'What is SR&C?', 'Solomon Rise and Care Association (SR&C) is a non-profit charitable association in Honiara, Solomon Islands. It was founded in 2025 by Corey and Janis Lindley and works in three areas: education, basic human needs and job creation.'],
  ['involvement', 'How can I get involved?', 'Choose the path that fits you on the Work With Us page: donor or funder, university, business or NGO, or volunteer and mentor. Each path ends at an inquiry form.'],
  ['donations', 'Can I donate through this website?', live
    ? 'Choose Donate to give through Zeffy. You don’t need an SR&C account. Any contribution to Zeffy is optional and separate from your gift.'
    : 'Online giving is not available yet. You can still ask our team about making a gift.'],
  ['impact', 'Where can I see the impact?', 'The Impact & Accountability page shows SR&C’s headline results and how funds are received, used and reported. ADDITIONAL INFO NEEDED: annual reports, governance documents and the impact map locations.'],
];

/** Duplicated editor sections keep their controls and selected option independent. */
function SupportSection() {
  const visible = useContext(DonorPageVisible);
  const panelId = useId();
  const [selected, setSelected] = useState(0);
  const path = paths[selected];
  return (
    <section className="support-section section-space"><Reveal><div className="section-heading centered"><EditableElement id="support-kicker" as="p" className="section-kicker">Find your place</EditableElement><EditableElement id="support-heading" as="h2">There’s more than one way<br /><em>to make a difference.</em></EditableElement><EditableElement id="support-description" as="p">Bring your care, your ideas or your experience.</EditableElement></div></Reveal>
      <div className="support-picker"><div className="support-options" aria-label="Ways to support">{paths.map((item, index) => <button key={item.name} type="button" aria-pressed={selected === index} aria-controls={panelId} onClick={() => setSelected(index)}><span className="support-icon" aria-hidden="true">{["♡", "⌘", "◇", "✧"][index]}</span><span><strong>{item.name}</strong><small>{item.detail}</small></span></button>)}</div>
        <div className="support-stage"><div className="stage-cloud cloud-one" aria-hidden="true" /><div className="stage-cloud cloud-two" aria-hidden="true" /><div id={panelId} className="support-detail" aria-live="polite"><div className="detail-label"><span className="status-dot" /> A place for {path.name.toLowerCase()}</div><div className="support-copy" key={path.name}><EditableElement id={`support-${path.id}-title`} as="h3">{path.title}</EditableElement><EditableElement id={`support-${path.id}-description`} as="p">{path.description}</EditableElement><ul>{path.items.map(item => <li key={item}><span aria-hidden="true">↗</span>{item}</li>)}</ul>{path.id === 'donor' && visible && giving && <a className="pill pill-dark support-donate" href={givingPath}>Donate <span aria-hidden="true">→</span></a>}<EditableElement id={`support-${path.id}-action`} as="a" className="pill pill-dark" href={`#/inquiry?type=${encodeURIComponent(path.type)}`}>Send an inquiry <span aria-hidden="true">→</span></EditableElement></div></div></div>
      </div>
    </section>
  );
}

/** Keep the editor's original inquiry link when giving is unconfigured. */
function HomeGivingAction({ visible }: { visible: boolean }) {
  const style = 'pill pill-glass pill-donate';
  if (!visible) return <a className={style} href="#/inquiry?type=donor">Ask about giving <span aria-hidden="true">→</span></a>;
  if (giving) return <a className={style} href={givingPath}>Donate <span aria-hidden="true">→</span></a>;
  return <EditableElement id="donate-action" as="a" className={style} href="#/work-with-us">Donate <span aria-hidden="true">→</span></EditableElement>;
}

export function Home({ headline }: { headline: string }) {
  const visible = useContext(DonorPageVisible);
  const live = visible && giving?.live === true;
  return <div className="cirro-home"><PageComposer page="home">
    <section className="island-hero" aria-label="Welcome to SR&C">
      <EditableImage fallback="group-house" eager className="hero-landscape" />
      <div className="hero-shade" />
      <EditableElement id="hero-wordmark" as="div" className="hero-wordmark hero-wordmark-text">Solomon Rise and Care</EditableElement>
      <div className="hero-intro">
        <div className="hero-title visually-hidden"><h1 tabIndex={-1}><EditableText field="title">{headline}</EditableText></h1></div>
        <div className="hero-description"><p className="visually-hidden"><EditableText field="body">Education. Basic human needs. Job creation.</EditableText></p><div className="action-row"><EditableElement id="learn-more-action" as="a" className="pill pill-glass" href="#/about">Learn more <span aria-hidden="true">→</span></EditableElement><HomeGivingAction visible={visible} /></div></div>
      </div>
      <div className="hero-bottom"><span aria-hidden="true">{headline}</span><span><MediaCredit fallback="group-house" /></span><a href="#/about" aria-label="Discover SR&C">↓</a></div>
    </section>

    <section className="intro-section section-space"><Reveal><EditableElement id="intro-kicker" as="p" className="section-kicker"><span /> Our mission</EditableElement><h2><EditableText field="title">Uplifting families in the Solomon Islands.</EditableText></h2><p><EditableText field="body">Solomon Rise and Care Association bridges the gap between need and opportunity, so families can live with dignity, faith and self-reliance. We keep children in school, provide clean water, repair homes and create jobs for local people.</EditableText></p><EditableElement id="intro-about-action" as="a" className="text-link" href="#/about">Get to know SR&amp;C <span aria-hidden="true">↗</span></EditableElement><small className="content-note">Founded in 2025 · Based in Honiara, Solomon Islands</small></Reveal></section>

    <ProspectiveCollaborators />

    <section className="pillar-section section-space"><Reveal><div className="section-heading"><div><EditableElement id="pillars-kicker" as="p" className="section-kicker">Our three pillars</EditableElement><EditableElement id="pillars-heading" as="h2">Education, basic human needs and job creation.</EditableElement></div><EditableElement id="pillars-description" as="p">Each pillar supports the others, with strong families at the center.</EditableElement></div></Reveal>
      <div className="pillar-grid">{pillars.map((pillar, index) => <Reveal key={pillar.slug} className="pillar-reveal"><article className="pillar-card"><a className="pillar-photo" href={`#/pillars/${pillar.slug}`} aria-label={`Explore ${pillar.name.toLowerCase()}`}><Landscape image={photos[index]} /><span className="round-arrow" aria-hidden="true">↗</span></a><div className="pillar-number">0{index + 1}</div><div className="pillar-caption"><EditableElement id={`pillar-${pillar.slug}-title`} as="h3">{pillar.name}</EditableElement><EditableElement id={`pillar-${pillar.slug}-description`} as="p">{descriptions[index]}</EditableElement><EditableElement id={`pillar-${pillar.slug}-action`} as="a" className="text-link" href={`#/pillars/${pillar.slug}`}>Explore {pillar.name.toLowerCase()} <span aria-hidden="true">→</span></EditableElement></div></article></Reveal>)}</div>
      <p className="content-note">Photos: <mark className="needed">ADDITIONAL INFO NEEDED</mark> photographer, location and consent for the people shown.</p>
    </section>

    <section className="island-feature"><EditableImage fallback="education-kids" /><div className="feature-shade" /><Reveal><EditableElement id="islands-kicker" as="p" className="section-kicker">The people we serve</EditableElement><h2><EditableText field="title">Families waiting on a start.</EditableText></h2><p><EditableText field="body">About 61% of people in the Solomon Islands live on less than $3.65 a day. Each year about 9,000 young people enter the job market, but only about 2,100 formal jobs are created. SR&C works with the families and young people who need that start the most.</EditableText></p></Reveal><small><MediaCredit fallback="education-kids" /></small></section>

    <SupportSection />

    <section className="accountability-section"><Landscape image="island-coast" /><div className="night-shade" /><Reveal><EditableElement id="accountability-kicker" as="p" className="section-kicker">Results and accountability</EditableElement><EditableElement id="accountability-heading" as="h2">Good intentions.<br /><em>Clear evidence.</em></EditableElement><EditableElement id="accountability-description" as="p">Headline results as of November 2026, from SR&C program data. Funding is reported monthly to donors and authorities.</EditableElement><EditableElement id="accountability-action" as="a" className="pill pill-white" href="#/impact">Impact &amp; Accountability <span aria-hidden="true">↗</span></EditableElement></Reveal><div className="accountability-grid">{[['977', 'children and youth in school'], ['105', 'water and sanitation stations built'], ['110', 'local employees']].map(([number, label]) => <Reveal key={label}><h3>{number}</h3><p>{label}</p></Reveal>)}</div><p className="content-note">{resultsMessage} Funds raised and spent: <mark className="needed">ADDITIONAL INFO NEEDED</mark> · <a href="#/impact">See the impact map</a></p></section>

    <ServiceGallery />

    <section className="faq-section section-space"><Reveal><div><EditableElement id="faq-kicker" as="p" className="section-kicker">A little more clarity</EditableElement><EditableElement id="faq-heading" as="h2">Questions,<br /><em>answered.</em></EditableElement><EditableElement id="faq-description" as="p">Get to know the work and how to take part.</EditableElement><EditableElement id="faq-contact-action" as="a" className="text-link" href="#/contact">Talk to us <span aria-hidden="true">↗</span></EditableElement></div></Reveal><div className="faq-list">{questions(live).map(([id, question, answer]) => <details key={question}><summary><EditableElement id={`faq-${id}-question`} as="span">{question}</EditableElement><span aria-hidden="true">+</span></summary>{id === 'about' || id === 'involvement'
        ? <EditableElement id={`faq-${id}-answer`} as="p">{answer}</EditableElement>
        : <p><Marked text={answer} />{id === 'donations' && <> <a className="giving-faq-link" href={live ? givingPath : '#/inquiry?type=donor'}>{live ? 'Donate' : 'Ask about giving'}</a></>}</p>}</details>)}</div></section>

    <SocialPresence />

    <section className="closing-section"><EditableImage fallback="palm-island" /><div className="feature-shade" /><Reveal><EditableElement id="closing-kicker" as="p" className="section-kicker">Join us</EditableElement><h2><EditableText field="title">Be part of what comes next.</EditableText></h2><div className="action-row"><EditableElement id="closing-story-action" as="a" className="pill pill-glass" href="#/about">Our story <span aria-hidden="true">→</span></EditableElement></div></Reveal><small><MediaCredit fallback="palm-island" /></small></section>
  </PageComposer></div>;
}
