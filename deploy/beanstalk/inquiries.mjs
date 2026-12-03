import { createHash, randomUUID } from 'node:crypto';

const types = new Map(['donor', 'funder', 'university', 'business', 'volunteer/mentor', 'other'].map(type =>
  [type, type === 'volunteer/mentor' ? 'volunteer_mentor' : type]));
const pillars = new Map([['Education', 'EDU'], ['Basic human needs', 'BASIC'], ['Job creation', 'JOB']]);
const support = new Map([['funding', 'FUND'], ['student projects', 'STUDENT'], ['mentoring', 'MENTOR'], ['expertise', 'EXPERT'], ['in-kind', 'INKIND']]);
const statuses = new Map([['New', 'new'], ['Contacted', 'contacted'], ['In conversation', 'in_conversation'], ['Partner/Donor', 'partner_donor'], ['Closed', 'closed']]);
const places = new Map([['United States', ['US', '']], ['United States — Utah', ['US', 'Utah']],
  ['Solomon Islands', ['SB', '']], ['Other', ['ZZ', '']]]);
const sources = new Set(['#/work-with-us', '#/volunteer', '#/contact', '#/', '#/university-project-board', '#/businesses', '#/mentorship']);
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
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || (!body.individual && !payload.organization)) return null;
  const gift = ['donor', 'funder'].includes(body.type);
  if ((gift && payload.range !== 'discuss') ||
      (body.type === 'university' && !payload.university)) return null;
  const choices = (values, allowed) => Array.isArray(values) && values.length > 0 &&
    values.length <= allowed.size && new Set(values).size === values.length && values.every(v => allowed.has(v));
  if (!choices(body.pillars, pillars) || !choices(body.support, support)) return null;
  return { ...payload, type: body.type, email: payload.email.toLowerCase(), individual: body.individual,
    organization: body.individual ? '' : payload.organization, university: body.type === 'university' ? payload.university : '',
    range: gift ? payload.range : '', source: sources.has(payload.source) ? payload.source : 'Direct entry',
    pillars: [...body.pillars].sort(), support: [...body.support].sort(), newsletter: body.newsletter };
}

const readRows = `
  SELECT q.inquiry_id, q.inquiry_ref, q.row_version, q.created_at, q.archived_at, r.inquiry_type_code,
         r.submitted_name, r.submitted_email, r.submitted_phone, r.submitted_organization, r.country_code,
         r.region, r.giving_range, r.university_name, r.message, r.source_page, r.contact_consent_at, r.newsletter_opt_in_at,
         owner.full_name AS owner_name,
         coalesce((SELECT src_course.inquiry_reply_deadline(q.created_at, timezone, holidays) < now()
                   FROM src_course.inquiry_calendar WHERE singleton), false)
         AND NOT EXISTS (SELECT FROM src_course.inquiry_status_event e WHERE e.inquiry_id=q.inquiry_id AND e.staff_response) AS overdue,
         coalesce((SELECT to_status FROM src_course.inquiry_status_event e WHERE e.inquiry_id=q.inquiry_id ORDER BY event_no DESC LIMIT 1),'new') AS status,
         coalesce((SELECT array_agg(pillar_code ORDER BY pillar_code) FROM src_course.inquiry_pillar WHERE inquiry_revision_id=r.inquiry_revision_id), '{}') AS pillars,
         coalesce((SELECT array_agg(support_code ORDER BY support_code) FROM src_course.inquiry_support WHERE inquiry_revision_id=r.inquiry_revision_id), '{}') AS support
  FROM src_course.inquiry q
  JOIN LATERAL (SELECT * FROM src_course.inquiry_revision WHERE inquiry_id=q.inquiry_id ORDER BY version_no DESC LIMIT 1) r ON true
  LEFT JOIN src_course.account owner_account ON owner_account.account_id=q.owner_account_id
  LEFT JOIN src_course.person owner ON owner.person_id=owner_account.person_id`;

