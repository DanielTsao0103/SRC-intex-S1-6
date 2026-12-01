import { useContext } from 'react';
import { EditableText, PreviewContext } from '../editor/PageComposer';
import '../styles/collaborators.css';

/** A research shortlist, deliberately separate from confirmed affiliations. */
const organizations = [
  { id: 'hxp', name: 'HXP · Humanitarian Experience (formerly HEFY)', image: 'hxp.png' },
  { id: 'pathway', name: 'BYU-Pathway Worldwide', image: 'pathway.svg' },
  { id: 'talent', name: 'TalentStorehouse', image: 'talent.svg' },
  { id: 'byu', name: 'Brigham Young University', image: 'byu.svg' },
  { id: 'byuh', name: 'Brigham Young University–Hawaii', image: 'byuh.svg' },
  { id: 'byui', name: 'Brigham Young University–Idaho', image: 'byui.svg' },
  { id: 'church', name: 'The Church of Jesus Christ of Latter-day Saints' },
  { id: 'worldvision', name: 'World Vision', image: 'worldvision.svg' },
  { id: 'unicef', name: 'UNICEF Pacific Islands', image: 'unicef.webp' },
];

export function ProspectiveCollaborators() {
  const editing = useContext(PreviewContext)?.inspect;
  const logoGroup = (copy: boolean) => <div className="collaborator-group" aria-hidden={copy || undefined}>
    {organizations.map(org => <div className={`collaborator-logo collaborator-${org.id}`} key={org.id}>
      {org.image ? <img src={`${import.meta.env.BASE_URL}images/organizations/${org.image}`} alt={copy ? '' : org.name} loading="lazy" decoding="async" width="180" height="60" /> : <span className="collaborator-church-name">The Church of Jesus Christ<br /><span>of Latter-day Saints</span></span>}
    </div>)}
  </div>;
  return <section className="collaborator-section" aria-label="Prospective collaborators" data-editing={editing || undefined}>
    <div className="collaborator-heading">
      <p className="collaborator-eyebrow">Connections we hope to build</p>
      <h2><EditableText field="title">Good work grows together.</EditableText></h2>
      <p><EditableText field="body">Education, service and opportunity. A few organizations we would love to connect with.</EditableText></p>
    </div>
    <div className="collaborator-window"><div className="collaborator-track">{logoGroup(false)}{logoGroup(true)}</div></div>
    <p className="collaborator-footer">Prospective collaborators. No partnership or endorsement is confirmed.</p>
  </section>;
}
