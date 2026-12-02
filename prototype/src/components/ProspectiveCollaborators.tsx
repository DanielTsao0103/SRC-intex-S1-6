import { useContext } from 'react';
import { EditableText, PreviewContext } from '../editor/PageComposer';
import '../styles/collaborators.css';

/** Only organizations named in SR&C's own company profile and program briefing. */
const organizations = [
  { id: 'church', name: 'The Church of Jesus Christ of Latter-day Saints', note: 'Spiritual guidance and humanitarian partner' },
  { id: 'orchard', name: 'Orchard Charities', note: 'Main funder to date' },
];

export function ProspectiveCollaborators() {
  const editing = useContext(PreviewContext)?.inspect;
  const logoGroup = (copy: boolean) => <div className="collaborator-group" aria-hidden={copy || undefined}>
    {organizations.map(org => <div className={`collaborator-logo collaborator-${org.id}`} key={org.id}>
      <span className="collaborator-name">{org.name}<small>{org.note}</small></span>
    </div>)}
  </div>;
  return <section className="collaborator-section collaborator-static" aria-label="Our partners" data-editing={editing || undefined}>
    <div className="collaborator-heading">
      <p className="collaborator-eyebrow">Our partners</p>
      <h2><EditableText field="title">Working alongside others.</EditableText></h2>
      <p><EditableText field="body">SR&amp;C works with The Church of Jesus Christ of Latter-day Saints and is funded mainly by Orchard Charities.</EditableText></p>
    </div>
    <div className="collaborator-window"><div className="collaborator-track">{logoGroup(false)}</div></div>
    <p className="collaborator-footer"><mark className="needed">ADDITIONAL INFO NEEDED</mark> other current partners and their logos.</p>
  </section>;
}
