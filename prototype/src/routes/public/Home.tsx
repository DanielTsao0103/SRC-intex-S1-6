import { HighlightsContext, islandContext, useSiteNumbers } from '../../data/SiteNumbersContext';
import { homepageAlternative, originalHistory, originalNumbers, type HistoricalFigure, type ProgramFigures, type Highlight } from '../../data/siteNumbers';
import { MissionOverview } from './MissionOverview';
import { SocialPresence } from '../../components/SocialPresence';
import { ProspectiveCollaborators } from '../../components/ProspectiveCollaborators';
import { safeHref } from '../../editor/model';
import { ActionCard, EditableQuestion, SectionContext, PageComposer, EditableText, EditableImage, MediaCredit, EditableElement } from '../../editor/PageComposer';
import { hostedEditor } from '../../editor/hosted';
import { ServiceGallery } from './Journeys';
import { useContext, useId, useState } from 'react';
import { DeferredPhoto } from '../../components/DeferredPhoto';
import { pictureCredit, pictureProps, useSectionPictures } from '../../components/SitePictures';
import { Reveal } from '../../components/Reveal';
import { pillars, type InquiryType } from '../../fixtures/public';
import { useTickerSnapshot } from '../../data/measurementTickers';
import { DonorPageVisible, giving } from '../../config/donations';
import { MajorGiftNotice } from '../../components/MajorGiftNotice';
import { HeroLogo } from '../../components/HeroLogo';
import { Marked } from '../../components/Needed';

const paths: { id: string; name: string; detail: string; title: string; description: string; items: string[]; type: InquiryType }[] = [
  { id: 'donor', name: 'Donors & funders', detail: 'Make possibility practical', title: 'Help families stay in school, safe and at work.', description: 'Support school fees, clean water, housing repair and local jobs. Funding so far has come mainly from the Lindley family and Orchard Charities, and SR&C is growing its donor base.', items: ['Choose the pillars you care about', 'Share the kind of support you have in mind', 'Start a conversation with the team'], type: 'donor' },
  { id: 'university', name: 'Universities', detail: 'Bring ideas into the world', title: 'What would your team try?', description: 'Explore sample problems in education, basic human needs and job creation. Share an idea your team would like to test.', items: ['Tell us about your university and program', 'Explore a pillar that fits your expertise', 'Discuss a possible collaboration'], type: 'university' },
  { id: 'business', name: 'Businesses & NGOs', detail: 'Build something together', title: 'Different strengths. Shared purpose.', description: 'Offer expertise, in-kind support or a partnership. SR&C is planning its own businesses, including a café and shave ice shop and a farming and gardens project.', items: ['Introduce your organization', 'Share your interests and capabilities', 'Explore the right partnership'], type: 'business' },
  { id: 'volunteer', name: 'Volunteers', detail: 'Give your time', title: 'Your time could open a door.', description: 'Tell us how you could volunteer.', items: ['Tell us what you would like to contribute', 'Share your skills and interests', 'Ask about future opportunities'], type: 'volunteer/mentor' },
];
const descriptions = ['School fees and supplies help children and youth stay in school.', 'Clean water, sanitation, home repairs and food support help families meet basic needs.', 'Local crews do the work, and SR&C is planning businesses to create employment.'];
const photos = ['education-kids', 'water-tank-workers', 'field-officers'] as const;
const programFigures = [
  { key: 'educationServices', label: 'Recorded education service instances', empty: 'No released education service counts yet.' },
  { key: 'basicNeedsServices', label: 'Recorded basic-needs service instances', empty: 'No released basic-needs service counts yet.' },
  { key: 'paidEmployees', label: 'Paid employees at reporting businesses', empty: 'No released paid employee counts yet.' },
] as const;
function StaffFigure({ report }: { report: Highlight }) {
  return <>{report.amount.toLocaleString('en')}{report.lowerBound && '+'}
    <small className="content-note"> SR&amp;C report · <time dateTime={report.month}>{report.month}</time></small>
  </>;
}
const emptyProgramFigures: ProgramFigures = { educationServices: null, basicNeedsServices: null, paidEmployees: null, totalServices: null, sample: false, asOf: null };
const questions = (live: boolean, founded: number) => [
  ['about', 'What is SR&C?', 'Solomon Rise and Care Association (SR&C) is a non-profit charitable association in Honiara, Solomon Islands. It was founded in ' + founded + ' by Corey and Janis Lindley and works in three areas: education, basic human needs and job creation.'],
  ['involvement', 'How can I get involved?', 'Choose the path that fits you on the Work With Us page: donor or funder, university, business or NGO, or volunteer and mentor. Each path ends at an inquiry form.'],
  ['donations', 'Can I donate through this website?', live
    ? 'On Work With Us, choose “Donate with Zeffy” below the three paths. You don’t need an SR&C account. Any contribution to Zeffy is optional and separate from your gift.'
    : 'Online giving is not available yet. You can still ask our team about making a gift.'],
  ['impact', 'Where can I see the impact?', 'The Impact & Accountability page shows SR&C’s headline results and how funds are received, used and reported.'],
];

