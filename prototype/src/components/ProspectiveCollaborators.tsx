import { useContext } from 'react';
import { EditableText, PreviewContext } from '../editor/PageComposer';
import { useMediaLibrary } from '../editor/ImageLibrary';
import { SitePictures } from './SitePictures';
import '../styles/collaborators.css';

/** Keep verified default artwork while allowing staff to publish a replacement. */
const organizations: { id: string; name: string; image?: string }[] = [
  { id: 'church', name: 'The Church of Jesus Christ of Latter-day Saints', image: 'church-wordmark.png' },
  { id: 'orchard', name: 'Orchard Charities' },
];
/** Repeated so each half of the ribbon is wider than a desktop screen and the loop stays seamless. */
const ribbon = [...organizations, ...organizations, ...organizations];

export function ProspectiveCollaborators() {
  const editing = useContext(PreviewContext)?.inspect;
  const pictures = useContext(SitePictures);
  const { resolve } = useMediaLibrary();
  const logoGroup = (copy: boolean) => <div className="collaborator-group" aria-hidden={copy || undefined}>
    {ribbon.map((org, index) => {
      const hidden = copy || index >= organizations.length;
      const slot = `partner-${org.id}`;
      const logo = resolve(pictures?.[slot]);
      const src = logo?.src ?? (org.image ? `${import.meta.env.BASE_URL}images/organizations/${org.image}` : undefined);
      return <div data-site-picture={slot} className={`collaborator-logo collaborator-${org.id}`} key={`${org.id}-${index}`} data-default-logo={!logo && !!org.image || undefined} data-ribbon-repeat={index >= organizations.length || undefined} aria-hidden={hidden || undefined}>
        {src ? <img src={src} alt={hidden ? '' : logo?.alt || org.name} loading="lazy" decoding="async" width="180" height="96" /> : <span className="collaborator-church-name">{org.id === 'church' ? <>The Church of Jesus Christ<br /><span>of Latter-day Saints</span></> : org.name}</span>}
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
  </section>;
}
