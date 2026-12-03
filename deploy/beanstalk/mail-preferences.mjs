import { createHash, randomUUID } from 'node:crypto';

export const digest = value => createHash('sha256').update(value).digest('hex');

// Serialize each permission chain. A public form can never reverse a withdrawal.
async function leaf(query, email, purpose) {
  await query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [purpose + ':' + email]);
  return (await query(`SELECT communication_preference_event_id AS id, action
    FROM src_course.current_communication_permission WHERE recipient_email=$1 AND purpose=$2`, [email, purpose])).rows[0];
}

export async function recordContactConsent(query, email, inquiry, revision) {
  if (await leaf(query, email, 'inquiry_followup')) return;
  const proof = JSON.stringify({ inquiry, revision, notice: 'SR&C may contact me about this inquiry (required)' });
  const ref = randomUUID();
  const { rows: [actor] } = await query(`SELECT account_id FROM src_course.account
    WHERE auth_subject='system:form-recorder' AND disabled_at IS NOT NULL`);
  const { rows: [doc] } = await query(`INSERT INTO src_course.document(document_ref,title,access_class)
    VALUES($1,'Inquiry contact permission','private') RETURNING document_id`, [ref]);
  const { rows: [version] } = await query(`INSERT INTO src_course.document_version
    (document_id,version_no,object_key,sha256,mime_type,uploaded_by,uploaded_at)
    VALUES($1,1,$2,$3,'text/plain',$4,now()) RETURNING document_version_id`,
    [doc.document_id, 'db/evidence/' + ref, digest(proof), actor.account_id]);
  await query('INSERT INTO src_course.document_text_evidence(document_version_id,excerpt) VALUES($1,$2)',
    [version.document_version_id, proof]);
  await query(`INSERT INTO src_course.communication_preference_event
    (request_ref,recipient_email,purpose,action,occurred_at,received_at,source,evidence_version_id,recorded_by)
    VALUES($1,$2,'inquiry_followup','grant',now(),now(),'intake form',$3,$4)`,
    [randomUUID(), email, version.document_version_id, actor.account_id]);
}

export function registerPreferences(router, { tls, originOk, fail, wrap }, transaction) {
  router.post('/email-preferences/withdraw', tls, wrap(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!originOk(req) || !req.is('application/json')) return fail(res, 403, 'forbidden');
    const { token, purpose } = req.body ?? {};
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token) ||
        !['newsletter','inquiry_followup'].includes(purpose) || Object.keys(req.body).length !== 2)
      return fail(res, 422, 'validation');
    const ok = await transaction(async query => {
      const { rows: [link] } = await query('SELECT recipient_email FROM src_course.mail_preference_link WHERE token_hash=$1', [digest(token)]);
      if (!link) return false;
      const prior = await leaf(query, link.recipient_email, purpose);
      if (prior?.action !== 'withdraw') await query(`INSERT INTO src_course.communication_preference_event
        (request_ref,recipient_email,purpose,action,previous_event_id,occurred_at,received_at,source)
        VALUES($1,$2,$3,'withdraw',$4,clock_timestamp(),clock_timestamp(),'private email link')`,
        [randomUUID(), link.recipient_email, purpose, prior?.id ?? null]);
      return true;
    });
    if (!ok) return fail(res, 404, 'not_found');
    res.json({ data: { ok: true } });
  }));
}
