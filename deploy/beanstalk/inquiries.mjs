import { isPublishedDestination } from './editor.mjs';
import { registerReviewedMail } from './reviewed-mail.mjs';
import { recordContactConsent, registerPreferences } from './mail-preferences.mjs';
import { queueInquiryMail, startInquiryMail } from './inquiry-mail.mjs';
import { isInquiryEmail, partnershipDetail, registerPartnership } from './partnership.mjs';
import { actorId, inquiryEditorScope, inquiryEditorSubject } from './database.mjs';
import { createHash, randomUUID } from 'node:crypto';

const types = new Map(['donor', 'funder', 'university', 'business', 'volunteer/mentor', 'other'].map(type =>
  [type, type === 'volunteer/mentor' ? 'volunteer_mentor' : type]));
const pillars = new Map([['Education', 'EDU'], ['Basic human needs', 'BASIC'], ['Job creation', 'JOB']]);
const support = new Map([['funding', 'FUND'], ['student projects', 'STUDENT'], ['mentoring', 'MENTOR'], ['expertise', 'EXPERT'], ['in-kind', 'INKIND']]);
const statuses = new Map([['New', 'new'], ['Contacted', 'contacted'], ['In conversation', 'in_conversation'], ['Partner/Donor', 'partner_donor'], ['Closed', 'closed']]);
const places = new Map([['United States', ['US', '']], ['United States — Utah', ['US', 'Utah']],
  ['Solomon Islands', ['SB', '']], ['Other', ['ZZ', '']]]);
// Keep the deployed source buckets for receipt matching across versions and rollbacks.
const legacySources = new Set(['#/work-with-us', '#/volunteer', '#/contact', '#/', '#/university-project-board', '#/businesses', '#/mentorship']);
const fieldLimits = { name: 200, email: 254, phone: 80, organization: 200, country: 80, range: 40, university: 200, message: 3000, source: 200 };
const inputFields = new Set([...Object.keys(fieldLimits), 'type', 'individual', 'pillars', 'support', 'newsletter', 'consent']);
const digest = (value) => createHash('sha256').update(value).digest('hex');
const fromCode = (map, code) => [...map].find(([, entry]) => entry === code)?.[0];
const etag = (row) => `"${row.inquiry_ref}-v${row.row_version}"`;

function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some(key => !inputFields.has(key))) return null;
  if (!types.has(body.type) || typeof body.individual !== 'boolean' || body.newsletter !== false || body.consent !== true) return null;
  const payload = Object.fromEntries(Object.entries(fieldLimits).map(([key, limit]) => {
    const value = body[key];
    return [key, typeof value === 'string' && value.length <= limit && !value.includes('\0') ? value.trim() : null];
  }));
  if (Object.values(payload).includes(null) || !payload.name || !payload.message || !places.has(payload.country) ||
      !isInquiryEmail(payload.email) || (!body.individual && !payload.organization)) return null;
  const gift = ['donor', 'funder'].includes(body.type);
  if ((gift && !['discuss', 'receipt'].includes(payload.range)) ||
      (body.type === 'university' && !payload.university)) return null;
  const choices = (values, allowed) => Array.isArray(values) && values.length > 0 &&
    values.length <= allowed.size && new Set(values).size === values.length && values.every(v => allowed.has(v));
  if (!choices(body.pillars, pillars) || !choices(body.support, support)) return null;
  return { ...payload, type: body.type, email: payload.email.toLowerCase(), individual: body.individual,
    organization: body.individual ? '' : payload.organization, university: body.type === 'university' ? payload.university : '',
    range: gift ? payload.range : '',
    pillars: [...body.pillars].sort(), support: [...body.support].sort(), newsletter: body.newsletter };
}

