import { giftFields, giftReview } from '../../data/partnershipFields';
import { participantLabels } from '../../data/partnership';
import { ReviewedMail } from './ReviewedMail';
import { AiInquiryPanel } from './AiReview';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { inquiryTypes, pillars, typeLabels } from '../../fixtures/public';
import { owners, statuses, type DemoInquiry, type Triage } from '../../fixtures/admin';
import { historyLine, isOverdue, normalizedEmail, updateDemo, useDemoState } from '../../demo/state';
import { StatusBadge } from '../../components/StatusBadge';
import { Control, History, Panel, Table, timestamp, Title } from './shared';
import { useDraftWarning } from '../../editor/useDraftWarning';
import { currentUser, subscribeAuth } from '../../data/authApi';
import { liveInquiries, liveInquiryApi, secureInquiries, type ContactDetails, type InquiryChange, type StaffInquiry } from '../../data/inquiryApi';
import { ApiError, type ApiResponse } from '../../data/http';
import { InquiryExport } from './InquiryExport';
import './inquiries.css';

function confirmationLabel(status: string | null | undefined) {
  if (status === 'delivered') return 'Delivered';
  if (status === 'accepted' || status === 'sent') return 'Accepted by email provider';
  if (status === 'captured') return 'Local preview';
  if (status === 'queued' || status === 'dispatching') return 'Pending';
  if (status === 'failed' || status === 'unknown' || status === 'suppressed') return 'Delivery needs attention';
  return 'No confirmation recorded';
}

export interface InboxPosition { id: string; index: number; pages: number; query: string }
interface InboxProps {
  query: URLSearchParams;
  position: InboxPosition | null;
  onOpen: (position: InboxPosition) => void;
}

export function Inquiries(props: InboxProps) {
  return liveInquiries ? <LiveInbox {...props} /> : <DemoInquiries query={props.query} />;
}
const replyDate = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

function Replied({ at }: { at?: string | null }) {
  if (at === undefined) return <>Unknown</>;
  if (at === null) return <>No</>;
  return <>Yes <time dateTime={at}>{replyDate.format(new Date(at))}</time></>;
}

function DemoInquiries({ query }: { query: URLSearchParams }) {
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
  if (state.role === 'Viewer') return <><Title>Inquiries (Forms)</Title>
    <Control label="Search inquiries"><input type="search" value={search} onChange={event => setSearch(event.target.value)} /></Control>
    <Table caption="Inquiry queue · demo data" headings={['Inquiry', 'Received', 'Staff reply']}>
      {state.inquiries.filter(item => !term || item.original.name.toLowerCase().includes(term) || item.id.toLowerCase().includes(term)).map(item =>
        <tr key={item.id}><th scope="row"><a href={`#/admin/inquiries/${item.id}`}>{item.original.name}</a></th>
          <td>{timestamp(item.received)}</td><td>{item.respondedAt ? timestamp(item.respondedAt) : 'No reply recorded'}</td></tr>)}
    </Table></>;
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
    <Table caption="Inquiry queue · demo data" headings={['ID', 'Name', 'Type', 'Status', 'Owner', 'Received', 'Flags', 'Replied']}>
      {rows.map(item => <tr key={item.id}><th scope="row"><a href={`#/admin/inquiries/${item.id}${suffix}`} onClick={() => {
        // Preserve the queue on browser Back as well as the record's return link.
        window.history.replaceState(window.history.state, '', `#/admin/inquiries${suffix}`);
      }}>{item.id}</a></th><td>{item.original.name}</td><td>{typeLabels[item.type]}</td><td>{item.status}</td><td>{item.owner}</td><td>{timestamp(item.received)}</td><td>{isOverdue(item) && <StatusBadge>Overdue</StatusBadge>}{item.spam && <StatusBadge>Possible spam</StatusBadge>}{!isOverdue(item) && !item.spam && 'None'}</td><td><Replied at={item.respondedAt ?? null} /></td></tr>)}
    </Table>{!rows.length && <p>No inquiries match these filters. Change your search or clear the filters.</p>}
    {state.role === 'Admin' ? <><button disabled>Export CSV</button><p>Admin-only export — not in prototype; production denies and logs direct requests and neutralizes spreadsheet formulas.</p></> : <p>CSV export is Admin-only. {state.role} cannot export; server enforcement is production work.</p>}
  </>;
}
export function InquiryDetail({ id, query }: { id: string; query: URLSearchParams }) {
  if (liveInquiries) return <LiveDetail key={id} id={id} query={query} />;
  return <DemoInquiryDetail id={id} query={query} />;
}
function DemoInquiryDetail({ id, query }: { id: string; query: URLSearchParams }) {
  const state = useDemoState(); const item = state.inquiries.find(row => row.id === id);
  const backHref = '#/admin/inquiries' + (query.size ? `?${query}` : '');
  return item ? <Detail key={`${id}-${state.role}`} item={item} backHref={backHref} /> : <><Title>Inquiry not found</Title><a href={backHref}>Return to inquiries</a></>;
}

