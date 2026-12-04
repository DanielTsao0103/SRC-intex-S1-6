import { existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { approvedSitePhotos } from './editor.mjs';
import { actorId } from './database.mjs';
import { readImage, uploadMetadata } from './editor-images.mjs';

const { defaultStartups, stages } = await import(existsSync(new URL('./startups.ts', import.meta.url))
  ? './startups.ts' : '../../prototype/src/data/startups.ts');
const slug = '@policy/startups';
const draftSlug = '@policy/startups-staff';
const photoId = /^upload-[0-9a-f]{32}$/;
const limits = { name: 120, description: 1500, location: 120, status: 60, partner: 100, progress: 600, source: 200 };
const fields = [...Object.keys(limits), 'stage', 'running', 'startedOn', 'jobs', 'employees', 'asOf', 'photos', 'published'];

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '0001-01-01' &&
    value <= new Date().toISOString().slice(0, 10) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;
}

function clean(input) {
  if (!input || Object.keys(input).some(key => !fields.includes(key))) return null;
  const data = { ...input };
  for (const [key, max] of Object.entries(limits)) {
    if (typeof data[key] !== 'string' || data[key].length > max || /[\x00-\x08\x0b-\x1f\x7f]/.test(data[key])) return null;
    data[key] = data[key].trim();
  }
  if (!data.name || !data.description || typeof data.stage !== 'string' || !Object.hasOwn(stages, data.stage) ||
      typeof data.running !== 'boolean' || typeof data.published !== 'boolean' ||
      (data.startedOn !== '' && !validDate(data.startedOn)) ||
      [data.jobs, data.employees].some(n => n !== null && (!Number.isSafeInteger(n) || n < 0 || n > 2147483647)) ||
      (data.asOf !== '' && !validDate(data.asOf)) ||
      (data.published && (data.jobs !== null || data.employees !== null) && (!data.source || !data.asOf)) ||
      !Array.isArray(data.photos) || data.photos.length > 8 || new Set(data.photos).size !== data.photos.length ||
      !data.photos.every(id => typeof id === 'string' && /^[a-z0-9-]{1,50}$/.test(id))) return null;
  return data;
}

async function selectedPhotos(query, ids) {
  if (!ids.length) return [];
  const uploads = await uploadMetadata(query, ids.filter(id => photoId.test(id)));
  const site = await approvedSitePhotos(query);
  return [...uploads.filter(item => item.kind === 'photo'), ...site.filter(item => ids.includes(item.id))];
}

// Store the whole ordered list under one optimistic version. Public revisions
// contain only released entries. The companion staff page is never published.
async function current(query, staff) {
  const relation = staff ? 'content_revision' : 'safe_public_content';
  const { rows: [row] } = await query(`SELECT r.version_no AS version, r.body::jsonb AS body
    FROM content_page p JOIN ${relation} r USING(content_page_id)
    WHERE p.slug=$1 AND p.editor_key IS NULL AND p.page_kind='policy' AND p.archived_at IS NULL
    ORDER BY r.version_no DESC LIMIT 1`, [staff ? draftSlug : slug]);
  return { version: row?.version ?? 0, startups: row?.body.startups ?? null };
}

async function workspace(query) {
  const { version, startups } = await current(query, true);
  const uploads = (await uploadMetadata(query)).filter(image => image.kind === 'photo');
  const images = [...await approvedSitePhotos(query), ...uploads].map(item => item.id);
  return { version, images, uploads, startups: (startups ?? defaultStartups).map(item => ({ ...item, version })) };
}

async function directory(query) {
  const { version, startups } = await current(query, false);
  if (!startups) return { data: { version, startups: null } };
  const ids = [...new Set(startups.flatMap(item => item.photos))];
  const photos = new Map((await selectedPhotos(query, ids))
    .map(({ id, alt, credit, place }) => [id, { id, alt, credit, place }]));
  return { data: { version, startups: startups.map(item => ({
    ...item, photos: item.photos.map(id => photos.get(id)).filter(Boolean),
  })) } };
}

