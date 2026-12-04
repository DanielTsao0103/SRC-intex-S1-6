import { EditableElement } from '../../editor/PageComposer';
import { useStartups, type Startup } from '../../data/startups';
import '../../styles/story-pages.css';

function Cards({ items, status = true }: { items: Startup[]; status?: boolean }) {
return <div className="story-card-grid story-card-grid-wide">
{items.map(item => <article className="story-card" key={item.id}>
<h3>{item.name}</h3>
{item.partner && <p><strong>With {item.partner}</strong></p>}
<p>{item.summary}</p>
{status && <p className="story-card-status">{item.status}</p>}
</article>)}
</div>;
}

/** SR&C-owned businesses. The entries come from the database, with built-in copy as the fallback. */
export function Startups() {
const { startups } = useStartups();
const pilots = startups.filter(item => item.section === 'pilot');
const working = startups.filter(item => item.section === 'working');
const possible = startups.filter(item => item.section === 'possible');
return <article className="story-page">
<header className="story-lead">
<EditableElement id="startups-heading" as="h1" tabIndex={-1}>SR&amp;C Startups</EditableElement>
<div className="story-deck">
<EditableElement id="startups-intro" as="p">Two 6-month pilots to build businesses SR&amp;C owns, staffed by people from the community. Here is what is planned, what we are working on now, and one possible third project.</EditableElement>
</div>
</header>
{pilots.length > 0 && <section className="story-block">
<EditableElement id="startups-pilots" as="h2">SR&amp;C-owned businesses</EditableElement>
<Cards items={pilots} />
</section>}
{working.length > 0 && <section className="story-block story-tint-blue">
<EditableElement id="startups-working" as="h2">What we are working on</EditableElement>
<Cards items={working} />
</section>}
{possible.map(item => <section className="story-feature" key={item.id}>
<h2>{item.name}</h2>
{item.partner && <p><strong>With {item.partner}</strong></p>}
<p>{item.summary}</p>
<p className="story-card-status">{item.status}</p>
</section>)}
<div className="story-action-row">
<EditableElement id="startups-inquiry-action" as="a" className="pill pill-dark" href="#/inquiry?type=business">Talk to us about a business partnership <span aria-hidden="true">↗</span></EditableElement>
</div>
</article>;
}