function item(row, user, detail) {
  const viewer = user.role === 'Viewer';
  const type = fromCode(types, row.inquiry_type_code);
  const result = { id: row.inquiry_ref, type, name: viewer ? 'Restricted' : row.submitted_name,
    pillars: row.pillars.map(code => fromCode(pillars, code)), received: row.created_at,
    owner: row.owner_name ?? 'Unassigned intake queue', status: fromCode(statuses, row.status),
    archived: Boolean(row.archived_at), overdue: row.overdue && !row.archived_at };
  if (!detail || viewer) return result;
  return { ...result, original: { type, name: row.submitted_name, email: row.submitted_email,
    phone: row.submitted_phone ?? '', organization: row.submitted_organization ?? '', individual: !row.submitted_organization,
    country: [...places].find(([, [country, region]]) => country === row.country_code && region === row.region)?.[0] ?? row.country_code,
    pillars: result.pillars, support: row.support.map(code => fromCode(support, code)), range: row.giving_range ?? '',
    university: row.university_name ?? '', message: row.message, newsletter: Boolean(row.newsletter_opt_in_at),
    consent: Boolean(row.contact_consent_at), source: row.source_page } };
}

async function detailItem(query, row, user) {
  const result = item(row, user, true);
  if (!result.original) return result;
  const { rows } = await query(`
    SELECT person.full_name AS actor, history.at, history.status
    FROM (
      SELECT actor_account_id, changed_at AS at, to_status AS status
      FROM src_course.inquiry_status_event WHERE inquiry_id=$1
      UNION ALL
      SELECT actor_account_id, occurred_at AS at, NULL AS status
      FROM src_course.audit_event WHERE object_type='inquiry' AND object_ref=$2 AND action='archive'
    ) history
    LEFT JOIN src_course.account account ON account.account_id=history.actor_account_id
    LEFT JOIN src_course.person person ON person.person_id=account.person_id
    ORDER BY history.at`, [row.inquiry_id, row.inquiry_ref]);
  return { ...result, history: rows.map(entry => ({ actor: entry.actor ?? 'Staff', at: entry.at,
    action: entry.status ? `Status: ${fromCode(statuses, entry.status)}` : 'Archived' })) };
}

async function actorId(query, user) {
  const subject = `staff_auth:${user.id}`;
  // A disabled identity binds audit rows to the existing staff login without creating a second usable account.
  await query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [subject]);
  const existing = await query('SELECT account_id FROM src_course.account WHERE auth_subject=$1 AND disabled_at IS NOT NULL', [subject]);
  if (existing.rowCount) return existing.rows[0].account_id;
  const { rows: [row] } = await query(`
    WITH person AS (
      INSERT INTO src_course.person (person_ref,full_name,created_at) VALUES ($1,$2,now()) RETURNING person_id
    )
    INSERT INTO src_course.account (person_id,auth_subject,login_email,created_at,disabled_at)
    SELECT person_id,$1,$3,now(),now() FROM person RETURNING account_id`,
  [subject, user.displayName || user.username, `staff-auth-${user.id}@system.invalid`]);
  return row.account_id;
}