// Each command accepts only its own fields. Authorship and dates always come from the session and database.
function commandFor(kind, body) {
  if (kind === 'archive') return { kind };
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const keys = Object.keys(body);
  const validText = (value, max) => typeof value === 'string' && value.length <= max && !value.includes('\0');
  // A form save validates every field before applying any changes in one transaction.
  if (kind === 'update' && keys.length === 1 && Object.hasOwn(body, 'changes')) {
    const changes = body.changes;
    if (!changes || typeof changes !== 'object' || Array.isArray(changes)) return null;
    const commands = [];
    for (const [field, value] of Object.entries(changes)) {
      const command = field === 'note' ? commandFor('note', value) :
        field === 'contact' ? commandFor('contact', value) :
        ['status', 'ownerStaffId', 'staffResponse'].includes(field) ? commandFor('update', { [field]: value }) : null;
      if (!command) return null;
      commands.push(command);
    }
    // Explicit owner/status choices take precedence over a note's automatic claim.
    const order = { note: 0, contact: 1, assign: 2, status: 3, response: 4 };
    commands.sort((a, b) => order[a.kind] - order[b.kind]);
    return commands.length ? { kind: 'form', commands } : null;
  }
  if (kind === 'update' && keys.length === 1) {
    if (body.staffResponse === true) return { kind: 'response' };
    if (statuses.has(body.status)) return { kind: 'status', status: statuses.get(body.status) };
    const id = body.ownerStaffId;
    if (id === null || (typeof id === 'string' && /^[1-9][0-9]{0,18}$/.test(id))) return { kind: 'assign', id };
  }
  if (kind === 'note' && keys.length === 1 && validText(body.text, 1500) && body.text.trim()) {
    return { kind, text: body.text.trim() };
  }
  if (kind === 'contact' && keys.every(key => ['name','email','phone'].includes(key))) {
    const { name, email = '', phone = '' } = body;
    if (!validText(name, 200) || !name.trim() || !validText(email, 254) || !validText(phone, 80) ||
        (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) return null;
    return { kind, name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim() };
  }
  if (kind === 'contactState' && keys.length === 1 && typeof body.archived === 'boolean') {
    return { kind, archived: body.archived };
  }
  return null;
}

async function applyCommand(query, current, user, command) {
  const audit = async (actor, action, summary) => {
    await query(`INSERT INTO src_course.audit_event (event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary)
      VALUES ($1,$2,$3,'inquiry',$4,now(),$5)`, [randomUUID(), actor, action, current.inquiry_ref, summary]);
  };
  const id = current.inquiry_id;
  let owner = current.owner_account_id;
  let assignee;
  if (command.kind === 'assign') {
    if (user.role === 'Editor' && command.id !== user.id) return { error: 403 };
    if (command.id !== null) {
      const { rows } = await query(`
        SELECT id, username, trim(display_name) AS "displayName" FROM staff_auth.staff_account
        WHERE id::text=$1 AND active AND role IN ('Admin','Editor') FOR SHARE`, [command.id]);
      if (!rows.length) return { error: 422 };
      assignee = rows[0];
    }
    if (command.id === current.owner_staff_id && (command.id !== null || owner === null)) return {};
  }
  if (command.kind === 'response' && current.recorded_at) return {};
  if (command.kind === 'status' && command.status === current.status) return {};
  if (command.kind === 'contactState') {
    const link = await query(`UPDATE src_course.inquiry_contact c SET archived_at=CASE WHEN $3 THEN now() END
      FROM src_course.person p WHERE c.person_id=p.person_id AND c.inquiry_id=$1 AND p.person_ref=$2
      AND (c.archived_at IS NOT NULL) <> $3 RETURNING c.person_id`, [id, command.contactId, command.archived]);
    if (!link.rowCount) return { error: 404 };
  }

  // Lock staff references in the same order for simultaneous cross-assignments on different inquiries.
  const identities = new Map();
  const people = assignee && assignee.id !== user.id ? [user, assignee].sort((a,b) => a.id.localeCompare(b.id)) : [user];
  for (const person of people) identities.set(person.id, await actorId(query, person));
  const actor = identities.get(user.id);
  const statusEvent = (status, staffResponse = false) => query(`
    INSERT INTO src_course.inquiry_status_event (inquiry_id,event_no,to_status,actor_account_id,changed_at,staff_response)
    SELECT $1,coalesce(max(event_no),0)+1,$2,$3,now(),$4 FROM src_course.inquiry_status_event WHERE inquiry_id=$1`,
  [id, status, actor, staffResponse]);
  switch (command.kind) {
    case 'response':
      await statusEvent(current.status === 'new' ? 'contacted' : current.status, true);
      break;
    case 'status':
      await statusEvent(command.status);
      break;
    case 'assign':
      owner = assignee ? identities.get(assignee.id) : null;
      await audit(actor, 'assign', assignee ? `Assigned to ${assignee.displayName || assignee.username}` : 'Returned to intake queue');
      break;
    case 'note':
      await query(`INSERT INTO src_course.inquiry_note (inquiry_id,note_no,author_account_id,body,created_at)
        SELECT $1,coalesce(max(note_no),0)+1,$2,$3,now() FROM src_course.inquiry_note WHERE inquiry_id=$1`,
      [id, actor, command.text]);
      await audit(actor, 'add_note', 'Note added');
      if (owner === null && current.status !== 'closed') {
        owner = actor;
        await audit(actor, 'assign', 'Claimed by the staff member who added the note');
        if (current.status === 'new') await statusEvent('contacted');
      }
      break;
    case 'contact':
      await query(`WITH person AS (
        INSERT INTO src_course.person (person_ref,full_name,email,phone,created_at)
        VALUES ($1,$2,nullif($3,''),nullif($4,''),now()) RETURNING person_id
      ) INSERT INTO src_course.inquiry_contact (inquiry_id,person_id,contact_role)
        SELECT $5,person_id,'additional' FROM person`,
      ['CONTACT-' + randomUUID(), command.name, command.email, command.phone, id]);
      await audit(actor, 'add_contact', 'Additional contact added');
      break;
    case 'contactState':
      if (command.archived) await audit(actor, 'archive_contact', 'Additional contact archived');
      else await audit(actor, 'restore_contact', 'Additional contact restored');
      break;
    case 'archive':
      await audit(actor, 'archive', 'Archived through the staff inbox');
      break;
  }
  await query(`UPDATE src_course.inquiry SET row_version=row_version+1, owner_account_id=$2,
    archived_at=CASE WHEN $3 THEN now() ELSE archived_at END WHERE inquiry_id=$1`, [id, owner, command.kind === 'archive']);
  return {};
}

const readRows = `
  SELECT q.inquiry_id, q.inquiry_ref, q.row_version, q.created_at, q.archived_at, r.inquiry_type_code,
         r.submitted_name, r.submitted_email, r.submitted_phone, r.submitted_organization, r.country_code,
         r.region, r.giving_range, r.university_name, r.message, r.source_page, r.contact_consent_at, r.newsletter_opt_in_at,
         coalesce(nullif(trim(staff_owner.display_name),''),staff_owner.username,owner.full_name) AS owner_name,
         EXISTS (SELECT FROM src_course.audit_event e WHERE e.object_type='inquiry'
            AND e.action='partnership_details' AND e.object_ref=q.inquiry_ref) AS has_partnership,
         q.owner_account_id, staff_owner.id AS owner_staff_id, response.recorded_at,
         (SELECT status FROM src_course.email_outbox WHERE inquiry_id=q.inquiry_id
           AND kind='acknowledgment' ORDER BY email_outbox_id DESC LIMIT 1) AS confirmation_status,
         coalesce((SELECT src_course.inquiry_reply_deadline(q.created_at, timezone, holidays) < now()
                   FROM src_course.inquiry_calendar WHERE singleton), false)
         AND response.recorded_at IS NULL AS overdue,
         coalesce((SELECT to_status FROM src_course.inquiry_status_event e WHERE e.inquiry_id=q.inquiry_id ORDER BY event_no DESC LIMIT 1),'new') AS status,
         coalesce((SELECT array_agg(pillar_code ORDER BY pillar_code) FROM src_course.inquiry_pillar WHERE inquiry_revision_id=r.inquiry_revision_id), '{}') AS pillars,
         coalesce((SELECT array_agg(support_code ORDER BY support_code) FROM src_course.inquiry_support WHERE inquiry_revision_id=r.inquiry_revision_id), '{}') AS support
  FROM src_course.inquiry q
  JOIN LATERAL (SELECT * FROM src_course.inquiry_revision WHERE inquiry_id=q.inquiry_id ORDER BY version_no DESC LIMIT 1) r ON true
  LEFT JOIN LATERAL (
    SELECT changed_at AS recorded_at FROM src_course.inquiry_status_event
    WHERE inquiry_id=q.inquiry_id AND staff_response ORDER BY event_no LIMIT 1
  ) response ON true
  LEFT JOIN src_course.account owner_account ON owner_account.account_id=q.owner_account_id
  LEFT JOIN src_course.person owner ON owner.person_id=owner_account.person_id
  LEFT JOIN staff_auth.staff_account staff_owner ON owner_account.auth_subject='staff_auth:' || staff_owner.id::text`;

function item(row, user, detail) {
  if (user.role === 'Viewer') return { id: row.inquiry_ref, name: row.submitted_name,
    received: row.created_at, confirmationStatus: row.confirmation_status, responseRecordedAt: row.recorded_at };
  const type = fromCode(types, row.inquiry_type_code);
  const result = { id: row.inquiry_ref, type, name: row.submitted_name,
    pillars: row.pillars.map(code => fromCode(pillars, code)), received: row.created_at,
    owner: row.owner_name ?? 'Unassigned intake queue', status: fromCode(statuses, row.status),
    archived: Boolean(row.archived_at), overdue: row.overdue && !row.archived_at };
  result.responseRecordedAt = row.recorded_at;
  if (row.has_partnership) result.hasPartnership = true;
  if (!detail) return result;
  return { ...result, original: { type, name: row.submitted_name, email: row.submitted_email,
    phone: row.submitted_phone ?? '', organization: row.submitted_organization ?? '', individual: !row.submitted_organization,
    country: [...places].find(([, [country, region]]) => country === row.country_code && region === row.region)?.[0] ?? row.country_code,
    pillars: result.pillars, support: row.support.map(code => fromCode(support, code)), range: row.giving_range ?? '',
    university: row.university_name ?? '', message: row.message, newsletter: Boolean(row.newsletter_opt_in_at),
    consent: Boolean(row.contact_consent_at), source: row.source_page } };
}

const exportLimit = 5000;
const inboxFilters = new Set(['q', 'type', 'status', 'pillar', 'owner', 'archived', 'overdue']);
const inboxColumns = 'inquiry_id, inquiry_ref, has_partnership, created_at, archived_at, inquiry_type_code, status, pillars, owner_name, overdue, recorded_at';

// Both paths use the latest revision, the same reply deadline and the same ordering.
// The export never fetches submitter details from the database into the CSV process.
const filteredInquiries = `FROM (${readRows}
    WHERE (q.archived_at IS NOT NULL)=$1 AND ($2::bigint IS NULL OR q.inquiry_id < $2)
      AND ${inquiryEditorScope('q', '$11')}
  ) records
    WHERE ($3::text[] IS NULL OR inquiry_type_code = ANY($3))
      AND ($4::text IS NULL OR status=$4)
      AND ($5::text IS NULL OR $5=ANY(pillars))
      AND ($6='' OR strpos(lower(inquiry_ref),lower($6))>0 OR ($7 AND strpos(lower(submitted_name),lower($6))>0))
      AND (NOT $8::boolean OR (overdue AND archived_at IS NULL))
      AND ($9='' OR strpos(lower(coalesce(owner_name,'Unassigned intake queue')),lower($9))>0)
    ORDER BY inquiry_id DESC LIMIT $10`;

function inboxParams(params, user, { exporting = false } = {}) {
  const { q = '', type = '', status = '', pillar = '', owner = '', cursor = null, archived = '', overdue = '' } = params;
  // Reject unsupported filters instead of silently broadening a download.
  if (Object.entries(params).some(([key, value]) => typeof value !== 'string' ||
      (!inboxFilters.has(key) && (key !== 'cursor' || exporting)))) return null;
  if (cursor !== null && !/^[1-9][0-9]{0,17}$/.test(cursor)) return null;
  if (![archived, overdue].every(value => ['', 'true', 'false'].includes(value))) return null;
  if (q.length > 100 || owner.length > 100 || (type && type !== 'donor-funder' && !types.has(type)) ||
      (status && !statuses.has(status)) || (pillar && !pillars.has(pillar))) return null;
  const typeCodes = type === 'donor-funder' ? ['donor', 'funder'] : type ? [types.get(type)] : null;
  if (user.role === 'Viewer') return [archived === 'true', cursor, null, null, null, q, true, false, '', 51, null];
  return [archived === 'true', cursor, typeCodes, statuses.get(status) ?? null, pillars.get(pillar) ?? null,
    q, true, overdue === 'true', owner, exporting ? exportLimit + 1 : 51, inquiryEditorSubject(user)];
}

/** Quote every field. Spreadsheet applications can evaluate a quoted formula too. */
export function inquiryCsvCell(value) {
  const text = String(value ?? '').replace(/[\r\n\t]+/g, ' ');
  const asText = /^[\s\p{Cc}\p{Cf}]*[=+@-]/u.test(text.normalize('NFKC')) ? "'" + text : text;
  return '"' + asText.replaceAll('"', '""') + '"';
}

function inquiryCsv(rows, user) {
  const line = values => values.map(inquiryCsvCell).join(',') + '\r\n';
  const header = line(['Inquiry reference', 'Received (UTC)', 'Type', 'Status', 'Pillars', 'Owner', 'Overdue',
    'Response recorded (UTC)', 'Archived']);
  return header + rows.map(row => {
    const record = item(row, user, false);
    return line([record.id, record.received.toISOString(), record.type, record.status, record.pillars.join(' | '),
      record.owner, record.overdue ? 'Yes' : 'No', row.recorded_at?.toISOString(), record.archived ? 'Yes' : 'No']);
  }).join('');
}

async function auditExport(query, user, action, summary) {
  const actor = await actorId(query, user);
  await query(`INSERT INTO src_course.audit_event (event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary)
    VALUES ($1,$2,$3,'inquiry_export','inquiries',now(),$4)`, [randomUUID(), actor, action, summary]);
}

// Only the saved submitter link establishes a relationship. Include nearby records
// on both sides so staff can navigate long histories without downloading them all.
async function relatedInquiries(query, inquiryId, user) {
  const { rows } = await query(`
    WITH siblings AS (
      SELECT inquiry_id, inquiry_ref, created_at, archived_at, count(*) OVER ()::int - 1 AS total,
             row_number() OVER (ORDER BY created_at, inquiry_id) AS position
      FROM src_course.inquiry sibling
      WHERE submitter_person_id = (SELECT submitter_person_id FROM src_course.inquiry WHERE inquiry_id=$1)
        AND ${inquiryEditorScope('sibling', '$2')}
    )
    SELECT q.inquiry_ref, q.created_at, q.archived_at, q.total, r.inquiry_type_code,
           coalesce((SELECT to_status FROM src_course.inquiry_status_event
                     WHERE inquiry_id=q.inquiry_id ORDER BY event_no DESC LIMIT 1), 'new') AS status
    FROM siblings q
    JOIN siblings current_record ON current_record.inquiry_id=$1
      AND abs(q.position - current_record.position) BETWEEN 1 AND 3
    JOIN LATERAL (SELECT inquiry_type_code FROM src_course.inquiry_revision
                  WHERE inquiry_id=q.inquiry_id ORDER BY version_no DESC LIMIT 1) r ON true
    ORDER BY q.position DESC`, [inquiryId, inquiryEditorSubject(user)]);
  return { total: rows[0]?.total ?? 0, items: rows.map(row => ({
    id: row.inquiry_ref, type: fromCode(types, row.inquiry_type_code), received: row.created_at,
    status: fromCode(statuses, row.status), archived: Boolean(row.archived_at),
  })) };
}

async function detailItem(query, row, user) {
  const result = item(row, user, true);
  if (!result.original) return result;
  const related = await relatedInquiries(query, row.inquiry_id, user);
  const { rows } = await query(`
    SELECT person.full_name AS actor, history.at, history.status, history.action
    FROM (
      SELECT actor_account_id, changed_at AS at, to_status AS status,
             CASE WHEN staff_response THEN 'Staff response recorded' END AS action
      FROM src_course.inquiry_status_event WHERE inquiry_id=$1
      UNION ALL
      SELECT actor_account_id, occurred_at, NULL, CASE WHEN action='archive' THEN 'Archived' ELSE summary END
      FROM src_course.audit_event WHERE object_type='inquiry' AND object_ref=$2
        AND action IN ('archive','assign','add_contact','archive_contact','restore_contact','add_note','partnership_details')
    ) history
    LEFT JOIN src_course.account account ON account.account_id=history.actor_account_id
    LEFT JOIN src_course.person person ON person.person_id=account.person_id
    ORDER BY history.at`, [row.inquiry_id, row.inquiry_ref]);
  const { rows: notes } = await query(`
    SELECT n.note_no AS number, n.body AS text, n.created_at AS at, p.full_name AS actor
    FROM src_course.inquiry_note n JOIN src_course.account a ON a.account_id=n.author_account_id
    JOIN src_course.person p ON p.person_id=a.person_id WHERE n.inquiry_id=$1 ORDER BY n.note_no`, [row.inquiry_id]);
  const { rows: contacts } = await query(`
    SELECT p.person_ref AS id, p.full_name AS name, coalesce(p.email,'') AS email, coalesce(p.phone,'') AS phone,
      c.archived_at IS NOT NULL AS archived
    FROM src_course.inquiry_contact c JOIN src_course.person p USING (person_id)
    WHERE c.inquiry_id=$1 AND (c.archived_at IS NULL OR $2) ORDER BY p.person_id`, [row.inquiry_id, user.role === 'Admin']);
  const eligibleOwners = row.archived_at ? [] : (await query(`
    SELECT staff.id, coalesce(nullif(trim(staff.display_name),''),staff.username) AS name,
      row_number() OVER (ORDER BY workload.open_count, staff.id) = 1 AS first_available
    FROM staff_auth.staff_account staff
    LEFT JOIN src_course.account account ON account.auth_subject='staff_auth:' || staff.id::text
    CROSS JOIN LATERAL (
      SELECT count(*) AS open_count FROM src_course.inquiry assigned
      WHERE assigned.owner_account_id=account.account_id AND assigned.archived_at IS NULL
        AND coalesce((SELECT to_status FROM src_course.inquiry_status_event event
          WHERE event.inquiry_id=assigned.inquiry_id ORDER BY event_no DESC LIMIT 1),'new') <> 'closed'
    ) workload
    WHERE staff.active AND staff.role IN ('Admin','Editor') ORDER BY lower(staff.display_name),staff.id`)).rows;
  const owners = eligibleOwners.map(({ id, name }) => ({ id, name }));
  const currentOwner = owners.find(owner => owner.id === row.owner_staff_id);
  const suggestedOwnerStaffId = row.status === 'closed' ? null :
    currentOwner?.id ?? eligibleOwners.find(owner => owner.first_available)?.id ?? null;
  const { rows: messages } = await query(`SELECT kind,status FROM src_course.email_outbox
    WHERE inquiry_id=$1 AND kind IN ('acknowledgment','staff_notification') ORDER BY email_outbox_id`, [row.inquiry_id]);
  const partnership = row.has_partnership ? await partnershipDetail(query, row.inquiry_id, user.role === 'Admin') : null;
  return { ...result, related, notes, contacts, owners, partnership, messages, ownerStaffId: row.owner_staff_id, suggestedOwnerStaffId,
    hasOwner: row.owner_account_id !== null,
    history: rows.map(entry => ({ actor: entry.actor ?? (entry.action === 'Partnership details received' ? 'Submitter' : 'Staff'), at: entry.at,
      action: entry.action ?? `Status: ${fromCode(statuses, entry.status)}` })) };
}

async function publicSubmitter(query, id, payload, country, region) {
  // Serialize the lookup and insert for this normalized address across distinct intake requests.
  await query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', ['public-inquiry-contact:' + payload.email]);
  // The public form originally used its inquiry reference as the new person's reference.
  // Only reuse that exact provenance, never an account or an unrelated contact with the same email.
  const matches = await query(`
    SELECT p.person_id
    FROM src_course.person p
    JOIN src_course.inquiry q ON q.submitter_person_id=p.person_id AND q.inquiry_ref=p.person_ref
    JOIN src_course.inquiry_revision r ON r.inquiry_id=q.inquiry_id AND r.version_no=1
    WHERE p.email=$1 AND r.submitted_email=$1 AND p.person_ref LIKE 'INQ-%'
      AND NOT EXISTS (SELECT 1 FROM src_course.account a WHERE a.person_id=p.person_id)
    LIMIT 2`, [payload.email]);
  if (matches.rowCount === 1) return matches.rows[0].person_id;

  // Ambiguous historical contacts stay separate. Each inquiry keeps its own submitted answers.
  const { rows: [person] } = await query(`
    INSERT INTO src_course.person (person_ref,full_name,email,phone,country_code,region,created_at)
    VALUES ($1,$2,$3,nullif($4,''),$5,$6,now()) RETURNING person_id`,
  [id, payload.name, payload.email, payload.phone, country, region]);
  return person.person_id;
}

export function registerInquiries(router, { requireStaff, originOk, fail, wrap }, db, { allowLocalHttp = false, onCreated, onAccepted, mail = null } = {}) {
  const tls = (req, res, next) => req.secure || (allowLocalHttp && req.hostname === '127.0.0.1')
    ? next() : fail(res, 426, 'https_required');
  const staff = requireStaff();

  // Count the entire active inbox using the same latest revision and reply deadline as its filters.
  router.get('/inquiry-summary', tls, staff, wrap(async (req, res) => {
    const { rows } = await db.query(`
      SELECT status, count(*)::int AS total,
             count(*) FILTER (WHERE status='new' AND inquiry_type_code='volunteer_mentor')::int AS volunteers,
             count(*) FILTER (WHERE status='new' AND inquiry_type_code IN ('donor','funder'))::int AS giving,
             count(*) FILTER (WHERE overdue)::int AS overdue
      FROM (${readRows} WHERE q.archived_at IS NULL AND ${inquiryEditorScope('q', '$1')}) active
      GROUP BY status`, [inquiryEditorSubject(req.session.user)]);
    // Include empty queues and use exactly the status labels accepted by the inbox filters.
    const byStatus = Object.fromEntries([...statuses.keys()].map(label => [label, 0]));
    const data = { volunteers: 0, giving: 0, overdue: 0, byStatus };
    for (const row of rows) {
      const label = fromCode(statuses, row.status);
      if (!label) throw new Error('Unrecognized inquiry status');
      byStatus[label] = row.total;
      data.volunteers += row.volunteers;
      data.giving += row.giving;
      data.overdue += row.overdue;
    }
    res.set('Cache-Control', 'no-store').json({ data });
  }));

  // Existing domain triggers resolve sibling relations by name. Keep that lookup path inside the feature transaction.
  const inquiryTransaction = (work) => db.transaction(async query => {
    await query('SET LOCAL search_path = pg_catalog, src_course');
    return work(query);
  });
  registerPartnership(router, { tls, originOk, fail, wrap, requireStaff }, inquiryTransaction, mail, { onAccepted, onCreated });
  const worker = mail && startInquiryMail(inquiryTransaction, mail);
  const guards = { tls, originOk, fail, wrap, requireStaff };
  registerPreferences(router, guards, inquiryTransaction);
  registerReviewedMail(router, guards, inquiryTransaction, mail, worker);
  router.post('/inquiries', tls, wrap(async (req, res) => {
    if (!originOk(req) || (!allowLocalHttp && !req.get('origin')?.startsWith('https://'))) return fail(res, 403, 'forbidden');
    const key = req.get('idempotency-key') ?? '';
    const payload = validate(req.body);
    if (!payload || !/^[A-Za-z0-9_-]{16,128}$/.test(key)) return fail(res, 422, 'validation');
    // Match the deployed hash format. The validated source is stored only on first intake.
    const fingerprint = digest(JSON.stringify({
      ...payload, source: legacySources.has(payload.source) ? payload.source : 'Direct entry',
    }));
    const result = await inquiryTransaction(async query => {
      const requestKey = digest(key);
      await query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', ['inquiry:' + requestKey]);
      const previous = await query("SELECT fingerprint,result FROM src_course.request_receipt WHERE scope='work-with-us' AND request_key=$1", [requestKey]);
      if (previous.rowCount) {
        return previous.rows[0].fingerprint === fingerprint ? { receipt: previous.rows[0].result } : { conflict: true };
      }
      // A retry of an already accepted submission returns its receipt even when new intake is limited.
      const bucket = 'inquiry:' + digest(req.ip);
      const rate = await query(`
        INSERT INTO src_course.intake_window (bucket,period_start,hits)
        VALUES ($1,date_trunc('hour',now()),1)
        ON CONFLICT (bucket,period_start) DO UPDATE SET hits=src_course.intake_window.hits+1
        WHERE src_course.intake_window.hits < 20 RETURNING hits`, [bucket]);
      if (!rate.rowCount) return { limited: true };
      // Attribution expands the editor’s full publication and media eligibility query.
      // Keep all visibility checks but avoid compiling that plan for a single submission.
      await query('SET LOCAL jit = off');
      // Mentorship is a separate public route outside the page editor.
      const source = payload.source === '#/mentorship' || (payload.source.startsWith('#/') &&
        await isPublishedDestination(query, payload.source.slice(1))) ? payload.source : 'Direct entry';
      const id = 'INQ-' + randomUUID();
      const [country, region] = places.get(payload.country);
      const personId = await publicSubmitter(query, id, payload, country, region);
      const { rows: [created] } = await query(`
        INSERT INTO src_course.inquiry (inquiry_ref,submitter_person_id,owner_account_id,created_at)
        VALUES ($1,$2,(
          SELECT account.account_id FROM src_course.inquiry_routing routing
          JOIN src_course.account account ON account.account_id=routing.owner_account_id
          WHERE routing.inquiry_type_code=$3 AND account.disabled_at IS NULL
        ),now()) RETURNING inquiry_id,created_at`,
      [id, personId, types.get(payload.type)]);
      const { rows: [revision] } = await query(`
        INSERT INTO src_course.inquiry_revision
          (inquiry_id,version_no,inquiry_type_code,submitted_name,submitted_email,submitted_phone,submitted_organization,
           country_code,region,giving_range,university_name,university_program,message,source_page,contact_consent_at,newsletter_opt_in_at,created_at)
        VALUES ($1,1,$2,$3,$4,nullif($5,''),nullif($6,''),$7,$8,nullif($9,''),nullif($10,''),
          CASE WHEN $10 <> '' THEN 'See submitted university and program' END,$11,$12,now(),CASE WHEN $13 THEN now() END,now())
        RETURNING inquiry_revision_id`,
      [created.inquiry_id, types.get(payload.type), payload.name, payload.email, payload.phone, payload.organization,
        country, region, payload.range, payload.university, payload.message, source, payload.newsletter]);
      await query('INSERT INTO src_course.inquiry_pillar SELECT $1,unnest($2::text[])', [revision.inquiry_revision_id, payload.pillars.map(p => pillars.get(p))]);
      await query('INSERT INTO src_course.inquiry_support SELECT $1,unnest($2::text[])', [revision.inquiry_revision_id, payload.support.map(s => support.get(s))]);
      await query(`INSERT INTO src_course.inquiry_status_event (inquiry_id,event_no,to_status,actor_account_id,changed_at,staff_response)
        SELECT $1,1,'new',account_id,now(),false FROM src_course.account WHERE auth_subject='system:form-recorder'
        RETURNING event_no`, [created.inquiry_id]).then(result => { if (result.rowCount !== 1) throw new Error('Missing form recorder'); });
      // Optional local database work joins the intake transaction. No external I/O.
      if (onAccepted) await onAccepted(query, { inquiryRef: id, inquiryRevisionId: revision.inquiry_revision_id });
      const receipt = { id, receivedAt: created.created_at, status: 'New' };
      await query("INSERT INTO src_course.request_receipt(scope,request_key,fingerprint,result) VALUES ('work-with-us',$1,$2,$3)", [requestKey, fingerprint, receipt]);
      await recordContactConsent(query, payload.email, id, revision.inquiry_revision_id);
      if (mail) await queueInquiryMail(query, mail, created.inquiry_id);
      return { receipt, createdId: created.inquiry_id };
    });
    if (result.limited) return fail(res.set('Retry-After', '3600'), 429, 'rate_limited');
    if (result.conflict) return fail(res, 409, 'conflict');
    res.status(201).location(`/api/v1/inquiries/${result.receipt.id}`).json({ data: result.receipt });
    if (!result.createdId) return;
    worker?.wake();
    // Intake is already committed. AI failure must never lose or block the inquiry.
    if (onCreated) void Promise.resolve().then(() => onCreated(result.receipt.id)).catch(() => console.warn(JSON.stringify({ event: 'inquiry_post_commit_deferred' })));
  }));

  router.get('/inquiries', tls, staff, wrap(async (req, res) => {
    const user = req.session.user;
    const params = inboxParams(req.query, user);
    if (!params) return fail(res, 422, 'validation');
    const { rows } = await db.query(`SELECT ${inboxColumns}, submitted_name, confirmation_status ${filteredInquiries}`, params);
    res.json({ data: { items: rows.slice(0, 50).map(row => item(row, user, false)),
      nextCursor: rows.length > 50 ? rows[49].inquiry_id : null } });
  }));

  router.get('/exports/inquiries', tls, staff, wrap(async (req, res) => {
    const user = req.session.user;
    // A signed-in denial must be auditable before any inquiry data is read.
    if (user.role !== 'Admin') {
      await inquiryTransaction(query => auditExport(query, user, 'export_denied', 'Admin access required'));
      return fail(res, 403, 'forbidden');
    }
    const params = inboxParams(req.query, user, { exporting: true });
    if (!params) return fail(res, 422, 'validation');
    const csv = await inquiryTransaction(async query => {
      // One statement gives a consistent snapshot across all matching pages.
      const { rows } = await query(`SELECT ${inboxColumns} ${filteredInquiries}`, params);
      if (rows.length > exportLimit) return null;
      const text = inquiryCsv(rows, user);
      const queue = req.query.archived === 'true' ? 'archived' : 'active';
      await auditExport(query, user, 'export', `Prepared CSV for ${rows.length} ${queue} inquiries`);
      return text;
    });
    if (csv === null) return fail(res, 413, 'export_too_large', { limit: exportLimit });
    res.attachment('inquiries.csv').type('text/csv').send(csv);
  }));

  router.get('/inquiries/:id', tls, staff, wrap(async (req, res) => {
    const result = await inquiryTransaction(async query => {
      // Keep the detail, contacts and notes on the same snapshot as the version returned to the browser.
      await query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
      const { rows: [row] } = await query(readRows + ` WHERE q.inquiry_ref=$1 AND ${inquiryEditorScope('q', '$2')}`,
        [req.params.id, inquiryEditorSubject(req.session.user)]);
      if (row) return { row, data: await detailItem(query, row, req.session.user) };
    });
    if (!result) return fail(res, 404, 'not_found');
    res.set('ETag', etag(result.row)).json({ data: result.data });
  }));

  const mutate = kind => wrap(async (req, res) => {
    const version = req.get('if-match');
    if (!version) return fail(res, 428, 'precondition_required');
    const command = commandFor(kind, req.body);
    if (!command) return fail(res, 422, 'validation');
    if (kind === 'contactState') command.contactId = req.params.contactId;
    const append = kind === 'note' || kind === 'contact' || command.kind === 'form';
    const key = req.get('idempotency-key') ?? '';
    if (append && !/^[A-Za-z0-9_-]{16,128}$/.test(key)) return fail(res, 422, 'validation');
    const user = req.session.user;
    const result = await inquiryTransaction(async query => {
      const { rows: [current] } = await query(readRows + ` WHERE q.inquiry_ref=$1 AND ${inquiryEditorScope('q', '$2')} FOR UPDATE OF q`,
        [req.params.id, inquiryEditorSubject(user)]);
      if (!current) return { error: 404 };
      if (current.archived_at) return { error: 409 };
      // A lost reply can be retried with the original version. Store no note or contact text in receipts.
      const requestKey = append && digest(JSON.stringify([user.id, current.inquiry_ref, kind, key]));
      const fingerprint = append && digest(JSON.stringify(command));
      if (append) {
        const previous = await query(`SELECT fingerprint FROM src_course.request_receipt
          WHERE scope='inquiry-follow-up' AND request_key=$1`, [requestKey]);
        if (previous.rowCount) {
          if (previous.rows[0].fingerprint !== fingerprint) return { error: 409 };
          return { row: current, data: await detailItem(query, current, user) };
        }
      }
      if (etag(current) !== version) return { error: 412 };
      // Re-read within the lock so later commands preserve the status and owner
      // saved by earlier commands. Roll back the whole form on a rejected owner.
      await query('SAVEPOINT inquiry_form');
      let latest = current;
      for (const entry of command.kind === 'form' ? command.commands : [command]) {
        const outcome = await applyCommand(query, latest, user, entry);
        if (outcome.error) {
          await query('ROLLBACK TO SAVEPOINT inquiry_form');
          return outcome;
        }
        latest = (await query(readRows + ' WHERE q.inquiry_ref=$1', [req.params.id])).rows[0];
      }
      await query('RELEASE SAVEPOINT inquiry_form');
      if (append) await query(`INSERT INTO src_course.request_receipt(scope,request_key,fingerprint,result)
        VALUES ('inquiry-follow-up',$1,$2,'{}')`, [requestKey, fingerprint]);
      const { rows: [row] } = await query(readRows + ' WHERE q.inquiry_ref=$1', [req.params.id]);
      if (kind === 'archive') return { row, data: null };
      return { row, data: await detailItem(query, row, user) };
    });
    if (result.error) return fail(res, result.error, ({ 403: 'forbidden', 404: 'not_found', 409: 'conflict', 412: 'stale_version', 422: 'validation' })[result.error]);
    res.set('ETag', etag(result.row));
    if (kind === 'archive') return res.sendStatus(204);
    res.json({ data: result.data });
  });
  const edit = requireStaff({ roles: ['Admin', 'Editor'], write: true });
  const admin = requireStaff({ roles: ['Admin'], write: true });
  router.patch('/inquiries/:id', tls, edit, mutate('update'));
  router.post('/inquiries/:id/notes', tls, edit, mutate('note'));
  router.post('/inquiries/:id/contacts', tls, edit, mutate('contact'));
  router.patch('/inquiries/:id/contacts/:contactId', tls, admin, mutate('contactState'));
  router.delete('/inquiries/:id', tls, admin, mutate('archive'));
  return worker;
}
