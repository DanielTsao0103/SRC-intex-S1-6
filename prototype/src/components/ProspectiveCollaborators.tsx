import { useContext } from 'react';
import { EditableText, PreviewContext } from '../editor/PageComposer';
import '../styles/collaborators.css';

/** Only organizations named in SR&C's own documents. Logo files exist only for World Vision, so the others use text wordmarks. */
const organizations = [
  { id: 'church', name: 'The Church of Jesus Christ of Latter-day Saints' },
  { id: 'orchard', name: 'Orchard Charities' },
  { id: 'worldvision', name: 'World Vision', image: 'worldvision.svg' },
];
/** Repeated so each half of the ribbon is wider than a desktop screen and the loop stays seamless. */
const ribbon = [...organizations, ...organizations];

export function ProspectiveCollaborators() {
  const editing = useContext(PreviewContext)?.inspect;
  const logoGroup = (copy: boolean) => <div className="collaborator-group" aria-hidden={copy || undefined}>
    {ribbon.map((org, index) => {
      const hidden = copy || index >= organizations.length;
      return <div className={`collaborator-logo collaborator-${org.id}`} key={`${org.id}-${index}`} aria-hidden={hidden || undefined}>
        {'image' in org && org.image ? <img src={`${import.meta.env.BASE_URL}images/organizations/${org.image}`} alt={hidden ? '' : org.name} loading="lazy" decoding="async" width="180" height="60" /> : <span className="collaborator-church-name">{org.id === 'church' ? <>The Church of Jesus Christ<br /><span>of Latter-day Saints</span></> : org.name}</span>}
      </div>;
    })}
  </div>;
  return <section className="collaborator-section" aria-label="Our partners" data-editing={editing || undefined}>
    <div className="collaborator-heading">
      <p className="collaborator-eyebrow">Our partners</p>
      <h2><EditableText field="title">Working alongside others.</EditableText></h2>
      <p><EditableText field="body">SR&amp;C works with The Church of Jesus Christ of Latter-day Saints and is funded mainly by Orchard Charities.</EditableText></p>
    </div>
    <div className="collaborator-window"><div className="collaborator-track">{logoGroup(false)}{logoGroup(true)}</div></div>
    <p className="collaborator-footer">World Vision is a possible collaboration, not yet confirmed. <mark className="needed">ADDITIONAL INFO NEEDED</mark> other current partners and their logos.</p>
  </section>;
}
