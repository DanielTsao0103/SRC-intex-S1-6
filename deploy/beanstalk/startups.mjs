import { actorId } from './database.mjs';

// SR&C Startups are ordinary CMS content: one versioned policy document, stored the same way as the
// website numbers. It needs no table, grant or migration. Every save is an immutable revision, and
// the public page reads only the current published one.
const slug = '@policy/startups';
const sections = ['pilot', 'working', 'possible'];
const fields = ['id', 'section', 'name', 'status', 'summary', 'partner'];
const control = /[\u0000-\u0008\u000b-\u001f\u007f]/;

const current = `SELECT p.content_page_id, r.version_no AS version, r.body::jsonb AS body
FROM src_course.content_page p JOIN src_course.safe_public_content r USING(content_page_id)
WHERE p.slug=$1 AND p.editor_key IS NULL AND p.page_kind='policy' AND p.archived_at IS NULL`;

function text(value, max, required = true) {
if (typeof value !== 'string' || control.test(value)) return false;
const length = value.trim().length;
return required ? length >= 1 && value.length <= max : value.length <= max;
}

/** Strict shape check. The browser repeats it, but the server never trusts the browser. */
export function validStartups(value) {
if (!Array.isArray(value) || value.length < 1 || value.length > 12) return false;
const ids = new Set();
for (const item of value) {
if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
if (Object.keys(item).some(key => !fields.includes(key))) return false;
if (typeof item.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(item.id) || ids.has(item.id)) return false;
ids.add(item.id);
if (!sections.includes(item.section)) return false;
if (!text(item.name, 100) || !text(item.status, 60) || !text(item.summary, 600)) return false;
if (item.partner !== undefined && !text(item.partner, 100, false)) return false;
}
return true;
}

async function publish(query, page, version, body, actor, source) {
await query(`WITH revision AS (
INSERT INTO src_course.content_revision(content_page_id, version_no, title, body, author_account_id, created_at)
VALUES ($1,$2,$3,$4,$5,now()) RETURNING content_revision_id
) INSERT INTO src_course.publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
SELECT content_revision_id,1,'publish',$5,clock_timestamp() FROM revision`,
[page, version, source, JSON.stringify(body), actor]);
}

export function registerStartups(router, { requireStaff, fail, wrap }, database) {
// Before the first save there is no document. The site then shows its built-in copy.
router.get('/public/startups', wrap(async (_req, res) => {
const { rows: [doc] } = await database.query(current, [slug]);
const startups = doc && validStartups(doc.body.startups) ? doc.body.startups : null;
res.set('Cache-Control', 'no-store').json({ data: { version: doc?.version ?? 0, startups } });
}));

router.post('/startups', requireStaff({ roles: ['Admin', 'Editor'], write: true }), wrap(async (req, res) => {
const { version, startups, source } = req.body ?? {};
if (!Number.isSafeInteger(version) || version < 0 || !validStartups(startups) ||
typeof source !== 'string' || !source.trim() || source.length > 200 || Object.keys(req.body).length !== 3)
return fail(res, 422, 'invalid_startups');
const data = await database.transaction(async query => {
await query(`INSERT INTO src_course.content_page(slug,page_kind,created_at)
VALUES ($1,'policy',now()) ON CONFLICT (slug) DO NOTHING`, [slug]);
const { rows: [page] } = await query('SELECT content_page_id FROM src_course.content_page WHERE slug=$1 FOR UPDATE', [slug]);
const { rows: [doc] } = await query(current, [slug]);
if ((doc?.version ?? 0) !== version) return null;
const actor = await actorId(query, req.session.user);
const clean = startups.map(item => ({ ...item, ...(item.partner?.trim() ? { partner: item.partner.trim() } : {}) }));
for (const item of clean) if (!item.partner) delete item.partner;
await publish(query, page.content_page_id, version + 1, { startups: clean }, actor, source.trim());
return { version: version + 1, startups: clean };
});
if (!data) return fail(res, 409, 'startups_changed');
res.set('Cache-Control', 'no-store').json({ data });
}));
}
