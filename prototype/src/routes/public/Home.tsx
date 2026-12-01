import { SocialPresence } from '../../components/SocialPresence';
import { ProspectiveCollaborators } from '../../components/ProspectiveCollaborators';
import { PageComposer, EditableText, EditableImage, MediaCredit, EditableElement } from '../../editor/PageComposer';
import { PathChoice } from '../../components/PathChoice';
import { ServiceGallery } from './Journeys';
import { useId, useState } from 'react';
import { Landscape } from '../../components/Landscape';
import { Wordmark } from '../../components/Wordmark';
import { Reveal } from '../../components/Reveal';
import { pillars, resultsMessage, type InquiryType } from '../../fixtures/public';
import { zeffyDonationUrl } from '../../config/donations';

const paths: { id: string; name: string; detail: string; title: string; description: string; items: string[]; type: InquiryType }[] = [
  { id: 'donor', name: 'Donors & funders', detail: 'Make possibility practical', title: 'A little care. A bigger possibility.', description: 'Explore supporting education, basic human needs and job creation with SR&C.', items: ['Choose the pillars you care about', 'Share the kind of support you have in mind', 'Start a conversation with the team'], type: 'donor' },
  { id: 'university', name: 'Universities', detail: 'Bring ideas into the world', title: 'Learning that reaches beyond campus.', description: 'Explore how student projects, research and expertise could connect with SR&C.', items: ['Tell us about your university and program', 'Explore a pillar that fits your expertise', 'Discuss a possible collaboration'], type: 'university' },
  { id: 'business', name: 'Businesses & NGOs', detail: 'Build something together', title: 'Different strengths. Shared purpose.', description: 'Start a conversation about expertise, in-kind support or a potential partnership.', items: ['Introduce your organization', 'Share your interests and capabilities', 'Explore the right partnership'], type: 'business' },
  { id: 'volunteer', name: 'Volunteers & mentors', detail: 'Share what you know', title: 'Your experience could open a door.', description: 'Express interest in volunteering or mentoring. Activities and availability are awaiting confirmation.', items: ['Tell us what you would like to contribute', 'Share your skills and interests', 'Ask about future opportunities'], type: 'volunteer/mentor' },
];
const descriptions = ['Room to learn. Space to grow.', 'Care starts with the essentials.', 'Opportunity begins with a first step.'];
const photos = ['palm-island', 'shoreline', 'island-coast'] as const;
const questions = [
  ['about', 'What is SR&C?', 'Solomon Rise and Care Association focuses on three pillars: education, basic human needs and job creation. Organization history and detailed program information are awaiting client approval.'],
  ['involvement', 'How can I get involved?', 'Explore the donor, funder, university, business or volunteer paths. In this local prototype, inquiries demonstrate the journey using fictional inputs only.'],
  ['donations', 'Can I donate through this website?', zeffyDonationUrl() ? 'Work With Us links to SR&C’s Zeffy donation form. Zeffy handles card or bank payment; this website does not collect payment details.' : 'This prototype has no payment or checkout. The Work With Us page lets you explore a donor or funder inquiry; the actual donation destination is still to be confirmed.'],
  ['impact', 'Where can I see the impact?', 'Impact & Accountability will contain approved results, their definitions and reporting dates. No unverified impact figures are presented here.'],
  ['photos', 'Are these photos from SR&C?', 'Our landscape photographs show Uepi, Marovo Lagoon and Nggatokae in the Solomon Islands. The donor invitation shows an archival agriculture lesson led by a local teacher in 2013. The volunteer invitation and international gallery use separately labeled archival service photographs from Cambodia and Ecuador. They are not SR&C projects or beneficiaries.'],
];

