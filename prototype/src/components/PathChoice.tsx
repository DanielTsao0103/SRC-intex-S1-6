import { EditableElement } from '../editor/PageComposer';
import { ServicePhoto, servicePhotos } from './ServicePhoto';

/** Each half is one semantic link, usable by touch, keyboard and pointer. */
export function PathChoice({ standalone = false }: { standalone?: boolean }) {
  return <section className="path-choice band-involve" aria-label="Choose how to get involved">
    {standalone && <h1 tabIndex={-1} className="choice-heading">How will you make a difference?</h1>}
    <a className="path-half path-donor cta-link" href="#/work-with-us"><img className="service-photo donor-photo" src={`${import.meta.env.BASE_URL}images/solomon-learning.webp`} width={1600} height={1071} loading="lazy" decoding="async" alt="Teacher Thelma Awasi leads an agriculture lesson with students in the Solomon Islands." /><div className="path-content"><p className="section-kicker">01 / Give possibility</p><EditableElement id="choice-donor-title" as="h2">Become<br />a donor.</EditableElement><EditableElement id="choice-donor-description" as="p">More room to learn, care for family and build a livelihood.</EditableElement><span className="path-arrow" aria-hidden="true">↗</span></div><small>Solomon Islands, 2013 · Irene Scott / AusAID<br />Archival education photo · not an SR&amp;C project</small></a>
    <a className="path-half path-volunteer cta-link" href="#/volunteer"><ServicePhoto photo="cambodia" /><div className="path-content"><p className="section-kicker">02 / Share your time</p><EditableElement id="choice-volunteer-title" as="h2">Become<br />a volunteer.</EditableElement><EditableElement id="choice-volunteer-description" as="p">Bring a skill. Share a laugh. Start by listening.</EditableElement><span className="path-arrow" aria-hidden="true">↗</span></div><small>{servicePhotos.cambodia.country}, {servicePhotos.cambodia.year} · {servicePhotos.cambodia.credit}<br />Archival service photo · not an SR&amp;C project</small></a>
  </section>;
}
