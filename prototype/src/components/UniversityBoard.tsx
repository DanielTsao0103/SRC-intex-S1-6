import { EditableElement } from '../editor/PageComposer';
import { useState } from 'react';

const pillars = ['All', 'Education', 'Basic human needs', 'Job creation'] as const;
type Pillar = (typeof pillars)[number];
type Problem = { pillar: Exclude<Pillar, 'All'>; question: string; situation: string };

/** Starting points for proposals. Ideas for discussion only. No application, location or availability is implied. */
const problems: Problem[] = [
{
pillar: 'Education',
question: 'Propose an English class',
situation: 'Strong English helps students at school and later at work. Sketch how a small class could run: who teaches, where it meets, what materials it needs and how you would know it is working.',
},
{
pillar: 'Education',
question: 'Propose a mentoring plan',
situation: 'SR&C supports children from nursery to Form 7, and mentoring helps them keep going. Outline how mentors could stay in touch with students, especially those who might leave school.',
},
{
pillar: 'Basic human needs',
question: 'Propose a sanitation improvement',
situation: 'Water tanks, toilets, showers and sinks are built at family homes. Suggest a low-cost improvement, such as a sturdier tank stand or a handwashing routine, and how it could be kept up.',
},
{
pillar: 'Basic human needs',
question: 'Propose an infrastructure improvement',
situation: 'Storms and cyclones damage homes and roads. Pitch a repair or reinforcement idea that a local crew could build with locally available materials.',
},
{
pillar: 'Job creation',
question: 'Propose a startup',
situation: 'SR&C starts small businesses and hires community members so they can learn to hold a job first. Pitch a simple business, such as a food stall, a farm or a workshop, and describe its first six months.',
},
];

export function UniversityBoard() {
const [filter, setFilter] = useState<Pillar>('All');
const shown = problems.filter(item => filter === 'All' || item.pillar === filter);
return <section className="story-block uboard" aria-labelledby="uboard-heading">
<h2 id="uboard-heading">Proposal ideas</h2>
<div className="uboard-filters" role="group" aria-label="Filter by pillar">
{pillars.map((name, index) => <EditableElement as="button" id={`filter-${index}-action`} key={name} type="button" aria-pressed={filter === name}
className={filter === name ? 'on' : ''} onClick={() => setFilter(name)}>{name}</EditableElement>)}
</div>
<div className="uboard-grid">{shown.map(item => <article key={item.question} className="uboard-card">
<div className="uboard-top"><span className="uboard-pillar">{item.pillar}</span><span className="uboard-example">Idea</span></div>
<h3>{item.question}</h3>
<p>{item.situation}</p>
</article>)}</div>
</section>;
}
