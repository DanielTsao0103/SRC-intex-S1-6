import { PageComposer, EditableText, EditableImage, MediaCredit, EditableElement } from '../../editor/PageComposer';
import { Landscape } from '../../components/Landscape';
import { Reveal } from '../../components/Reveal';
import { pillars, resultsMessage } from '../../fixtures/public';

const ways: { id: string; title: string; copy: string; action: string; href: string }[] = [
  { id: 'donor', title: 'Give', copy: 'Support education, essential care and local work.', action: 'Become a donor', href: '#/work-with-us' },
  { id: 'volunteer', title: 'Volunteer', copy: 'Share a skill or some time with locally led work.', action: 'Become a volunteer', href: '#/volunteer' },
  { id: 'university', title: 'Partner', copy: 'Universities, businesses and NGOs can start a conversation.', action: 'Start a conversation', href: '#/inquiry?type=university' },
];
const descriptions = ['Room to learn. Space to grow.', 'Care starts with the essentials.', 'Opportunity begins with a first step.'];
const photos = ['palm-island', 'shoreline', 'island-coast'] as const;

export function Home({ headline }: { headline: string }) {
  return <div className="home-v2"><PageComposer page="home">
    <section className="v2-hero" aria-label="Welcome to SR&C">
      <EditableImage fallback="solomon-dock" eager className="v2-hero-bg" />
      <div className="v2-hero-scrim" aria-hidden="true" />
      <h1 tabIndex={-1}><EditableText field="title">{headline}</EditableText></h1>
      <div className="v2-hero-copy">
        <p className="v2-lead"><EditableText field="body">Education. Basic human needs. Job creation.</EditableText></p>
        <div className="v2-actions"><EditableElement id="get-involved-action" as="a" className="v2-btn v2-btn-primary" href="#/work-with-us">Get involved</EditableElement><EditableElement id="learn-more-action" as="a" className="v2-btn v2-btn-quiet" href="#/about">Learn more</EditableElement></div>
      </div>
      <small className="v2-credit"><MediaCredit fallback="solomon-dock" /></small>
    </section>

    <section className="v2-intro"><Reveal><EditableElement id="intro-kicker" as="p" className="v2-kicker">Our purpose</EditableElement><h2><EditableText field="title">Family at the heart. Community in every step.</EditableText></h2><p><EditableText field="body">Our purpose is to support education, essential care and locally led opportunities in the Solomon Islands.</EditableText></p><small className="v2-note">Proposed wording · awaiting client approval</small></Reveal></section>

    <section className="v2-pillars"><Reveal><EditableElement id="pillars-heading" as="h2">Three connected pillars</EditableElement></Reveal>
      <div className="v2-pillar-grid">{pillars.map((pillar, index) => <Reveal key={pillar.slug}><a className="v2-pillar" href={`#/pillars/${pillar.slug}`}><span className="v2-pillar-photo"><Landscape image={photos[index]} /></span><EditableElement id={`pillar-${pillar.slug}-title`} as="h3">{pillar.name}</EditableElement><EditableElement id={`pillar-${pillar.slug}-description`} as="p">{descriptions[index]}</EditableElement></a></Reveal>)}</div>
    </section>

    <section className="v2-people"><div className="v2-people-photo"><EditableImage fallback="solomon-learning" /><small><MediaCredit fallback="solomon-learning" /></small></div><Reveal><EditableElement id="islands-kicker" as="p" className="v2-kicker">People and place</EditableElement><h2><EditableText field="title">A place full of life. A future shaped together.</EditableText></h2><p><EditableText field="body">Community is at the center.</EditableText></p><EditableElement id="islands-action" as="a" className="v2-link" href="#/solomon-islands">Explore the Solomon Islands</EditableElement></Reveal></section>

    <section className="v2-ways"><Reveal><EditableElement id="support-heading" as="h2">Find your way in</EditableElement></Reveal>
      <div className="v2-way-grid">{ways.map(way => <Reveal key={way.id}><article className="v2-way"><EditableElement id={`support-${way.id}-title`} as="h3">{way.title}</EditableElement><EditableElement id={`support-${way.id}-description`} as="p">{way.copy}</EditableElement><EditableElement id={`support-${way.id}-action`} as="a" className="v2-link" href={way.href}>{way.action}</EditableElement></article></Reveal>)}</div>
    </section>

    <section className="v2-account"><Reveal><EditableElement id="accountability-heading" as="h2">Care, with accountability</EditableElement><EditableElement id="accountability-description" as="p">Results, resources and the work behind them will be shared once they are approved.</EditableElement><EditableElement id="accountability-action" as="a" className="v2-link" href="#/impact">Impact &amp; Accountability</EditableElement><small className="v2-note">{resultsMessage}</small></Reveal></section>

    <section className="v2-closing"><div className="v2-closing-photo"><EditableImage fallback="palm-island" /></div><Reveal><h2><EditableText field="title">Be part of what comes next.</EditableText></h2><div className="v2-actions"><a className="v2-btn v2-btn-primary" href="#/work-with-us">Get involved</a></div></Reveal><small><MediaCredit fallback="palm-island" /></small></section>
  </PageComposer></div>;
}