function message(error: unknown): string {
  return error instanceof ApiError ? error.message : 'The inquiry service is temporarily unavailable.';
}

function inboxFields(query: URLSearchParams) {
  const archived = query.get('archived') === 'true';
  return {
    archived, search: query.get('q') ?? '', type: query.get('type') ?? '',
    status: query.get('status') ?? '', pillar: query.get('pillar') ?? '', owner: query.get('owner') ?? '',
    overdue: !archived && query.get('overdue') === 'true',
  };
}

function LiveInbox({ query, position, onOpen }: InboxProps) {
  const searchInput = useRef<HTMLInputElement>(null);
  const retry = useRef<HTMLButtonElement>(null);
  const [fields, setFields] = useState(() => inboxFields(query));
  // Clear updates history in place. Revisiting the same bookmarked query can
  // therefore supply a new route without changing React's workspace key.
  useEffect(() => { setFields(inboxFields(query)); }, [query]);
  const readers = useSyncExternalStore(subscribeAuth, currentUser);
  const viewer = readers?.role === 'Viewer';
  const { archived, search, type, status, pillar, owner, overdue } = viewer
    ? { ...fields, type: '', status: '', pillar: '', owner: '', overdue: false } : fields;
  const [rows, setRows] = useState<StaffInquiry[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [pending, setPending] = useState(true);
  const [failure, setFailure] = useState('');
  const [refresh, setRefresh] = useState(0);
  const request = useRef<AbortController | null>(null);
  const pages = useRef(0);
  const restore = useRef(position);
  const inbox = useRef<HTMLDivElement>(null);
  const [missing, setMissing] = useState(false);
  const previousText = useRef({ search, owner });
  const filters = { q: search.trim(), type, status, pillar, owner: owner.trim(), overdue: overdue ? 'true' : '' };
  const filterQuery = new URLSearchParams(Object.entries({ ...filters, archived: archived ? 'true' : '' }).filter(([, value]) => value));
  const advancedCount = [type, status, pillar, filters.owner].filter(Boolean).length;
  const hasFilters = Boolean(filters.q || overdue || advancedCount);
  function clearFilters() {
    setFields({ ...inboxFields(new URLSearchParams()), archived });
    // The archive is a separate queue. A refresh must not bring back a dashboard filter.
    window.history.replaceState(window.history.state, '', '#/admin/inquiries' + (archived ? '?archived=true' : ''));
    searchInput.current?.focus();
  }

  // Replay only the pages staff had loaded, using fresh cursors and no cached records.
  // Commit each page separately so a failed restoration resumes at the failed cursor.
  async function loadPages(signal: AbortSignal, cursor?: string) {
    setFailure('');
    setPending(true);
    try {
      do {
        const { data } = await liveInquiryApi().list(archived, cursor, signal, filters);
        if (signal.aborted) return;
        pages.current += 1;
        setRows(old => [...old, ...data.items]);
        setNext(data.nextCursor);
        cursor = data.nextCursor ?? undefined;
      } while (cursor && restore.current && pages.current < restore.current.pages);
    } catch (error) {
      if (!signal.aborted) setFailure(message(error));
    } finally {
      if (!signal.aborted) setPending(false);
    }
  }

  useEffect(() => {
    if (!secureInquiries()) return;
    const controller = new AbortController();
    request.current = controller;
    pages.current = 0;
    if (restore.current?.query !== filterQuery.toString()) restore.current = null;
    setMissing(false);
    setPending(true);
    setRows([]);
    setNext(null);
    setFailure('');
    // Route links, dropdowns, clearing and retry can fetch immediately.
    const typing = (search !== previousText.current.search && search.trim() !== '') ||
      (owner !== previousText.current.owner && owner.trim() !== '');
    previousText.current = { search, owner };
    const wait = setTimeout(() => void loadPages(controller.signal), typing ? 200 : 0);
    return () => { clearTimeout(wait); controller.abort(); };
  }, [archived, search, type, status, pillar, owner, overdue, refresh]);

  useEffect(() => {
    const previous = restore.current;
    if (pending || !previous) return;
    // Never steal focus from someone already using a filter or another result.
    const canFocus = document.activeElement === document.body || document.activeElement?.matches('main h1');
    if (failure) {
      if (canFocus) retry.current?.focus();
      return;
    }
    restore.current = null;
    const index = rows.findIndex(row => row.id === previous.id);
    setMissing(index < 0 && rows.length > 0);
    if (!canFocus || !rows.length) return;
    const target = index >= 0 ? index : Math.min(previous.index, rows.length - 1);
    const link = inbox.current?.querySelectorAll<HTMLAnchorElement>('tbody th a')[target];
    link?.focus({ preventScroll: true });
    link?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [pending, failure, rows]);

  function more() {
    if (!next || pending || !request.current) return;
    setMissing(false);
    void loadPages(request.current.signal, next);
  }
  if (!secureInquiries()) return <><Title>Inquiries (Forms)</Title><p>Open the secure site to access the live inquiry inbox.</p></>;
  return <div ref={inbox} className="live-inbox"><Title>Inquiries (Forms)</Title>
    <div className="inbox-filters">
      <Control label="Search inquiries"><input ref={searchInput} type="search" maxLength={100} placeholder="Name or inquiry ID" value={search} onChange={e => setFields({ ...fields, search: e.target.value })} /></Control>
      <label className="check-label"><input type="checkbox" aria-label="Archived inquiries" checked={archived} onChange={e => {
        setFields({ ...fields, archived: e.target.checked, overdue: false });
      }} />Archived</label>
      {!archived && !viewer && <label className="check-label"><input type="checkbox" aria-label="Overdue only" checked={overdue} onChange={e => setFields({ ...fields, overdue: e.target.checked })} />Overdue</label>}
      {hasFilters && <button type="button" className="button-secondary" onClick={clearFilters}>Clear filters</button>}
    </div>
    {!viewer && <details className="inbox-advanced" open={['type', 'status', 'pillar', 'owner'].some(key => Boolean(query.get(key)))}>
      <summary>More filters{advancedCount > 0 ? ` (${advancedCount})` : ''}</summary>
      <div className="admin-filters">
      <Control label="Filter by type"><select value={type} onChange={e => setFields({ ...fields, type: e.target.value })}><option value="">All types</option><option value="donor-funder">Donor and funder</option>{inquiryTypes.map(t => <option key={t} value={t}>{typeLabels[t]}</option>)}</select></Control>
      <Control label="Filter by status"><select value={status} onChange={e => setFields({ ...fields, status: e.target.value })}><option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select></Control>
      <Control label="Filter by pillar"><select value={pillar} onChange={e => setFields({ ...fields, pillar: e.target.value })}><option value="">All pillars</option>{pillars.map(p => <option key={p.slug}>{p.name}</option>)}</select></Control>
      <Control label="Filter by owner"><input type="search" maxLength={100} value={owner} onChange={e => setFields({ ...fields, owner: e.target.value })} /></Control>
    </div></details>}
    {failure && !next && <p role="alert">{failure} <button type="button" ref={retry} onClick={() => setRefresh(value => value + 1)}>Retry</button></p>}
    <div className="inbox-summary">
      <p role="status">{pending ? 'Loading inquiries…' : failure ? '' :
        rows.length ? `${rows.length} ${rows.length === 1 ? 'inquiry' : 'inquiries'} loaded` :
        hasFilters ? 'No inquiries match these filters. Try another search or clear the filters.' :
        archived ? 'There are no archived inquiries.' : 'There are no active inquiries.'}
        {missing && ' The previous inquiry is no longer in the loaded results.'}</p>
      {readers?.role === 'Admin' && rows.length > 0 && !failure && !pending &&
        <InquiryExport key={filterQuery.toString()} query={filterQuery.toString()} />}
    </div>
    {rows.length > 0 && <Table caption={archived ? 'Archived inquiries' : 'Inquiry queue'} headings={viewer ? ['Inquiry', 'Confirmation', 'Received', 'Replied'] : ['Inquiry', 'Status', 'Owner', 'Received', 'Replied']}>
      {rows.map((row, index) => {
        const reference = row.id.slice(0, 12);
        const ownerName = row.owner === 'Unassigned intake queue' ? 'Unassigned' : row.owner;
        const received = <time dateTime={row.received}>{timestamp(row.received)}</time>;
        const suffix = filterQuery.size ? '?' + filterQuery : '';
        return <tr key={row.id}>
          <th scope="row">
            <a href={`#/admin/inquiries/${row.id}${suffix}`} onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              onOpen({ id: row.id, index, pages: pages.current, query: filterQuery.toString() });
              window.history.replaceState(window.history.state, '', '#/admin/inquiries' + suffix);
            }}>
              <span className="inquiry-name">{viewer && !row.limited ? reference : row.name}</span>
              {!viewer && <span className="inquiry-meta">{typeLabels[row.type]}{!viewer && ` · ${reference}`}</span>}
            </a>
            {row.hasPartnership && !viewer && <StatusBadge>Partnership details</StatusBadge>}
            <span className="inquiry-compact">{received}</span>
          </th>
          {viewer ? <><td>{confirmationLabel(row.confirmationStatus)}<span className="inquiry-compact">Replied: <Replied at={row.responseRecordedAt} /></span></td>
            <td>{received}</td><td className="inquiry-replied"><Replied at={row.responseRecordedAt} /></td></> : <>
          <td>{row.status}
            {row.overdue && <div><StatusBadge>Overdue</StatusBadge></div>}
            <span className="inquiry-compact">{ownerName}</span>
            {!viewer && <span className="inquiry-compact">Replied: <Replied at={row.responseRecordedAt} /></span>}
          </td>
          <td>{ownerName}</td>
          <td>{received}</td>
          <td className="inquiry-replied"><Replied at={row.responseRecordedAt} /></td></>}
        </tr>;
      })}
    </Table>}
    {next && failure && <p role="alert">{failure} Your loaded inquiries are still here.</p>}
    {next && <button type="button" disabled={pending} ref={retry} onClick={more}>
      {failure ? 'Retry loading more inquiries' : 'Load more inquiries'}
    </button>}
  </div>;
}

