import { useEffect, useRef, useState } from 'react';
import { inquiryTypes, pillars, typeLabels } from '../../fixtures/public';
import { owners, statuses, type DemoInquiry, type Triage } from '../../fixtures/admin';
import { historyLine, isOverdue, normalizedEmail, updateDemo, useDemoState } from '../../demo/state';
import { StatusBadge } from '../../components/StatusBadge';
import { Control, History, Panel, Table, timestamp, Title } from './shared';

export function Inquiries({ query }: { query: URLSearchParams }) {
  const state = useDemoState();
  const searchInput = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState(query.get('q') || '');
  const [type, setType] = useState(query.get('type') || '');
  const [status, setStatus] = useState(query.get('status') || '');
  const [pillar, setPillar] = useState(query.get('pillar') || '');
  const [owner, setOwner] = useState(query.get('owner') || '');
  const [overdue, setOverdue] = useState(query.get('overdue') === 'true');
  const filters = new URLSearchParams();
  for (const [key, value] of Object.entries({ q: search.trim(), type, status, pillar, owner, overdue: overdue ? 'true' : '' })) {
    if (value) filters.set(key, value);
  }
  const suffix = filters.size ? `?${filters}` : '';
  const term = search.trim().toLowerCase();
  const advancedCount = [type, status, pillar, owner].filter(Boolean).length;
  function clearFilters() {
    setType(''); setStatus(''); setPillar(''); setOwner(''); setOverdue(false); setSearch('');
    searchInput.current?.focus();
  }
  const rows = state.inquiries.filter(item => (!term || item.original.name.toLowerCase().includes(term) || item.id.toLowerCase().includes(term)) && (!type || (type === 'donor-funder' ? ['donor', 'funder'].includes(item.type) : item.type === type)) && (!status || item.status === status) && (!pillar || item.pillars.includes(pillar)) && (!owner || item.owner === owner) && (!overdue || isOverdue(item)));
  return <><Title>Inquiries (Forms)</Title><p>Synthetic submissions and demo inputs from this session. No message is sent or durably saved.</p>
    <div className="inbox-filters">
      <label className="admin-control inbox-search">Search inquiries
        <input ref={searchInput} type="search" placeholder="Name or inquiry ID" value={search} onChange={e => setSearch(e.target.value)} />
      </label>
      <label className="check-label"><input type="checkbox" checked={overdue} onChange={e => setOverdue(e.target.checked)} />Overdue only</label>
      {filters.size > 0 && <button type="button" className="button-secondary" onClick={clearFilters}>Clear filters</button>}
    </div>
    <details className="inbox-advanced" open={['type', 'status', 'pillar', 'owner'].some(key => Boolean(query.get(key)))}>
      <summary>More filters{advancedCount > 0 ? ` (${advancedCount})` : ''}</summary>
      <div className="admin-filters">
      <Control label="Filter by type"><select value={type} onChange={e => setType(e.target.value)}><option value="">All types</option><option value="donor-funder">Donor and funder</option>{inquiryTypes.map(t => <option key={t} value={t}>{typeLabels[t]}</option>)}</select></Control>
      <Control label="Filter by status"><select value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select></Control>
      <Control label="Filter by pillar"><select value={pillar} onChange={e => setPillar(e.target.value)}><option value="">All pillars</option>{pillars.map(p => <option key={p.slug}>{p.name}</option>)}</select></Control>
      <Control label="Filter by owner"><select value={owner} onChange={e => setOwner(e.target.value)}><option value="">All owners</option>{owners.map(o => <option key={o}>{o}</option>)}</select></Control>
      </div>
    </details>
    <p role="status">{rows.length} matching inquiries · demo data</p>
    <Table caption="Inquiry queue · demo data" headings={['ID', 'Name', 'Type', 'Status', 'Owner', 'Received', 'Flags']}>
      {rows.map(item => <tr key={item.id}><th scope="row"><a href={`#/admin/inquiries/${item.id}${suffix}`} onClick={() => {
        // Preserve the queue on browser Back as well as the record's return link.
        window.history.replaceState(window.history.state, '', `#/admin/inquiries${suffix}`);
      }}>{item.id}</a></th><td>{item.original.name}</td><td>{typeLabels[item.type]}</td><td>{item.status}</td><td>{item.owner}</td><td>{timestamp(item.received)}</td><td>{isOverdue(item) && <StatusBadge>Overdue</StatusBadge>}{item.spam && <StatusBadge>Possible spam</StatusBadge>}{!isOverdue(item) && !item.spam && 'None'}</td></tr>)}
    </Table>{!rows.length && <p>No inquiries match these filters. Change your search or clear the filters.</p>}
    {state.role === 'Admin' ? <><button disabled>Export CSV</button><p>Admin-only export — not in prototype; production denies and logs direct requests and neutralizes spreadsheet formulas.</p></> : <p>CSV export is Admin-only. {state.role} cannot export; server enforcement is production work.</p>}
  </>;
}
export function InquiryDetail({ id, query }: { id: string; query: URLSearchParams }) {
  const state = useDemoState(); const item = state.inquiries.find(row => row.id === id);
  const backHref = '#/admin/inquiries' + (query.size ? `?${query}` : '');
  return item ? <Detail key={`${id}-${state.role}`} item={item} backHref={backHref} /> : <><Title>Inquiry not found</Title><a href={backHref}>Return to inquiries</a></>;
}
function Detail({ item, backHref }: { item: DemoInquiry; backHref: string }) {
  const state = useDemoState(); const readonly = state.role === 'Viewer';
  const [notice, setNotice] = useState(''); const [note, setNote] = useState('');
  const noticeTarget = useRef<HTMLParagraphElement>(null);
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [status, setStatus] = useState(item.status); const [owner, setOwner] = useState(item.owner);
  useEffect(() => { setStatus(item.status); setOwner(item.owner); }, [item.status, item.owner]);
  const [triage, setTriage] = useState<Triage>(item.triage || item.suggestion);
  function change(patch: Partial<DemoInquiry>, action: string): void {
    if (readonly) return;
    updateDemo(old => ({ ...old, inquiries: old.inquiries.map(row => row.id === item.id ? { ...row, ...patch, history: [...row.history, historyLine(action)] } : row) }));
    setNotice(`${action} · simulated in memory. Nothing sent.`);
  }
  const repeat = state.inquiries.filter(other => other.id !== item.id && normalizedEmail(other.original.email) === normalizedEmail(item.original.email));
  const submission = item.original;
  const originalFields: [string, string][] = [
    ['Inquiry type', typeLabels[submission.type]], ['Name', submission.name], ['Email', readonly ? 'restricted field' : submission.email], ['Phone', readonly ? 'restricted field' : submission.phone || 'Not supplied'],
    ['Individual', submission.individual ? 'Yes' : 'No'], ['Organization and role', submission.organization || 'Not applicable'], ['Country / state', submission.country], ['Pillars of interest', submission.pillars.join(', ')], ['Support types', submission.support.join(', ')], ['Giving range', submission.range || 'Not applicable'], ['University and program', submission.university || 'Not applicable'], ['Message', submission.message], ['Newsletter opt-in', submission.newsletter ? 'Yes' : 'No'], ['Contact consent', submission.consent ? 'Yes' : 'No'], ['Source page', submission.source],
  ];
  return <><a className="cta-link" href={backHref}>Back to inquiries</a><Title>Inquiry {item.id}</Title>
    <p>{submission.name} · {typeLabels[item.type]} · {item.status} · demo data</p><p ref={noticeTarget} tabIndex={-1} role="status" className="admin-notice">{notice}</p>
    {readonly && <p>Viewer: read-only. Contact fields are restricted; this is an illustration, not security.</p>}
    {isOverdue(item) && <StatusBadge>Overdue</StatusBadge>}{item.spam && <StatusBadge>Possible spam</StatusBadge>}
    {isOverdue(item) && <p>This inquiry has waited more than five business days for a staff response.</p>}
    {repeat.length > 0 && <p className="empty-state">Repeat contact: email matched after trim + lowercase normalization. Separate inquiries retained: {repeat.map(other => <a key={other.id} className="cta-link" href={`#/admin/inquiries/${other.id}`}>{other.id} </a>)}</p>}
    <Panel title="Status and owner"><div className="admin-filters">
      <Control label="Status"><select disabled={readonly} value={status} onChange={e => setStatus(e.target.value as DemoInquiry['status'])}>{statuses.map(s => <option key={s}>{s}</option>)}</select></Control>
      <Control label="Owner"><select disabled={readonly} value={owner} onChange={e => setOwner(e.target.value)}>{owners.map(o => <option key={o}>{o}</option>)}</select></Control>
    </div>{!readonly && <button disabled={status === item.status && owner === item.owner} onClick={() => { change({ status, owner }, `Status changed from ${item.status} to ${status}; owner changed to ${owner}`); noticeTarget.current?.focus(); }}>Update status and owner</button>}<p>Unassigned inquiries stay in the intake queue.</p></Panel>
    <Panel title="Dated notes">{item.notes.length ? item.notes.map((n, i) => <article key={i}><p>{n.text}</p><p>{n.actor} · {timestamp(n.at)}</p></article>) : <p>No notes yet.</p>}
      {!readonly && <form onSubmit={e => { e.preventDefault(); if (!note.trim()) { setNotice('Enter a nonblank note.'); return; } change({ notes: [...item.notes, { ...historyLine('Note added'), text: note.trim() }] }, 'Note added'); setNote(''); }}><Control label="New note"><textarea name="note" autoComplete="off" required maxLength={1500} value={note} onChange={e => setNote(e.target.value)} /></Control><button>Add note (demo)</button></form>}
    </Panel>
    <details className="inquiry-original"><summary>Original submission</summary><dl className="admin-details">{originalFields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details>
    <Panel title="Additional contacts"><p>Demo assumption: additional contacts belong to this inquiry; production linkage needs confirmation.</p>{item.contacts.length ? <ul>{item.contacts.map((c, i) => <li key={i}>{c.name} · {readonly ? 'restricted field' : c.email || 'No email'} · {readonly ? 'restricted field' : c.phone || 'No phone'}</li>)}</ul> : <p>No additional contacts.</p>}
      {!readonly && <form onSubmit={e => { e.preventDefault(); if (!contact.name.trim()) { setNotice('Enter a nonblank contact name.'); return; } change({ contacts: [...item.contacts, contact] }, 'Additional contact added'); setContact({ name: '', email: '', phone: '' }); }}>
        {(['name', 'email', 'phone'] as const).map(key => <Control key={key} label={`Additional contact ${key}${key === 'name' ? ' (required)' : ' (optional)'}`}><input name={`contact-${key}`} autoComplete="off" spellCheck={key === 'email' ? false : undefined} type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'} required={key === 'name'} maxLength={200} value={contact[key]} onChange={e => setContact(old => ({ ...old, [key]: e.target.value }))} /></Control>)}<button>Add contact (demo)</button>
      </form>}
    </Panel>
    <Panel title="Acknowledgment"><p>One fixed acknowledgment would be queued — not sent; it is not a staff response.</p><p>One staff notification would also be queued. Retry safety and delivery-failure visibility are production work. No partnership or response date is promised.</p></Panel>
    <Panel title="Demo AI triage"><StatusBadge>Demo suggestion — not generated by AI</StatusBadge>
      <dl><dt>Static suggestion</dt><dd>{typeLabels[item.suggestion.type]} · {item.suggestion.pillar} · {item.suggestion.value} likely value · {item.suggestion.spam ? 'Possible spam' : 'No spam flag'} · {item.suggestion.owner}</dd><dt>Rationale</dt><dd>{item.suggestion.rationale}</dd></dl>
      {item.triage && <p>Recorded triage: {typeLabels[item.triage.type]}, {item.triage.pillar}, {item.triage.value}, {item.triage.spam ? 'Possible spam' : 'No spam flag'}. Rationale: {item.triage.rationale}</p>}
      {!readonly && <><button onClick={() => { setTriage(item.suggestion); change({ triage: item.suggestion, type: item.suggestion.type, pillars: [item.suggestion.pillar], owner: item.suggestion.owner, spam: item.suggestion.spam }, 'Demo triage accepted'); }}>Accept suggestion (demo)</button>
        <form onSubmit={e => { e.preventDefault(); change({ triage, type: triage.type, pillars: [triage.pillar], owner: triage.owner, spam: triage.spam }, 'Demo triage overridden'); }}>
          <div className="admin-filters"><Control label="Override type"><select value={triage.type} onChange={e => setTriage(t => ({ ...t, type: e.target.value as Triage['type'] }))}>{inquiryTypes.map(t => <option value={t} key={t}>{typeLabels[t]}</option>)}</select></Control>
          <Control label="Override pillar"><select value={triage.pillar} onChange={e => setTriage(t => ({ ...t, pillar: e.target.value }))}>{pillars.map(p => <option key={p.slug}>{p.name}</option>)}</select></Control>
          <Control label="Override likely value"><select value={triage.value} onChange={e => setTriage(t => ({ ...t, value: e.target.value as Triage['value'] }))}>{['High', 'Medium', 'Low'].map(v => <option key={v}>{v}</option>)}</select></Control>
          <Control label="Override owner"><select value={triage.owner} onChange={e => setTriage(t => ({ ...t, owner: e.target.value }))}>{owners.map(o => <option key={o}>{o}</option>)}</select></Control></div>
          <label className="check-label"><input type="checkbox" checked={triage.spam} onChange={e => setTriage(t => ({ ...t, spam: e.target.checked }))} />Override possible spam flag</label>
          <Control label="Override rationale"><textarea name="rationale" autoComplete="off" required maxLength={1000} value={triage.rationale} onChange={e => setTriage(t => ({ ...t, rationale: e.target.value }))} /></Control><button>Override suggestion (demo)</button>
        </form></>}
    </Panel>
    <Panel title="Demo reply draft"><p>Static editable example. No AI provider is called.</p><Control label="Reply draft"><textarea name="reply" autoComplete="off" readOnly={readonly} maxLength={3000} value={item.replyDraft} onChange={e => updateDemo(old => ({ ...old, inquiries: old.inquiries.map(row => row.id === item.id ? { ...row, replyDraft: e.target.value } : row) }))} /></Control>
      {!readonly && <button disabled={!item.replyDraft.trim()} onClick={() => change({ respondedAt: new Date().toISOString() }, 'Staff response approved (demo only; nothing sent)')}>Approve reply (demo — nothing is sent)</button>}
      {item.respondedAt && <p>Demo staff response recorded at {timestamp(item.respondedAt)}. Overdue cleared; no delivery occurred.</p>}
    </Panel><Panel title="Status and audit history"><History items={item.history} /></Panel>
  </>;
}
