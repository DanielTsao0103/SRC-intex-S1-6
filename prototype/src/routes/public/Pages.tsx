import { employmentContext, localPhone, useSiteNumbers } from '../../data/SiteNumbersContext';
import { liveInquiries } from '../../data/inquiryApi';
import { NEEDED, Marked } from '../../components/Needed';
import type {ReactNode} from 'react';
import {PublicResults as LiveFieldResults} from '../../field/complete/PublicResults';
const liveResults=(pillar:string)=>import.meta.env.VITE_REQUIRE_STAFF_LOGIN!=='false'?<LiveFieldResults pillar={pillar}/>:null;
import {LinkedCard,EditableElement,EditableImage,MediaCredit} from '../../editor/PageComposer';
import { pictureProps, useSectionPictures, pictureCredit } from '../../components/SitePictures';
import { Landscape } from '../../components/Landscape';
import { pillars } from '../../fixtures/public';
import { UniversityBoard } from '../../components/UniversityBoard';
import { Startups } from './Startups';
import { ImpactDashboard } from '../../components/ImpactDashboard';
import { ReportDashboard } from '../../components/ReportDashboard';
import { useTickerSnapshot } from '../../data/measurementTickers';
import { hostedEditor } from '../../editor/hosted';
import { giving } from '../../config/donations';
import '../../styles/story-pages.css';

export function StaffDemoNotice() {
  return <p className="staff-demo-notice">Staff demo connection: successful demo submissions remain in memory in the staff queue until Reset or reload, including after leaving the form. Use fictional inputs only; nothing is sent or durably saved.</p>;
}
export function PublicPageNotice({ title, children }: { title: string; children?: ReactNode }) {
  return <section className="public-notice">
    <h1 tabIndex={-1}>{title}</h1>
    {children ?? <a className="pill pill-dark" href="#/">Return home</a>}
  </section>;
}

function Lead({id,kicker,title,children}:{id:string;kicker:string;title:string;children:ReactNode}) {
  return <header className="story-lead">{id === 'impact-heading' || id === 'privacy-heading'
    ? <p className="section-kicker">{kicker}</p>
    : <EditableElement id={`${id}-kicker`} as="p" className="section-kicker">{kicker}</EditableElement>}<EditableElement id={id} as="h1" tabIndex={-1}>{title}</EditableElement><div className="story-deck">{children}</div></header>;
}
type FactCards = {
  title: string;
  tint?: 'sand' | 'blue'; photo?: ReactNode; arches?: boolean;
} & (
  | { editId?: never; items: [heading: string, copy: string][] }
  | { editId: string; items: [heading: string, copy: string, key: string][] }
);

/** Only narrative groups opt in. Legal facts, named people and partner records stay source-owned. */
function Facts({ title, items, tint, editId, photo, arches }: FactCards) {
  return <section className={`story-block${tint ? ` story-tint-${tint}` : ''}${arches ? ' story-arches' : ''}`}>
    {editId ? <EditableElement id={`${editId}-heading`} as="h2">{title}</EditableElement> : <h2>{title}</h2>}{photo}
    <div className="story-card-grid">
      {items.map(([head, copy, key]) => {
        const id = editId && key ? `${editId}-${key}` : undefined;
        return <article key={id ?? head} className="story-card">
          {id ? <>
            <EditableElement id={`${id}-heading`} as="h3">{head}</EditableElement>
            <EditableElement id={`${id}-copy`} as="p"><Marked text={copy}/></EditableElement>
          </> : <><h3>{head}</h3><p><Marked text={copy}/></p></>}
        </article>;
      })}
    </div>
  </section>;
}
type HistoricalFigure = { metric: string; amount: number; lowerBound: boolean; month: string; source: string };
const historicalLabels: Record<string, string> = {
  school_fees: 'children and youth in school through school fees',
  wash_stations: 'WASH stations built',
  safe_water: 'people with safe water and sanitation',
  food_support: 'widows and single mothers receiving food support',
  local_employees: 'local employees',
  microloans: 'microloans provided to start small businesses',
};