const emptyContact: ContactDetails = { name: '', email: '', phone: '' };
const selectedOwner = (item: StaffInquiry) => item.ownerStaffId ?? (item.hasOwner ? 'routed' : '');

function LiveDetail({ id, query }: { id: string; query: URLSearchParams }) {
  const user = useSyncExternalStore(subscribeAuth, currentUser);
  const [record, setRecord] = useState<ApiResponse<StaffInquiry> | null>(null);
  // Only store unsaved choices. Untouched fields follow the latest server record.
  // An empty owner means an explicit request to unassign, so null means untouched.
  const [draftStatus, setDraftStatus] = useState<DemoInquiry['status'] | null>(null);
  const [draftOwner, setDraftOwner] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [contact, setContact] = useState<ContactDetails>(emptyContact);
  // Keep separate retry keys so an uncertain note never gets duplicated by an intervening contact save.
  const retries = useRef<Partial<Record<'notes' | 'contacts' | 'form', { body: string; key: string }>>>({});
  function retryKey(kind: 'notes' | 'contacts' | 'form', value: unknown) {
    const body = JSON.stringify(value);
    const previous = retries.current[kind];
    if (previous?.body === body) return previous.key;
    const key = crypto.randomUUID();
    retries.current[kind] = { body, key };
    return key;
  }
  const [failure, setFailure] = useState('');
  const [copyResult, setCopyResult] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [responded, setResponded] = useState(false);
  const [observedReply, setObservedReply] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const suffix = query.size ? '?' + query : '';
  const back = '#/admin/inquiries' + suffix;
  function applyRecord(next: ApiResponse<StaffInquiry>) {
    setRecord(next);
    // A reload may confirm that a write succeeded after its response was lost.
    // Preserve an uncertain whole-form attempt so a reload can retry its exact payload.
    if (retries.current.form) return;
    setDraftStatus(value => value === next.data.status ? null : value);
    setDraftOwner(value => value === selectedOwner(next.data) ? null : value);
  }
  useEffect(() => {
    if (!secureInquiries()) return;
    const controller = new AbortController();
    setFailure('');
    setBusy(true);
    liveInquiryApi().get(id, controller.signal).then(next => {
      if (!controller.signal.aborted) applyRecord(next);
    }).catch(error => {
      if (controller.signal.aborted) return;
      if (error instanceof ApiError && error.status === 404) setRecord(null);
      setFailure(message(error));
    })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [id, refresh]);
  const item = record?.data;
  const responseRecordedAt = item?.responseRecordedAt ?? observedReply;
  const status = draftStatus ?? item?.status ?? 'New';
  const owner = draftOwner ?? (item ? selectedOwner(item) : '');
  const ownerUnavailable = Boolean(draftOwner && user?.role === 'Admin' && !item?.owners?.some(option => option.id === draftOwner));
  // Keep pending work in this tab only. A second staff member may archive the
  // record while we are editing, so preserve the text even if edits become read-only.
  const drafts = Object.entries({
    Status: draftStatus ?? '',
    Owner: draftOwner === null ? '' : draftOwner ? `Staff #${draftOwner}` : 'Unassigned',
    'First response': responded && !responseRecordedAt ? 'Replied outside the website' : '',
    Note: note,
    'Contact name': contact.name,
    'Contact email': contact.email,
    'Contact phone': contact.phone,
  }).filter(([, value]) => value.trim());
  const unsaved = drafts.length > 0;
  useDraftWarning(unsaved, 'Leave and discard unsaved inquiry changes? Cancel to keep editing.');

  const awaitingReply = Boolean(item?.original && !item.archived && !item.responseRecordedAt);
  useEffect(() => {
    if (!awaitingReply || busy) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const refreshReply = async () => {
      try {
        const next = await liveInquiryApi().get(id, controller.signal);
        if (controller.signal.aborted || !next.data.responseRecordedAt) return;
        if (unsaved) setObservedReply(next.data.responseRecordedAt);
        else applyRecord(next);
      } catch (error) {
        if (!controller.signal.aborted && error instanceof ApiError && error.status === 404) {
          setRecord(null);
          setFailure(message(error));
        }
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(refreshReply, 5000);
      }
    };
    timer = setTimeout(refreshReply, 5000);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [id, awaitingReply, busy, unsaved]);

  function discardDrafts() {
    setDraftStatus(null);
    setDraftOwner(null);
    setResponded(false);
    setNote('');
    setContact(emptyContact);
    retries.current = {};
  }

  async function save(change: InquiryChange | { kind: 'archive' }) {
    if (!record?.etag || busy) return;
    setBusy(true); setFailure(''); setNotice('');
    try {
      if (change.kind === 'archive') {
        await liveInquiryApi().archive(id, record.etag);
        setRecord({ data: { ...record.data, archived: true }, etag: null });
        discardDrafts();
        setConfirmArchive(false);
        setRefresh(value => value + 1);
        setNotice('Inquiry archived. Its submission and history are retained.');
      } else {
        const result = await liveInquiryApi().update(id, change, record.etag);
        if ((change.kind === 'owner' || change.kind === 'form') && !result.data.original && user?.role === 'Editor') {
          discardDrafts();
          setRecord(null);
          setNotice('Inquiry changes saved. Return to the inquiry list.');
          return;
        }
        applyRecord(result);
        if (change.kind === 'form') discardDrafts();
        if (change.kind === 'notes') { setNote(''); delete retries.current.notes; }
        if (change.kind === 'contacts') { setContact(emptyContact); delete retries.current.contacts; }
        setNotice({ form: 'All inquiry changes saved.', status: 'Inquiry status saved.', owner: 'Owner saved.', notes: 'Note added.', response: 'Staff response recorded.',
          contacts: 'Contact added.', contactState: 'Contact list updated.' }[change.kind]);
      }
    } catch (error) { setFailure(message(error)); }
    finally { setBusy(false); }
  }
  async function copyReference(reference: string) {
    try {
      await navigator.clipboard.writeText(reference);
      setCopyResult('ID copied.');
    } catch {
      setCopyResult('Select the inquiry ID and copy it manually.');
    }
  }
  if (!secureInquiries()) return <><Title>Inquiry</Title><p>Open the secure site to view this inquiry.</p></>;
  const original = item?.original;
  const canReadContact = user?.role === 'Admin' || user?.role === 'Editor';
  const canEdit = item && !item.archived && original && canReadContact;
  const gift = user?.role === 'Admin' ? item?.partnership?.gift : null;
  const related = original && canReadContact ? item?.related : undefined;
  const heading = user?.role === 'Viewer' && item?.limited ? item.name : original?.name ?? (item ? `${typeLabels[item.type]} inquiry` : 'Inquiry');
  const pendingDrafts = (
        <dl className="admin-details">
          {drafts.map(([label, value]) => <div key={label}><dt>{label}</dt>
            <dd style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{value}</dd></div>)}
        </dl>
  );
  return <div className="live-inquiry">
    <a className="cta-link" href={back}>Back to inquiries</a>
    <Title>{heading}</Title>
    {failure && <p role="alert">{failure} <button type="button" onClick={() => setRefresh(value => value + 1)}>Reload inquiry</button></p>}
    {notice && <p role="status">{notice}</p>}
    {!item && !failure && !notice && <p role="status">Loading inquiry…</p>}
    {!item && unsaved && <Panel title="Unsaved changes">
      <p>Copy your changes before leaving this inquiry.</p>
      {pendingDrafts}
    </Panel>}
    {item && user?.role === 'Viewer' && <Panel title="Receipt and reply">
      <dl className="admin-details">
        <div><dt>Received</dt><dd><time dateTime={item.received}>{timestamp(item.received)}</time></dd></div>
        <div><dt>Confirmation</dt><dd>{confirmationLabel(item.confirmationStatus)}</dd></div>
        <div><dt>Staff reply</dt><dd><Replied at={item.responseRecordedAt} /></dd></div>
      </dl>
    </Panel>}
    {item && user?.role !== 'Viewer' && <>
      <p className="inquiry-summary">
        <span>{original && `${typeLabels[item.type]} · `}<strong>{item.status}</strong></span>
        <time dateTime={item.received}>{timestamp(item.received)}</time>
      </p>
      {original ? <details className="inquiry-original" open><summary>Original submission</summary><dl className="admin-details">
        {Object.entries({ Name: original.name, Email: original.email, Phone: original.phone, Organization: original.organization,
          'Country / state': original.country, Pillars: original.pillars.join(', '), Support: original.support.join(', '),
          'Giving preference': original.range === 'discuss' ? 'Discuss giving with SR&C' : original.range === 'receipt' ? 'Review a past gift' : original.range, 'University and program': original.university, Message: original.message,
          'Contact consent': original.consent ? 'Yes' : 'No', Source: original.source }).map(([label, value]) =>
          <div key={label}><dt>{label}</dt><dd>{value || 'Not supplied'}</dd></div>)}
      </dl></details> : <p>Contact and submission details are restricted for Viewers.</p>}
      {original && canReadContact && item.messages?.length ? <p className="inquiry-summary">
        {item.messages.map(message => <span key={message.kind}>
          {message.kind === 'acknowledgment' ? 'Confirmation' : 'Staff alert'} · {message.status === 'captured' ? 'Local preview' :
            message.status === 'accepted' ? 'Accepted by email provider' : message.status === 'unknown' ? 'Check delivery before retrying' : message.status}
        </span>)}
      </p> : null}
      {original && canReadContact && (item.partnership?.reportedGift || original.range === 'receipt') &&
        <Panel title="Gift review required">
          <p><strong>Unverified. No receipt issued by this form.</strong> The legal issuer and tax status still need confirmation.</p>
          {gift ? <>
            <ul>{giftReview(gift).map(note => <li key={note}>{note}</li>)}</ul>
            <dl className="admin-details">
              {giftFields(gift).filter(field => gift[field.code]).map(field =>
                <div key={field.code}><dt>{field.label}</dt><dd>{gift[field.code]}</dd></div>)}
            </dl>
          </> : <p>{item.partnership?.reportedGift ? 'An administrator can review the private gift report.' : 'No gift report was submitted. Check the inquiry before following up.'}</p>}
        </Panel>}
      {original && canReadContact && item.partnership && <Panel title="Partnership details">
        <p>Received {timestamp(item.partnership.submittedAt)}</p>
        <dl className="admin-details">
          <div><dt>Representing</dt><dd>{item.partnership.participant === 'person' ? 'Individual' : participantLabels[item.partnership.participant]}</dd></div>
          {item.partnership.originalAffiliation && <div><dt>Organization and role from inquiry</dt><dd>{item.partnership.originalAffiliation}</dd></div>}
          {item.partnership.organization && <div><dt>Organization</dt><dd>{item.partnership.organization}</dd></div>}
          {item.partnership.role && <div><dt>Role</dt><dd>{item.partnership.role}</dd></div>}
          <div><dt>Goal</dt><dd>{item.partnership.goal}</dd></div>
          <div><dt>Start time</dt><dd>{item.partnership.timing}</dd></div>
          {item.partnership.responses?.map(entry => <div key={entry.label}><dt>{entry.label}</dt><dd>{entry.answer}</dd></div>)}
          {item.partnership.details && <div><dt>More information</dt><dd>{item.partnership.details}</dd></div>}
        </dl>
      </Panel>}
      <div className="inquiry-reference">
        <code>{item.id}</code>
        <button type="button" className="button-secondary" onClick={() => copyReference(item.id)}>Copy ID</button>
      </div>
      {copyResult && <p role="status">{copyResult}</p>}
      {item.archived && <StatusBadge>Archived</StatusBadge>}
      {item.archived && original && unsaved && <Panel title="Unsaved changes">
        <p role="alert">This inquiry was archived while you were editing. Copy any work you need before leaving.</p>
        {pendingDrafts}
      </Panel>}
      {item.overdue && !item.archived && !responseRecordedAt && <StatusBadge>Overdue</StatusBadge>}
      {related && related.items.length > 0 && <details className="related-inquiries" open={related.total <= 2}>
        <summary>Other inquiries from this contact ({related.total})</summary>
        {related.items.length < related.total && <p>Showing up to three earlier and three later inquiries. Open one to see more.</p>}
        <ul>{related.items.map(other => <li key={other.id}>
          <a href={`#/admin/inquiries/${other.id}${suffix}`}>
            <span>{typeLabels[other.type]} · <time dateTime={other.received}>{timestamp(other.received)}</time></span>
            <span>{other.status}{other.archived && ' · Archived'} · {other.id}</span>
          </a>
        </li>)}</ul>
      </details>}
      <form id="inquiry-changes" onSubmit={event => {
        event.preventDefault();
        if (!canEdit || !unsaved || ownerUnavailable || owner === 'routed' && draftOwner !== null) return;
        const body = {
          ...(draftStatus !== null ? { status } : {}),
          ...(draftOwner !== null ? { ownerStaffId: owner || null } : {}),
          ...(responded ? { staffResponse: true as const } : {}),
          ...(note.trim() ? { note: { text: note.trim() } } : {}),
          ...(Object.values(contact).some(value => value.trim()) ? { contact } : {}),
        };
        if (Object.keys(body).length) void save({ kind: 'form', body, key: retryKey('form', body) });
      }}>
      <Panel title="Status and owner">
        {(!canEdit || user?.role !== 'Admin' || draftOwner !== null) && <p>Current owner: {item.owner}</p>}
        {canEdit && <div className="inquiry-updates">
          {refresh > 0 && !failure && !busy && (draftStatus !== null || draftOwner !== null) &&
            <p role="status">Review your unsaved choices against the latest status and owner before updating.</p>}
          <Control label="Status">
            <select disabled={busy} value={status} onChange={e => {
              const choice = e.target.value as DemoInquiry['status'];
              setDraftStatus(choice === item.status ? null : choice);
            }}>
              {statuses.map(s => <option key={s}>{s}</option>)}
            </select>
          </Control>
          {user?.role === 'Admin' && <Control label="Owner"><select value={owner} disabled={busy} onChange={e => {
            setDraftOwner(e.target.value === selectedOwner(item) ? null : e.target.value);
          }}>
            <option value="">Unassigned</option>
            {ownerUnavailable && <option disabled value={owner}>Owner unavailable. Choose another.</option>}
            {item.hasOwner && !item.owners?.some(o => o.id === item.ownerStaffId) &&
              <option disabled value={selectedOwner(item)}>{item.owner} (current owner)</option>}
            {item.owners?.map(o => <option key={o.id} value={o.id}>{o.name} · Staff #{o.id}</option>)}
          </select></Control>
          }
          {user?.role === 'Editor' && item.hasOwner === false && <label className="check-label">
            <input type="checkbox" disabled={busy} checked={draftOwner === user.id}
              onChange={e => setDraftOwner(e.target.checked ? user.id : null)} />Assign this inquiry to me when saving
          </label>}
        </div>}
      </Panel>
      {original && <Panel title="First staff response">
        {responseRecordedAt ? <p>Recorded on <time dateTime={responseRecordedAt}>{timestamp(responseRecordedAt)}</time></p> :
          canEdit ? <>
            <p>Recording a reply clears the overdue flag and moves New inquiries to Contacted. This action sends no message.</p>
            <label className="check-label"><input type="checkbox" disabled={busy} checked={responded}
              onChange={e => setResponded(e.target.checked)} />I have already replied to this inquiry outside the website.</label>
          </> : <p>No staff response recorded.</p>}
      </Panel>}
      {item.notes && <Panel title="Dated notes">
        {canEdit && !item.hasOwner && item.status !== 'Closed' &&
          <p>Adding a note assigns this inquiry to you{item.status === 'New' && ' and moves it to Contacted'}.</p>}
        {item.notes.length ? item.notes.map(n => <article key={n.number}>
          <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{n.text}</p>
          <p>{n.actor} · <time dateTime={n.at}>{timestamp(n.at)}</time></p>
        </article>) : <p>No notes yet.</p>}
        {canEdit && <div>
          <Control label="New note"><textarea name="note" autoComplete="off" maxLength={1500} disabled={busy}
            value={note} onChange={e => setNote(e.target.value)} /></Control>
        </div>}
      </Panel>}
      {item.contacts && <Panel title="Additional contacts">
        {item.contacts.length ? <ul>{item.contacts.map(person => <li key={person.id} style={{ overflowWrap: 'anywhere' }}>
          {person.name} · {person.email || 'No email'} · {person.phone || 'No phone'}{' '}
          {person.archived && <StatusBadge>Archived</StatusBadge>}
          {canEdit && user?.role === 'Admin' && <button type="button" className={person.archived ? "button-secondary" : "button-danger"} disabled={busy}
            onClick={() => save({ kind: 'contactState', id: person.id, archived: !person.archived })}>
            {person.archived ? 'Restore' : 'Archive'} contact <span>{person.name}</span>
          </button>}
        </li>)}</ul> : <p>No additional contacts.</p>}
        {canEdit && <div>
          {(['name', 'email', 'phone'] as const).map(key => <Control key={key}
            label={`Additional contact ${key}${key === 'name' ? ' (required)' : ' (optional)'}`}>
            <input name={`contact-${key}`} autoComplete="off" type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
              required={key === 'name' && Object.values(contact).some(value => value.trim())} maxLength={{ name: 200, email: 254, phone: 80 }[key]} disabled={busy}
              value={contact[key]} onChange={e => setContact(old => ({ ...old, [key]: e.target.value }))} />
          </Control>)}
        </div>}
      </Panel>}
      </form>
      {canEdit && <AiInquiryPanel id={item.id}
        suggestedOwner={item.owners?.find(option => option.id === item.suggestedOwnerStaffId)?.name}
        keepingOwner={Boolean(item.suggestedOwnerStaffId && item.suggestedOwnerStaffId === item.ownerStaffId)} />}
      {canEdit && <ReviewedMail key={item.id} inquiry={item.id} />}
      {item.history && <Panel title="Status and audit history"><History items={item.history} /></Panel>}
      {canEdit && <div className="inquiry-save-actions">
        <p role="status">{busy ? 'Saving or loading inquiry…' : unsaved ? 'Unsaved changes' : 'All changes saved'}</p>
        <button type="submit" form="inquiry-changes" disabled={busy || !unsaved || ownerUnavailable}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </div>}
      {!item.archived && user?.role === 'Admin' && <Panel title="Archive inquiry">
        {confirmArchive ? <>
          <p>{unsaved ? 'Archiving will discard your unsaved changes. Cancel to save them first.'
            : 'Move this inquiry out of the active queue and keep its history?'}</p>
          <button type="button" className="button-danger" disabled={busy} onClick={() => save({ kind: 'archive' })}>
            {unsaved ? 'Discard changes and archive' : 'Confirm archive'}
          </button>{' '}
          <button type="button" className="button-secondary" disabled={busy} onClick={() => setConfirmArchive(false)}>Cancel</button></> :
          <button type="button" className="button-danger" disabled={busy} onClick={() => setConfirmArchive(true)}>Archive inquiry</button>}
      </Panel>}
    </>}
  </div>;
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
  if (state.role === 'Viewer') return <><a className="cta-link" href={backHref}>Back to inquiries</a><Title>{submission.name}</Title>
    <Panel title="Receipt and reply"><dl className="admin-details">
      <div><dt>Received</dt><dd>{timestamp(item.received)}</dd></div>
      <div><dt>Confirmation</dt><dd>Demo only</dd></div>
      <div><dt>Staff reply</dt><dd>{item.respondedAt ? timestamp(item.respondedAt) : 'No reply recorded'}</dd></div>
    </dl></Panel></>;
  const originalFields: [string, string][] = [
    ['Inquiry type', typeLabels[submission.type]], ['Name', submission.name], ['Email', readonly ? 'restricted field' : submission.email], ['Phone', readonly ? 'restricted field' : submission.phone || 'Not supplied'],
    ['Individual', submission.individual ? 'Yes' : 'No'], ['Organization and role', submission.organization || 'Not applicable'], ['Country / state', submission.country], ['Pillars of interest', submission.pillars.join(', ')], ['Support types', submission.support.join(', ')], ['Giving range', submission.range || 'Not applicable'], ['University and program', submission.university || 'Not applicable'], ['Message', submission.message], ['Newsletter opt-in', submission.newsletter ? 'Yes' : 'No'], ['Contact consent', submission.consent ? 'Yes' : 'No'], ['Source page', submission.source],
  ];
  return <><a className="cta-link" href={backHref}>Back to inquiries</a><Title>Inquiry {item.id}</Title>
    <p>{submission.name} · {typeLabels[item.type]} · {item.status} · demo data</p><p ref={noticeTarget} tabIndex={-1} role="status" className="admin-notice">{notice}</p>
    <details className="inquiry-original" open><summary>Original submission</summary><dl className="admin-details">{originalFields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details>
    {readonly && <p>Viewer: read-only. Contact fields are restricted; this is an illustration, not security.</p>}
    {isOverdue(item) && <StatusBadge>Overdue</StatusBadge>}{item.spam && <StatusBadge>Possible spam</StatusBadge>}
    {isOverdue(item) && <p>This inquiry has waited more than five business days for a staff response.</p>}
    {repeat.length > 0 && <p className="empty-state">Repeat contact: email matched after trim + lowercase normalization. Separate inquiries retained: {repeat.map(other => <a key={other.id} className="cta-link" href={`#/admin/inquiries/${other.id}`}>{other.id} </a>)}</p>}
    <Panel title="Status and owner"><div className="admin-filters">
      <Control label="Status"><select disabled={readonly} value={status} onChange={e => setStatus(e.target.value as DemoInquiry['status'])}>{statuses.map(s => <option key={s}>{s}</option>)}</select></Control>
      <Control label="Owner"><select disabled={readonly} value={owner} onChange={e => setOwner(e.target.value)}>{owners.map(o => <option key={o}>{o}</option>)}</select></Control>
    </div>{!readonly && <button disabled={status === item.status && owner === item.owner} onClick={() => { change({ status, owner }, `Status changed from ${item.status} to ${status}; owner changed to ${owner}`); noticeTarget.current?.focus(); }}>Update status and owner</button>}<p>Unassigned inquiries stay in the intake queue.</p></Panel>
    <Panel title="Dated notes">{item.notes.length ? item.notes.map((n, i) => <article key={i}><p>{n.text}</p><p>{n.actor} · {timestamp(n.at)}</p></article>) : <p>No notes yet.</p>}
      {!readonly && <form onSubmit={e => { e.preventDefault(); if (!note.trim()) { setNotice('Enter a nonblank note.'); return; } const claim = item.owner === owners[0] && item.status !== 'Closed'; change({ notes: [...item.notes, { ...historyLine('Note added'), text: note.trim() }],
        ...(claim && { owner: state.role === 'Editor' ? owners[2] : owners[1], status: item.status === 'New' ? 'Contacted' : item.status }) }, 'Note added'); setNote(''); }}><Control label="New note"><textarea name="note" autoComplete="off" required maxLength={1500} value={note} onChange={e => setNote(e.target.value)} /></Control><button>Add note (demo)</button></form>}
    </Panel>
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
      {!readonly && <button disabled={!item.replyDraft.trim()} onClick={() => change({ respondedAt: item.respondedAt ?? new Date().toISOString(), status: !item.respondedAt && item.status === 'New' ? 'Contacted' : item.status }, 'Staff response approved (demo only; nothing sent)')}>Approve reply (demo — nothing is sent)</button>}
      {item.respondedAt && <p>Demo staff response recorded at {timestamp(item.respondedAt)}. Overdue cleared; no delivery occurred.</p>}
    </Panel><Panel title="Status and audit history"><History items={item.history} /></Panel>
  </>;
}
