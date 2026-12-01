import { useContext, useState } from 'react';
import { EditableText, PreviewContext } from '../editor/PageComposer';
import '../styles/collaborators.css';

/** A research shortlist, deliberately separate from confirmed affiliations. */
const organizations = [
  { id: 'hxp', name: 'HXP · Humanitarian Experience', image: 'hxp.png', note: 'Formerly HEFY', href: 'https://hxp.org/about/', focus: 'Youth service experiences' },
  { id: 'pathway', name: 'BYU-Pathway Worldwide', image: 'pathway.svg', href: 'https://www.byupathway.edu/', focus: 'Accessible higher education' },
  { id: 'talent', name: 'TalentStorehouse', image: 'talent.svg', href: 'https://www.talentstorehouse.com/', focus: 'Skills and employment connections' },
  { id: 'byu', name: 'Brigham Young University', image: 'byu.svg', note: 'Provo', href: 'https://www.byu.edu/', focus: 'Student learning and expertise' },
  { id: 'byuh', name: 'Brigham Young University–Hawaii', image: 'byuh.svg', href: 'https://www.byuh.edu/', focus: 'Pacific-centered learning' },
  { id: 'byui', name: 'Brigham Young University–Idaho', image: 'byui.svg', href: 'https://www.byui.edu/', focus: 'Education and practical skills' },
  { id: 'church', name: 'The Church of Jesus Christ of Latter-day Saints', href: 'https://www.churchofjesuschrist.org/serve/caring?lang=eng', focus: 'Humanitarian service' },
  { id: 'worldvision', name: 'World Vision', image: 'worldvision.svg', href: 'https://www.wvi.org/solomon-islands/our-work', focus: 'Family wellbeing and livelihoods' },
  { id: 'unicef', name: 'UNICEF Pacific Islands', image: 'unicef.webp', href: 'https://www.unicef.org/pacificislands/', focus: 'Children’s learning and wellbeing' },
];

export function ProspectiveCollaborators() {
  const [paused, setPaused] = useState(false);
  const editing = useContext(PreviewContext)?.inspect;
  const logoGroup = (copy: boolean) => <div className="collaborator-group" aria-hidden={copy || undefined}>
    {organizations.map(org => <div className={`collaborator-logo collaborator-${org.id}`} key={org.id}>
      {org.image ? <img src={`${import.meta.env.BASE_URL}images/organizations/${org.image}`} alt={copy ? '' : org.name} loading="lazy" decoding="async" width="180" height="60" /> : <span className="collaborator-church-name">The Church of Jesus Christ<br /><span>of Latter-day Saints</span></span>}
      {org.note && <small>{org.note}</small>}
    </div>)}
  </div>;
  return <section className="collaborator-section" aria-label="Prospective collaborators" data-paused={paused || undefined} data-editing={editing || undefined}>
    <div className="collaborator-heading">
      <p className="collaborator-eyebrow">Connections we hope to build</p>
      <h2><EditableText field="title">Good work grows together.</EditableText></h2>
      <p><EditableText field="body">Education, service and opportunity. A few organizations we would love to connect with.</EditableText></p>
    </div>
    <div className="collaborator-window"><div className="collaborator-track">{logoGroup(false)}{logoGroup(true)}</div></div>
    <div className="collaborator-footer"><p><strong>Prospective collaborators.</strong> No partnership or endorsement is confirmed.</p><button type="button" className="collaborator-pause" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Resume logos' : 'Pause logos'}<span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span></button></div>
    <details className="collaborator-details"><summary>Explore the organizations <span aria-hidden="true">↗</span></summary><div className="collaborator-directory">{organizations.map(org => <a key={org.id} href={org.href} target="_blank" rel="noopener noreferrer"><strong>{org.name}</strong><span>{org.focus} <span aria-hidden="true">↗</span></span></a>)}</div><p>This is SR&amp;C’s collaboration wish list. HXP and the former HEFY are one organization. Names and logos belong to their respective owners.</p></details>
  </section>;
}
