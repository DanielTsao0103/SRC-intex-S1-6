import { existsSync } from 'node:fs';
import { actorId } from './database.mjs';

const { originalNumbers, validNumbers, validHighlights } = await import(existsSync(new URL('./siteNumbers.ts', import.meta.url))
  ? './siteNumbers.ts' : '../../prototype/src/data/siteNumbers.ts');

// A separate policy document keeps numerical edits independent of unpublished page drafts.
const slug = '@policy/website-numbers';
const current = `SELECT p.content_page_id, r.version_no AS version, r.body::jsonb AS body
  FROM src_course.content_page p JOIN src_course.safe_public_content r USING(content_page_id)
  WHERE p.slug=$1 AND p.editor_key IS NULL AND p.page_kind='policy' AND p.archived_at IS NULL`;

async function publish(query, page, version, body, actor, source) {
  await query(`WITH revision AS (
    INSERT INTO src_course.content_revision(content_page_id, version_no, title, body, author_account_id, created_at)
    VALUES ($1,$2,$3,$4,$5,now()) RETURNING content_revision_id
  ) INSERT INTO src_course.publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
    SELECT content_revision_id,1,'publish',$5,clock_timestamp() FROM revision`,
  [page, version, source, JSON.stringify(body), actor]);
}

/** Import the site's already published copy once, atomically, even during a rolling deployment.
 * This is ordinary CMS content. It creates no field, example, staff login or permission records. */
export async function initializeNumbers(database) {
  await database.transaction(async query => {
    const { rows: [page] } = await query(`INSERT INTO src_course.content_page(slug,page_kind,created_at)
      VALUES ($1,'policy',now()) ON CONFLICT (slug) DO NOTHING RETURNING content_page_id`, [slug]);
    if (!page) return;
    // Import attribution has no roles, credentials or login. Never credit a human with a system import.
    const { rows: [author] } = await query(`WITH author AS (
      INSERT INTO src_course.person(person_ref,full_name,created_at)
      VALUES ('system:website-numbers','Website content import',now()) RETURNING person_id
    ) INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at,disabled_at)
      SELECT person_id,'system:website-numbers','website-import@system.invalid',now(),now() FROM author
      RETURNING account_id`);
    // Preserve the source and reporting period from Ivy's cards until the owner installs 107.
    const history = Object.entries({ school_fees:977, wash_stations:105, safe_water:450,
      local_employees:110, food_support:65, microloans:600 }).map(([metric, amount]) => ({
      metric, amount, lowerBound: ['safe_water','microloans'].includes(metric),
      month:'2026-11', source:'SR&C program data',
    }));
    await publish(query, page.content_page_id, 1, { values: originalNumbers, history },
      author.account_id, 'SR&C published website and November 2026 program data');
  });
}

export async function publicHistory(query) {
  const { rows: [schema] } = await query("SELECT to_regclass('src_course.public_program_history') IS NOT NULL AS installed");
  if (!schema.installed) {
    const { rows: [publication] } = await query(current, [slug]);
    return publication?.body.history ?? [];
  }
  const { rows } = await query(`
    SELECT DISTINCT ON (metric) metric, amount, lower_bound AS "lowerBound",
      to_char(period_month,'YYYY-MM') AS month, source_label AS source
    FROM src_course.public_program_history ORDER BY metric, period_month DESC`);
  return rows;
}

// Keep the approval reference, author and protected historical records private to this revision.
function publicNumbers(version, { values, highlights }) {
  return { version, values, ...(highlights && { highlights }) };
}

export function registerNumbers(router, { requireStaff, fail, wrap }, database) {
  router.get('/public/site-numbers', wrap(async (_req, res) => {
    const { rows: [doc] } = await database.query(current, [slug]);
    if (!doc || !validNumbers(doc.body.values) || !validHighlights(doc.body.highlights ?? {}))
      return fail(res, 503, 'numbers_unavailable');
    res.set('Cache-Control','no-store').json({ data: publicNumbers(doc.version, doc.body) });
  }));
  router.post('/metrics/tickers/site-numbers', requireStaff({ roles: ['Admin'], write: true }), wrap(async (req, res) => {
    const { version, values, source, highlights } = req.body ?? {};
    if (!Number.isSafeInteger(version) || !validNumbers(values) || typeof source !== 'string' ||
      !source.trim() || source.length > 200 || (highlights !== undefined && !validHighlights(highlights)) ||
      Object.keys(req.body).length !== (highlights === undefined ? 3 : 4))
      return fail(res, 422, 'invalid_site_numbers');
    const data = await database.transaction(async query => {
      await query('SELECT content_page_id FROM src_course.content_page WHERE slug=$1 FOR UPDATE', [slug]);
      const { rows: [doc] } = await query(current, [slug]);
      if (!doc || doc.version !== version) return null;
      const actor = await actorId(query, req.session.user);
      // Older clients only edit facts. Preserve staff reports unless explicitly supplied.
      const body = { ...doc.body, values };
      if (highlights !== undefined) body.highlights = highlights;
      await publish(query, doc.content_page_id, version+1, body, actor, source.trim());
      return publicNumbers(version + 1, body);
    });
    if (!data) return fail(res, 409, 'numbers_changed');
    res.set('Cache-Control','no-store').json({ data });
  }));
}
