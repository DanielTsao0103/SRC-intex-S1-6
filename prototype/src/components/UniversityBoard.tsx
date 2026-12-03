import { useState } from 'react';

type Problem = { title: string; pillar: 'Education' | 'Basic human needs' | 'Job creation'; place: string; skills: string; status: 'Open' | 'In review' | 'Closed'; summary: string };
/** SAMPLE entries, made up to show the layout. Real place names only; nothing here is a real SR&C problem. */
const problems: Problem[] = [
  { title: 'Track school fee payments for 900+ students', pillar: 'Education', place: 'Honiara', skills: 'Data, databases, design', status: 'Open', summary: 'A simple way for staff to see which families have paid and who still needs help.' },
  { title: 'Plan a low-cost rainwater collection design', pillar: 'Basic human needs', place: 'Auki', skills: 'Engineering, public health', status: 'Open', summary: 'Compare tank and gutter options for homes on steep ground.' },
  { title: 'Forecast costs for a small café', pillar: 'Job creation', place: 'Honiara', skills: 'Finance, business', status: 'In review', summary: 'Build a simple monthly forecast and break-even estimate for a pilot business.' },
  { title: 'Teach-the-teacher reading materials', pillar: 'Education', place: 'Gizo', skills: 'Education, writing', status: 'Open', summary: 'Short, printable lesson guides for early readers.' },
  { title: 'Map homes that need repair after storms', pillar: 'Basic human needs', place: 'Malaita', skills: 'GIS, field surveys', status: 'Closed', summary: 'A repair priority list that field officers can update.' },
];
const pillars = ['All', 'Education', 'Basic human needs', 'Job creation'] as const;

export function UniversityBoard() {
  const [filter, setFilter] = useState<(typeof pillars)[number]>('All');
  const shown = problems.filter(item => filter === 'All' || item.pillar === filter);
  return <section className="story-block uboard" aria-labelledby="uboard-heading">
    <p className="sample-note"><mark className="sample-badge">SAMPLE CONTENT</mark> These problems are made up to show how the board will look. They are not real SR&amp;C requests. <mark className="needed">ADDITIONAL INFO NEEDED</mark> the real list of open problems.</p>
    <h2 id="uboard-heading">Open problems board</h2>
    <div className="uboard-filters" role="group" aria-label="Filter by pillar">{pillars.map(name => <button key={name} type="button" aria-pressed={filter === name} className={filter === name ? 'on' : ''} onClick={() => setFilter(name)}>{name}</button>)}</div>
    <div className="uboard-grid">{shown.map(item => <article key={item.title} className={`uboard-card status-${item.status.replace(' ', '-').toLowerCase()}`}>
      <div className="uboard-top"><span className="uboard-pillar">{item.pillar}</span><span className="uboard-status">{item.status}</span></div>
      <h3>{item.title}</h3><p>{item.summary}</p>
      <dl><div><dt>Where</dt><dd>{item.place}</dd></div><div><dt>Skills</dt><dd>{item.skills}</dd></div></dl>
    </article>)}</div>
  </section>;
}
