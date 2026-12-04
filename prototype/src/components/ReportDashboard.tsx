import { useRef, useState } from 'react';
import geo from '../content/solomonMap.json';
import { MonthlyReports, pillarNames, provinces, usePublicResults } from '../field/complete/PublicResults';
import type { PublicData } from '../field/complete/PublicResults';

const colors: Record<string, string> = { EDU: '#4e79a7', BASIC: '#76b7b2', JOB: '#59a14f' };
const types: Record<string, string> = {
  '': 'All', people_served: 'Services', business_metrics: 'Business', visit: 'Visits', story: 'Stories',
};
const programs = Object.keys(pillarNames);
const format = (value: string | number | null) => value === null ? '—' : BigInt(value).toLocaleString('en');
const place = (code: string) => provinces[code]?.name ?? code;

/** Use the full grouped totals for the map, even when the report list is paged. */
export function ReportDashboard() {
  const [checked, setChecked] = useState(programs);
  const [type, setType] = useState('');
  const [province, setProvince] = useState('');
  const [selected, setSelected] = useState('');
  const [photo, setPhoto] = useState('');
  const detail = useRef<HTMLDivElement>(null);
  const enabled = checked.length > 0;
  const { data, error, retry } = usePublicResults(
    checked.length === programs.length ? '' : checked.join(','), province, type, enabled, true,
  );
  // Visit, story and business reports have no service count. Compare reports in those views.
  const showServices = !!data?.hasServiceObservations;
  const value = (area: PublicData['provinces'][number]) => showServices ? area.services : area.reports;
  const areas = [...(data?.provinces ?? [])].sort((a, b) => Number(value(b)) - Number(value(a)));
  const largest = Math.max(1, ...areas.map(area => Number(value(area))));
  const picked = data?.entries.find(entry => entry.id === selected);
  const message = !enabled ? 'Choose a program to see reports.' : error ||
    (!data ? 'Loading reports…' : !data.reportCount ? 'No reports match these filters.' : '');

  function selectProvince(code: string) {
    setSelected('');
    setProvince(current => current === code ? '' : code);
  }
  function selectReport(id: string) {
    setSelected(id);
    setPhoto('');
    detail.current?.focus();
  }
  return <div className="idash report-dashboard">
    <p className="idash-banner">
      {data?.sample ? <><mark className="sample-badge">SAMPLE DATA</mark> These reports, locations and counts are fictional.</>
        : data?.reportCount ? 'Staff reviewed and published these reports.' : 'Explore reports by program and location.'}
      {data?.asOf && <> As of {data.asOf}.</>}
    </p>
    <div className="idash-kpis" aria-live="polite">
      <div><strong>{format(data?.reportCount ?? null)}</strong><span>reports shown</span></div>
      <div><strong>{format(data?.hasServiceObservations ? data.serviceInstances : null)}</strong><span>times people received help</span></div>
      <div><strong>{data ? areas.length : '—'}</strong><span>locations</span></div>
      <div><strong>{format(data?.hasEmployeeObservations ? data.paidEmployees : null)}</strong><span>paid employees</span></div>
    </div>
    <div className="idash-grid">
      <div className="idash-map">
        <svg viewBox="10 45 710 405" role="group" aria-label="Reports by province">
          <path d={geo.path} className="idash-land" />
          {areas.map(area => {
            const point = provinces[area.province];
            if (!point) return null;
            const active = (picked?.province || province) === area.province;
            const color = area.programs?.length === 1 ? colors[area.programs[0]] : '#f28e2b';
            const label = `${point.name}, ${area.reports} reports`;
            return <circle key={area.province} className="idash-dot" cx={point.x} cy={point.y}
              r={7 + 17 * Math.sqrt(Math.max(0, Number(value(area))) / largest)} fill={color}
              fillOpacity={active ? .95 : .72} stroke={active ? '#0f2547' : '#fff'} strokeWidth={active ? 3 : 1}
              tabIndex={0} role="button" aria-label={label} aria-pressed={province === area.province}
              onClick={() => selectProvince(area.province)} onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  selectProvince(area.province);
                }
              }}><title>{label}</title></circle>;
          })}
        </svg>
        <p className="idash-hint">Larger bubbles show more {showServices ? 'services' : 'reports'}. Orange marks multiple programs.
          Select a bubble or province to filter reports.</p>
        {data?.hasServiceObservations && <p className="idash-hint">{data.serviceDefinition} {data.serviceAsOf && <>As of {data.serviceAsOf}.</>}</p>}
        {data?.hasEmployeeObservations && <p className="idash-hint">Paid employees · {data.employeeDefinition} {data.employeeMonth && <>Latest reporting month {data.employeeMonth.slice(0,7)}.</>}</p>}
      </div>
      <aside className="idash-side" aria-label="Report filters and details">
        <div className="idash-filter"><h3>Program</h3>
          {programs.map(key => <label key={key}>
            <input type="checkbox" checked={checked.includes(key)} onChange={() => {
              setSelected('');
              setChecked(old => old.includes(key) ? old.filter(item => item !== key) : [...old, key]);
            }} />
            <i style={{ background: colors[key] }} aria-hidden="true" />{pillarNames[key]}
          </label>)}
        </div>
        <div className="idash-filter"><h3>Report type</h3>
          <div className="idash-segment" role="group" aria-label="Report type">
            {Object.entries(types).map(([key, name]) => <button key={key} type="button"
              aria-pressed={type === key} onClick={() => { setType(key); setSelected(''); }}>{name}</button>)}
          </div>
        </div>
        <div className="idash-bars"><h3>{showServices ? 'Services' : 'Reports'} by province</h3>
          {province && <button className="idash-reset" onClick={() => selectProvince(province)}>
            {place(province)} · Show all locations</button>}
          <div role="status">{message}</div>
          {error && <button onClick={retry}>Retry loading results</button>}
          {areas.map(area => <button key={area.province} type="button" className="idash-bar"
            aria-pressed={province === area.province} onClick={() => selectProvince(area.province)}>
            <span>{place(area.province)}</span>
            <b style={{ width: `${Number(value(area)) / largest * 100}%` }} />
            <em>{format(value(area))}</em>
          </button>)}
        </div>
        <div className="idash-detail" ref={detail} tabIndex={-1} aria-live="polite">
          {picked ? <><h3>{picked.title}</h3>
            <p className="idash-tag"><i style={{ background: colors[picked.pillar] }} aria-hidden="true" />
              {pillarNames[picked.pillar]} · {types[picked.entryType]}</p>
            <p>{place(picked.province)} · {picked.date}</p>
            {picked.summary && <p>{picked.summary}</p>}
            {picked.mediaId && <><button onClick={() => setPhoto(photo === picked.id ? '' : picked.id)}>
              {photo === picked.id ? 'Hide photo' : 'Load consent-cleared photo'}</button>
              {photo === picked.id && <img src={'/api/v1/public/field/photos/' + picked.id} alt={picked.photoDescription || picked.summary || picked.title} />}</>}
          </> : <p>Select a report below to see its details.</p>}
        </div>
      </aside>
    </div>
    {data?.truncated && <p>Details show up to 100 recent reports and 100 business records. Totals include all matching reports.</p>}
    {!!data?.entries.length && <div className="idash-table-wrap" role="region" aria-label="Scrollable report table" tabIndex={0}>
      <table className="idash-table"><caption>{data.sample ? 'Sample reports' : 'Reports'} shown on the map</caption>
        <thead><tr><th>Report</th><th>Place</th><th>Program</th><th>Type</th><th>Date</th></tr></thead>
        <tbody>{data.entries.map(entry => <tr key={entry.id} className={entry.id === selected ? 'is-picked' : ''}
          onClick={() => selectReport(entry.id)}>
          <td><button type="button" aria-pressed={selected === entry.id}>{entry.title}</button></td>
          <td>{place(entry.province)}</td>
          <td><i style={{ background: colors[entry.pillar] }} aria-hidden="true" />{pillarNames[entry.pillar]}</td>
          <td>{types[entry.entryType]}</td><td>{entry.date}</td>
        </tr>)}</tbody>
      </table>
    </div>}
    {!!data?.monthly.length && <div className="field-public-results"><MonthlyReports monthly={data.monthly} /></div>}
  </div>;
}
