import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AuthError, requestJson } from '../../data/authApi';
import { useTickerSnapshot } from '../../data/measurementTickers';
import { useDraftWarning } from '../../editor/useDraftWarning';
import {
  historicalLabels, homepageAlternative, numberFields, numberKeys, programLabels, reportingMonth, validNumbers,
  type HighlightKey, type HistoricalFigure, type HistoryKey, type NumberKey,
  type NumberPublication, type ProgramFigures, type ProgramKey,
} from '../../data/siteNumbers';
import { PublicTickerPublication } from './PublicTickerPublication';
import { Title } from './shared';
import './websiteNumbers.css';

const programs = Object.keys(programLabels) as ProgramKey[];
const history = Object.keys(historicalLabels) as HistoryKey[];
const destinations: Record<HighlightKey, string> = {
  educationServices: 'Home', basicNeedsServices: 'Home', paidEmployees: 'Home', totalServices: 'Home',
  school_fees: 'Impact, Home when needed', wash_stations: 'Impact, Basic needs', safe_water: 'Impact, Basic needs, Home when needed',
  food_support: 'Impact, Basic needs', local_employees: 'Impact, About, Job creation, Home when needed',
  microloans: 'Impact, Businesses, Job creation',
};
const factPages: Partial<Record<NumberKey, string>> = {
  poverty: 'Home', povertyLine: 'Home', entrants: 'Home, Work With Us, Job creation',
  jobs: 'Home, Work With Us, Job creation', founded: 'Home, About', missionMonths: 'About',
  children: 'About', grandchildren: 'About', trustNumber: 'About', trustYear: 'About',
  pilotMonths: 'Businesses', volunteerMin: 'Volunteer', volunteerMax: 'Volunteer', hxpYear: 'Volunteer',
  box: 'Contact, footer', phone: 'Contact, footer', otherPhone: 'Contact, footer',
  giftLimit: 'Home, Work With Us, inquiry form',
};

type Metric = {
  key: NumberKey | HighlightKey;
  label: string;
  pages: string;
  automatic?: string;
  alternative?: string;
  date?: string;
};
function isFact(key: Metric['key']): key is NumberKey {
  return Object.hasOwn(numberFields, key);
}
function formatFact(key: NumberKey, value: number) {
  if (['phone', 'otherPhone', 'box', 'founded', 'hxpYear', 'trustYear', 'trustNumber'].includes(key)) return String(value);
  if (numberFields[key][0].includes('(%)')) return value + '%';
  if (numberFields[key][0].includes('(USD)')) return '$' + value.toLocaleString('en', { minimumFractionDigits: key === 'povertyLine' ? 2 : 0 });
  return value.toLocaleString('en');
}
function formatDate(date?: string) {
  if (!date || !/^\d{4}-\d{2}(-\d{2})?$/.test(date)) return '';
  const monthOnly = date.length === 7;
  return new Date(monthOnly ? date + '-01' : date).toLocaleDateString('en', {
    month: 'short', year: 'numeric', day: monthOnly ? undefined : 'numeric', timeZone: 'UTC',
  });
}
function display(row: Metric, publication: NumberPublication) {
  if (isFact(row.key)) return formatFact(row.key, publication.values[row.key]);
  const manual = publication.highlights?.[row.key];
  return manual ? manual.amount.toLocaleString('en') + (manual.lowerBound ? '+' : '') : row.automatic;
}
function usePrograms(publication?: NumberPublication) {
  const live = useTickerSnapshot<ProgramFigures>('/public/field/program-figures?preview=1', 30_000);
  const dated = useTickerSnapshot<HistoricalFigure[]>('/public/field/history', 30_000);
  const rows: Metric[] = programs.map(key => {
    const amount = live.data?.[key];
    const prior = homepageAlternative(key, live.data, dated.data, publication?.highlights);
    if (prior) return { key, label: programLabels[key], pages: destinations[key],
      automatic: prior.value, alternative: prior.label, date: prior.month };
    return { key, label: programLabels[key], pages: destinations[key],
      automatic: live.failed ? 'Unavailable' : !live.data ? 'Loading…' : amount == null ? 'No reports' : BigInt(amount).toLocaleString('en'),
      date: key === 'totalServices' ? live.data?.asOf ?? undefined : live.data?.[`${key}AsOf`]?.slice(0, key === 'paidEmployees' ? 7 : 10) };
  });
  return { ...live, rows, dated };
}

