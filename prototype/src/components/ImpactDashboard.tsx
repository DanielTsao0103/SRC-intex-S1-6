import { useMemo, useState } from 'react';
import geo from '../content/solomonMap.json';
import { categoryColors, impactSample, type ImpactCategory, type ImpactEntry, type ImpactStatus } from '../content/impactSample';

const categories = Object.keys(categoryColors) as ImpactCategory[];
const statuses: ('All' | ImpactStatus)[] = ['All', 'Active', 'Complete', 'Planned'];
const project = (lat: number, lon: number) => ({ x: (lon - geo.west) * geo.k, y: (geo.north - lat) * geo.k });

/** Sample-data impact map, styled as a small interactive dashboard. */
export function ImpactDashboard() {
  const [on, setOn] = useState<Set<ImpactCategory>>(new Set(categories));
  const [status, setStatus] = useState<'All' | ImpactStatus>('All');
  const [selected, setSelected] = useState<string | null>(null);
  const rows = useMemo(() => impactSample.filter(e => on.has(e.category) && (status === 'All' || e.status === status)), [on, status]);
  const picked: ImpactEntry | undefined = rows.find(e => e.id === selected);
  const people = rows.reduce((sum, e) => sum + e.people, 0);
  const provinces = [...rows.reduce((m, e) => m.set(e.province, (m.get(e.province) ?? 0) + e.people), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const maxProvince = provinces[0]?.[1] ?? 1;
  const toggle = (c: ImpactCategory) => setOn(prev => { const next = new Set(prev); if (next.has(c)) next.delete(c); else next.add(c); return next; });
  return <div className="idash">
    <p className="idash-banner"><mark className="sample-badge">SAMPLE DATA</mark> These locations, projects and counts are made up to show how the map will work. They are not real SR&amp;C work.</p>
    <div className="idash-kpis">
      <div><strong>{rows.length}</strong><span>sample projects shown</span></div>
      <div><strong>{people.toLocaleString()}</strong><span>sample people served</span></div>
      <div><strong>{provinces.length}</strong><span>sample provinces</span></div>
      <div><strong>{rows.filter(e => e.status === 'Active').length}</strong><span>sample active projects</span></div>
    </div>
    <div className="idash-grid">
      <div className="idash-map">
        <svg viewBox="0 55 490 320" role="group" aria-label="Map of the Solomon Islands with sample project locations">
          <path d={geo.path} className="idash-land" />
          {[...rows].sort((a, b) => b.people - a.people).map(e => { const { x, y } = project(e.lat, e.lon); const r = 5 + Math.sqrt(e.people) * 1.05; const isOn = selected === e.id;
            return <g key={e.id}><circle cx={x} cy={y} r={r} fill={categoryColors[e.category]} fillOpacity={isOn ? .95 : .72} stroke={isOn ? '#0f2547' : '#fff'} strokeWidth={isOn ? 2.5 : 1} tabIndex={0} role="button" aria-pressed={isOn} aria-label={`${e.name}, ${e.place}, ${e.people} people (sample)`} className="idash-dot" onClick={() => setSelected(isOn ? null : e.id)} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setSelected(isOn ? null : e.id); } }}><title>{`${e.name} · ${e.place} · ${e.people} people (sample)`}</title></circle></g>; })}
        </svg>
        <p className="idash-hint">Bubble size shows people served. Select a bubble for details.</p>
      </div>
      <aside className="idash-side">
        <div className="idash-filter"><h3>Project type</h3>{categories.map(c => <label key={c}><input type="checkbox" checked={on.has(c)} onChange={() => toggle(c)} /><i style={{ background: categoryColors[c] }} aria-hidden="true" />{c}</label>)}</div>
        <div className="idash-filter"><h3>Status</h3><div className="idash-segment" role="group" aria-label="Status">{statuses.map(s => <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)}>{s}</button>)}</div></div>
        <div className="idash-bars"><h3>People served by province</h3>{provinces.length === 0 && <p>No projects match these filters.</p>}{provinces.map(([name, n]) => <div key={name} className="idash-bar"><span>{name}</span><b style={{ width: `${Math.max(6, (n / maxProvince) * 100)}%` }} /><em>{n}</em></div>)}</div>
        <div className="idash-detail" aria-live="polite">{picked ? <><h3>{picked.name}</h3><p className="idash-tag"><i style={{ background: categoryColors[picked.category] }} aria-hidden="true" />{picked.category} · {picked.status}</p><p>{picked.place}, {picked.province} Province</p><p>{picked.note}</p><p><strong>{picked.people}</strong> people served · since {picked.since}</p><p className="idash-photo">Photo: sample, replace with an approved field photo</p></> : <p>Select a bubble to see a project.</p>}</div>
      </aside>
    </div>
    <div className="idash-table-wrap" role="region" aria-label="Scrollable project table" tabIndex={0}><table className="idash-table"><caption>Sample projects shown on the map</caption><thead><tr><th>Project</th><th>Place</th><th>Type</th><th>Status</th><th>People</th></tr></thead><tbody>{rows.map(e => <tr key={e.id} className={selected === e.id ? 'is-picked' : undefined} onClick={() => setSelected(e.id)}><td>{e.name}</td><td>{e.place}, {e.province}</td><td><i style={{ background: categoryColors[e.category] }} aria-hidden="true" />{e.category}</td><td>{e.status}</td><td>{e.people}</td></tr>)}</tbody></table></div>
  </div>;
}
