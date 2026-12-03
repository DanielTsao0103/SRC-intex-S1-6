import { randomUUID } from 'node:crypto';
import { invitationKey } from './inquiry-mail.mjs';

const participants = new Set(['person', 'university', 'business', 'institution']);
const limits = { organization: 200, role: 120, goal: 1000, timing: 160, details: 1000 };

function answers(body) {
  if (!participants.has(body?.participant) ||
      Object.keys(body).some(key => key !== 'participant' && !Object.hasOwn(limits, key))) return null;
  const result = { participant: body.participant };
  for (const [field, limit] of Object.entries(limits)) {
    const value = body[field] ?? '';
    if (typeof value !== 'string' || value.length > limit || value.includes('\0')) return null;
    result[field] = value.trim() || null;
  }
  if (!result.goal || !result.timing) return null;
  if (result.participant === 'person' ? result.organization || result.role : !result.organization || !result.role) return null;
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

export async function partnershipDetail(query, id) {
  const { rows } = await query(`SELECT participant_type AS participant, organization_name AS organization,
    contact_role AS role, goal, timing, details, submitted_at AS "submittedAt"
    FROM src_course.inquiry_partnership WHERE inquiry_id=$1`, [id]);
  return rows[0] ?? null;
}

export function registerPartnership(router, { tls, originOk, fail, wrap, requireStaff }, transaction, mail) {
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
    const value = submit && answers(req.body.answers);
    if (submit && !value) return fail(res, 422, 'validation');
    const data = await transaction(async query => {
      const { rows: [row] } = await query(`
        SELECT i.inquiry_id, i.inquiry_ref, r.inquiry_type_code, r.submitted_organization,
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
        type: row.inquiry_type_code.replace('volunteer_mentor', 'volunteer/mentor') };
      await query(`INSERT INTO src_course.inquiry_partnership
        (inquiry_id,participant_type,organization_name,contact_role,goal,timing,details) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [row.inquiry_id, value.participant, value.organization, value.role, value.goal, value.timing, value.details]);
      await query('UPDATE src_course.inquiry SET row_version=row_version+1 WHERE inquiry_id=$1', [row.inquiry_id]);
      await query(`INSERT INTO src_course.audit_event (event_ref,action,object_type,object_ref,occurred_at,summary)
        VALUES ($1,'partnership_details','inquiry',$2,clock_timestamp(),'Partnership details received')`, [randomUUID(), row.inquiry_ref]);
      return { complete: true, alreadySaved: false };
    });
    if (!data) return fail(res, 404, 'not_found');
    res.json({ data });
  }));
}
