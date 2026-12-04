import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { actorId } from './database.mjs';
import { normalize } from 'node:path/posix';
import { storeImage, latestDecision, cleared } from './editor-images.mjs';

const packaged = existsSync(new URL('./editor/model.ts', import.meta.url));
const source = packaged ? './editor/' : '../../prototype/src/editor/';
const { media } = await import(source + 'model.ts');
const { bundledPhotos, approvalIssue, validReview } = await import(source + 'photoConsent.ts');
const bundled = bundledPhotos(media);
const location = photo => new URL((packaged ? './dist' : '../../prototype/public') + photo.src, import.meta.url);
const hashes = new Map(bundled.map(p => [p.id, createHash('sha256').update(readFileSync(location(p))).digest('hex')]));

// The reported blanket permission and existing licenses cover these exact files.
// A replacement with the same name needs a fresh review.
const original = {
  "beach-gathering": "d395ee5935b4c7dee8f0113976a47ee4025f8f96df14bd0b6c391066ed91eef3",
  "business-class": "1479fb37b2bdfcf7fffb07fef6b78909bf753ef46a7054ea0b89dfbab093f95b",
  "classroom-visit": "a24ce93c1905db373f8c63ec1738111cc15c7e83e5220c423536920c877a9886",
  "education-kids": "6079863006bcbd6b6dc0ac9929fd8047ca1ee705578bd167f20cada47ba6e7cf",
  "field-officers": "c966790a41cdd090c0a51998c95dd3103fa54e91ae19c083b836d990742aa406",
  "founders": "55dbc3a37a791e0458ce85395f6b44e4501079a50ff99633522bada29212c6ae",
  "group-house": "4e1e81eded36f580fac56fc9b6172561955827bbf6a2e603109409bb143dd343",
  "island-coast": "569bdf65cad8d58a56c64ac35850240ab721613b64229a46fab80bbeca8ba093",
  "mission-poster": "f7187502d92a990fbbeb202550e2451ee050841d7a0b1e9769c181dffbd3a101",
  "office-team": "62930a2dc53f35ea90cd47651ce487fbf25430f92250baa7f9e1d6d0cf6cea43",
  "palm-island": "f19126aa1652adc01faa8972f136530b560eb1ef333f2de927c29faedb149554",
  "school-group": "cdd89c6dec4ce0f0a54f9986b9bfbc7bbf5ea0be4bf9871d39b9affc93c53786",
  "shoreline": "7a6f9539e39e8004a4fe7ddec5dc586961a35423d443372ec9701a00e41cb715",
  "social-demo-facebook": "d0ca18e9d9cdfca453ecd2f9b7263a6c9c8772dc53aa549b6bbd4ad89ea1fe83",
  "social-demo-instagram": "855f494eff82213db6c1d7c1358a7dd10a01b4c4ec1f20d6f420304bc7505e19",
  "social-demo-linkedin": "b3be265344aeb151924f5cd5f80d76d5ef51270cc89f7523ae4032f48bd360a3",
  "social-demo-x": "b6c70ccbedfee71a2cda3a4aa82238be9844e641206a59b2569d53c20f7b8c22",
  "social-demo-youtube": "b8d522c10d2d190500ec0eddaab6d5a0d92cfcbd3de2e6bed0a6546d782a628f",
  "volunteer-hero": "3b2c3ac9acd0f30d7223fb9c51da31a9fa75249def6b1e8acc6f32e7f615a700",
  "water-tank-workers": "8e6306998ebbef4675b36bd66635702d7f6e9c67efcf297fdbd03ca2f36e9dbc"
};
const unchanged = bundled.filter(p => hashes.get(p.id) === original[p.id]);
const existing = unchanged.filter(p => p.source !== 'Preview').map(p => p.id);
const catalog = JSON.stringify(Object.fromEntries(hashes)).replaceAll("'", "''");
export const eligibleLibrary = `WITH lib AS MATERIALIZED (
    SELECT key AS image_key, value AS digest, ${latestDecision('key')} AS review
    FROM jsonb_each_text('${catalog}'::jsonb)
  ) SELECT image_key FROM lib LEFT JOIN src_course.editor_library_image e USING (image_key)
  LEFT JOIN src_course.website_photo_source s USING (image_key)
  WHERE e.withdrawn_at IS NULL AND s.withdrawn_at IS NULL AND (
    (review IS NULL AND image_key = ANY(ARRAY[${existing.map(id => "'"+id+"'").join(',')}]::text[])
      AND (image_key NOT IN ('island-coast','palm-island','shoreline') OR e.image_key IS NOT NULL))
    OR (${cleared('review')} AND review->>'sha256'=digest)
  ) ORDER BY image_key`;