/** Duplicated editor sections keep their controls and selected option independent. */
function SupportSection() {
  const panelId = useId();
  const [selected, setSelected] = useState(0);
  const path = paths[selected];
  return (
    <section className="support-section section-space"><Reveal><div className="section-heading centered"><EditableElement id="support-kicker" as="p" className="section-kicker">Find your place</EditableElement><EditableElement id="support-heading" as="h2">There’s more than one way<br /><em>to make a difference.</em></EditableElement><EditableElement id="support-description" as="p">Bring your care, your ideas or your experience.</EditableElement></div></Reveal>
      <div className="support-picker"><div className="support-options" aria-label="Ways to support">{paths.map((item, index) => <ActionCard key={item.id} id={`support-${item.id}-choice-action`} label={item.name} detail={item.detail}
        pressed={selected === index} controls={panelId} onClick={() => setSelected(index)}
        icon={<span className="support-icon" aria-hidden="true">{["♡", "⌘", "◇", "✧"][index]}</span>} />)}</div>
        <div className="support-stage"><div className="stage-cloud cloud-one" aria-hidden="true" /><div className="stage-cloud cloud-two" aria-hidden="true" /><div id={panelId} className="support-detail" aria-live="polite"><div className="detail-label"><span className="status-dot" /> A place for {path.name.toLowerCase()}</div><div className="support-copy" key={path.name}><EditableElement id={`support-${path.id}-title`} as="h3">{path.title}</EditableElement><EditableElement id={`support-${path.id}-description`} as="p">{path.description}</EditableElement><ul>{path.items.map(item => <li key={item}><span aria-hidden="true">↗</span>{item}</li>)}</ul><EditableElement id={`support-${path.id}-action`} as="a" className="pill pill-dark" href={`#/inquiry?type=${encodeURIComponent(path.type)}`}>Send an inquiry <span aria-hidden="true">→</span></EditableElement></div></div></div>
      </div>
    </section>
  );
}

/** Keep the original homepage action, with an inquiry fallback for an unpublished page. */
function HomeGivingAction({ visible }: { visible: boolean }) {
  const style = 'pill pill-glass pill-donate';
  if (!visible) return <EditableElement as="a" id="donate-action" className={style} href="#/inquiry?type=donor">Ask about giving <span aria-hidden="true">→</span></EditableElement>;
  return <EditableElement id="donate-action" as="a" className={style} href="#/work-with-us">Donate <span aria-hidden="true">→</span></EditableElement>;
}

function PillarGrid() {
  const pictureFor = useSectionPictures();
  const section = useContext(SectionContext);
  function pillarLink(slot: string, slug: string) {
    const item = section?.elements?.[slot + '-action'];
    if (item?.hidden) return undefined;
    return safeHref(item?.href) ? item.href : '#/pillars/' + slug;
  }
  const cards = pillars.map(pillar => ({
    ...pillar, slot: `pillar-${pillar.slug}`, picture: pictureFor(`pillar-${pillar.slug}`),
  }));
  return <>
    <div className="pillar-grid">{cards.map(({ slug, name, slot, picture }, index) =>
      <Reveal key={slug} className="pillar-reveal">
        <article className="pillar-card">
          <a className="pillar-photo" href={pillarLink(slot, slug)} aria-label={`Explore ${name.toLowerCase()}`}>
            <DeferredPhoto {...pictureProps(slot, `${name} pillar photo`, picture, photos[index])}
              className="landscape" width={1000} height={slug === 'education' ? 750 : 1333} decoding="async" />
            <span className="round-arrow" data-select-action={slot + "-action"} aria-hidden="true">↗</span>
          </a>
          <div className="pillar-number">0{index + 1}</div>
          <div className="pillar-caption">
            <EditableElement id={`${slot}-title`} as="h3">{name}</EditableElement>
            <EditableElement id={`${slot}-overview`} as="p">{descriptions[index]}</EditableElement>
            <EditableElement id={`${slot}-action`} as="a" className="text-link" href={`#/pillars/${slug}`}>Explore {name.toLowerCase()} <span aria-hidden="true">→</span></EditableElement>
          </div>
        </article>
      </Reveal>
    )}</div>
    {cards.map(({ slot, name, picture }) => picture &&
      <p key={slot} className="content-note">{name} · {pictureCredit(picture)}</p>)}
    
  </>;
}

