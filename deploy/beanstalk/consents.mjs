import { randomUUID } from 'node:crypto';
import { practicePath, practiceRef, preparePractice } from './consent-practice.mjs';
import { actorId } from './database.mjs';

// A field grant can apply to a story as well as its photos. Leave those withdrawals to the
// field review workflow, even when the same consent also appears on a website image.
const mediaOnly = `
  EXISTS (SELECT FROM src_course.media_consent mc WHERE mc.consent_id=c.consent_id)
  AND NOT EXISTS (SELECT FROM src_course.field_consent fc WHERE fc.consent_id=c.consent_id)
  AND NOT EXISTS (SELECT FROM src_course.media_consent mc JOIN src_course.field_media fm USING(media_asset_id)
                  WHERE mc.consent_id=c.consent_id)`;

const projection = `
  SELECT c.consent_id::text AS id, c.consent_ref AS reference, subject.full_name AS subject,
         (subject.person_ref=c.consent_ref AND EXISTS (
            SELECT FROM src_course.audit_event practice WHERE practice.event_ref=c.consent_ref
              AND practice.action='consent.practice' AND practice.object_ref=c.consent_ref)) AS simulated,
         giver.full_name AS giver, c.subject_was_minor AS minor, c.guardian_relationship AS relationship,
         c.scope, c.granted_at AS "grantedAt", c.withdrawn_at AS "withdrawnAt",
         (SELECT p.full_name FROM src_course.audit_event e JOIN src_course.account a ON a.account_id=e.actor_account_id
          JOIN src_course.person p ON p.person_id=a.person_id
          WHERE e.object_type='consent' AND e.object_ref=c.consent_ref AND e.action='withdraw'
          ORDER BY e.audit_event_id DESC LIMIT 1) AS "withdrawnBy",
         (SELECT json_agg(json_build_object('reference',m.media_ref,'description',m.alt_text) ORDER BY m.media_asset_id)
          FROM src_course.media_consent mc JOIN src_course.media_asset m USING(media_asset_id)
          WHERE mc.consent_id=c.consent_id) AS images
    FROM src_course.consent c JOIN src_course.person subject ON subject.person_id=c.subject_person_id
    JOIN src_course.person giver ON giver.person_id=c.given_by_person_id
    WHERE ${mediaOnly}`;

function describe({ simulated, ...row }) {
  if (simulated && row.reference === practiceRef && row.images.length === 1 && row.images[0].reference === practiceRef)
    return { ...row, practicePath };
  return row;
}

const validId = value => typeof value === 'string' && /^[1-9][0-9]{0,18}$/.test(value) && BigInt(value) <= 9223372036854775807n;

export function registerMediaConsent(router, { requireStaff, fail, wrap }, db, secure, { practiceEnabled, blankSection }) {
  const roles = ['Admin'];
  // Independent of grant withdrawal so an older database cannot block an urgent takedown.
  router.get('/consents/photos', secure, requireStaff({ roles }), wrap(async (_req, res) => {
    const { rows } = await db.query(`
      SELECT r.image_key AS id, r.name, r.source_name AS source, r.imported_by AS "importedBy",
             r.git_commit AS "gitCommit", r.sha256, r.credit, r.license_name AS license,
             r.source_url AS "sourceUrl", r.reported_by AS "reportedBy", r.reported_on::text AS "reportedOn",
             r.rights_basis AS basis, r.withdrawn_at AS "withdrawnAt", r.uploaded_at AS "uploadedAt",
             r.permission_ref AS "permissionRef", r.location,
             CASE WHEN $1 THEN p.practice_ref END AS "practiceRef"
        FROM src_course.website_photo_register r
        LEFT JOIN src_course.website_photo_practice p USING (image_key)
       ORDER BY r.uploaded_at DESC NULLS LAST, r.image_key`, [practiceEnabled]);
    res.json({ photos: rows });
  }));

  router.get('/consents', secure, requireStaff({ roles }), wrap(async (req, res) => {
    const before = req.query.before ?? null;
    if (before !== null && !validId(before)) return fail(res, 422, 'validation');
    const { rows } = await db.query(projection + `
      AND ($1::bigint IS NULL OR c.consent_id < $1) ORDER BY c.consent_id DESC LIMIT 26`, [before]);
    res.json({ practiceEnabled, items: rows.slice(0, 25).map(describe), next: rows.length > 25 ? rows[24].id : null });
  }));

  router.post('/consents/practice', secure, requireStaff({ roles, write: true }), wrap(async (req, res) => {
    if (!practiceEnabled) return fail(res, 503, 'practice_disabled');
    if (req.body?.confirmPractice !== true || Object.keys(req.body).length !== 1)
      return fail(res, 422, 'validation');
    try {
      const item = await db.transaction(async query => {
        await query('SET LOCAL search_path=pg_catalog,src_course');
        await query("SELECT pg_advisory_xact_lock(hashtext('sr-cms-publication'))");
        const id = await preparePractice(query, req.session.user.id, blankSection);
        if (!id) return null;
        const { rows: [row] } = await query(projection + ' AND c.consent_id=$1', [id]);
        const record = row && describe(row);
        if (!record?.practicePath) throw Error('Practice record is unavailable');
        return record;
      });
      if (!item) return fail(res, 409, 'practice_unavailable');
      res.json({ item });
    } catch (error) {
      // A pre-existing page, draft address or reference can never be adopted or rewritten.
      if (error.code === '23505') return fail(res, 409, 'practice_conflict');
      throw error;
    }
  }));

  router.post('/consents/:id/withdraw', secure, requireStaff({ roles, write: true }), wrap(async (req, res) => {
    const { id } = req.params;
    const body = req.body;
    if (!validId(id) || !body || body.confirmWithdrawal !== true || typeof body.reference !== 'string' ||
        !body.reference || Object.keys(body).length !== 2) return fail(res, 422, 'validation');
    const item = await db.transaction(async query => {
      await query('SET LOCAL search_path=pg_catalog,src_course');
      // Serialize with editor publication and recheck the exact grant after acquiring its lock.
      await query("SELECT pg_advisory_xact_lock(hashtext('sr-cms-publication'))");
      const { rows: [grant] } = await query(`SELECT c.withdrawn_at FROM src_course.consent c
        WHERE c.consent_id=$1 AND c.consent_ref=$2 AND ${mediaOnly} FOR UPDATE OF c`, [id, body.reference]);
      if (!grant) return null;
      if (!grant.withdrawn_at) {
        const updated = await query(`UPDATE src_course.consent SET withdrawn_at=clock_timestamp()
          WHERE consent_id=$1 AND granted_at<=clock_timestamp() RETURNING withdrawn_at`, [id]);
        if (!updated.rowCount) return { conflict: true };
        const actor = await actorId(query, req.session.user);
        await query(`INSERT INTO src_course.audit_event
          (event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary)
          VALUES ($1,$2,'withdraw','consent',$3,$4,'Media consent withdrawn by an administrator')`,
        [randomUUID(), actor, body.reference, updated.rows[0].withdrawn_at]);
      }
      // A repeated confirmation returns the original event without overwriting its actor or date.
      const { rows: [result] } = await query(projection + ' AND c.consent_id=$1', [id]);
      return result;
    });
    if (!item) return fail(res, 404, 'not_found');
    if (item.conflict) return fail(res, 409, 'grant_not_started');
    res.json({ item: describe(item) });
  }));
}