// Shipped photos keep their existing visibility until staff explicitly intervene.
// Normalize the path before static middleware, including encoded slashes and dots.
export function protectBundledPhotos(app, db) {
  app.use(async (req, res, next) => {
    let path;
    try { path = normalize(decodeURIComponent(req.path)).toLowerCase(); }
    catch { return res.sendStatus(400); }
    const photo = bundled.find(p => p.src === path);
    if (!photo) return next();
    res.set('Cache-Control', 'private, no-store');
    if (!db) return res.sendStatus(503);
    try {
      const { rows: [row] } = await db.query(`SELECT ((review IS NULL AND $3) OR
        (${cleared('review')} AND review->>'sha256'=$2)) AND NOT EXISTS (
          SELECT FROM src_course.editor_library_image WHERE image_key=$1 AND withdrawn_at IS NOT NULL
          UNION ALL SELECT FROM src_course.website_photo_source WHERE image_key=$1 AND withdrawn_at IS NOT NULL
        ) AS visible FROM (SELECT ${latestDecision('$1::text')} AS review) t`, [photo.id, hashes.get(photo.id), unchanged.includes(photo)]);
      if (!row.visible) return res.sendStatus(404);
      next();
    } catch { res.sendStatus(503); }
  });
}

async function uploads(query, id) {
  const { rows } = await query(`SELECT f.title::jsonb AS item, f.created_at AS "uploadedAt", p.full_name AS "uploadedBy"
    FROM src_course.content_page a JOIN src_course.content_revision f USING(content_page_id)
    JOIN src_course.account u ON f.author_account_id=u.account_id JOIN src_course.person p USING(person_id)
    WHERE a.editor_key IS NULL AND a.archived_at IS NULL AND f.version_no=1
      AND a.slug ~ '^@editor-image/upload-[0-9a-f]{32}$' AND ($1::text IS NULL OR a.slug='@editor-image/'||$1)
    ORDER BY a.content_page_id DESC`, [id ?? null]);
  return rows.filter(r => r.item.kind === 'photo').map(({ item, uploadedAt, uploadedBy }) => ({
    ...item, uploadedAt, uploadedBy, src: '/api/v1/consents/photos/' + item.id + '/preview',
    source: 'Upload', version: 0, decision: 'pending',
  }));
}

async function records(query, id, practiceEnabled) {
  const photos = [...await uploads(query, id), ...bundled.filter(p => !id || p.id === id)];
  const { rows } = await query(`SELECT DISTINCT ON (c.slug) substr(c.slug,15) AS id,
      r.version_no AS version, r.body::jsonb AS review, r.title::jsonb AS header,
      r.created_at AS "savedAt", p.full_name AS "savedBy"
    FROM src_course.content_page c JOIN src_course.content_revision r USING(content_page_id)
    JOIN src_course.account a ON r.author_account_id=a.account_id JOIN src_course.person p USING(person_id)
    WHERE c.editor_key IS NULL AND c.slug LIKE '@photo-review/%' AND ($1::text IS NULL OR c.slug='@photo-review/'||$1)
    ORDER BY c.slug, r.version_no DESC`, [id ?? null]);
  const saved = new Map(rows.map(({ header, ...row }) => [row.id, { ...row, decision: header.decision, digest: header.sha256 }]));
  // Only this private register joins the staff attribution and evidence reference.
  const { rows: sources } = await query(`SELECT r.image_key AS id, r.name AS filename, r.source_name AS provenance,
      r.imported_by AS "importedBy", r.git_commit AS "gitCommit", r.sha256, r.credit AS photographer,
      r.license_name AS license, r.source_url AS "sourceUrl", r.reported_by AS "reportedBy",
      r.reported_on::text AS "reportedOn", r.rights_basis AS basis, r.withdrawn_at AS "withdrawnAt",
      r.permission_ref AS "permissionRef", CASE WHEN $2 THEN p.practice_ref END AS "practiceRef"
    FROM src_course.website_photo_register r LEFT JOIN src_course.website_photo_practice p USING (image_key)
    WHERE $1::text IS NULL OR r.image_key=$1`, [id ?? null, practiceEnabled]);
  const provenance = new Map(sources.map(row => [row.id, row]));
  const withdrawn = await query('SELECT image_key FROM src_course.editor_library_image WHERE withdrawn_at IS NOT NULL');
  return photos.map(photo => {
    const current = saved.get(photo.id);
    const item = { ...photo, ...provenance.get(photo.id), ...current };
    if (item.withdrawnAt || withdrawn.rows.some(r => r.image_key === photo.id)) item.decision = 'withdrawn';
    if (hashes.has(photo.id) && (current ? current.digest !== hashes.get(photo.id) : !unchanged.includes(photo))
        && item.decision !== 'withdrawn') {
      item.decision = 'held';
      delete item.review;
    }
    if (item.decision === 'withdrawn') item.src = '';
    else if (hashes.has(photo.id)) item.src = '/api/v1/consents/photos/' + photo.id + '/preview';
    return item;
  });
}