export function registerInquiries(router, { requireStaff, originOk, fail, wrap }, db, { allowLocalHttp = false } = {}) {
  const tls = (req, res, next) => req.secure || (allowLocalHttp && req.hostname === '127.0.0.1')
    ? next() : fail(res, 426, 'https_required');
  const staff = requireStaff();

  // Count the entire active inbox using the same latest revision and reply deadline as its filters.
  router.get('/inquiry-summary', tls, staff, wrap(async (_req, res) => {
    const { rows: [data] } = await db.query(`
      SELECT count(*) FILTER (WHERE status='new' AND inquiry_type_code='volunteer_mentor')::int AS volunteers,
             count(*) FILTER (WHERE status='new' AND inquiry_type_code IN ('donor','funder'))::int AS giving,
             count(*) FILTER (WHERE overdue)::int AS overdue
      FROM (${readRows} WHERE q.archived_at IS NULL) active`);
    res.set('Cache-Control', 'no-store').json({ data });
  }));

  // Existing domain triggers resolve sibling relations by name. Keep that lookup path inside the feature transaction.
  const inquiryTransaction = (work) => db.transaction(async query => {
    await query('SET LOCAL search_path = pg_catalog, src_course');
    return work(query);
  });
  router.post('/inquiries', tls, wrap(async (req, res) => {
    if (!originOk(req) || (!allowLocalHttp && !req.get('origin')?.startsWith('https://'))) return fail(res, 403, 'forbidden');
    const key = req.get('idempotency-key') ?? '';
    const payload = validate(req.body);
    if (!payload || !/^[A-Za-z0-9_-]{16,128}$/.test(key)) return fail(res, 422, 'validation');
    const fingerprint = digest(JSON.stringify(payload));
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
      const id = 'INQ-' + randomUUID();
      const [country, region] = places.get(payload.country);
      const { rows: [created] } = await query(`
        WITH person AS (
          INSERT INTO src_course.person (person_ref,full_name,email,phone,country_code,region,created_at)
          VALUES ($1,$2,$3,nullif($4,''),$5,$6,now()) RETURNING person_id
        )
        INSERT INTO src_course.inquiry (inquiry_ref,submitter_person_id,owner_account_id,created_at)
        SELECT $1,person_id,(
          SELECT account.account_id FROM src_course.inquiry_routing routing
          JOIN src_course.account account ON account.account_id=routing.owner_account_id
          WHERE routing.inquiry_type_code=$7 AND account.disabled_at IS NULL
        ),now() FROM person RETURNING inquiry_id,created_at`,
      [id, payload.name, payload.email, payload.phone, country, region, types.get(payload.type)]);
      const { rows: [revision] } = await query(`
        INSERT INTO src_course.inquiry_revision
          (inquiry_id,version_no,inquiry_type_code,submitted_name,submitted_email,submitted_phone,submitted_organization,
           country_code,region,giving_range,university_name,university_program,message,source_page,contact_consent_at,newsletter_opt_in_at,created_at)
        VALUES ($1,1,$2,$3,$4,nullif($5,''),nullif($6,''),$7,$8,nullif($9,''),nullif($10,''),
          CASE WHEN $10 <> '' THEN 'See submitted university and program' END,$11,$12,now(),CASE WHEN $13 THEN now() END,now())
        RETURNING inquiry_revision_id`,
      [created.inquiry_id, types.get(payload.type), payload.name, payload.email, payload.phone, payload.organization,
        country, region, payload.range, payload.university, payload.message, payload.source, payload.newsletter]);
      await query('INSERT INTO src_course.inquiry_pillar SELECT $1,unnest($2::text[])', [revision.inquiry_revision_id, payload.pillars.map(p => pillars.get(p))]);
      await query('INSERT INTO src_course.inquiry_support SELECT $1,unnest($2::text[])', [revision.inquiry_revision_id, payload.support.map(s => support.get(s))]);
      await query(`INSERT INTO src_course.inquiry_status_event (inquiry_id,event_no,to_status,actor_account_id,changed_at,staff_response)
        SELECT $1,1,'new',account_id,now(),false FROM src_course.account WHERE auth_subject='system:form-recorder'
        RETURNING event_no`, [created.inquiry_id]).then(result => { if (result.rowCount !== 1) throw new Error('Missing form recorder'); });
      const receipt = { id, receivedAt: created.created_at, status: 'New' };
      await query("INSERT INTO src_course.request_receipt(scope,request_key,fingerprint,result) VALUES ('work-with-us',$1,$2,$3)", [requestKey, fingerprint, receipt]);
      return { receipt };
    });
    if (result.limited) return fail(res.set('Retry-After', '3600'), 429, 'rate_limited');
    if (result.conflict) return fail(res, 409, 'conflict');
    res.status(201).location(`/api/v1/inquiries/${result.receipt.id}`).json({ data: result.receipt });
  }));

  router.get('/inquiries', tls, staff, wrap(async (req, res) => {
    const cursor = req.query.cursor ?? null;
    const archived = req.query.archived === 'true';
    const { q = '', type = '', status = '', pillar = '', owner = '' } = req.query;
    if (cursor !== null && (typeof cursor !== 'string' || !/^[1-9][0-9]{0,17}$/.test(cursor))) return fail(res, 422, 'validation');
    if (typeof q !== 'string' || q.length > 100 || typeof owner !== 'string' || owner.length > 100 || (type && type !== 'donor-funder' && !types.has(type)) ||
        (status && !statuses.has(status)) || (pillar && !pillars.has(pillar))) return fail(res, 422, 'validation');
    const typeCodes = type === 'donor-funder' ? ['donor', 'funder'] : type ? [types.get(type)] : null;
    const { rows } = await db.query(`SELECT * FROM (${readRows}
      WHERE (q.archived_at IS NOT NULL)=$1 AND ($2::bigint IS NULL OR q.inquiry_id < $2)
    ) records
      WHERE ($3::text[] IS NULL OR inquiry_type_code = ANY($3))
        AND ($4::text IS NULL OR status=$4)
        AND ($5::text IS NULL OR $5=ANY(pillars))
        AND ($6='' OR strpos(lower(inquiry_ref),lower($6))>0 OR ($7 AND strpos(lower(submitted_name),lower($6))>0))
        AND (NOT $8::boolean OR overdue)
        AND ($9='' OR strpos(lower(coalesce(owner_name,'Unassigned intake queue')),lower($9))>0)
      ORDER BY inquiry_id DESC LIMIT 51`, [archived, cursor, typeCodes, statuses.get(status) ?? null,
      pillars.get(pillar) ?? null, q, req.session.user.role !== 'Viewer', req.query.overdue === 'true', owner]);
    res.json({ data: { items: rows.slice(0, 50).map(row => item(row, req.session.user, false)),
      nextCursor: rows.length > 50 ? rows[49].inquiry_id : null } });
  }));
  router.get('/inquiries/:id', tls, staff, wrap(async (req, res) => {
    const { rows: [row] } = await db.query(readRows + ' WHERE q.inquiry_ref=$1', [req.params.id]);
    if (!row) return fail(res, 404, 'not_found');
    res.set('ETag', etag(row)).json({ data: await detailItem(db.query, row, req.session.user) });
  }));

  const mutate = (archive) => wrap(async (req, res) => {
    const version = req.get('if-match');
    if (!version) return fail(res, 428, 'precondition_required');
    const target = req.body?.status;
    if (!archive && (!statuses.has(target) || Object.keys(req.body).some(key => key !== 'status'))) return fail(res, 422, 'validation');
    const result = await inquiryTransaction(async query => {
      const { rows: [current] } = await query(readRows + ' WHERE q.inquiry_ref=$1 FOR UPDATE OF q', [req.params.id]);
      if (!current) return { error: 404 };
      if (etag(current) !== version) return { error: 412 };
      if (current.archived_at) return { error: 409 };
      const status = statuses.get(target);
      if (!archive && status === current.status) return { row: current, data: await detailItem(query, current, req.session.user) };
      if (!archive) {
        const actor = await actorId(query, req.session.user);
        await query(`INSERT INTO src_course.inquiry_status_event (inquiry_id,event_no,to_status,actor_account_id,changed_at,staff_response)
          SELECT $1,coalesce(max(event_no),0)+1,$2,$3,now(),false FROM src_course.inquiry_status_event WHERE inquiry_id=$1`,
        [current.inquiry_id, status, actor]);
      }
      await query(`UPDATE src_course.inquiry SET row_version=row_version+1,
        archived_at=CASE WHEN $2 THEN now() ELSE archived_at END WHERE inquiry_id=$1`, [current.inquiry_id, archive]);
      if (archive) {
        const actor = await actorId(query, req.session.user);
        await query(`INSERT INTO src_course.audit_event (event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary)
          VALUES ($1,$2,'archive','inquiry',$3,now(),'Archived through the staff inbox')`, [randomUUID(), actor, current.inquiry_ref]);
      }
      const { rows: [row] } = await query(readRows + ' WHERE q.inquiry_ref=$1', [req.params.id]);
      return { row, data: archive ? null : await detailItem(query, row, req.session.user) };
    });
    if (result.error) return fail(res, result.error, ({ 404: 'not_found', 409: 'archived', 412: 'stale_version' })[result.error]);
    res.set('ETag', etag(result.row));
    if (archive) return res.sendStatus(204);
    res.json({ data: result.data });
  });
  router.patch('/inquiries/:id', tls, requireStaff({ roles: ['Admin', 'Editor'], write: true }), mutate(false));
  router.delete('/inquiries/:id', tls, requireStaff({ roles: ['Admin'], write: true }), mutate(true));
}