async function writeRevision(query, key, version, startups, actor, title) {
  const { rows: [revision] } = await query(`INSERT INTO content_revision
    (content_page_id,version_no,title,body,author_account_id,created_at)
    SELECT content_page_id,$2,$3,$4,$5,now() FROM content_page
    WHERE slug=$1 AND page_kind='policy' AND editor_key IS NULL AND archived_at IS NULL
    RETURNING content_revision_id`, [key, version, title, JSON.stringify({ startups }), actor]);
  if (!revision) throw new Error('Startup page unavailable');
  if (key === slug) await query(`INSERT INTO publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
    VALUES ($1,1,'publish',$2,clock_timestamp())`, [revision.content_revision_id, actor]);
}

export function validProfile(input) { return clean(input) !== null; }

async function save(query, req) {
  const { id, version, profile, remove, move, initialize } = req.body ?? {};
  const invalid = { error: 422 };
  if (Object.keys(req.body ?? {}).some(key => !['id', 'version', 'profile', 'remove', 'move', 'initialize'].includes(key)) ||
      !Number.isSafeInteger(version) || version < 0 ||
      [profile, remove, move, initialize].filter(value => value !== undefined).length !== 1 ||
      (initialize !== undefined && (initialize !== true || version !== 0)) ||
      (remove !== undefined && remove !== true) ||
      (move !== undefined && ![1, -1].includes(move)) ||
      (!initialize && typeof id !== 'string' && !(id === null && profile))) return invalid;
  const doc = profile !== undefined ? clean(profile) : null;
  if (profile !== undefined && (!doc || (await selectedPhotos(query, doc.photos)).length !== doc.photos.length)) return invalid;

  // Serialize the first save too, before either CMS page exists.
  await query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [slug]);
  const previous = await current(query, true);
  if (previous.version !== version) return { error: 409 };
  const rows = previous.startups ?? defaultStartups.map(({ version: _, ...item }) => item);
  const index = rows.findIndex(item => item.id === id);
  if (!initialize && id !== null && index === -1) return { error: 409 };
  const key = id ?? randomUUID();
  if (remove) rows.splice(index, 1);
  else if (move) {
    let next = index + move;
    while (rows[next] && rows[next].stage !== rows[index].stage) next += move;
    if (!rows[next]) return invalid;
    [rows[index], rows[next]] = [rows[next], rows[index]];
  } else if (!initialize) {
    if (id === null) rows.push({ id: key, ...doc });
    else rows[index] = { id, ...doc };
  }
  const actor = await actorId(query, req.session.user);
  const title = initialize ? 'Initial publication of the SR&C Startups page' :
    remove ? 'Remove startup' : move ? 'Reorder startups' : doc.name;
  const released = rows.filter(item => item.published).map(({ published, source, ...item }) => item);
  await query(`INSERT INTO content_page(slug,page_kind,created_at)
    VALUES ($1,'policy',now()),($2,'policy',now()) ON CONFLICT (slug) DO NOTHING`, [draftSlug, slug]);
  await writeRevision(query, draftSlug, version + 1, rows, actor, title);
  await writeRevision(query, slug, version + 1, released, actor, initialize ? title : 'SR&C Startups');
  return { id: initialize ? null : key, version: version + 1 };
}

export function registerStartups(router, { requireStaff, fail, wrap }, db) {
  const roles = ['Admin', 'Editor'];
  const handle = (work, image = false) => wrap(async (req, res) => {
    const result = await db.transaction(async query => {
      if (req.method === 'GET') await query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await query('SET LOCAL search_path = pg_catalog, src_course');
      return work(query, req);
    });
    if (!result) return fail(res, 404, 'unavailable_image');
    if (result.error) return fail(res, result.error, result.error === 409 ? 'startup_changed' : 'invalid_startup');
    if (image) return res.type(result.type).set('X-Content-Type-Options', 'nosniff').send(result.bytes);
    res.json(result);
  });
  router.get('/startups', requireStaff({ roles }), handle(workspace));
  router.post('/startups', requireStaff({ roles, write: true }), handle(save));
  router.get('/public/startups', handle(directory));
  router.get('/public/startups/photos/:id', handle(async (query, req) => {
    const { id } = req.params;
    if (!photoId.test(id)) return null;
    const { startups } = await current(query, false);
    if (!startups?.some(item => item.photos.includes(id)) ||
        (await uploadMetadata(query, [id]))[0]?.kind !== 'photo') return null;
    return readImage(query, id);
  }, true));
}
