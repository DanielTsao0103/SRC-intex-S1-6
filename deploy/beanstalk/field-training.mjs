import { createHash, randomUUID } from 'node:crypto';

// The receipt is the operator's explicit, immutable choice of two staff and one private target.
// Only synthetic identities created by this transaction can be used in this workspace.
export const projectRef = 'field-training:v1';
const project = 'Field training only · Education';
const id = value => typeof value === 'string' && /^[1-9][0-9]{0,17}$/.test(value);

export async function readPair(query) {
  const { rows: [row] } = await query(
    "SELECT result FROM src_course.request_receipt WHERE scope='field-training' AND request_key='v1'");
  return row?.result;
}

export function setupStatus(enabled, pair) {
  return pair ? { enabled, configured: true, recorderId: pair.recorderId, reviewerId: pair.reviewerId, project }
    : { enabled, configured: false };
}

export async function enroll(query, input, adminId, problem) {
  const { recorderId, reviewerId } = input ?? {};
  if (!id(recorderId) || !id(reviewerId) || recorderId === reviewerId || Object.keys(input).length !== 2)
    problem(422, 'invalid_training_pair');
  await query('SET LOCAL search_path=pg_catalog,src_course');
  await query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [projectRef]);
  const previous = await readPair(query);
  if (previous) {
    if (previous.recorderId !== recorderId || previous.reviewerId !== reviewerId) problem(409, 'training_already_configured');
    return previous;
  }
  const { rowCount } = await query(`SELECT id FROM staff_auth.staff_account
    WHERE id = ANY($1::bigint[]) AND active AND role='Editor' AND lower(username) LIKE 'training.%' FOR SHARE`,
  [[recorderId, reviewerId]]);
  if (rowCount !== 2) problem(422, 'invalid_training_pair');

  async function bind(staffId, position) {
    const subject = projectRef + ':' + staffId;
    const { rows: [account] } = await query(`WITH person AS (
        INSERT INTO src_course.person(person_ref,full_name,created_at) VALUES ($1,$2,now()) RETURNING person_id)
      INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at)
      SELECT person_id,$1,$3,now() FROM person RETURNING account_id::text AS id`,
    [subject, 'Training ' + position, 'field-training-' + staffId + '@example.invalid']);
    await query("INSERT INTO src_course.account_access_role(account_id,role_code,granted_at) VALUES($1,'editor',now())", [account.id]);
    return account.id;
  }
  const recorder = await bind(recorderId, 'recorder');
  const reviewer = await bind(reviewerId, 'reviewer');
  const { rows: [target] } = await query(`INSERT INTO src_course.project(project_ref,name,description,status)
    VALUES($1,$2,'Private staff practice. Fictional coordinates and outcomes. Exclude from public reporting.','planned')
    RETURNING project_id::text AS id`, [projectRef, project]);
  await query("INSERT INTO src_course.project_pillar(project_id,pillar_code) VALUES($1,'EDU')", [target.id]);
  const pair = { recorderId, reviewerId, recorder, reviewer, projectId: target.id, adminId };
  const fingerprint = createHash('sha256').update(JSON.stringify([recorderId, reviewerId])).digest('hex');
  await query(`INSERT INTO src_course.request_receipt(scope,request_key,fingerprint,result)
    VALUES('field-training','v1',$1,$2)`, [fingerprint, pair]);
  await query(`INSERT INTO src_course.audit_event(event_ref,action,object_type,object_ref,occurred_at,summary)
    VALUES($1,'field.training.enroll','project',$2,now(),$3)`,
  [randomUUID(), projectRef, 'Enrolled two training staff by staff administrator ' + adminId]);
  return pair;
}

export async function trainingAccess(query, staff, problem, write) {
  const pair = await readPair(query);
  const role = pair?.recorderId === staff.id ? 'recorder' : pair?.reviewerId === staff.id ? 'reviewer' : null;
  if (!role || staff.role !== 'Editor') problem(409, 'field_identity_unlinked');
  const { rows: [target] } = await query(`SELECT 'project' AS kind, p.project_id::text AS id, p.name, m.pillar_code AS pillar
    FROM src_course.project p JOIN src_course.project_pillar m USING(project_id)
    JOIN src_course.account a ON a.account_id=$3 AND a.auth_subject=$4
    WHERE p.project_ref=$1 AND p.project_id=$2 AND p.archived_at IS NULL AND m.pillar_code='EDU'
    ${write ? 'FOR SHARE OF p,m,a' : ''}`,
  [projectRef, pair.projectId, pair[role], projectRef + ':' + staff.id]);
  if (!target) problem(409, 'field_identity_unlinked');
  return { role, target, map: { [staff.id]: pair[role] } };
}