/** The dashboard and public homepage read the same released counts, including real zeroes. */
export function WebsiteKpis() {
  const numbers = useTickerSnapshot<NumberPublication>('/public/site-numbers', 30_000);
  const live = usePrograms(numbers.data ?? undefined);
  return <section className="kpi-panel website-kpis">
    <div className="workspace-heading"><h2>Homepage results</h2>
      <a href="#/admin/numbers">Manage website numbers</a></div>
    <p>{live.data?.sample ? 'Sample reports' : 'Published field reports'} · Services can include repeat visits.</p>
    <dl>{live.rows.map(row => <div key={row.key}><dt>{row.label}</dt>
      <dd>{row.alternative ? 'No reports' : row.automatic}</dd>
      {numbers.data && !isFact(row.key) && numbers.data.highlights?.[row.key]
        ? <dd>Website shows {display(row, numbers.data)} manually</dd>
        : row.alternative && <dd>Website shows {row.automatic} · {row.alternative}</dd>}
    </div>)}</dl>
    {live.failed && <button type="button" onClick={live.retry}>Retry loading reports</button>}
    {live.dated.failed && <button type="button" onClick={live.dated.retry}>Retry impact reports</button>}
    {numbers.failed && <button type="button" onClick={numbers.retry}>Retry checking website values</button>}
  </section>;
}

