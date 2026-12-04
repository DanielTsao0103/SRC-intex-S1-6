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
  "water-tank-workers": "8e6306998ebbef4675b36bd66635702d7f6e9c67efcf297fdbd03ca2f36e9dbc",
  "children-sitting": "b61d0849e8ae0ec5d74303c8cda6ec4d6b6ff5bda0691c4e05f28f9278160cb7",
  "tank-tower": "8fc48f717f438613145544a8cd95658bc627eabf1fed816e60f7aaa30b435657",
  "wash-sink": "8447be8be496d23ed6ad8ff9c601241c12839e73db65d02c815a342f46b9fda4",
  "village-at-tank": "cd3de0c2a8f05907209f21245515f3536a2a2c24f99aaa0eef05f087d079a41f",
  "beside-tank": "b3f456abc3c16d5b8189e6ffc65d2047cb8d95c4af840950c128dad28c6f5b88",
  "bathroom-frame": "d1dd8d72950315471db1ddaeade78093aa09f0893b2db420d8456a7ae6763171",
  "new-bathroom": "64c6bf56e8f6cbe7b08f9aedf6e9f733f08a2920e4bc5d25bec5c3cc7963e893",
  "old-shelter": "a7c2917c38cbf5db0e297bc778ec6e81e90908a675d7946f2cb4c4e7fe948303",
  "boardwalk-child": "af55c1e62492aa1cad94664156989225e2b998c05264266545477da2f608b685",
  "mother-baby": "11aa0760f85d403e19075bb4eadda287f0088fb4a593008ac1d3ab14d839086d",
  "team-visit": "2360f5ede2b60cfec770646d76aa68ec8c9118dd349dd69ba14e5864a2093a5d",
  "new-tank": "25627ea1a30eeb55da6602e635be618304f5961d92d7331b906023619b82a6ec",
  "tank-crew": "b0840672be9b1c93cf14d2196762055e4f8c7166f5e64635b917d8c1cda23cd2",
  "pipe-laying": "acdd5053585472b1f1f59321e962b96fc95942ee2616629519f7a09b343ab2a5",
  "water-line": "91557fca03f1e0d18d08c50121ca51dd5dd4cbb0614f0bd14aeed24895c7f02c",
  "pipe-setting": "dd55ee37c42a3d59f3c4534b08fce1a2fc6bfaa9cd851654defe1641b243ecd8",
  "leaders-lobby": "70e1db05df0f49c0d59ed7db7352b608c94981a3230fc6e89533432f18511364",
  "plain-room": "ca57f8e359a321ce87fd51f1b5524bff11c9bd6dd70dfef01704e4caa1d15f4a",
  "blue-tank-house": "f79386e653ef9a730c93febb53b53de41635849e57a81c9ff2563f69bd4a0324",
  "children-blue-tank": "f2f708c88281c20f1222b1c5a8b4ee0de41581005f79bca0de88135e4953a56a",
  "tank-neighbors": "0ec64072a0c718f063cbe72bb26ce3739427ab601a51fbe249ec93ceef090f84",
  "washing-buckets": "7d0af35eb73509901b99c1d18c3ca8ba2841ffd39bd4fcf095abe11b1c620bf6",
  "village-porch": "1ff3335214d61ec07ba72b9d3ba3f3435244cb498953de3f156c894a964d765c",
  "children-boat": "de2d7181608411da6d5d50db19847666f058f9a40c918bd80da05a9fa3d253f5",
  "lagoon-village": "53f0b987b0e18d4c7fece8c487f73143ce8c148660ec4b2aa6d52bcef0ee76c9",
  "woman-flowers": "ceb12b559f6fa4489293a13254b495107c6c1c8802159f6a4d13706a0cf1d0fa",
  "girls-containers": "6b5e2bdaf9c2b900318b110a66ebfe414da2d5e575d19dbaa0eea9ff5fdd969d",
  "boys-rocks": "61cdfa1ff39d68de1a7ba7dd42996e8d53f286cab500fc4b95cd2b33a2a395ae",
  "child-in-tree": "0c8ffcadd24795ef7239e7c1713e3824cd7edc4c2ebda34aec24955c75dd210d",
  "woman-new-building": "97a9b8fe6be5dab71d54c3870d620a44a0d96fbfad21b2a16e5e78831d92950d",
  "children-black-sand": "6ed50761b6990c7661ced4162627d9cd4b1376840b1a2f0f12b58952eee4dcdc",
  "tank-crew-two": "83ac8f7f2333f4a679486e08897d249bb6bc53412cdcdb0435c77ea3eed9a844"
};
const unchanged = bundled.filter(p => hashes.get(p.id) === original[p.id]);
const existing = unchanged.filter(p => p.source !== 'Preview').map(p => p.id);

// This later Git import has no owner-applied database provenance rows yet. Keep its
// exact-file source visible to staff without inventing a founder or personal grant.
// Database metadata below takes priority, including an existing withdrawal.
const materialImportKeys = new Set([
  "bathroom-frame",
  "beside-tank",
  "blue-tank-house",
  "boardwalk-child",
  "boys-rocks",
  "child-in-tree",
  "children-black-sand",
  "children-blue-tank",
  "children-boat",
  "children-sitting",
  "girls-containers",
  "lagoon-village",
  "leaders-lobby",
  "mother-baby",
  "new-bathroom",
  "new-tank",
  "old-shelter",
  "pipe-laying",
  "pipe-setting",
  "plain-room",
  "tank-crew",
  "tank-crew-two",
  "tank-neighbors",
  "tank-tower",
  "team-visit",
  "village-at-tank",
  "village-porch",
  "wash-sink",
  "washing-buckets",
  "water-line",
  "woman-flowers",
  "woman-new-building"
]);
const materialImports = new Map(unchanged.filter(photo => materialImportKeys.has(photo.id)).map(photo => [photo.id, {
  filename: photo.id + '.webp', importedBy: 'Ivy', provenance: 'SR&C materials ZIP',
  gitCommit: "a5a183e175d6b301abd6c30512a6bc2d206a2bb6", sha256: original[photo.id],
  basis: 'pending', reportedBy: null, reportedOn: null, photographer: null,
  license: null, sourceUrl: null, practiceRef: null, withdrawnAt: null,
}]));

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
    const item = { ...photo, ...materialImports.get(photo.id), ...provenance.get(photo.id), ...current };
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
