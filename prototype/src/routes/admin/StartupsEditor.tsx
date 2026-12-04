import { useEffect, useState, type FormEvent } from 'react';
import { AuthError, requestJson } from '../../data/authApi';
import { defaultStartups, sectionLabels, validStartups, type Startup, type StartupSection, type StartupsPublication } from '../../data/startups';

const sectionKeys = Object.keys(sectionLabels) as StartupSection[];

/** Staff list, add, edit, reorder and publish. A stale version is refused so nobody overwrites a teammate. */
export function StartupsEditor() {
const [version, setVersion] = useState<number>();
const [items, setItems] = useState<Startup[]>([]);
const [pending, setPending] = useState(false);
const [status, setStatus] = useState('');
const [reload, setReload] = useState(0);

useEffect(() => {
const controller = new AbortController();
void requestJson<{ data: StartupsPublication }>('GET', '/public/startups', undefined, controller.signal)
.then(({ data }) => {
if (controller.signal.aborted) return;
setVersion(data.version);
// Before the first save, start from what the public page already shows.
setItems(data.startups && validStartups(data.startups) ? data.startups : defaultStartups);
setStatus('');
})
.catch(() => { if (!controller.signal.aborted) setStatus('Unable to load the published startups.'); });
return () => controller.abort();
}, [reload]);

function change(index: number, patch: Partial<Startup>) {
setItems(list => list.map((item, i) => i === index ? { ...item, ...patch } : item));
}
function move(index: number, by: number) {
setItems(list => {
const next = [...list];
const target = index + by;
if (target < 0 || target >= next.length) return list;
[next[index], next[target]] = [next[target], next[index]];
return next;
});
}
function add() {
setItems(list => list.length >= 12 ? list : [...list, { id: `startup-${Date.now().toString(36)}`, section: 'pilot', name: '', status: 'Planned', summary: '' }]);
}

async function save(event: FormEvent<HTMLFormElement>) {
event.preventDefault();
if (version === undefined || pending) return;
const source = String(new FormData(event.currentTarget).get('source') ?? '').trim();
const clean = items.map(({ partner, ...rest }) => partner?.trim() ? { ...rest, partner: partner.trim() } : rest);
if (!validStartups(clean)) return setStatus('Give every entry a name, status and summary. Use up to 12 entries.');
setPending(true);
try {
const { data } = await requestJson<{ data: StartupsPublication }>('POST', '/startups', { version, startups: clean, source });
setVersion(data.version);
if (data.startups) setItems(data.startups);
setStatus('Published. Open pages refresh within a minute.');
} catch (error) {
setStatus(error instanceof AuthError && error.status === 409
? 'Someone published a newer version. Copy your edits before reloading the current list.'
: 'Publication could not be confirmed. Reload the published list to check.');
} finally {
setPending(false);
}
}

return <section>
<p>These entries fill the public SR&amp;C Startups page. Pilots and what we are working on appear as cards. A possible pilot gets its own section below them.</p>
{version !== undefined && <form onSubmit={save}>
<fieldset disabled={pending}>
<legend>Startups and projects</legend>
{items.map((item, index) => <fieldset key={item.id}>
<legend>{item.name || 'New entry'}</legend>
<label>Section<select value={item.section} onChange={event => change(index, { section: event.target.value as StartupSection })}>
{sectionKeys.map(key => <option key={key} value={key}>{sectionLabels[key]}</option>)}
</select></label>
<label>Name<input required maxLength={100} value={item.name} onChange={event => change(index, { name: event.target.value })} /></label>
<label>Partner (optional)<input maxLength={100} value={item.partner ?? ''} onChange={event => change(index, { partner: event.target.value })} /></label>
<label>Status<input required maxLength={60} value={item.status} onChange={event => change(index, { status: event.target.value })} /></label>
<label>Summary<textarea required maxLength={600} rows={3} value={item.summary} onChange={event => change(index, { summary: event.target.value })} /></label>
<button type="button" className="button-secondary" disabled={index === 0} onClick={() => move(index, -1)}>Move up</button>
<button type="button" className="button-secondary" disabled={index === items.length - 1} onClick={() => move(index, 1)}>Move down</button>
<button type="button" className="button-secondary" disabled={items.length === 1} onClick={() => setItems(list => list.filter((_, i) => i !== index))}>Remove</button>
</fieldset>)}
<button type="button" className="button-secondary" disabled={items.length >= 12} onClick={add}>Add an entry</button>
<label>Source or approval reference<input required name="source" maxLength={200} /></label>
<button type="submit" className="button-secondary">Publish startups</button>
</fieldset>
</form>}
<p role="status">{status}</p>
{status && <button disabled={pending} type="button" onClick={() => { setVersion(undefined); setReload(value => value + 1); }}>Reload published startups</button>}
</section>;
}