function EditNumber({ row, publication, onClose, onPublished, refresh, latest, onReview }: {
  row: Metric; publication: NumberPublication; onClose: () => void;
  onPublished: (data: NumberPublication) => void; refresh: () => void;
  latest: NumberPublication; onReview: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const key = row.key;
  const fact = isFact(key);
  const report = fact ? undefined : publication.highlights?.[key];
  const [manual, setManual] = useState(fact || !!report);
  const [value, setValue] = useState(String(fact ? publication.values[key] : report?.amount ?? ''));
  const [month, setMonth] = useState(report?.month ?? '');
  const [lowerBound, setLowerBound] = useState(report?.lowerBound ?? false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const stale = latest.version > publication.version;
  const [, , min, max] = fact ? numberFields[key] : ['', 0, 0, Number.MAX_SAFE_INTEGER];
  const amount = Number(value);
  const next = !manual ? row.automatic : !value || !Number.isFinite(amount) ? '—'
    : fact ? formatFact(key, amount) : amount.toLocaleString('en') + (lowerBound ? '+' : '');
  const changed = fact ? amount !== publication.values[key] : !manual ? !!report
    : !report || report.amount !== amount || report.month !== month || report.lowerBound !== lowerBound;
  useDraftWarning(changed, 'Leave and discard this unpublished number?');

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !changed || stale) return;
    const source = String(new FormData(event.currentTarget).get('source')).trim();
    if (!source) return setError('Enter the source you checked.');
    const values = { ...publication.values };
    const highlights = { ...publication.highlights };
    if (isFact(key)) values[key] = amount;
    else if (manual) highlights[key] = { amount, month, lowerBound };
    else delete highlights[key];
    if (!validNumbers(values)) {
      if (values.volunteerMin > values.volunteerMax) return setError('The minimum age must be at or below the maximum age.');
      if (values.developmentRank > values.rankedCountries) return setError('The rank must fit within the number of countries ranked.');
      return setError('Check the allowed number range.');
    }
    setPending(true);
    setError('');
    try {
      const { data } = await requestJson<{ data: NumberPublication }>('POST', '/metrics/tickers/site-numbers',
        { version: publication.version, values, highlights, source });
      onPublished(data);
    } catch (reason) {
      refresh();
      setError(reason instanceof AuthError && reason.status === 409
        ? 'Someone published a change. Refresh the website numbers to review it.'
        : 'Could not confirm publication. Check the website value before trying again.');
      setPending(false);
    }
  }

  return <dialog ref={dialog} className="number-dialog" aria-labelledby="number-name"
    onCancel={event => { event.preventDefault(); if (!pending) onClose(); }}>
    <h2 id="number-name">{row.label}</h2>
    <p>{row.pages}</p>
    <form onSubmit={publish}>
      <fieldset disabled={pending}>
        {!fact && <div className="source-choice" role="group" aria-label="Website source">
          <button type="button" aria-pressed={!manual} onClick={() => setManual(false)}>Automatic</button>
          <button type="button" aria-pressed={manual} onClick={() => setManual(true)}>Manual</button>
        </div>}
        {!fact && <p>{manual ? 'Use an approved figure. It stays on the website until you switch back to Automatic.'
          : row.alternative ? 'Until a field count is published, the homepage shows this impact report instead.'
            : 'The website follows the latest published report.'}</p>}
        {manual && <label>New value<input name={key} type="number" required min={min} max={max}
          step={key === 'povertyLine' ? '0.01' : '1'} value={value} onChange={e => setValue(e.target.value)} /></label>}
        {!fact && manual && <>
          <label>Reporting month<input type="month" min="1900-01" max={reportingMonth()} required
            value={month} onChange={e => setMonth(e.target.value)} /></label>
          <label className="minimum"><input type="checkbox" checked={lowerBound} onChange={e => setLowerBound(e.target.checked)} />
            Show as a minimum (add +)</label>
        </>}
        <div className="number-preview" aria-live="polite">
          <div>On website<strong>{display(row, publication)}</strong>{!report && row.alternative && <div>{row.alternative}</div>}{formatDate(report?.month ?? row.date)}</div>
          <div>After publishing<strong>{next}</strong>{!manual && row.alternative && <div>{row.alternative}</div>}{formatDate(manual ? month : row.date)}</div>
        </div>
        <label>Source or approval reference<input name="source" required maxLength={200} placeholder="Report name or approval date" /></label>
        <p>Only staff can see this reference.</p>
        {stale ? <div role="alert">
          <p>Someone published a change. Review the latest website value alongside your edit.</p>
          <button type="button" className="button-secondary" onClick={() => { setError(''); onReview(); }}>Review latest value</button>
        </div> : error && <p role="alert">{error}</p>}
        <div className="number-actions"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={stale || !changed || (manual && !value)}>{pending ? 'Publishing…' : 'Publish change'}</button></div>
      </fieldset>
    </form>
  </dialog>;
}