/** Duplicated editor sections keep their controls and selected option independent. */
function SupportSection() {
  const panelId = useId();
  const [selected, setSelected] = useState(0);
  const path = paths[selected];
  return (
    <section className="support-section section-space"><Reveal><div className="section-heading centered"><EditableElement id="support-kicker" as="p" className="section-kicker">Find your place</EditableElement><EditableElement id="support-heading" as="h2">There’s more than one way<br /><em>to make a difference.</em></EditableElement><EditableElement id="support-description" as="p">Bring your care, your ideas or your experience.</EditableElement></div></Reveal>
      <div className="support-picker"><div className="support-options" aria-label="Ways to support">{paths.map((item, index) => <button key={item.name} type="button" aria-pressed={selected === index} aria-controls={panelId} onClick={() => setSelected(index)}><span className="support-icon" aria-hidden="true">{["♡", "⌘", "◇", "✧"][index]}</span><span><strong>{item.name}</strong><small>{item.detail}</small></span></button>)}</div>
        <div className="support-stage"><div className="stage-cloud cloud-one" aria-hidden="true" /><div className="stage-cloud cloud-two" aria-hidden="true" /><div id={panelId} className="support-detail" aria-live="polite"><div className="detail-label"><span className="status-dot" /> A place for {path.name.toLowerCase()}</div><div className="support-copy" key={path.name}><EditableElement id={`support-${path.id}-title`} as="h3">{path.title}</EditableElement><EditableElement id={`support-${path.id}-description`} as="p">{path.description}</EditableElement><ul>{path.items.map(item => <li key={item}><span aria-hidden="true">↗</span>{item}</li>)}</ul><EditableElement id={`support-${path.id}-action`} as="a" className="pill pill-dark" href={`#/inquiry?type=${encodeURIComponent(path.type)}`}>Explore a demo inquiry <span aria-hidden="true">→</span></EditableElement></div></div></div>
      </div>
    </section>
  );
}

