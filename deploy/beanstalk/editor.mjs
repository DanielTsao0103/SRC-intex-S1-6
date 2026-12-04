import { existsSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { actorId } from './database.mjs';
import { readImage, storeImage, uploadMetadata } from './editor-images.mjs';
import { practicePath, readPracticePage } from './consent-practice.mjs';
import { registerMediaConsent } from './consents.mjs';

// The release ZIP carries the same TypeScript document rules used by the canvas.
const source = existsSync(new URL('./editor/model.ts', import.meta.url)) ? './editor/' : '../../prototype/src/editor/';
const { media, blankSection, templatePictures, imageReferences, initialEditor, initialSite, isUploadId, logos, menuPhotos,
  safeIdentifier, validatePage, validateSite, unavailableLinks, withSitePicture } = await import(source + 'model.ts');
const { staticEditorPages } = await import(source + 'registryData.ts');
const builtins = { ...initialEditor(), ...staticEditorPages() };
const originalRoutes = new Map(Object.values(builtins).map(page => [page.published.meta.slug, page.id]));

class EditorError extends Error {
  constructor(status, code) { super(code); this.status = status; }
}

// Site consent covers these shipped files only. A withdrawal always wins,
// including for approved assets supplied after the initial database seed.
const approvedImages = `SELECT image_key FROM editor_library_image WHERE withdrawn_at IS NULL
  AND image_key IN ('island-coast','palm-island','shoreline')
  UNION SELECT asset.key FROM (VALUES ('group-house'),('education-kids'),('water-tank-workers'),
    ('field-officers'),('volunteer-hero'),('classroom-visit'),('business-class'),('office-team'),
    ('beach-gathering'),('school-group'),('founders'),('mission-poster')) AS asset(key)
    WHERE NOT EXISTS (SELECT FROM editor_library_image i WHERE i.image_key=asset.key AND i.withdrawn_at IS NOT NULL)
  ORDER BY image_key`;

async function availableImages(query) {
  const result = await query(approvedImages);
  return result.rows.map(row => row.image_key);
}

/** Use the same current withdrawal decisions as the website editor. */
export async function approvedSitePhotos(query) {
  const keys = await availableImages(query);
  return media.filter(item => keys.includes(item.id));
}

async function validateImages(query, document, images) {
  const refs = imageReferences(document);
  const ids = refs.map(ref => ref.id).filter(isUploadId);
  const uploads = await uploadMetadata(query, ids);
  for (const ref of refs) {
    if (ref.kind === 'photo' && images.includes(ref.id)) continue;
    if (!uploads.some(item => item.id === ref.id && item.kind === ref.kind)) {
      throw new EditorError(422, 'unavailable_image');
    }
  }
}

async function validate(query, id, document, images) {
  if (id === '_website') {
    if (validateSite(document).length) throw new EditorError(422, 'invalid_settings');
    return validateImages(query, document, images);
  }
  if (!safeIdentifier(id) || (!Object.hasOwn(builtins, id) && !id.startsWith('page-')) ||
      !document?.meta || !document.template || validatePage(document).length ||
      Buffer.byteLength(JSON.stringify(document)) > 80000) throw new EditorError(422, 'invalid_page');
  const { slug, archived } = document.meta;
  if ((originalRoutes.has(slug) && originalRoutes.get(slug) !== id) ||
      (id === 'home' && (slug !== '/' || archived)) ||
      (Object.hasOwn(builtins, id) && document.template !== id)) throw new EditorError(422, 'invalid_page');
  await validateImages(query, document, images);
  for (const section of document.sections) {
    if (section.kind !== 'builtin') continue;
    const original = builtins[document.template]?.draft.sections.find(item => item.slot === section.slot);
    if (!original || JSON.stringify(original.fields) !== JSON.stringify(section.fields) ||
        (['accountability', 'evidence'].includes(section.slot) || document.template === 'impact') &&
        (section.title !== undefined || section.body !== undefined ||
         Object.values(section.elements ?? {}).some(item => item.text !== undefined || item.href !== undefined))) {
      throw new EditorError(422, 'protected_content');
    }
  }
}

const aliases = `ARRAY(SELECT address FROM editor_address a WHERE a.content_page_id=c.content_page_id
  AND a.was_published ORDER BY address)`;

// These are source constants shared with the editor's validator. Request data
// and saved documents remain parameters and columns, never SQL fragments.
const slots = value => "'" + JSON.stringify(value).replaceAll("'", "''") + "'::jsonb";
const pageSlots = slots(templatePictures);
const siteSlots = slots(Object.fromEntries([...logos.map(key => [key, 'logo']), ...menuPhotos.map(key => [key, 'photo'])]));

// Use one statement snapshot. Navigation needs every eligible address, but only
// the requested page and the website settings should cross the database connection.
// Re-evaluate consent and image availability on every read, including aliases.
const publicPages = `WITH pages AS MATERIALIZED (
    SELECT c.editor_key AS id, c.archived_at, r.body, r.body::jsonb AS doc, ${aliases} AS aliases
    FROM content_page c LEFT JOIN safe_public_content r USING(content_page_id)
    WHERE c.editor_key IS NOT NULL AND EXISTS (
      SELECT FROM content_revision cr JOIN publication p USING(content_revision_id)
      WHERE cr.content_page_id=c.content_page_id)
  ), picture_refs AS MATERIALIZED (
    SELECT p.id, ref.image, ref.kind, (section->>'hidden') IS DISTINCT FROM 'true' AS shown
    FROM pages p CROSS JOIN LATERAL jsonb_array_elements(p.doc->'sections') section
    CROSS JOIN LATERAL (
      SELECT section->>'image' AS image, 'photo' AS kind
      UNION ALL
      SELECT value, CASE WHEN section->>'kind'='builtin'
        AND (${pageSlots} -> (p.doc->>'template') -> (section->>'slot')) ? key THEN 'photo' END
      FROM jsonb_each_text(
        (CASE WHEN section->>'kind'='builtin'
          THEN COALESCE(${pageSlots} -> (p.doc->>'template') -> (section->>'slot'), '{}'::jsonb)
          ELSE '{}'::jsonb END) || COALESCE(section->'pictures','{}'::jsonb))
    ) ref WHERE nullif(ref.image, '') IS NOT NULL
    UNION ALL
    SELECT p.id, picture.value, CASE WHEN p.id='_website' THEN ${siteSlots} ->> picture.key END, true
    FROM pages p CROSS JOIN LATERAL jsonb_each_text(p.doc->'pictures') picture
  ), used_uploads AS MATERIALIZED (
    SELECT DISTINCT ref.image, file.title
    FROM picture_refs ref JOIN content_page asset ON asset.slug='@editor-image/' || ref.image
    JOIN content_revision file ON file.content_page_id=asset.content_page_id AND file.version_no=1
    WHERE ref.image ~ '^upload-[0-9a-f]{32}$' AND asset.editor_key IS NULL AND asset.archived_at IS NULL
  ), available AS (
    SELECT image, title::jsonb->>'kind' AS kind FROM used_uploads
    UNION ALL SELECT image_key, 'photo' FROM (${approvedImages}) library
  ), eligible AS (
    SELECT *, doc #>> '{meta,slug}' AS slug,
      archived_at IS NULL AND body IS NOT NULL AND NOT (doc @> '{"meta":{"archived":true}}')
      AND NOT EXISTS (
        SELECT FROM picture_refs ref WHERE ref.id=pages.id AND NOT EXISTS (
          SELECT FROM available a WHERE a.image=ref.image AND a.kind=ref.kind)
      ) AS visible
    FROM pages
  )`;

async function publicPage(query, path) {
  const { rows } = await query(`${publicPages}
  SELECT id, slug, aliases, visible, requested, CASE WHEN requested OR id='home' THEN body END AS body,
    CASE WHEN requested THEN ARRAY(
      SELECT u.title FROM used_uploads u WHERE EXISTS (
        SELECT FROM picture_refs r WHERE r.id=e.id AND r.shown AND r.image=u.image)
    ) END AS uploads
  FROM eligible e CROSS JOIN LATERAL (
    SELECT visible AND (id='_website' OR slug=$1 OR $1=ANY(aliases)) AS requested
  ) request`, [typeof path === 'string' ? path : null]);
  const hidden = [];
  const uploads = new Map();
  const destinations = new Set(Object.values(builtins).filter(item => !item.published.meta.archived)
    .map(item => item.published.meta.slug));
  let site = null;
  let page = null;
  let homeHeader = null;
  for (const row of rows) {
    const document = row.body && JSON.parse(row.body);
    for (const title of row.uploads ?? []) {
      const item = JSON.parse(title);
      uploads.set(item.id, item);
    }
    if (row.id === '_website') {
      if (document && !validateSite(document).length) site = document;
      continue;
    }
    if (!row.visible) {
      if (Object.hasOwn(builtins, row.id)) {
        hidden.push(row.id);
        destinations.delete(builtins[row.id].published.meta.slug);
      }
      continue;
    }
    destinations.add(row.slug);
    for (const alias of row.aliases) destinations.add(alias);
    // The Home page's header is the header on every page, so each public response carries it.
    if (row.id === 'home' && document?.header) homeHeader = document.header;
    if (document && row.requested) page = { id: row.id, document };
  }
  if (!page && path === practicePath) page = await readPracticePage(query);
  return { page, hidden, site, homeHeader, destinations: [...destinations], uploads: [...uploads.values()] };
}

// Keep attribution aligned with public navigation, including published aliases.
// Draft, archived, withdrawn and exercise-only routes are absent from this list.
export async function isPublishedDestination(query, path) {
  const { destinations } = await publicPage(query, null);
  return destinations.includes(path);
}

// Any historical attachment requires source-aware editing, including a restore or copy.
const linkedHistory = `EXISTS (
  SELECT FROM content_revision cr WHERE cr.content_page_id=c.content_page_id AND (
    EXISTS (SELECT FROM content_media WHERE content_revision_id=cr.content_revision_id) OR
    EXISTS (SELECT FROM content_source WHERE content_revision_id=cr.content_revision_id) OR
    EXISTS (SELECT FROM content_field_release WHERE content_revision_id=cr.content_revision_id))
)`;

async function drafts(query, id = null) {
  const { rows } = await query(`SELECT c.editor_key AS id, c.editor_custom AS custom,
    c.editor_version AS version, ${linkedHistory} AS linked, ${aliases} AS aliases, r.body AS published,
    r.version_no AS "publishedRevision", history.revisions
    FROM content_page c LEFT JOIN safe_public_content r USING(content_page_id)
    CROSS JOIN LATERAL (
      SELECT json_agg(item ORDER BY item.id) AS revisions FROM (
        SELECT cr.version_no AS id, cr.created_at AS at, person.full_name AS actor, cr.body AS document
        FROM content_revision cr JOIN account a ON a.account_id=cr.author_account_id
        JOIN person ON person.person_id=a.person_id WHERE cr.content_page_id=c.content_page_id
        ORDER BY cr.version_no DESC LIMIT 10
      ) item
    ) history
    WHERE c.archived_at IS NULL AND c.editor_key IS NOT NULL
      AND (CASE WHEN $1::text IS NULL THEN c.editor_key <> '_website' ELSE c.editor_key=$1 END) ORDER BY c.content_page_id`, [id]);
  return rows.map(row => ({ ...row, published: row.published && JSON.parse(row.published),
    revisions: row.revisions.map(item => ({ ...item, document: JSON.parse(item.document) })) }));
}

async function reserve(query, id, address, published) {
  const result = await query(`INSERT INTO editor_address(address,content_page_id,was_published) VALUES($1,$2,$3)
    ON CONFLICT(address) DO UPDATE SET was_published=editor_address.was_published OR excluded.was_published
    WHERE editor_address.content_page_id=excluded.content_page_id`, [address, id, published]);
  if (!result.rowCount) throw new EditorError(409, 'address_taken');
}

async function lockEditable(query, id, version) {
  const { rows: [page] } = await query(`SELECT c.content_page_id, c.editor_version, ${linkedHistory} AS linked
    FROM content_page c WHERE c.editor_key=$1 AND c.archived_at IS NULL FOR UPDATE`, [id]);
  if (!page || page.editor_version !== version) throw new EditorError(409, 'stale_page');
  if (page.linked) throw new EditorError(409, 'linked_page');
  return page.content_page_id;
}

async function appendRevision(query, pageId, number, title, document, actor) {
  const { rows: [row] } = await query(`INSERT INTO content_revision(content_page_id,version_no,title,body,author_account_id,created_at)
    VALUES($1,$2,$3,$4,$5,clock_timestamp()) RETURNING content_revision_id`,
  [pageId, number, title, JSON.stringify(document), actor]);
  return row.content_revision_id;
}

async function recordPublication(query, revisionId, actor, action) {
  await query(`INSERT INTO publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
    SELECT $1,coalesce(max(event_no),0)+1,$2,$3,clock_timestamp() FROM publication WHERE content_revision_id=$1`,
  [revisionId, action, actor]);
}

/** Publish just one saved picture. Neither settings nor an image ID come from the request. */
async function publishPicture(query, req) {
  const { version, revision, slot } = req.body ?? {};
  if (!Number.isSafeInteger(version) || version < 1 || !Number.isSafeInteger(revision) || revision < 1 ||
      !(logos.includes(slot) || menuPhotos.includes(slot)) || Object.keys(req.body).length !== 3)
    throw new EditorError(422, 'invalid_settings');

  await query("SELECT pg_advisory_xact_lock(hashtext('sr-cms-publication'))");
  const pageId = await lockEditable(query, '_website', version);
  const { rows: [latest] } = await query(`SELECT d.content_revision_id, d.version_no, d.body,
    p.content_revision_id AS public_id, p.body AS published
    FROM content_revision d LEFT JOIN safe_public_content p USING(content_page_id)
    WHERE d.content_page_id=$1 ORDER BY d.version_no DESC LIMIT 1`, [pageId]);
  if (!latest || latest.version_no !== revision) throw new EditorError(409, 'stale_page');
  const draft = JSON.parse(latest.body);
  const published = latest.published && JSON.parse(latest.published);
  const { site, destinations } = await publicPage(query, null);
  // An unavailable picture can suppress an entire settings document. Do not revive it.
  if (!isDeepStrictEqual(site, published)) throw new EditorError(422, 'unavailable_image');
  const defaults = initialSite().published;
  const baseline = published ?? defaults;
  const image = draft.pictures?.[slot];
  if (baseline.pictures?.[slot] === image) throw new EditorError(422, 'invalid_settings');
  const candidate = withSitePicture(baseline, slot, image);
  const withdraw = !image && isDeepStrictEqual(candidate, defaults);
  if (!withdraw) {
    await validate(query, '_website', candidate, await availableImages(query));
    if (unavailableLinks(candidate, destinations).length) throw new EditorError(422, 'unpublished_link');
  }

  const actor = await actorId(query, req.session.user);
  if (withdraw) {
    await recordPublication(query, latest.public_id, actor, 'withdraw');
  } else {
    let publicId = latest.content_revision_id;
    if (!isDeepStrictEqual(candidate, draft)) {
      // The editor reads the highest revision as its private draft. Keep it last,
      // even when a different document must be published in this transaction.
      publicId = await appendRevision(query, pageId, revision + 1, 'Website settings', candidate, actor);
      await appendRevision(query, pageId, revision + 2, 'Website settings', draft, actor);
    }
    await recordPublication(query, publicId, actor, 'publish');
  }
  await query('UPDATE content_page SET editor_version=editor_version+1 WHERE content_page_id=$1', [pageId]);
  const [saved] = await drafts(query, '_website');
  if (!isDeepStrictEqual(saved.published, withdraw ? null : candidate) ||
      !isDeepStrictEqual(saved.revisions.at(-1).document, draft)) throw new EditorError(422, 'protected_content');
  return saved;
}

async function writePage(query, req, publish, images) {
  const { id } = req.params;
  const settings = id === '_website';
  const { version, document, copySource } = req.body ?? {};
  const allowedFields = publish ? ['version', 'revision'] : ['version', 'document'];
  if (!publish && !settings && version === 0) allowedFields.push('copySource');
  if (!Number.isSafeInteger(version) || (publish && version === 0) || Object.keys(req.body).some(key => !allowedFields.includes(key)) || version < 0 || !safeIdentifier(id))
    throw new EditorError(422, 'invalid_page');
  if (!publish) await validate(query, id, document, images);
  // Serialize menu publication and page availability changes in the same transaction.
  if (publish) await query("SELECT pg_advisory_xact_lock(hashtext('sr-cms-publication'))");
  if (!version && !publish) {
    // Count under the same creation lock as the local editor, including the built-in routes.
    await query("SELECT pg_advisory_xact_lock(hashtext('sr-cms'))");
    if (copySource !== undefined) {
      if (!safeIdentifier(copySource?.id) || copySource.id === '_website' || !Number.isSafeInteger(copySource.version) ||
          copySource.version < 1 || Object.keys(copySource).length !== 2) throw new EditorError(422, 'invalid_page');
      // A source may have acquired a media or field link since the canvas opened.
      await lockEditable(query, copySource.id, copySource.version);
    }
    const { rows: [count] } = await query('SELECT count(*)::int AS total FROM content_page WHERE editor_custom AND archived_at IS NULL');
    if (!settings && !Object.hasOwn(builtins, id) && count.total + originalRoutes.size >= 40) throw new EditorError(409, 'page_limit');
    await query(`INSERT INTO content_page(slug,editor_key,editor_custom,page_kind,created_at)
      VALUES($1,$2,$3,'page',now())`, ['@draft/' + id, id, !settings && !Object.hasOwn(builtins, id)]);
  }
  const pageId = await lockEditable(query, id, version || 1);
  const { rows: [latest] } = await query(`SELECT content_revision_id,version_no,body FROM content_revision
    WHERE content_page_id=$1 ORDER BY version_no DESC LIMIT 1`, [pageId]);
  // A no-op save must not invalidate another editor's version or crowd out real revisions.
  if (!publish && latest && isDeepStrictEqual(document, JSON.parse(latest.body))) {
    return (await drafts(query, id))[0];
  }
  const actor = await actorId(query, req.session.user);
  if (publish) {
    if (!latest || latest.version_no !== req.body.revision) throw new EditorError(409, 'stale_page');
    const saved = JSON.parse(latest.body);
    await validate(query, id, saved, images);
    if (settings) {
      const { destinations } = await publicPage(query, null);
      if (unavailableLinks(saved, destinations).length) throw new EditorError(422, 'unpublished_link');
    } else {
      if (Object.hasOwn(builtins, id)) await reserve(query, pageId, builtins[id].published.meta.slug, true);
      await reserve(query, pageId, saved.meta.slug, true);
      await query('UPDATE content_page SET slug=$2 WHERE content_page_id=$1', [pageId, saved.meta.slug]);
    }
    await recordPublication(query, latest.content_revision_id, actor, 'publish');
    if (!(await query('SELECT FROM safe_public_content WHERE content_revision_id=$1', [latest.content_revision_id])).rowCount)
      throw new EditorError(422, 'protected_content');
  } else {
    if (!settings) {
      await query('DELETE FROM editor_address WHERE content_page_id=$1 AND NOT was_published AND address<>$2', [pageId, document.meta.slug]);
      await reserve(query, pageId, document.meta.slug, false);
    }
    await appendRevision(query, pageId, (latest?.version_no ?? 0) + 1,
      settings ? 'Website settings' : document.meta.label, document, actor);
  }
  if (version) await query('UPDATE content_page SET editor_version=editor_version+1 WHERE content_page_id=$1', [pageId]);
  return (await drafts(query, id))[0];
}

/** Check the committed revision, even if another editor has since saved a newer one. */
async function confirmDraft(db, req, saved) {
  const revision = saved.revisions.at(-1);
  const { rows: [stored] } = await db.query(`SELECT r.body FROM src_course.content_page c
    JOIN src_course.content_revision r USING (content_page_id)
    WHERE c.editor_key=$1 AND r.version_no=$2`, [req.params.id, revision.id]);
  // A no-op save can have different JSON key ordering. An uncertain result uses
  // the existing 503 recovery path so the browser can check without writing twice.
  if (!stored || !isDeepStrictEqual(JSON.parse(stored.body), req.body.document))
    throw new Error('Draft readback did not match the submitted document');
}

/** Verify both surfaces from one independent, committed snapshot before acknowledging the change. */
async function confirmPicture(db, _req, saved) {
  await db.transaction(async query => {
    await query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
    await query('SET LOCAL search_path = pg_catalog, src_course');
    const { site } = await publicPage(query, null);
    const [row] = await drafts(query, '_website');
    if (row?.version !== saved.version || row.publishedRevision !== saved.publishedRevision ||
        !isDeepStrictEqual(site, saved.published) ||
        !isDeepStrictEqual(row.revisions.at(-1), saved.revisions.at(-1)))
      throw new Error('Website picture publication readback did not match');
  });
}

export function registerEditor(router, { requireStaff, fail, wrap }, db, { allowLocalHttp = false,
  practiceEnabled = process.env.FIELD_TRAINING_ENABLED === 'true' && process.env.FIELD_CONNECTION_ENABLED !== 'true' } = {}) {
  const roles = ['Admin', 'Editor'];
  const secure = (req, res, next) => req.secure || (allowLocalHttp && req.hostname === '127.0.0.1')
    ? next() : fail(res, 426, 'https_required');
  registerMediaConsent(router, { requireStaff, fail, wrap }, db, secure, { practiceEnabled, blankSection });
  const handle = (action, { needsImages = true, binary = false, status = 200, afterCommit } = {}) => wrap(async (req, res) => {
    try {
      const result = await db.transaction(async query => {
        if (req.method === 'GET') await query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
        await query('SET LOCAL search_path = pg_catalog, src_course');
        return action(query, req, needsImages ? await availableImages(query) : undefined);
      });
      if (afterCommit) await afterCommit(db, req, result);
      if (binary) {
        if (!result) return fail(res, 404, 'unavailable_image');
        return res.type(result.type).set('X-Content-Type-Options', 'nosniff').send(result.bytes);
      }
      res.status(status).json(result);
    } catch (error) {
      if (error instanceof EditorError) return fail(res, error.status, error.message);
      if (error.code === '23505') return fail(res, 409, 'stale_page');
      throw error;
    }
  });
  // Keep the scoped search path for the field evidence functions used by the view.
  router.get('/public/pages', handle((query, req) => publicPage(query, req.query.slug), { needsImages: false }));
  router.get('/pages', secure, requireStaff({ roles }), handle(async (query, _req, images) => {
    const { destinations } = await publicPage(query, null);
    const uploads = await uploadMetadata(query);
    const photos = uploads.filter(item => item.kind === 'photo').map(item => item.id);
    return { pages: await drafts(query), site: (await drafts(query, '_website'))[0] ?? null,
      destinations, images: [...images, ...photos], uploads };
  }));
  const change = requireStaff({ roles, write: true });
  router.post('/pages/images', secure, change, handle(async (query, req) => {
    const image = await storeImage(query, req.body, req.session.user);
    if (!image) throw new EditorError(422, 'invalid_image');
    return image;
  }, { needsImages: false, status: 201 }));
  const imageRoute = pages => handle((query, req) =>
    isUploadId(req.params.id) ? readImage(query, req.params.id, pages) : null,
  { needsImages: false, binary: true });
  router.get('/pages/images/:id', secure, requireStaff({ roles }), imageRoute());
  router.get('/public/images/:id', imageRoute(publicPages));
  router.post('/pages/_website/publish-picture', secure, change, handle(publishPicture,
    { needsImages: false, afterCommit: confirmPicture }));
  router.post('/pages/:id/draft', secure, change, handle(
    (query, req, images) => writePage(query, req, false, images), { afterCommit: confirmDraft }));
  router.post('/pages/:id/publish', secure, change, handle((query, req, images) => writePage(query, req, true, images)));
}