function AccountabilitySection() {
  const pictureFor = useSectionPictures();
  const picture = pictureFor('accountability-background');
  const { data: snapshot, failed, retry } = useTickerSnapshot<ProgramFigures>('/public/field/program-figures?preview=1', 30_000, hostedEditor);
  const data = hostedEditor ? snapshot : emptyProgramFigures;
  const reports = useContext(HighlightsContext);
  const history = useTickerSnapshot<HistoricalFigure[]>('/public/field/history', 30_000, hostedEditor);
  const figures = programFigures.map(({ key, label, empty }) => {
    const report = reports[key];
    if (report) return { key, label, value: report.amount.toLocaleString('en') + (report.lowerBound ? '+' : ''),
      date: report.month, source: 'SR&C staff report' };
    const prior = homepageAlternative(key, data, hostedEditor ? history.data : originalHistory, reports);
    if (prior) return { key, label: prior.label, value: prior.value, date: prior.month, source: prior.source };
    const raw = data?.[key];
    const date = data?.[`${key}AsOf`];
    const waiting = hostedEditor && !history.data && !history.failed;
    return { key, label, value: raw != null && /^\d+$/.test(raw) ? BigInt(raw).toLocaleString('en') : null,
      date: key === 'paidEmployees' ? date?.slice(0, 7) : date, source: 'Field reports',
      empty: failed || history.failed ? 'Results unavailable' : waiting ? 'Loading…' : empty };
  });
  const needsHistory = history.failed && figures.some(figure => figure.value === null);
  return <section className="accountability-section" aria-label="Program results">
    <DeferredPhoto {...pictureProps('accountability-background', 'Accountability background', picture, 'island-coast')}
      className="landscape" width={1800} height={1200} decoding="async" />
    <div className="night-shade" />
    <Reveal>
      <EditableElement id="accountability-kicker" as="p" className="section-kicker">Results and accountability</EditableElement>
      <EditableElement id="accountability-heading" as="h2">Good intentions.<br /><em>Clear evidence.</em></EditableElement>
      <EditableElement id="accountability-overview" as="p">Explore education, basic needs and employment across the Solomon Islands.</EditableElement>
      <EditableElement id="accountability-action" as="a" className="pill pill-white" href="#/impact">Impact &amp; Accountability <span aria-hidden="true">↗</span></EditableElement>
    </Reveal>
    {data?.sample && <p className="impact-sample">Sample data · Fictional reports and counts for demonstration</p>}
    {reports.totalServices ? <p className="impact-total"><strong><StaffFigure report={reports.totalServices} /></strong> times people received help across all programs</p>
      : data?.totalServices != null && <p className="impact-total"><strong>{BigInt(data.totalServices).toLocaleString('en')}</strong> times people received help across all programs</p>}
    {failed && <div>
      <p role="status">Program results are unavailable.</p>
      <button type="button" className="pill pill-white" onClick={retry}>Retry loading program results</button>
    </div>}
    {!data && !failed ? <div className="accountability-grid"><p role="status">Loading program results…</p></div>
      : <dl className="accountability-grid">{figures.map(({ key, label, value, date, source, empty }) =>
        <div key={key} className="accountability-figure">
          <dt>{label}</dt>
          <dd className={value === null ? undefined : 'accountability-value'}>{value ?? empty}</dd>
          {value !== null && date && <dd className="accountability-date">{source} · <time dateTime={date}>
            {new Date(date.length === 7 ? date + '-01' : date).toLocaleDateString('en', {
              month: 'long', year: 'numeric', day: date.length === 7 ? undefined : 'numeric', timeZone: 'UTC',
            })}</time></dd>}
        </div>
      )}</dl>}
    {needsHistory && <button type="button" className="pill pill-white" onClick={history.retry}>Retry loading impact reports</button>}
    {(data?.totalServices != null || programFigures.some(({ key }) => data?.[key] != null && !reports[key])) &&
      <p className="content-note">{data?.asOf && <>Field reports as of {data.asOf}. </>}Service counts can include repeat services. Field employee counts use the latest released month-end report for each business.</p>}
    <p className="content-note"><a href="#/impact">See the impact map</a></p>
    {picture && <p className="content-note">{pictureCredit(picture)}</p>}
  </section>;
}