export function Home({ headline }: { headline: string }) {
  return <div className="cirro-home"><PageComposer page="home">
    <section className="island-hero" aria-label="Welcome to SR&C">
      <EditableImage fallback="island-coast" eager className="hero-landscape" />
      <div className="hero-shade" />
      <div className="hero-intro">
        <div className="hero-title"><h1 tabIndex={-1}><EditableText field="title">{headline}</EditableText></h1></div>
        <div className="hero-description"><p><EditableText field="body">Education. Basic human needs. Job creation.</EditableText></p><div className="action-row"><EditableElement id="get-involved-action" as="a" className="pill pill-white" href="#/get-involved">Get involved <span aria-hidden="true">↗</span></EditableElement><EditableElement id="learn-more-action" as="a" className="pill pill-glass" href="#/about">Learn more <span aria-hidden="true">→</span></EditableElement></div></div>
      </div>
      <Wordmark className="hero-wordmark" /><div className="hero-bubbles" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <EditableElement as="span" key={i} id={`bubble-${i+1}`} kind="decoration" aria-label={`Bubble ${i+1}`} />)}</div>
      <div className="hero-bottom"><span>Care today. Possibility tomorrow.</span><span><MediaCredit fallback="island-coast" /></span><a href="#/about" aria-label="Discover SR&C">↓</a></div>
    </section>

    <section className="intro-section section-space"><Reveal><EditableElement id="intro-kicker" as="p" className="section-kicker"><span /> Our purpose</EditableElement><h2><EditableText field="title">Family at the heart. Community in every step.</EditableText></h2><p><EditableText field="body">Our purpose is to support education, essential care and locally led opportunities in the Solomon Islands, so families have more choices and communities can shape their own future.</EditableText></p><EditableElement id="intro-about-action" as="a" className="text-link" href="#/about">Get to know SR&amp;C <span aria-hidden="true">↗</span></EditableElement><small className="content-note">Proposed mission wording · awaiting client approval</small></Reveal></section>

    <ProspectiveCollaborators />

    <PathChoice />

    <section className="pillar-section section-space"><Reveal><div className="section-heading"><div><EditableElement id="pillars-kicker" as="p" className="section-kicker">What we do</EditableElement><EditableElement id="pillars-heading" as="h2">Learning. Care.<br /><em>A living, made locally.</em></EditableElement></div><EditableElement id="pillars-description" as="p">Three connected pillars, with families and community at the heart.</EditableElement></div></Reveal>
      <div className="pillar-grid">{pillars.map((pillar, index) => <Reveal key={pillar.slug} className="pillar-reveal"><article className="pillar-card"><a className="pillar-photo" href={`#/pillars/${pillar.slug}`} aria-label={`Explore ${pillar.name.toLowerCase()}`}><Landscape image={photos[index]} /><span className="round-arrow" aria-hidden="true">↗</span></a><div className="pillar-number">0{index + 1}</div><div className="pillar-caption"><EditableElement id={`pillar-${pillar.slug}-title`} as="h3">{pillar.name}</EditableElement><EditableElement id={`pillar-${pillar.slug}-description`} as="p">{descriptions[index]}</EditableElement><EditableElement id={`pillar-${pillar.slug}-action`} as="a" className="text-link" href={`#/pillars/${pillar.slug}`}>Explore {pillar.name.toLowerCase()} <span aria-hidden="true">→</span></EditableElement></div></article></Reveal>)}</div>
      <p className="content-note">Solomon Islands landscapes · program photographs awaiting approval.</p>
    </section>

    <section className="island-feature"><EditableImage fallback="shoreline" /><div className="feature-shade" /><Reveal><EditableElement id="islands-kicker" as="p" className="section-kicker">People. Place. Possibility.</EditableElement><h2><EditableText field="title">A place full of life. A future shaped together.</EditableText></h2><p><EditableText field="body">Community is at the center. We’re here to listen, build on local strengths and support the opportunities people choose for themselves.</EditableText></p><EditableElement id="islands-action" as="a" className="pill pill-white" href="#/solomon-islands">Explore the Solomon Islands <span aria-hidden="true">↗</span></EditableElement></Reveal><small><MediaCredit fallback="shoreline" /></small></section>

    <SupportSection />

    <section className="accountability-section"><Landscape image="island-coast" /><div className="night-shade" /><Reveal><EditableElement id="accountability-kicker" as="p" className="section-kicker">Care, with accountability</EditableElement><EditableElement id="accountability-heading" as="h2">Good intentions.<br /><em>Clear evidence.</em></EditableElement><EditableElement id="accountability-description" as="p">Support should come with understanding. Explore how results, resources and the work behind them will be shared.</EditableElement><EditableElement id="accountability-action" as="a" className="pill pill-white" href="#/impact">Impact &amp; Accountability <span aria-hidden="true">↗</span></EditableElement></Reveal><div className="accountability-grid">{['Money raised', 'People helped', 'Jobs created'].map(label => <Reveal key={label}><h3>{label}</h3><p>Awaiting approved data</p></Reveal>)}</div><p className="content-note">{resultsMessage}</p></section>

    <ServiceGallery />

    <section className="faq-section section-space"><Reveal><div><EditableElement id="faq-kicker" as="p" className="section-kicker">A little more clarity</EditableElement><EditableElement id="faq-heading" as="h2">Questions,<br /><em>answered.</em></EditableElement><EditableElement id="faq-description" as="p">Get to know the work and how to take part.</EditableElement><EditableElement id="faq-contact-action" as="a" className="text-link" href="#/contact">Talk to us <span aria-hidden="true">↗</span></EditableElement></div></Reveal><div className="faq-list">{questions.map(([id, question, answer]) => <details key={question}><summary><EditableElement id={`faq-${id}-question`} as="span">{question}</EditableElement><span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>

    <SocialPresence />

    <section className="closing-section"><EditableImage fallback="palm-island" /><div className="feature-shade" /><Reveal><EditableElement id="closing-kicker" as="p" className="section-kicker">The next chapter starts with care</EditableElement><h2><EditableText field="title">Be part of what comes next.</EditableText></h2><div className="action-row"><EditableElement id="get-involved-action" as="a" className="pill pill-white" href="#/get-involved">Get involved <span aria-hidden="true">↗</span></EditableElement><EditableElement id="closing-story-action" as="a" className="pill pill-glass" href="#/about">Our story <span aria-hidden="true">→</span></EditableElement></div></Reveal><small><MediaCredit fallback="palm-island" /></small></section>
  </PageComposer></div>;
}