function ProgramHistory({ metrics }: { metrics?: string[] }) {
  const { data, failed, retry } = useTickerSnapshot<HistoricalFigure[]>('/public/field/history', 30_000, hostedEditor || (!metrics && import.meta.env.VITE_REQUIRE_STAFF_LOGIN !== 'false'));
  if (failed) return <button type="button" onClick={retry}>Retry loading historical figures</button>;
  const figures = data?.filter(row => historicalLabels[row.metric] && (!metrics || metrics.includes(row.metric)));
  if (!figures?.length) return null;
  if (!metrics) return <HeadlineResults figures={figures} />;
  return <details className="story-block story-tint-blue program-history">
    <summary>Historical program figures</summary>
    <div className="story-results">{figures.map(row => <div key={row.metric}>
      <strong>{row.amount.toLocaleString('en')}{row.lowerBound && '+'}</strong>
      <span>{historicalLabels[row.metric]}</span>
      <span>{row.source} · {row.month}</span>
    </div>)}</div>
  </details>;
}

function HeadlineResults({ figures }: { figures: HistoricalFigure[] }) {
  const byMetric = new Map(figures.map(row => [row.metric, row]));
  const water = byMetric.get('safe_water');
  const stations = byMetric.get('wash_stations');
  // Ivy's water card combines two measures only when they describe the same period.
  const combineWater = water && stations && water.month === stations.month && water.source === stations.source;
  const order = ['school_fees', 'wash_stations', 'local_employees', 'food_support', 'microloans'];
  if (!combineWater) order.push('safe_water');
  const sharedDate = figures.every(row => row.month === figures[0].month && row.source === figures[0].source);
  const amount = (row: HistoricalFigure) => row.amount.toLocaleString('en') + (row.lowerBound ? '+' : '');
  const caption = (row: HistoricalFigure) => {
    const month = new Date(row.month + '-01T00:00:00Z').toLocaleDateString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    return `As of ${month} · Source: ${row.source}`;
  };
  return <section className="story-block story-tint-blue">
    <h2>Headline results</h2>
    <div className="story-results">{order.map(metric => {
      const row = byMetric.get(metric);
      if (!row) return null;
      return <div key={metric}>
        <strong>{amount(row)}</strong>
        <span>{metric === 'wash_stations' && combineWater
          ? `WASH stations built, serving ${amount(water)} people` : historicalLabels[metric]}</span>
        {!sharedDate && <span>{caption(row)}</span>}
      </div>;
    })}</div>
    {sharedDate && <p className="story-caption">{caption(figures[0])}</p>}
  </section>;
}
function ContactDetails() {
  const facts = useSiteNumbers();
  return <address className="story-contact-details"><strong>Solomon Rise and Care Association</strong><br/>Unit F, ACE Compound, Kukum Highway, Honiara, Solomon Islands<br/>Postal address: PO Box {facts.box}, Honiara, Solomon Islands<br/>Phone: <a href={'tel:+677' + facts.phone}>{localPhone(facts.phone)}</a> or <a href={'tel:+677' + facts.otherPhone}>{localPhone(facts.otherPhone)}</a><br/>Email: <a href="mailto:solomonriseandcare@gmail.com">solomonriseandcare@gmail.com</a></address>;
}
function ImpactMap() {
  return <section className="impact-map" id="impact-map" aria-labelledby="impact-map-heading"><h2 id="impact-map-heading">Impact map</h2><p>Explore SR&amp;C projects and businesses across the Solomon Islands. The map shows approximate locations by province.</p>
    {import.meta.env.VITE_REQUIRE_STAFF_LOGIN === 'false' ? <ImpactDashboard/> : <ReportDashboard/>}</section>;
}
export function About() {
  const founders = useSectionPictures()('founders-photo');
  const facts = useSiteNumbers();
  return <article className="story-page"><Lead id="about-heading" kicker="About SR&C" title="Uplifting families in the Solomon Islands."><EditableElement id="about-introduction" as="p">Solomon Rise and Care Association (SR&amp;C) is a non-profit charitable association based in Honiara. Our vision is to bridge the gap between need and opportunity, empowering lives of dignity, faith and self-reliance. Our motto is “Rising Together, Caring Forever.”</EditableElement></Lead>
    <section className="story-feature"><EditableElement id="about-history-kicker" as="p" className="section-kicker">Our history</EditableElement><EditableElement id="about-history-title" as="h2">Founded after a mission in the Solomon Islands.</EditableElement><EditableElement id="about-history-copy" as="p">Corey and Janis Lindley saw a complex set of humanitarian needs while living in the Solomon Islands on an {facts.missionMonths}-month mission for The Church of Jesus Christ of Latter-day Saints. With the support of local Solomon Islander citizens, they founded SR&amp;C in {facts.founded} and continue to fund it.</EditableElement></section>
    <ProgramHistory metrics={['local_employees']} />
    <figure className="story-landscape"><EditableImage fallback="shoreline" eager><Landscape image="shoreline" eager editable/></EditableImage><figcaption><MediaCredit fallback="shoreline">Nggatokae, Solomon Islands · Alex DeCiccio · CC BY-SA 4.0. Landscape, not an SR&amp;C project.</MediaCredit></figcaption></figure>
    
    <Facts title="Our founders and leadership" photo={<figure className="founders-photo"><img {...pictureProps('founders-photo', 'Founders photo', founders, 'founders', 'The SR&C founders smiling together with the water and shoreline behind them')} width="400" height="400" loading="lazy" decoding="async" style={{objectFit:"cover"}}/><figcaption>{founders ? pictureCredit(founders) : "The founders of Solomon Rise and Care Association"}</figcaption></figure>} items={[['Corey Lindley, co-founder','Corey built his career scaling multiple billion-dollar businesses in the wellness industry. He was CFO of Nu Skin Enterprises (NYSE: NUS), and both CFO and CEO of doTERRA International.'],['Janis Lindley, co-founder','Janis has founded and supports several charities, including Bridle Up Hope Mapleton, an equine therapy non-profit that blends time with horses with the principles of The 7 Habits® to help girls and women.'],['Their family',`Corey and Janis have ${facts.children} children and ${facts.grandchildren} grandchildren, and enjoy running, horse riding, golf and time with family.`],['How decisions are made','A committee guides decisions in consultation with donors and partners.']]}/>
    <section className="story-split"><div><EditableElement id="about-mission-kicker" as="p" className="section-kicker">Our mission</EditableElement><EditableElement id="about-principle-heading" as="h2">Serving vulnerable families,<br/>one family at a time.</EditableElement></div><div><EditableElement id="about-principle-copy" as="p">SR&amp;C supports education from nursery to Form 7, repairs and improves homes, provides clean water and sanitation, and offers humanitarian aid in partnership with The Church of Jesus Christ of Latter-day Saints and charitable donors. Our work is guided by gospel principles, humility and a commitment to sustainable change.</EditableElement><EditableElement id="about-agency-copy" as="p">Local Church leaders, Relief Society sisters and ministering visits help us find the families most in need. A local team in Honiara does the work, and active Church members are employed on our projects, so the work provides both service and a livelihood.</EditableElement></div></section>
    <div className="story-values">{[['01','Education','School fees, uniforms, books and mentoring from nursery to Form 7.'],['02','Basic human needs','Clean water, housing repair and food support for vulnerable families.'],['03','Job creation','Local employment, and new businesses that SR&C owns and staffs.']].map(([n,title,copy],i)=><section className="story-value" key={title}><span>{n} / Our pillars</span><EditableElement id={`about-value-${i}`} as="h2">{title}</EditableElement><EditableElement id={`about-value-${i}-copy`} as="p">{copy}</EditableElement><EditableElement id={`about-value-${i}-action`} as="a" className="text-link" href={`#/pillars/${pillars[i].slug}`}>Explore {pillars[i].name.toLowerCase()} <span aria-hidden="true">↗</span></EditableElement></section>)}</div>
    <Facts tint="sand" arches title="Our core values" editId="about-values" items={[
      ['Faith in Action', 'Every effort is rooted in gospel-centered service.', 'faith'],
      ['Compassion', 'We listen with empathy and act with respect.', 'compassion'],
      ['Integrity', 'Honesty and accountability guide all decisions.', 'integrity'],
      ['Self-Reliance', 'We build capacity for families to sustain their own progress.', 'self-reliance'],
      ['Family-Centered Support', 'Strong families are the foundation of strong communities.', 'family'],
    ]}/>
        <Facts title="Legal status" items={[['Charitable Trust',`Charitable Trust Act, CT ${facts.trustNumber} of ${facts.trustYear}.`],['Type',`Non-profit charitable association in the Solomon Islands, established in ${facts.founded}.`]]}/>
    <Facts tint="blue" title="Current partners" items={[['The Church of Jesus Christ of Latter-day Saints','Provides spiritual guidance and a humanitarian partnership. SR&C is an authorized provider of Church P-13 education funds, and local Church leaders help identify families in need.'],['Orchard Charities','SR&C’s main funder to date.'],['The Lindley family','Founders, and primary source of SR&C’s funding through their charitable giving.'],['World Vision (possible)','A possible reusable sanitary pad and menstrual health project in Makira Province. Not yet confirmed.']]}/>
    <section className="story-feature"><EditableElement id="about-sufficiency-kicker" as="p" className="section-kicker">Where we are heading</EditableElement><EditableElement id="about-sufficiency-title" as="h2">Working toward self-reliance.</EditableElement><EditableElement id="about-sufficiency-copy" as="p">Our job-creation model is to start small businesses and hire community members, so they learn to hold a job before running a business of their own. We plan to expand educational sponsorships to more families, increase water and sanitation projects in rural areas, and build sustainable funding for long-term impact.</EditableElement><EditableElement id="about-accountability-action" as="a" className="pill pill-dark" href="#/impact">Our approach to accountability <span aria-hidden="true">↗</span></EditableElement></section>
  </article>;
}
const pillarStories = {
  education: {title:'Keeping children in school.',body:'In the Solomon Islands, families pay school fees, and without help many children simply cannot attend. SR&C pays tuition from nursery to Form 7, the local equivalent of kindergarten through 12th grade.',image:'education-kids',goals:['School fees','Uniforms, books and supplies','Mentoring and next steps'],copy:['We provide tuition for children and youth from nursery to Form 7. SR&C is an authorized provider of Church P-13 education funds, so support is channeled responsibly and equitably.','Provided only to families in genuine need, particularly those with no source of income.','Mentoring encourages both academic success and spiritual growth. Where possible, we also support access to higher education and vocational training.']},
  'basic-needs': {title:'Clean water, safe homes and food support.',body:'Learning and work are easier when daily needs are met. SR&C builds water and sanitation facilities, repairs homes and supports families who have no way to earn a living. Local SR&C crews do the building, so this work also creates jobs.',image:'water-tank-workers',goals:['Clean water and sanitation','Housing repair and improvement','Food support and humanitarian aid'],copy:['Each WASH station at a member’s home includes a water tank, toilet, shower and sink. We also promote hygiene to prevent disease.','Structural repairs for widows, the elderly and single parents, and reinforcement of homes against cyclones and other natural disasters.','Food support goes to widows and single mothers with no way to earn a living and no family to help. We also extend aid during emergencies and disasters, working with local Church leaders to identify urgent needs.']},
  'job-creation': {title:'A job first, then a business.',body:'SR&C employs local people today and is starting businesses of its own so more people can learn to hold a job.',image:'field-officers',goals:['Local employment','What we learned from microloans','Our new model'],copy:['SR&C’s local employees are all members of the Church, including many local priesthood leaders. Local crews do SR&C’s building work, so the work creates jobs as well as services.','Loans went to members who had taken the Church’s Starting and Growing a Business class, but most of the businesses did not succeed. Most borrowers had never held a job, and business money often went to family needs.','SR&C starts small businesses it owns and hires community members, so they learn to hold a job before running a business of their own. Two six-month pilots are being planned.']},
} as const;
function EducationSample() {
  const projects=[['School fee support','Honiara, Guadalcanal','Tuition for 42 students from nursery to Form 7.','42 students'],['Uniforms and books','Gizo, Western Province','School uniforms and books for the start of the term.','65 students'],['Form 7 completion','Auki, Malaita','Fees and mentoring so students can finish their final year.','18 students'],['Village school repairs','Buala, Isabel','Classroom roof and desk repairs, done by a local SR&C crew.','1 school']];
  return <>
    <section className="story-block"><h2>Education projects</h2><div className="story-card-grid">{projects.map(([name,place,what,size])=><article key={name} className="story-card"><h3>{name}</h3><p className="sample-place">{place}</p><p>{what}</p><p className="sample-size">{size}</p></article>)}</div></section>
    <section className="story-block"><h2>A family’s story</h2><article className="story-card sample-story"><h3>From fee notice to first day of school</h3><p>A family in a village outside Auki could not cover the term fees for two children. SR&amp;C paid the tuition, and both children started the term with uniforms and books.</p></article></section>
  </>;
}
function PillarPage({slug,name}:{slug:keyof typeof pillarStories;name:string}) {const facts=useSiteNumbers();const story=pillarStories[slug];return <article className="story-page"><Lead id={`pillar-${slug}-heading`} kicker={name} title={story.title}><EditableElement id={`pillar-${slug}-intro`} as="p">{slug === 'job-creation' ? employmentContext(facts) + ' ' + story.body : story.body}</EditableElement></Lead><figure className="story-landscape"><EditableImage fallback={story.image} eager><Landscape image={story.image} eager editable/></EditableImage><figcaption><MediaCredit fallback={story.image}>Photo supplied by SR&C · <mark className="needed">{NEEDED}</mark> photographer, location and consent for the people shown · <a href={`${import.meta.env.BASE_URL}images/credits.txt`}>Photo credits</a></MediaCredit></figcaption></figure><div className="story-values">{story.goals.map((goal,i)=><section className="story-value" key={goal}><span>0{i+1} / What we do</span><EditableElement id={`pillar-${slug}-focus-${i}`} as="h2">{goal}</EditableElement><EditableElement id={`pillar-${slug}-focus-${i}-copy`} as="p">{story.copy[i]}</EditableElement></section>)}</div>{liveResults(({education:'EDU','basic-needs':'BASIC','job-creation':'JOB'} as Record<string,string>)[slug])}{slug === 'basic-needs' && <ProgramHistory metrics={['wash_stations','safe_water','food_support']} />}{slug === 'job-creation' && <ProgramHistory metrics={['local_employees','microloans']} />}{slug==='education'&&import.meta.env.VITE_REQUIRE_STAFF_LOGIN==='false'?<EducationSample/>:null}<div className="story-action-row"><EditableElement id={`pillar-${slug}-support`} as="a" className="pill pill-dark" href="#/work-with-us">Support this work <span aria-hidden="true">↗</span></EditableElement><EditableElement id={`pillar-${slug}-volunteer`} as="a" className="text-link" href="#/volunteer">Bring your time and skills <span aria-hidden="true">→</span></EditableElement></div></article>;}