export function registerPhotoReviews(router, { requireStaff, fail, wrap }, db, secure, practiceEnabled) {
  const admin = requireStaff({ roles: ['Admin'] });
  const write = requireStaff({ roles: ['Admin'], write: true });
  router.get('/consents/photos', secure, admin, wrap(async (_req, res) => {
    res.json({ photos: await records(db.query, null, practiceEnabled) });
  }));
  router.get('/consents/photos/:id/preview', secure, admin, wrap(async (req, res) => {
    const { id } = req.params;
    const { rows: [access] } = await db.query(`SELECT 1 WHERE
      (${latestDecision('$1::text')}->>'decision') IS DISTINCT FROM 'withdrawn'
      AND NOT EXISTS (SELECT FROM src_course.editor_library_image WHERE image_key=$1 AND withdrawn_at IS NOT NULL
          UNION ALL SELECT FROM src_course.website_photo_source WHERE image_key=$1 AND withdrawn_at IS NOT NULL)`, [id]);
    if (!access) return fail(res, 404, 'unavailable_image');
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store' });
    const photo = bundled.find(p => p.id === id);
    if (photo) return res.type(photo.src.endsWith('jpg') ? 'jpeg' : 'webp').send(readFileSync(location(photo)));
    if (!/^upload-[a-f0-9]{32}$/.test(id)) return fail(res, 404, 'unavailable_image');
    const { rows: [file] } = await db.query(`SELECT r.body::jsonb->>'encoded' AS data, r.title::jsonb->>'kind' AS kind FROM src_course.content_page c
      JOIN src_course.content_revision r USING(content_page_id) WHERE c.slug='@editor-image/'||$1 AND r.version_no=1
        AND c.editor_key IS NULL AND c.archived_at IS NULL`, [id]);
    if (file?.kind !== 'photo') return fail(res, 404, 'unavailable_image');
    const bytes = Buffer.from(file.data, 'base64');
    res.type(bytes[0] === 137 ? 'png' : 'webp').send(bytes);
  }));
  router.post('/consents/photos', secure, write, wrap(async (req, res) => {
    const item = await db.transaction(async query => {
      await query('SET LOCAL search_path=pg_catalog,src_course');
      const image = await storeImage(query, req.body, req.session.user, true);
      return image && (await records(query, image.id, practiceEnabled))[0];
    });
    if (!item) return fail(res, 422, 'invalid_image');
    res.status(201).json(item);
  }));
  router.post('/consents/photos/:id', secure, write, wrap(async (req, res) => {
    const { id } = req.params;
    const { version, decision, review } = req.body ?? {};
    if (!Number.isSafeInteger(version) || !['pending','held','approved','withdrawn'].includes(decision) ||
        !validReview(review) || Object.keys(req.body).length !== 3 ||
        (decision === 'approved' && approvalIssue(review)) ||
        (['held','withdrawn'].includes(decision) && !review.notes.trim())) return fail(res, 422, 'invalid_review');
    const result = await db.transaction(async query => {
      await query('SET LOCAL search_path=pg_catalog,src_course');
      await query("SELECT pg_advisory_xact_lock(hashtext('sr-cms-publication'))");
      const [prior] = await records(query, id, practiceEnabled);
      if (!prior || prior.version !== version || prior.decision === 'withdrawn') return null;
      const actor = await actorId(query, req.session.user);
      const slug = '@photo-review/' + id;
      if (!version) await query("INSERT INTO content_page(slug,page_kind,created_at) VALUES ($1,'page',now())", [slug]);
      const header = { decision, expires: review.expires, sha256: hashes.get(id) ?? null };
      await query(`INSERT INTO content_revision(content_page_id,version_no,title,body,author_account_id,created_at)
        SELECT content_page_id,$2,$3,$4,$5,clock_timestamp() FROM content_page WHERE slug=$1 AND editor_key IS NULL`,
      [slug, version + 1, JSON.stringify(header), JSON.stringify(review), actor]);
      return (await records(query, id, practiceEnabled))[0];
    });
    if (!result) return fail(res, 409, 'review_changed');
    res.json(result);
  }));
}
