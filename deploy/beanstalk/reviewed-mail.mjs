import { currentInputs } from './ai-intake.mjs';
import { randomBytes } from 'node:crypto';
import { actorId, inquiryEditorScope, inquiryEditorSubject } from './database.mjs';
import { digest } from './mail-preferences.mjs';

const reject = (status = 409) => { throw Object.assign(Error('Mail unavailable'), { mailStatus: status }); };
const subjectFor = (purpose, output) => purpose === 'donor_update' ? 'An update from SR&C' : output.subject;
const validSubject = value => typeof value === 'string' && value.trim() && value.length <= 160 && !/[\x00-\x1f\x7f\u2028\u2029]/.test(value);

function approvedOutput(purpose, saved) {
  let envelope;
  try { envelope = JSON.parse(saved); } catch { return null; }
  const output = envelope?.output;
  if (envelope?.state !== 'ready' || typeof output?.body !== 'string' || !output.body.trim() ||
      output.body.length > 4000 || !validSubject(subjectFor(purpose, output))) return null;
  if (purpose === 'donor_update' && /\p{N}|\[source|https?:/iu.test(output.body)) return null;
  return { subject: subjectFor(purpose, output), body: output.body };
}

// Keep the database's exact JSON snapshot and source suffix for policy checks.
// Replace only the envelope when presenting the reviewed content to the recipient.
export function renderReviewed(row) {
  const output = approvedOutput(row.purpose, row.output_text);
  if (!output || output.subject !== row.subject || !row.message_body?.startsWith(row.output_text)) return null;
  return { subject: output.subject, text: output.body + row.message_body.slice(row.output_text.length) };
}

async function prepare(query, body, user, origin) {
  const { run, subscriber, version } = body;
  if (typeof run !== 'string' || !Number.isInteger(version) || run.length > 120) reject(422);
  const { rows: [row] } = await query(`SELECT a.*,r.submitted_email,q.inquiry_id,q.inquiry_ref,
    q.archived_at,r.contact_consent_at,EXISTS(SELECT 1 FROM src_course.inquiry_revision newer
      WHERE newer.inquiry_id=q.inquiry_id AND newer.version_no>r.version_no) AS stale
    FROM src_course.ai_run a LEFT JOIN src_course.inquiry_revision r USING(inquiry_revision_id)
    LEFT JOIN src_course.inquiry q USING(inquiry_id)
    WHERE a.run_ref=$1 AND a.row_version=$2 AND a.status='approved' AND a.reviewed_by IS NOT NULL
    AND ${inquiryEditorScope('q', '$3')}
    AND (a.purpose='donor_update' OR (a.purpose='reply_draft' AND ${currentInputs}
      AND EXISTS(SELECT FROM src_course.inquiry_revision first WHERE first.inquiry_id=q.inquiry_id
        AND first.version_no=1 AND lower(btrim(first.submitted_email))=lower(btrim(r.submitted_email))))) FOR SHARE OF a`, [run, version, inquiryEditorSubject(user)]);
  if (!row) reject();
  const donor = row.purpose === 'donor_update';
  if (donor && user.role !== 'Admin') reject(403);
  if (donor ? typeof subscriber !== 'string' || !/^\d{1,18}$/.test(subscriber)
    : subscriber !== undefined || !row.inquiry_id || row.archived_at || row.stale || !row.contact_consent_at) reject();
  const content = approvedOutput(row.purpose, row.output_text);
  if (!content) reject();
  const { rows: [permission] } = await query(`SELECT p.recipient_email, p.communication_preference_event_id AS permission_id
    FROM src_course.current_communication_permission p WHERE p.action='grant' AND
    (($1::boolean AND p.purpose='newsletter' AND p.communication_preference_event_id=$2)
      OR (NOT $1 AND p.purpose='inquiry_followup' AND p.recipient_email=lower(btrim($3)))) AND NOT EXISTS
    (SELECT 1 FROM src_course.mail_suppression s WHERE s.recipient_email=p.recipient_email)`,
    [donor, subscriber ?? null, row.submitted_email]);
  if (!permission || !/^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/.test(permission.recipient_email)) reject();
  const recipient = permission.recipient_email;
  let figures = '', links = '';
  if (donor) {
    const { rows } = await query(`SELECT s.figure,s.release_ref,EXISTS(SELECT 1 FROM src_course.donor_update_figures f
      WHERE f.field_revision_id=s.field_revision_id AND f.release_ref=s.release_ref AND f.figure=s.figure) AS cleared
      FROM src_course.ai_public_source s WHERE s.ai_run_id=$1 ORDER BY s.field_revision_id`, [row.ai_run_id]);
    if (!rows.length || rows.some(s => !s.cleared)) reject();
    figures = rows.map(s => '\n' + s.figure + ' [source ' + s.release_ref + ']').join('');
    links = '\n\nSource evidence:\n' + rows.map(s => origin + '/#/impact?source=' + s.release_ref).join('\n');
  }
  const kind = donor ? 'donor_update' : 'approved_reply';
  const key = 'review-v1:' + digest(JSON.stringify([kind, run, version, recipient]));
  const snapshot = row.output_text + figures;
  const text = content.body + figures + links + '\n\nEmail preferences: ' + origin + '/#/email-preferences?token=[private link]';
  const proof = digest(JSON.stringify([key, permission.permission_id, content.subject, text, snapshot]));
  return { row, key, kind, snapshot, preview: { recipient, subject: content.subject, text, proof } };
}

async function enqueue(query, message, user, config) {
  const { row, key, kind, snapshot, preview } = message;
  if (kind === 'approved_reply') {
    // Serialize Send with the optional form and other reviewers. A preview may have gone stale.
    await query('SELECT inquiry_id FROM src_course.inquiry WHERE inquiry_id=$1 FOR UPDATE',[row.inquiry_id]);
    const {rows:[fresh]}=await query(`SELECT ${currentInputs} AS valid,
      EXISTS(SELECT FROM src_course.email_outbox o WHERE o.inquiry_id=q.inquiry_id AND o.kind='approved_reply'
        AND o.status IN ('queued','dispatching','unknown','accepted','delivered','sent','captured')
        AND (o.ai_run_id=a.ai_run_id OR a.run_ref LIKE 'AI-AUTO-%')) AS duplicate
      FROM src_course.ai_run a JOIN src_course.inquiry_revision r USING(inquiry_revision_id)
      JOIN src_course.inquiry q USING(inquiry_id) WHERE a.ai_run_id=$1 AND q.archived_at IS NULL AND ${inquiryEditorScope('q', '$2')}`,
    [row.ai_run_id,inquiryEditorSubject(user)]);
    if(!fresh?.valid) reject();
    if(fresh.duplicate) return {duplicate:true};
  }
  const { rows: [created] } = await query(`INSERT INTO src_course.email_outbox
    (idempotency_key,inquiry_id,ai_run_id,kind,recipient_email,subject,body_snapshot,status,attempt_count,created_at)
    VALUES($1,$2,$3,$4,$5,$6,$7,'queued',0,now()) ON CONFLICT(idempotency_key) DO NOTHING RETURNING email_outbox_id`,
    [key, row.inquiry_id, row.ai_run_id, kind, preview.recipient, preview.subject, snapshot]);
  if (!created) return { duplicate: true };
  const id = created.email_outbox_id;
  const token = randomBytes(32).toString('hex');
  await query('INSERT INTO src_course.mail_preference_link(token_hash,recipient_email) VALUES($1,$2)', [digest(token), preview.recipient]);
  await query('INSERT INTO src_course.reviewed_mail_link(email_outbox_id,preference_token,app_origin) VALUES($1,$2,$3)', [id, token, config.origin]);
  const { rows: [approved] } = await query(`SELECT o.subject,c.message_body FROM src_course.currently_reviewed_mail o
    JOIN src_course.reviewed_mail_content c USING(email_outbox_id) WHERE o.email_outbox_id=$1`, [id]);
  if (!approved || renderReviewed({ ...row, ...approved })?.text !== preview.text.replace(/\[private link\]$/, token)) reject();
  const actor = await actorId(query, user);
  await query(`INSERT INTO src_course.mail_dispatch_event(email_outbox_id,state,reason,actor_account_id)
    VALUES($1,'queued','staff_approved_send',$2)`, [id, actor]);
  return { duplicate: false };
}

export function registerReviewedMail(router, { requireStaff, wrap, fail, tls }, transaction, mail, worker) {
  const read = requireStaff({ roles: ['Admin','Editor'] });
  const write = requireStaff({ roles: ['Admin','Editor'], write: true });
  const handle = fn => wrap(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    try { res.json({ data: await fn(req) }); }
    catch (err) {
      if (err.mailStatus) return fail(res, err.mailStatus, 'mail_unavailable');
      throw err;
    }
  });
  router.get('/mail/workspace', tls, read, handle(req => transaction(async query => {
    const inquiry = req.query.inquiry ?? null;
    if (inquiry === null && req.session.user.role !== 'Admin') reject(403);
    if (inquiry !== null && (typeof inquiry !== 'string' || !inquiry.startsWith('INQ-'))) reject(422);
    const editor = inquiryEditorSubject(req.session.user);
    const { rows: drafts } = await query(`SELECT a.run_ref AS run,a.row_version AS version,a.output_text,a.purpose,a.reviewed_at AS at
      FROM src_course.ai_run a LEFT JOIN src_course.inquiry_revision r USING(inquiry_revision_id)
      LEFT JOIN src_course.inquiry q USING(inquiry_id) WHERE a.status='approved' AND a.reviewed_by IS NOT NULL AND
      (($1::text IS NULL AND a.purpose='donor_update') OR (a.purpose='reply_draft' AND q.inquiry_ref=$1 AND q.archived_at IS NULL AND ${currentInputs} AND ${inquiryEditorScope('q', '$2')}
        AND NOT EXISTS(SELECT FROM src_course.email_outbox sent WHERE sent.ai_run_id=a.ai_run_id AND sent.status<>'suppressed')
        AND NOT EXISTS(SELECT 1 FROM src_course.inquiry_revision n WHERE n.inquiry_id=q.inquiry_id AND n.version_no>r.version_no)))
      ORDER BY a.reviewed_at DESC LIMIT 30`, [inquiry, editor]);
    const subscribers = inquiry ? [] : (await query(`SELECT communication_preference_event_id AS id,recipient_email AS email
      FROM src_course.current_communication_permission p WHERE action='grant' AND purpose='newsletter'
      AND NOT EXISTS(SELECT 1 FROM src_course.mail_suppression s WHERE s.recipient_email=p.recipient_email)
      ORDER BY recipient_email`)).rows;
    const { rows: history } = await query(`SELECT o.email_outbox_id AS id,o.kind,o.status,o.subject,o.created_at AS at,
      o.recipient_email AS recipient,o.dispatch_version AS version,o.attempt_count AS attempts,
      COALESCE((SELECT json_agg(json_build_object('state',e.state,'reason',e.reason,'at',e.occurred_at,'number',a.number,
        'providerId',a.provider_message_id) ORDER BY e.event_id DESC) FROM src_course.mail_dispatch_event e
        LEFT JOIN src_course.mail_attempt a ON a.attempt_ref=e.attempt_ref WHERE e.email_outbox_id=o.email_outbox_id),'[]') AS events
      FROM src_course.email_outbox o LEFT JOIN src_course.inquiry i USING(inquiry_id)
      WHERE ($1::text IS NULL OR i.inquiry_ref=$1) AND ${inquiryEditorScope('i', '$2')}
      ORDER BY o.email_outbox_id DESC LIMIT 50`, [inquiry, editor]);
    return { mode: mail?.mode ?? 'off', history, subscribers,
      drafts: drafts.flatMap(({ run, version, output_text, purpose, at }) => {
        const output = approvedOutput(purpose, output_text);
        return output ? [{ run, version, at, subject: output.subject }] : [];
      }) };
  })));
  for (const action of ['preview','queue']) {
    router.post('/mail/' + action, tls, write, handle(async req => {
      const body = req.body;
      if (!body || Object.keys(body).some(k => !['run','version','subscriber','proof'].includes(k))) reject(422);
      const result = await transaction(async query => {
        const message = await prepare(query, body, req.session.user, mail?.origin ?? req.get('origin'));
        if (action === 'preview') return message.preview;
        if (!mail || body.proof !== message.preview.proof) reject();
        return enqueue(query, message, req.session.user, mail);
      });
      if (action === 'queue' && !result.duplicate) worker.wake();
      return result;
    }));
  }
  router.post('/mail/retry', tls, requireStaff({ roles: ['Admin'], write: true }), handle(async req => {
    const { id, version } = req.body ?? {};
    if (!mail || typeof id !== 'string' || !/^\d{1,18}$/.test(id) || !Number.isInteger(version)) reject(422);
    await transaction(async query => {
      const actor = await actorId(query, req.session.user);
      const { rowCount } = await query(`UPDATE src_course.email_outbox o SET status='queued',dispatch_version=dispatch_version+1
        WHERE o.email_outbox_id=$1 AND dispatch_version=$2 AND status='failed' AND attempt_count=3
        AND EXISTS(SELECT 1 FROM src_course.mail_dispatch_event e WHERE e.attempt_ref=o.current_attempt AND e.reason='throttled')
        AND EXISTS(SELECT 1 FROM src_course.mail_policy p WHERE p.email_outbox_id=o.email_outbox_id)`, [id, version]);
      if (!rowCount) reject();
      await query(`INSERT INTO src_course.mail_dispatch_event(email_outbox_id,state,reason,actor_account_id)
        VALUES($1,'queued','staff_retry',$2)`, [id, actor]);
    });
    worker.wake();
    return { ok: true };
  }));
}
