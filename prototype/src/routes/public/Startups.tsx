import { EditableElement, EditableImage, MediaCredit } from '../../editor/PageComposer';
import { useSiteNumbers } from '../../data/SiteNumbersContext';
import { hostedEditor } from '../../editor/hosted';
import { defaultStartups, photoUrl, type PublicStartup } from '../../data/startups';
import { useTickerSnapshot } from '../../data/measurementTickers';
import '../../styles/startups.css';

const originals: PublicStartup[] = defaultStartups.map(item => ({ ...item, id: item.id!, photos: [] }));
function date(value: string) {
  return new Date(value).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/** Decorative line art belongs only to the two original, unphotographed pilots. */
function PilotArt({ item }: { item: PublicStartup }) {
  const original = originals.find(entry => entry.id === item.id && entry.name === item.name);
  if (item.stage !== 'in-progress' || item.photos.length || original?.stage !== 'in-progress') return null;
  return <svg className="pilot-art" aria-hidden="true" viewBox="0 0 104 80" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {item.id === 'cafe-shave-ice' ? <>
      <circle cx="70" cy="32" r="23" fill="#ffce3d" stroke="none" />
      <path d="M15 34h56v5c0 19-12 28-28 28S15 58 15 39z" fill="#164783" />
      <path d="M71 38c21-8 20 17-5 17M9 68q34 10 70 0H9ZM35 26c-8-7 8-10 0-18M48 26c-8-7 8-10 0-18" />
      <path d="M22 43q1 12 12 16" />
    </> : <>
      <circle cx="73" cy="34" r="21" fill="#ffce3d" stroke="none" />
      <path d="M6 59q33-20 92 8M6 68q27-14 65 5M56 53q18-10 41-6M75 58l21-2" />
      <path d="M47 51V36C28 41 17 28 15 15q29-1 32 21c3-21 13-28 35-29-2 17-13 29-35 29" fill="#164783" />
      <path d="m29 25 18 11 20-18" />
    </>}
  </svg>;
}

function Photos({ item }: { item: PublicStartup }) {
  if (!item.photos.length) return null;
  return <div className="venture-photos">
    {item.photos.map(photo => <figure key={photo.id}>
      <img loading="lazy" decoding="async" src={photoUrl(photo.id)} alt={photo.alt} />
      <figcaption>{[photo.place, photo.credit].filter(Boolean).join(' · ')}</figcaption>
    </figure>)}
  </div>;
}

function Status({ item }: { item: PublicStartup }) {
  const { pilotMonths } = useSiteNumbers();
  const pilot = (item.id === 'cafe-shave-ice' && item.status === 'Pilot 1 · planned') ||
    (item.id === 'farming-gardens' && item.status === 'Pilot 2 · planned');
  const label = pilot ? item.status.replace('· planned', '· ' + pilotMonths + ' months · planned') : item.status;
  if (!label && !item.running && item.stage !== 'possible') return null;
  return <p className="venture-status">
    {item.stage === 'possible' && !/possible pilot/i.test(label) && <span>Possible pilot</span>}
    {label && <span>{label}</span>}
    {item.running && <span>Currently running</span>}
  </p>;
}

function Details({ item }: { item: PublicStartup }) {
  return <div className="venture-details">
    {item.partner && <p><strong>{item.stage === 'possible' ? 'Potential partner ·' : 'With'} {item.partner}</strong></p>}
    {item.location && <p>{item.location}</p>}
    <p>{item.description}</p>
    {item.startedOn && <p>Started {date(item.startedOn)}</p>}
    {item.jobs !== null && <p><strong>{item.jobs.toLocaleString('en')} {item.jobs === 1 ? 'job' : 'jobs'} created</strong> as of {date(item.asOf)}</p>}
    {item.employees !== null && <p><strong>{item.employees.toLocaleString('en')} {item.employees === 1 ? 'employee' : 'employees'}</strong> as of {date(item.asOf)}</p>}
    {item.progress && <p><strong>Covering operating costs</strong> {item.progress}</p>}
  </div>;
}

function Businesses({ items }: { items: PublicStartup[] }) {
  return <div className="venture-grid">
    {items.map(item => <article className={item.stage === 'in-progress' ? 'venture venture-pilot' : 'venture'} key={item.id}>
      <Photos item={item} />
      <div className="venture-heading">
        <div><Status item={item} /><h3>{item.name}</h3></div>
        <PilotArt item={item} />
      </div>
      <Details item={item} />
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
  return <article className="startups-page">
    <header className="startups-intro">
      <div>
        <EditableElement id="startups-heading" as="h1" tabIndex={-1}>SR&amp;C Startups</EditableElement>
        <EditableElement id="startups-intro" as="p">SR&amp;C is starting its own businesses to create local jobs in the Solomon Islands.</EditableElement>
        <EditableElement id="startups-inquiry-action" as="a" className="pill pill-dark" href="#/inquiry?type=business">Talk to us about a business partnership <span aria-hidden="true">↗</span></EditableElement>
      </div>
      <figure>
        <EditableImage fallback="business-class" eager />
        <figcaption><MediaCredit fallback="business-class" /></figcaption>
      </figure>
    </header>
    {failed ? <p role="status">Startup listings are temporarily unavailable. <button onClick={retry}>Try again</button></p>
      : hostedEditor && !data ? <p role="status">Loading startups…</p>
      : !startups.length && <p role="status">There are no startup listings to show right now.</p>}
    {pilots.length > 0 && <section aria-label="In progress" className="startup-directory">
      <EditableElement id="startups-pilots" as="h2">Businesses in progress</EditableElement>
      <Businesses items={pilots} />
    </section>}
    {established.length > 0 && <section aria-label="Established" className="startup-directory">
      <h2>Established businesses</h2><Businesses items={established} />
    </section>}
    {working.length > 0 && <section className="startup-directory venture-updates">
      <EditableElement id="startups-working" as="h2">What we’re working on</EditableElement>
      <div>{working.map(item => <article key={item.id}>
        <div className="venture-heading"><h3>{item.name}</h3><Status item={item} /></div>
        <Photos item={item} />
        <Details item={item} />
      </article>)}</div>
    </section>}
    {possible.map(item => <section className="startup-directory venture-possible" key={item.id}>
      <div><Status item={item} /><h2>{item.name}</h2></div>
      <div><Photos item={item} /><Details item={item} /></div>
    </section>)}
  </article>;
}