export function StaticPage({ path }: { path: string }) {
  const facts = useSiteNumbers();
  const pillar = pillars.find(p => path === `/pillars/${p.slug}`);
  if (pillar) return <PillarPage slug={pillar.slug} name={pillar.name}/>;
  // Solomon Islands page is hidden for now (archived); route falls through to not found.
  if (path === '/university-project-board') return <article className="story-page">
    <Lead id="university-heading" kicker="For universities" title="What would you propose?">
      <EditableElement id="university-intro" as="p">Here are five starting points for proposals, inspired by the kinds of work SR&amp;C does. Use them to spark an idea of your own. These examples are for discussion only.</EditableElement>
    </Lead>
    <UniversityBoard />
    <Facts tint="blue" title="What would you try first?" editId="university-expectations" items={[
      ['Start with a question', 'Who would you talk to before you designed a solution? What would you ask them?', 'listen'],
      ['Test your idea', 'What could you try with the time, materials and skills available locally?', 'test'],
      ['Share your thinking', 'Tell us about your university, your team and the problem you’d like to explore. You can also suggest a different problem.', 'share'],
    ]}/>
    <div className="story-action-row"><EditableElement id="university-inquiry-action" as="a" className="pill pill-dark" href="#/inquiry?type=university">Start a university inquiry <span aria-hidden="true">↗</span></EditableElement><EditableElement id="university-donor-action" as="a" className="text-link" href="#/work-with-us">Back to Work With Us <span aria-hidden="true">→</span></EditableElement></div></article>;
  if (path === '/startups') return <Startups />;
  if (path === '/businesses') return <article className="story-page"><Lead id="businesses-heading" kicker="Our businesses" title="A job first, then a business."><EditableElement id="businesses-intro" as="p">SR&amp;C is starting small businesses that it owns and staffs with community members. Employees learn to hold a job here before they run a business of their own.</EditableElement></Lead><section className="story-feature"><EditableElement id="businesses-why" as="h2">Why we are doing this</EditableElement><p>SR&amp;C made microloans to members who had taken the Church’s Starting and Growing a Business class. Most of those businesses did not succeed. Most borrowers had never held a job, and business money often went to family needs. Our new model puts a job first.</p></section>
    {liveResults('JOB')}<ProgramHistory metrics={['microloans']} />
    {hostedEditor ? <section className="story-block">
      <EditableElement id="businesses-pilots" as="h2">The pilots</EditableElement>
      <a className="text-link" href="#/startups">See the latest SR&amp;C startups and projects</a>
    </section> : (<section className="story-block"><EditableElement id="businesses-pilots" as="h2">The pilots</EditableElement><div className="story-card-grid story-card-grid-wide">{[['Café and shave ice shop',`Pilot 1 · ${facts.pilotMonths} months · planned`,'Led by the SR&C women’s team. The team is looking for a location outside the hotels, such as Pematina Plaza or the port. Rent quotes and a forecast are in progress.'],['Farming and gardens',`Pilot 2 · ${facts.pilotMonths} months · planned`,'Raising chickens, pigs and crops to sell in local markets. Poultry demand is high: one supplier imports all the day-old chicks.'],['HER Project, with World Vision','Possible pilot · not confirmed','Women make and sell reusable sanitary pads, paired with menstrual health education for girls in Makira Province.']].map(([name,status,copy])=><article className="story-card" key={name}><h3>{name}</h3><p>{copy}</p><p className="story-card-status">{status}</p></article>)}</div></section>)}
    <div className="story-action-row"><EditableElement id="business-inquiry-action" as="a" className="pill pill-dark" href="#/inquiry?type=business">Talk to us about a business partnership <span aria-hidden="true">↗</span></EditableElement></div></article>;
  if (path === '/impact') return <article className="story-page"><Lead id="impact-heading" kicker="Impact & accountability" title="Where the money goes."><p>SR&amp;C reports how it receives and uses funds, and what that work delivers.</p></Lead><ProgramHistory/><ol className="story-flow">{[['Received','Funding comes primarily from the Lindley family in the United States, supplemented by other donors and potential Church grants.'],['Used','SR&C uses cash-based accounting. Every expenditure is reviewed and approved to ensure responsible stewardship.'],['Reported','Monthly reports go to donors and authorities.'],['Decided','A committee guides decisions in consultation with donors and partners.']].map(([title,copy],i)=><li key={title}><span>0{i+1}</span><h2>{title}</h2><p>{copy}</p></li>)}</ol><ImpactMap/><section className="story-feature"><h2>What comes next</h2><p>SR&amp;C will continue to operate as a non-profit, with all resources directed to humanitarian and educational support. Plans include expanding educational sponsorships to more families, increasing water and sanitation projects in rural areas, and establishing sustainable funding mechanisms for long-term impact.</p></section><Facts title="Funds, reports and governance" items={[['Funds received and spent','Amounts and the period they cover.'],['Where the money goes','Spending shown by pillar.'],['Annual reports','SR&C\u2019s yearly reports.'],['Governance documents','The documents that show how SR&C is governed.']]}/><a className="text-link" href="#/work-with-us">Support the mission <span aria-hidden="true">↗</span></a></article>;
  if (path === '/mission-video') return <article className="story-page"><Lead id="mission-video-heading" kicker="People behind the purpose" title="Our story, in their words."><EditableElement id="mission-video-intro" as="p">A future film about community, learning and possibility—created with the people whose experiences it shares.</EditableElement></Lead><section className="story-video"><EditableImage fallback="palm-island"><Landscape image="palm-island" editable/></EditableImage><span>Mission film / in planning</span><EditableElement id="mission-video-title" as="h2">Every story starts<br/>with listening.</EditableElement><p>The mission video has not been produced yet. This is its future home, with captions and a transcript planned from the start.</p></section><p className="story-caption"><MediaCredit fallback="palm-island">Marovo Lagoon · Xplore Dive · CC BY 2.0.</MediaCredit> Landscape preview; no film is available to play.</p><div className="story-action-row"><EditableElement id="mission-about-action" as="a" className="pill pill-dark" href="#/about">Get to know the mission <span aria-hidden="true">↗</span></EditableElement></div></article>;
  if (path === '/mentorship') return <article className="story-page"><Lead id="mentorship-heading" kicker="Mentoring" title="Mentoring helps students keep going."><p>Mentoring is part of SR&amp;C’s education work. It encourages both academic success and spiritual growth for the children and youth we support.</p></Lead><section className="story-feature"><h2>Volunteer and mentor roles</h2><p>You can tell us about your skills and available time, and the team will reply.</p><div className="story-action-row"><a className="pill pill-dark" href="#/inquiry?type=volunteer%2Fmentor">Share your mentoring interest <span aria-hidden="true">↗</span></a><a className="text-link" href="#/volunteer">Explore volunteering <span aria-hidden="true">→</span></a></div></section></article>;
  if (path === '/privacy') return <article className="story-page"><Lead id="privacy-heading" kicker="Privacy" title="Your information deserves care."><p>How Solomon Rise and Care Association (SR&amp;C) collects, uses and protects personal information. Last updated December 2026.</p></Lead>
    {giving && <section className="story-feature"><h2>Giving through Zeffy</h2><p>When you open the donation form, your browser connects to Zeffy. {giving.interactive ? 'You enter payment details directly with Zeffy. SR&C does not collect card or bank details on this website.' : 'The preview is read-only and cannot submit a gift.'} Please leave payment details out of any inquiry.</p></section>}
    {!liveInquiries && <StaffDemoNotice/>}
    <section className="story-feature"><h2>What we collect</h2><p>If you send an inquiry, we collect the details you type into the form: your name, email, organization, country or state, the type of inquiry and your message. If you use the private link in a confirmation email, we attach your partnership details to that inquiry. If you request a receipt review, we store the donor’s legal name, mailing address, tax jurisdiction and reported gift details with the inquiry. Administrators use them to match the gift and check receipt eligibility. AI helps route requests using categories and yes-or-no signals. We exclude the private gift fields from AI prompts. Never submit tax identifiers, bank details or card numbers.</p></section>
    <section className="story-feature"><h2>How we use it</h2><p>Authorized SR&amp;C staff use your details to review your inquiry and reply to you. We do not sell your information or share it for advertising. Submitting an inquiry does not subscribe you to a newsletter.</p></section>
    <section className="story-feature"><h2>Consent</h2><p>Every inquiry form asks you to agree to be contacted before you can send it. Newsletter sign-up is a separate, optional choice and is never ticked for you.</p></section>
    <section className="story-feature"><h2>Cookies</h2><p>This site uses only the cookies it needs to work, such as the sign-in cookie that keeps SR&amp;C staff logged in. We do not use advertising or tracking cookies. You can accept or decline optional cookies from the notice at the bottom of the page. Declining does not affect how you use the site.</p></section>
    <section className="story-feature"><h2>Keeping and protecting your information</h2><p>Inquiries are stored in a protected database that only signed-in SR&amp;C staff can open. Staff passwords are stored in scrambled form, and sessions end after a period of inactivity. We keep an inquiry for as long as it takes to respond and for our records, then delete it when it is no longer needed.</p></section>
    <section className="story-feature"><h2>Your choices</h2><p>You can ask to see, correct or delete the information we hold about you at any time. Contact Corey Lindley at <a href="mailto:lindleycb@gmail.com">lindleycb@gmail.com</a> and we will reply.</p></section>
    <p className="story-caption">Questions about this policy? <EditableElement as="a" id="privacy-contact-action" href="#/contact">Contact SR&amp;C</EditableElement>.</p>
  </article>;
  if (path === '/contact') return <article className="story-page"><Lead id="contact-heading" kicker="Contact" title="Get in touch with SR&amp;C."><EditableElement id="contact-intro" as="p">Questions about our work, a partnership, or volunteering? Reach the team in Honiara or send an inquiry.</EditableElement></Lead><ContactDetails/><section className="story-feature"><h2>Who to contact</h2><p>Corey Lindley · <a href="mailto:lindleycb@gmail.com">lindleycb@gmail.com</a></p></section><div className="story-contact-options"><LinkedCard id="contact-donor-action" href="#/inquiry?type=donor"><EditableElement id="contact-donor-title" as="h2">Support the work</EditableElement><EditableElement id="contact-donor-copy" as="p">Funding, resources or an organizational connection.</EditableElement><EditableElement id="contact-donor-action" as="span" keepDisplay>Open the inquiry form <span aria-hidden="true">↗</span></EditableElement></LinkedCard><LinkedCard id="contact-volunteer-action" href="#/inquiry?type=volunteer%2Fmentor"><EditableElement id="contact-volunteer-title" as="h2">Share your time</EditableElement><EditableElement id="contact-volunteer-copy" as="p">Skills, mentoring or volunteer interests.</EditableElement><EditableElement id="contact-volunteer-action" as="span" keepDisplay>Open the inquiry form <span aria-hidden="true">↗</span></EditableElement></LinkedCard></div></article>;
  return <PublicPageNotice title="Page not found" />;
}
