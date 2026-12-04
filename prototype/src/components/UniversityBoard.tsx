import { useState } from 'react';

const pillars = ['All', 'Education', 'Basic human needs', 'Job creation'] as const;
type Pillar = (typeof pillars)[number];
type Problem = { pillar: Exclude<Pillar, 'All'>; situation: string; question: string };

/** Fictional prompts for discussion. No application, location or availability is implied. */
const problems: Problem[] = [
  {
    pillar: 'Education',
    situation: 'A family pays school fees in three installments. Each payment goes into a different notebook, and the school sends a reminder after the final payment.',
    question: 'How could families and schools agree on what’s still owed?',
  },
  {
    pillar: 'Basic human needs',
    situation: 'A family lives on a steep hillside. Heavy rain runs off the roof, but there’s little level ground for a tank and replacement parts are expensive.',
    question: 'How could the family collect rainwater at a cost they can afford?',
  },
  {
    pillar: 'Job creation',
    situation: 'A small café sells out on market days and has food left over on quiet days. The owner needs to cover wages even when sales are slow.',
    question: 'How many meals would the café need to sell to break even?',
  },
  {
    pillar: 'Education',
    situation: 'One teacher has a class of children at different reading levels. They share a few books, and the school can only print a few pages each week.',
    question: 'How could every child get reading practice during the same lesson?',
  },
  {
    pillar: 'Basic human needs',
    situation: 'After a storm, families report damaged homes by phone and in person. Some homes appear on two lists. Others are missing because the roads are blocked.',
    question: 'How could a repair crew decide which homes to visit first?',
  },
];

export function UniversityBoard() {
  const [filter, setFilter] = useState<Pillar>('All');
  const shown = problems.filter(item => filter === 'All' || item.pillar === filter);
  return <section className="story-block uboard" aria-labelledby="uboard-heading">
    <h2 id="uboard-heading">Sample challenges</h2>
    <div className="uboard-filters" role="group" aria-label="Filter by pillar">
      {pillars.map(name => <button key={name} type="button" aria-pressed={filter === name}
        className={filter === name ? 'on' : ''} onClick={() => setFilter(name)}>{name}</button>)}
    </div>
    <div className="uboard-grid">{shown.map(item => <article key={item.question} className="uboard-card">
      <div className="uboard-top"><span className="uboard-pillar">{item.pillar}</span><span className="uboard-example">Example</span></div>
      <h3>{item.question}</h3>
      <p>{item.situation}</p>
    </article>)}</div>
  </section>;
}
