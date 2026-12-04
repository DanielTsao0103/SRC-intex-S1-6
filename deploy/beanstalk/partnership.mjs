import { existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { invitationKey } from './inquiry-mail.mjs';

// Use the same questions in the packaged server and the public form.
export const { partnershipProfile, isInquiryEmail, giftFields, giftError, giftGoal, giftTiming } = await import(existsSync(new URL('./partnershipFields.ts', import.meta.url))
  ? './partnershipFields.ts' : '../../prototype/src/data/partnershipFields.ts');
const participants = new Set(['person', 'university', 'business', 'institution']);
const limits = { organization: 200, role: 120, goal: 1000, timing: 160, details: 1000 };
const topic = row => row.inquiry_type_code.replace('volunteer_mentor', 'volunteer/mentor');

function answers(body, row) {
  if (!participants.has(body?.participant)) return null;
  const reuse = body.useOriginal ?? false;
  if (typeof reuse !== 'boolean' || (reuse && (!row.submitted_organization || body.participant === 'person'))) return null;
  const result = { participant: body.participant, reuse, responses: [] };
  const report = body.reportGift === true;
  if (Object.hasOwn(body, 'reportGift') && !report) return null;
  const questions = partnershipProfile(topic(row), body.participant).questions;
  const gift = report ? giftFields(body) : [];
  const fields = report ? questions.filter(field => field.code === 'nextStep') : questions;
  const allowed = new Set(['participant', 'useOriginal', ...(report ? ['reportGift', ...gift.map(f => f.code)] : []), ...Object.keys(limits), ...fields.map(f => f.code)]);
  if (Object.keys(body).some(key => !allowed.has(key))) return null;
  for (const [field, limit] of Object.entries(limits)) {
    const value = body[field] ?? '';
    if (typeof value !== 'string' || value.length > limit || value.includes('\0')) return null;
    result[field] = value.trim() || null;
  }
  if (report) {
    // The submitter explicitly selected a prior gift. Never infer it from the message.
    if (result.goal || result.timing || result.details) return null;
    result.goal = giftGoal;
    result.timing = giftTiming;
    for (const field of gift) {
      if (giftError(field, body)) return null;
      const answer = body[field.code]?.trim();
      if (answer) result.responses.push({ code: field.code, label: field.label, answer });
    }
  }
  if (!result.goal || !result.timing) return null;
  if (reuse || result.participant === 'person') {
    if (result.organization || result.role) return null;
  } else if (!result.organization || !result.role) return null;
  for (const field of fields) {
    const raw = body[field.code] ?? '';
    if (typeof raw !== 'string' || raw.includes('\0') || raw.length > field.limit) return null;
    const value = raw.trim();
    if (!value) continue;
    if (field.options && !field.options.includes(value)) return null;
    result.responses.push({ code: field.code, label: field.label, answer: value });
  }
  return result;
}

// Only choose from fixed form variants. The sender always has the final say.
function suggestedParticipant(row) {
  if (!row.submitted_organization) return 'person';
  if (['university', 'business'].includes(row.inquiry_type_code)) return row.inquiry_type_code;
  if (/\b(university|college)\b/i.test(row.submitted_organization)) return 'university';
  try {
    const triage = JSON.parse(row.triage)?.output;
    if (triage?.potentialSpam === false) {
      if (['university', 'business', 'institution'].includes(triage.participantType)) return triage.participantType;
      if (!triage.participantType && ['university', 'business'].includes(triage.inquiryType)) return triage.inquiryType;
    }
  } catch { /* Older triage drafts can contain plain text. */ }
  return 'institution';
}

export async function partnershipDetail(query, id, includeGift = false) {
  const { rows } = await query(`SELECT participant_type AS participant, organization_name AS organization,
    contact_role AS role, goal, timing, details, submitted_at AS "submittedAt",
    CASE WHEN p.use_original_organization THEN (SELECT submitted_organization FROM src_course.inquiry_revision
      WHERE inquiry_id=p.inquiry_id AND version_no=1) END AS "originalAffiliation",
    COALESCE((SELECT json_agg(json_build_object('label',a.question_label,'answer',a.answer) ORDER BY a.question_code)
      FROM src_course.inquiry_partnership_answer a WHERE a.inquiry_id=p.inquiry_id AND a.question_code NOT LIKE 'gift%'),'[]') AS responses,
    EXISTS(SELECT FROM src_course.inquiry_partnership_answer a WHERE a.inquiry_id=p.inquiry_id AND a.question_code='giftRequest') AS "reportedGift",
    CASE WHEN $2 THEN (SELECT jsonb_object_agg(question_code,answer)
      FROM src_course.inquiry_partnership_answer a WHERE a.inquiry_id=p.inquiry_id AND a.question_code LIKE 'gift%') END AS gift
    FROM src_course.inquiry_partnership p WHERE p.inquiry_id=$1`, [id, includeGift]);
  return rows[0] ?? null;
}

export function registerPartnership(router, { tls, originOk, fail, wrap, requireStaff }, transaction, mail, { onAccepted, onCreated } = {}) {
  router.get('/inquiry-mail', tls, requireStaff(), (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ data: { mode: mail?.mode ?? 'off' } });
  });

  // The private token travels only in a fragment and POST body, never in web server access URLs.
  router.post('/inquiry-partnership', tls, wrap(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!originOk(req) || !req.is('application/json')) return fail(res, 403, 'forbidden');
    const token = req.body?.token;
    if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) return fail(res, 404, 'not_found');
    const submit = Object.hasOwn(req.body, 'answers');
    const data = await transaction(async query => {
      const { rows: [row] } = await query(`
        SELECT i.inquiry_id, i.inquiry_ref, r.inquiry_type_code, r.submitted_organization, r.giving_range,
          (SELECT a.output_text FROM src_course.ai_run a WHERE a.inquiry_revision_id=r.inquiry_revision_id
           AND a.purpose='triage' AND a.status IN ('draft','approved') AND a.provider<>'manual'
           ORDER BY a.created_at DESC LIMIT 1) AS triage
        FROM src_course.email_outbox o JOIN src_course.inquiry i USING (inquiry_id)
        JOIN src_course.inquiry_revision r ON r.inquiry_id=i.inquiry_id AND r.version_no=1
        WHERE o.idempotency_key=$1 AND o.kind='acknowledgment' AND i.archived_at IS NULL
          AND o.status IN ('accepted','delivered','unknown','dispatching','captured')
          AND o.created_at > now()-interval '7 days' AND r.contact_consent_at IS NOT NULL
          AND r.submitted_email=o.recipient_email
          AND NOT EXISTS (SELECT FROM src_course.current_communication_permission p
            WHERE p.recipient_email=o.recipient_email AND p.purpose='inquiry_followup' AND p.action='withdraw')
        FOR UPDATE OF i`, [invitationKey(token)]);
      if (!row) return null;
      // A second request after a lost success response can only read the completion state.
      if (await partnershipDetail(query, row.inquiry_id)) return { complete: true, alreadySaved: true };
      if (!submit) return { complete: false, participant: suggestedParticipant(row),
        type: topic(row), canReuse: Boolean(row.submitted_organization),
        ...(row.giving_range === 'receipt' ? { reportGift: true } : {}) };
      const value = answers(req.body.answers, row);
      if (!value) return { invalid: true };
      await query(`INSERT INTO src_course.inquiry_partnership
        (inquiry_id,participant_type,organization_name,contact_role,goal,timing,details,use_original_organization)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [row.inquiry_id, value.participant, value.organization, value.role, value.goal, value.timing, value.details, value.reuse]);
      if (value.responses.length) await query(`INSERT INTO src_course.inquiry_partnership_answer
        (inquiry_id,question_code,question_label,answer)
        SELECT $1,code,label,answer FROM jsonb_to_recordset($2::jsonb) AS x(code text,label text,answer text)`,
        [row.inquiry_id, JSON.stringify(value.responses)]);
      await query('UPDATE src_course.inquiry SET row_version=row_version+1 WHERE inquiry_id=$1', [row.inquiry_id]);
      await query(`INSERT INTO src_course.audit_event (event_ref,action,object_type,object_ref,occurred_at,summary)
        VALUES ($1,'partnership_details','inquiry',$2,clock_timestamp(),'Partnership details received')`, [randomUUID(), row.inquiry_ref]);
      if (onAccepted) {
        const {rows:[revision]} = await query(`SELECT inquiry_revision_id FROM src_course.inquiry_revision
          WHERE inquiry_id=$1 ORDER BY version_no DESC LIMIT 1`,[row.inquiry_id]);
        await onAccepted(query,{inquiryRef:row.inquiry_ref,inquiryRevisionId:revision.inquiry_revision_id,withDetails:true});
      }
      return { complete: true, alreadySaved: false };
    });
    if (!data) return fail(res, 404, 'not_found');
    if (data.invalid) return fail(res, 422, 'validation');
    res.json({ data });
    if (data.complete && !data.alreadySaved && onCreated) void Promise.resolve().then(() => onCreated()).catch(() => console.warn(JSON.stringify({ event: 'partnership_triage_deferred' })));
  }));
}