export function Home({ headline }: { headline: string }) {
  const facts = useSiteNumbers();
  const visible = useContext(DonorPageVisible);
  const live = visible && giving?.interactive === true && !giving.setupPending;
  return <div className="cirro-home"><PageComposer page="home">
    <section className="island-hero" aria-label="Welcome to SR&C">
      <EditableImage fallback="group-house" eager className="hero-landscape" />
      <div className="hero-shade" />
      <HeroLogo />
      <div className="hero-intro">
        <div className="hero-title visually-hidden"><h1 tabIndex={-1}><EditableText field="title">{headline}</EditableText></h1></div>
        <div className="hero-description"><p className="visually-hidden"><EditableText field="body">Education. Basic human needs. Job creation.</EditableText></p><div className="action-row"><EditableElement id="learn-more-action" as="a" className="pill pill-glass" href="#/about">Learn more <span aria-hidden="true">→</span></EditableElement><HomeGivingAction visible={visible} /></div></div>
      </div>
      <div className="hero-bottom"><span aria-hidden="true">{headline}</span><span><MediaCredit fallback="group-house" /></span><EditableElement id="discover-action" as="a" href="#/about" aria-label="Discover SR&C">↓</EditableElement></div>
    </section>

    <MissionOverview />

    <ProspectiveCollaborators />

    <section className="pillar-section section-space"><Reveal><div className="section-heading"><div><EditableElement id="pillars-kicker" as="p" className="section-kicker">Our three pillars</EditableElement><EditableElement id="pillars-heading" as="h2">Education, basic human needs and job creation.</EditableElement></div><EditableElement id="pillars-description" as="p">Each pillar supports the others, with strong families at the center.</EditableElement></div></Reveal>
      <PillarGrid />
    </section>

    <section className="island-feature"><EditableImage fallback="education-kids" /><div className="feature-shade" /><Reveal><EditableElement id="islands-kicker" as="p" className="section-kicker">The people we serve</EditableElement><h2><EditableText field="title">Families waiting on a start.</EditableText></h2><p><EditableText field="body" original={islandContext(originalNumbers)}>{islandContext(facts)}</EditableText></p></Reveal><small><MediaCredit fallback="education-kids" /></small></section>

    <SupportSection />

    <AccountabilitySection />

    <ServiceGallery />

    <section className="faq-section section-space"><Reveal><div><EditableElement id="faq-kicker" as="p" className="section-kicker">A little more clarity</EditableElement><EditableElement id="faq-heading" as="h2">Questions,<br /><em>answered.</em></EditableElement><EditableElement id="faq-description" as="p">Get to know the work and how to take part.</EditableElement><EditableElement id="faq-contact-action" as="a" className="text-link" href="#/contact">Talk to us <span aria-hidden="true">↗</span></EditableElement></div></Reveal><div className="faq-list">{questions(live, facts.founded).map(([id, question, answer]) => <EditableQuestion key={id} id={`faq-${id}`} question={question}
        answer={id === 'about' || id === 'involvement' ? answer : undefined}>
        <p><Marked text={answer} />{id === 'donations' && <> <MajorGiftNotice /></>}</p>
      </EditableQuestion>)}</div></section>

    <SocialPresence />

    <section className="closing-section"><EditableImage fallback="palm-island" /><div className="feature-shade" /><Reveal><EditableElement id="closing-kicker" as="p" className="section-kicker">Join us</EditableElement><h2><EditableText field="title">Be part of what comes next.</EditableText></h2><div className="action-row"><EditableElement id="closing-story-action" as="a" className="pill pill-glass" href="#/about">Our story <span aria-hidden="true">→</span></EditableElement></div></Reveal><small><MediaCredit fallback="palm-island" /></small></section>
  </PageComposer></div>;
}
