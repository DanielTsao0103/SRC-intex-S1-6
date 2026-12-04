import { EditableElement } from '../../editor/PageComposer';
import { useSiteNumbers } from '../../data/SiteNumbersContext';
import { hostedEditor } from '../../editor/hosted';
import { defaultStartups, photoUrl, type PublicStartup } from '../../data/startups';
import { useTickerSnapshot } from '../../data/measurementTickers';
import '../../styles/story-pages.css';
import '../../styles/startups.css';

const originals: PublicStartup[] = defaultStartups.map(item => ({ ...item, id: item.id!, photos: [] }));
function date(value: string) {
  return new Date(value).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function Details({ item }: { item: PublicStartup }) {
  const { pilotMonths } = useSiteNumbers();
  const pilot = (item.id === 'cafe-shave-ice' && item.status === 'Pilot 1 · planned') ||
    (item.id === 'farming-gardens' && item.status === 'Pilot 2 · planned');
  return <>
    {item.photos.map(photo => <figure key={photo.id}>
      <img loading="lazy" decoding="async" src={photoUrl(photo.id)} alt={photo.alt} />
      <figcaption>{[photo.place, photo.credit].filter(Boolean).join(' · ')}</figcaption>
    </figure>)}
    {item.partner && <p><strong>{item.stage === 'possible' ? 'Potential partner' : 'With'} {item.partner}</strong></p>}
    {item.location && <p>{item.location}</p>}
    <p>{item.description}</p>
    {item.status && <p className="story-card-status">{pilot ? item.status.replace('· planned', '· ' + pilotMonths + ' months · planned') : item.status}</p>}
    {item.startedOn && <p>Started {date(item.startedOn)}</p>}
    {item.running && <p>Currently running</p>}
    {item.jobs !== null && <p>{item.jobs.toLocaleString('en')} {item.jobs === 1 ? 'job' : 'jobs'} created as of {date(item.asOf)}</p>}
    {item.employees !== null && <p>{item.employees.toLocaleString('en')} {item.employees === 1 ? 'employee' : 'employees'} as of {date(item.asOf)}</p>}
    {item.progress && <p><strong>Covering operating costs</strong> {item.progress}</p>}
  </>;
}

// The original yellow number must stay with its saved pilot after a reorder.
function pilotNumber(item: PublicStartup) {
  if (item.stage !== 'in-progress') return undefined;
  return /^Pilot (\d+)\b/i.exec(item.status)?.[1].padStart(2, '0');
}

function Cards({ items }: { items: PublicStartup[] }) {
  return <div className="story-card-grid story-card-grid-wide">
    {items.map(item => <article className="story-card" data-pilot={pilotNumber(item)} key={item.id}>
      <h3>{item.name}</h3><Details item={item} />
    </article>)}
  </div>;
}

export function Startups() {
  const { data, failed, retry } = useTickerSnapshot<{ version: number; startups: PublicStartup[] | null }>(
    '/public/startups', 20_000, hostedEditor);
  // Only the never-saved state uses the original copy. An outage or an empty
  // published list must not restore a removed or withdrawn listing.
  const startups = !hostedEditor || data?.version === 0 ? originals : data?.startups ?? [];
  const pilots = startups.filter(item => item.stage === 'in-progress');
  const established = startups.filter(item => item.stage === 'established');
  const working = startups.filter(item => item.stage === 'working');
  const possible = startups.filter(item => item.stage === 'possible');
  return <article className="story-page">
    <header className="story-lead">
      <EditableElement id="startups-heading" as="h1" tabIndex={-1}>SR&amp;C Startups</EditableElement>
      <div className="story-deck"><EditableElement id="startups-intro" as="p">SR&amp;C is building businesses staffed by people from the community. See what’s in progress and which businesses are established.</EditableElement></div>
    </header>
    {failed ? <p role="status">Startup listings are temporarily unavailable. <button onClick={retry}>Try again</button></p>
      : hostedEditor && !data ? <p role="status">Loading startups…</p>
      : !startups.length && <p role="status">There are no startup listings to show right now.</p>}
    {pilots.length > 0 && <section aria-label="In progress" className="story-block startup-directory">
      <EditableElement id="startups-pilots" as="h2">SR&amp;C-owned businesses in progress</EditableElement>
      <Cards items={pilots} />
    </section>}
    {established.length > 0 && <section aria-label="Established" className="story-block startup-directory">
      <h2>Established businesses</h2><Cards items={established} />
    </section>}
    {working.length > 0 && <section className="story-block story-tint-blue startup-directory">
      <EditableElement id="startups-working" as="h2">What we are working on</EditableElement>
      <Cards items={working} />
    </section>}
    {possible.map(item => <section className="story-feature startup-directory" key={item.id}>
      <h2>{item.name}</h2><Details item={item} />
    </section>)}
    <div className="story-action-row">
      <EditableElement id="startups-inquiry-action" as="a" className="pill pill-dark" href="#/inquiry?type=business">Talk to us about a business partnership <span aria-hidden="true">↗</span></EditableElement>
    </div>
  </article>;
}