const filters = ['All numbers', 'Automatic', 'Manual'] as const;
export function SiteNumberPublication() {
  const numbers = useTickerSnapshot<NumberPublication>('/public/site-numbers', 30_000, true, true);
  const [saved, setSaved] = useState<NumberPublication>();
  const [editing, setEditing] = useState<{ key: Metric['key']; publication: NumberPublication }>();
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<typeof filters[number]>('All numbers');
  const publication = saved && saved.version > (numbers.data?.version ?? 0) ? saved : numbers.data;
  const live = usePrograms(publication ?? undefined);
  const dated = live.dated;
  const records: Metric[] = history.map(key => {
    const item = dated.data?.find(entry => entry.metric === key);
    const label = historicalLabels[key];
    return { key, pages: destinations[key], label: label[0].toUpperCase() + label.slice(1),
      automatic: item ? item.amount.toLocaleString('en') + (item.lowerBound ? '+' : '')
        : dated.failed ? 'Unavailable' : dated.data ? 'No reports' : 'Loading…', date: item?.month };
  });
  const facts: Metric[] = numberKeys.map(key => ({
    key, label: numberFields[key][0], pages: factPages[key] ?? 'Solomon Islands (archived)',
  }));
  const groups = [
    { title: 'Homepage results', rows: live.rows },
    { title: 'Impact & accountability', rows: records },
    { title: 'Website facts & contact details', rows: facts.filter(row => isFact(row.key) && factPages[row.key]) },
    { title: 'Archived page', rows: facts.filter(row => isFact(row.key) && !factPages[row.key]) },
  ];
  function mode(row: Metric) {
    return isFact(row.key) || publication?.highlights?.[row.key] ? 'Manual' : 'Automatic';
  }
  const editingRow = groups.flatMap(group => group.rows).find(row => row.key === editing?.key);
  const query = search.trim().toLowerCase().replaceAll(',', '');
  const visible = groups.map(group => ({ ...group, rows: group.rows.filter(row =>
    (filter === 'All numbers' || mode(row) === filter) &&
    [row.label, row.alternative, row.pages, group.title, publication && display(row, publication)].join(' ').toLowerCase()
      .replaceAll(',', '').includes(query)) }));
  return <div className="website-numbers">
    <div className="workspace-heading"><Title>Website numbers</Title>
      <a href="#/" target="_blank" rel="noreferrer">View homepage ↗</a></div>
    <p>Automatic numbers follow published reports. Manual numbers stay fixed until you change them.</p>
    <div className="number-tools">
      <input type="search" aria-label="Find a number or page" placeholder="Find a number or page" value={search}
        onChange={e => setSearch(e.target.value)} />
      <div className="source-choice" role="group" aria-label="Filter by source">{filters.map(option =>
        <button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>)}</div>
    </div>
    <p role="status">{notice}</p>
    {numbers.failed && <button type="button" onClick={numbers.retry}>Reload website numbers</button>}
    {live.failed && <button type="button" onClick={live.retry}>Retry homepage results</button>}
    {dated.failed && <button type="button" onClick={dated.retry}>Retry impact reports</button>}
    {!publication && !numbers.failed && <p role="status">Loading website numbers…</p>}
    {publication && visible.every(group => !group.rows.length) && <p>No matches. <button type="button"
      onClick={() => { setFilter('All numbers'); setSearch(''); }}>Clear filters</button></p>}
    {publication && visible.map(group => group.rows.length > 0 && <section key={group.title}>
      <div className="workspace-heading"><h2>{group.title}</h2>
        {group.title === 'Homepage results' && <a href="#/admin/field-review">Review field reports</a>}
        {group.title === 'Impact & accountability' && <a href="#/impact" target="_blank" rel="noreferrer">View impact ↗</a>}</div>
      {group.title === 'Homepage results' && live.data?.sample && <p>Sample data · Fictional field reports</p>}
      <ul>{group.rows.map(row => {
        const manual = !isFact(row.key) && publication.highlights?.[row.key];
        return <li key={row.key}>
          <div><strong>{row.label}</strong><small>{row.pages}{!manual && row.alternative && ' · Showing ' + row.alternative}</small></div>
          <div className="number-value"><strong>{display(row, publication)}</strong>
            <small>{formatDate(manual ? manual.month : row.date)}</small></div>
          <div><span className="number-source" data-auto={mode(row) === 'Automatic'}>{mode(row)}</span>
            {manual && <small>{row.alternative ? 'No field reports' : 'KPI · ' + row.automatic}</small>}</div>
          <button type="button" className="button-secondary" aria-label={'Edit ' + row.label}
            onClick={() => { setEditing({ key: row.key, publication }); setNotice(''); }}>Edit</button>
        </li>;
      })}</ul>
    </section>)}
    {editing && editingRow && publication && <EditNumber row={editingRow} publication={editing.publication} latest={publication}
      onReview={() => setEditing({ ...editing, publication })} refresh={numbers.retry} onClose={() => setEditing(undefined)}
      onPublished={data => {
        setSaved(data);
        setNotice(editingRow.label + ' published. Open pages update within 30 seconds.');
        setEditing(undefined);
      }} />}
    <PublicTickerPublication />
  </div>;
}
