import { registerFieldSecurity } from './fieldSecurity.mjs';
import { registerFieldWorkflow } from './fieldWorkflow.mjs';
import { createHash, randomUUID } from 'node:crypto';
import { actorId } from './database.mjs';
import { enroll, projectRef, readPair, setupStatus, trainingAccess } from './field-training.mjs';

export class FieldError extends Error {
  constructor(status, code, details = {}) { super(code); Object.assign(this, { status, code, details }); }
}
const problem = (status, code, details) => { throw new FieldError(status, code, details); };
const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const id = value => typeof value === 'string' && /^[1-9][0-9]{0,17}$/.test(value);
const exactKeys = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => keys.includes(key));
export function validateVisit(value) {
  if (!exactKeys(value, ['clientId','operationId','baseRevisionId','targetKind','targetId','pillar','date','capturedAt','latitude','longitude','minutes','note']) ||
      !uuid(value.clientId) || !uuid(value.operationId) || !(value.baseRevisionId === null || id(value.baseRevisionId)) ||
      !['project','business'].includes(value.targetKind) || !id(value.targetId) || !['EDU','BASIC','JOB'].includes(value.pillar) ||
      typeof value.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.date) || !Number.isFinite(Date.parse(value.date)) || new Date(value.date).toISOString().slice(0,10) !== value.date ||
      typeof value.capturedAt !== 'string' || !Number.isFinite(Date.parse(value.capturedAt)) || new Date(value.capturedAt).toISOString()!==value.capturedAt ||
      typeof value.latitude !== 'number' || !Number.isFinite(value.latitude) || Math.abs(value.latitude)>90 ||
      typeof value.longitude !== 'number' || !Number.isFinite(value.longitude) || Math.abs(value.longitude)>180 ||
      !(value.minutes === null || (Number.isInteger(value.minutes) && value.minutes>=0 && value.minutes<=1440)) ||
      typeof value.note !== 'string' || value.note.length>1500) problem(422, 'invalid_visit');
  // Canonical allowlisted payload: client-supplied recorder, state, media or metrics are never accepted.
  return Object.fromEntries(['clientId','operationId','baseRevisionId','targetKind','targetId','pillar','date','capturedAt','latitude','longitude','minutes','note'].map(key=>[key,value[key]]));
}
async function actor(query, staff, accountMap, write = false) {
  // Operator-owned configuration explicitly maps the two identity namespaces. Never infer matching IDs/names.
  const linkedId=accountMap[staff.id];
  if (!id(linkedId)) problem(409,'field_identity_unlinked');
  const { rows: [row] } = await query(`SELECT a.account_id::text AS id, a.field_only,
    EXISTS(SELECT 1 FROM src_course.account_access_role r WHERE r.account_id=a.account_id AND r.role_code=lower($2)) AS allowed
    FROM src_course.account a WHERE a.account_id=$1 AND a.disabled_at IS NULL${write ? ' FOR SHARE OF a' : ''}`,
    [linkedId, staff.role]);
  if (!row) problem(409,'field_identity_unlinked');
  if (!row.allowed || row.field_only || !['Admin','Editor'].includes(staff.role)) problem(403,'forbidden');
  return row.id;
}
async function audit(query, who, action, ref) {
  await query(`INSERT INTO src_course.audit_event(event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary)
    VALUES($1,$2,$3,'field_revision',$4,clock_timestamp(),$3)`, [randomUUID(),who,action,ref]);
}
async function targetExists(query, body, practice) {
  const sql = body.targetKind==='project'
    ? `SELECT 1 FROM src_course.project p JOIN src_course.project_pillar m USING(project_id) WHERE p.project_id=$1 AND m.pillar_code=$2 AND p.archived_at IS NULL AND (p.project_ref=$3)=$4 FOR SHARE OF p,m`
    : `SELECT 1 FROM src_course.business p JOIN src_course.business_pillar m USING(business_id) WHERE p.business_id=$1 AND m.pillar_code=$2 AND p.archived_at IS NULL FOR SHARE OF p,m`;
  const values = [body.targetId, body.pillar];
  if (body.targetKind === 'project') values.push(projectRef, practice);
  if (!(await query(sql,values)).rowCount) problem(422,'invalid_target');
}
function readAccountMap() {
  try {
    const value=JSON.parse(process.env.FIELD_STAFF_ACCOUNT_MAP??'{}');
    if (!value || Array.isArray(value) || typeof value!=='object' || !Object.entries(value).every(([key,item])=>id(key)&&id(item)) || new Set(Object.values(value)).size!==Object.keys(value).length) return {};
    return value;
  } catch { return {}; }
}
export function registerField(router, { requireStaff, fail }, database, { enabled = process.env.FIELD_CONNECTION_ENABLED === 'true', accountMap = readAccountMap(),
  trainingEnabled = process.env.FIELD_TRAINING_ENABLED === 'true', security = {} } = {}) {
  // Staff authentication already verifies the employee and their current role.
  // Keep explicit historical mappings, but new employees use their stable audit
  // identity instead of needing a second operator-managed field-account list.
  const fieldActor=async(query,staff,map,write=false,verifiedStaff=false)=>{
    if (!verifiedStaff) return actor(query,staff,map,write);
    if (!id(staff.id)||!['Admin','Editor'].includes(staff.role)) problem(403,'forbidden');
    if(Object.hasOwn(map,staff.id)){
      const {rows:[mapped]}=await query('SELECT auth_subject FROM src_course.account WHERE account_id=$1',[map[staff.id]]);
      // Preserve commissioned legacy identities. A missing target or the exact
      // staff audit alias uses the shared staff lifecycle below.
      if(mapped&&mapped.auth_subject!==`staff_auth:${staff.id}`)return actor(query,staff,map,write);
    }
    const resolve=async q=>{
      const linked=await actorId(q,staff);
      const {rows:[row]}=await q(`SELECT a.account_id::text AS id,a.disabled_at,a.field_only,
        EXISTS(SELECT 1 FROM src_course.account_access_role r WHERE r.account_id=a.account_id) AS has_roles,
        EXISTS(SELECT 1 FROM src_course.audit_event e WHERE e.actor_account_id=a.account_id AND e.action='field.staff.connected') AS was_connected
        FROM src_course.account a WHERE a.account_id=$1 FOR UPDATE`,[linked]);
      if (!row||row.field_only||(row.disabled_at&&(row.has_roles||row.was_connected))) problem(403,'forbidden');
      const initialized=!row.has_roles&&!row.was_connected;
      // actorId creates an inactive, roleless audit identity. Activate that exact
      // identity once; never reactivate a previously disabled operational account.
      if(row.disabled_at)await q('UPDATE src_course.account SET disabled_at=NULL WHERE account_id=$1',[linked]);
      await q("DELETE FROM src_course.account_access_role WHERE account_id=$1 AND role_code IN ('admin','editor','viewer') AND role_code<>$2",[linked,staff.role.toLowerCase()]);
      await q(`INSERT INTO src_course.account_access_role(account_id,role_code,granted_at)
        VALUES($1,$2,clock_timestamp()) ON CONFLICT DO NOTHING`,[linked,staff.role.toLowerCase()]);
      if(initialized)await q(`INSERT INTO src_course.audit_event(event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary)
        VALUES($1,$2::bigint,'field.staff.connected','account',$2::text,clock_timestamp(),'Connected verified staff identity to field workflow')`,[randomUUID(),linked]);
      return row.id;
    };
    return query===database.query?database.transaction(resolve):resolve(query);
  };
  // General operator mapping takes precedence. Never mix a training visit into the operational inbox.
  const practice = !enabled && trainingEnabled;
  const prefix = practice ? 'field-training:' : 'field-web:';
  async function access(query, staff, write = false, verifiedStaff = false) {
    const training = practice ? await trainingAccess(query, staff, problem, write) : null;
    const who = await (training?actor:fieldActor)(query, staff, training?.map ?? accountMap, write, verifiedStaff);
    return { who, training };
  }
  const baseGate = requireStaff({roles:['Admin','Editor']});
  const baseWriteGate = requireStaff({roles:['Admin','Editor'],write:true});

  const handle = fn => async(req,res) => {
    if (!enabled && !practice) return fail(res,503,'field_connection_disabled');
    if (req.method!=='GET' && req.get('x-field-staff-id')!==req.session.user.id) return fail(res,409,'field_account_changed');
    try { await fn(req,res); }
    catch(error) {
      if (error instanceof FieldError) return fail(res,error.status,error.code,error.details);
      if (['23503','23514','22003','22007','22008'].includes(error?.code)) return fail(res,422,'database_validation');
      if (error?.code==='23505') return fail(res,409,'conflict');
      return fail(res,503,'unavailable');
    }
  };
  router.get('/field-training', requireStaff({roles:['Admin']}), async (_req, res) => {
    try {
      const pair = practice ? await readPair(database.query) : null;
      res.set('Cache-Control','no-store').json(setupStatus(practice, pair));
    } catch { fail(res,503,'unavailable'); }
  });
  router.post('/field-training', requireStaff({roles:['Admin'],write:true}), handle(async (req,res) => {
    if (!practice) return fail(res,409,'field_connection_disabled');
    const pair = await database.transaction(query => enroll(query, req.body, req.session.user.id, problem));
    res.json(setupStatus(true, pair));
  }));
  const protection=registerFieldSecurity(router,{requireStaff,fail},database,{actor:fieldActor,accountMap,enabled,handle,...security});
  const operationalGate=[baseGate,protection.requireVerified],operationalWriteGate=[baseWriteGate,protection.requireVerified];
  const gate=practice?[baseGate]:operationalGate,writeGate=practice?[baseWriteGate]:operationalWriteGate;
  router.get('/field/bootstrap', gate, handle(async(req,res)=> {
    const { who: actorId, training } = await access(database.query,req.session.user,false,req.session.mfaVerified===true);
    if (training) return res.json({ actorId, staffId:req.session.user.id, trainingRole:training.role,
      targets:[training.target], supportedTypes:['visit'], mediaSupported:false });
    const {rows:targets}=await database.query(`SELECT 'project' AS kind,p.project_id::text AS id,p.name,m.pillar_code AS pillar
      FROM src_course.project p JOIN src_course.project_pillar m USING(project_id) WHERE p.archived_at IS NULL AND p.project_ref<>$1
      UNION ALL SELECT 'business',b.business_id::text,b.name,m.pillar_code FROM src_course.business b JOIN src_course.business_pillar m USING(business_id)
      WHERE b.archived_at IS NULL ORDER BY name,pillar LIMIT 1000`, [projectRef]);
    res.json({actorId,staffId:req.session.user.id,targets,supportedTypes:['visit'],mediaSupported:false});
  }));
  router.post('/field-entries/sync', writeGate, handle(async(req,res)=> {
    const body=validateVisit(req.body);
    const fingerprint=createHash('sha256').update(JSON.stringify(body)).digest('hex');
    const result=await database.transaction(async query=> {
      await query('SET LOCAL search_path=src_course,pg_catalog');
      const { who, training } = await access(query,req.session.user,true,req.session.mfaVerified===true);
      if (training && (training.role !== 'recorder' || body.targetKind !== 'project' || body.targetId !== training.target.id ||
          body.pillar !== 'EDU' || body.latitude !== 0 || body.longitude !== 0 || !body.note.startsWith('[Training] ')))
        problem(422,'invalid_training_visit');
      if (!training && body.note.startsWith('[Training] ')) problem(422,'invalid_target');
      await query(`SELECT pg_advisory_xact_lock(hashtextextended($1,0))`,['field-client:'+body.clientId]);
      const scope='field-visit:'+who;
      const {rows:[prior]}=await query(`SELECT fingerprint,result FROM src_course.request_receipt WHERE scope=$1 AND request_key=$2`,[scope,body.operationId]);
      if (prior) { if(prior.fingerprint!==fingerprint) problem(409,'operation_reused'); return prior.result; }
      await targetExists(query,body,practice);
      let {rows:[entry]}=await query(`SELECT field_entry_id::text AS id,recorded_by::text AS owner,project_id::text,business_id::text,pillar_code,entry_type,entry_ref
        FROM src_course.field_entry WHERE client_uuid=$1 FOR UPDATE`,[body.clientId]);
      if (entry && (entry.owner!==who || entry.entry_ref!==prefix + body.clientId)) problem(403,'forbidden');
      if (entry && (entry.entry_type!=='visit' || entry.pillar_code!==body.pillar ||
        entry.project_id!==(body.targetKind==='project'?body.targetId:null) || entry.business_id!==(body.targetKind==='business'?body.targetId:null))) problem(409,'entry_identity_changed');
      const {rows:[latest]}=entry ? await query(`SELECT field_revision_id::text AS id,version_no FROM src_course.field_revision WHERE field_entry_id=$1 ORDER BY version_no DESC LIMIT 1`,[entry.id]) : {rows:[]};
      if ((latest?.id??null)!==body.baseRevisionId) problem(409,'revision_conflict',{latestRevisionId:latest?.id??null});
      if (!entry) {
        const result=await query(`INSERT INTO src_course.field_entry(client_uuid,entry_ref,entry_type,project_id,business_id,pillar_code,recorded_by,captured_at,synced_at)
          VALUES($1,$2,'visit',$3,$4,$5,$6,$7,clock_timestamp()) RETURNING field_entry_id::text AS id`,
          [body.clientId,prefix + body.clientId,body.targetKind==='project'?body.targetId:null,body.targetKind==='business'?body.targetId:null,body.pillar,who,body.capturedAt]);
        entry=result.rows[0];
      }
      const {rows:[revision]}=await query(`INSERT INTO src_course.field_revision(field_entry_id,version_no,base_revision_id,client_operation_uuid,occurred_on,latitude,longitude,location_status,note,created_by,created_at)
        VALUES($1,$2,$3,$4,$5,$6,$7,'captured',$8,$9,clock_timestamp()) RETURNING field_revision_id::text AS id`,
        [entry.id,(latest?.version_no??0)+1,body.baseRevisionId,body.operationId,body.date,body.latitude,body.longitude,body.note,who]);
      if(body.minutes!==null) await query(`INSERT INTO src_course.field_visit_duration(field_revision_id,minutes) VALUES($1,$2)`,[revision.id,body.minutes]);
      await audit(query,who,'field.visit.submitted',revision.id);
      const receipt={clientId:body.clientId,operationId:body.operationId,entryId:entry.id,revisionId:revision.id,version:(latest?.version_no??0)+1,reviewStatus:'pending'};
      await query(`INSERT INTO src_course.request_receipt(scope,request_key,fingerprint,result) VALUES($1,$2,$3,$4::jsonb)`,[scope,body.operationId,fingerprint,JSON.stringify(receipt)]);
      return receipt;
    });
    res.json(result);
  }));
  // The dashboard counts the same latest revisions that the reviewer can page through.
  const pageSize = 100;
  const visitRows = `
      FROM src_course.field_entry e JOIN LATERAL(SELECT * FROM src_course.field_revision v WHERE v.field_entry_id=e.field_entry_id ORDER BY version_no DESC LIMIT 1)r ON true
      JOIN src_course.account a ON a.account_id=e.recorded_by JOIN src_course.person p ON p.person_id=a.person_id
      LEFT JOIN src_course.project pr USING(project_id) LEFT JOIN src_course.business b USING(business_id)
      LEFT JOIN src_course.field_visit_duration d USING(field_revision_id) LEFT JOIN src_course.field_review q USING(field_revision_id)
      WHERE e.entry_ref LIKE $1 AND e.entry_type='visit' AND ($2::bigint IS NULL OR e.project_id=$2)
        AND (NOT $3::boolean OR q.field_revision_id IS NULL)`;
  const visitParams = (training, pendingOnly) => [prefix + '%', training?.target.id ?? null, pendingOnly];
  router.get('/field-entries/summary', gate, handle(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    let training;
    try {
      ({ training } = await access(database.query,req.session.user,false,req.session.mfaVerified===true));
    } catch (error) {
      // Unlinked staff can still use their overview without reading any visit data.
      if (error instanceof FieldError && error.code === 'field_identity_unlinked') return res.json({ state: 'unlinked' });
      throw error;
    }
    const { rows: [row] } = await database.query(`SELECT count(*)::int AS pending ${visitRows}`, visitParams(training, true));
    const {rows:[full]}=training?{rows:[{pending:0}]}:await database.query("SELECT count(*)::int AS pending FROM src_course.field_entry e JOIN LATERAL(SELECT * FROM src_course.field_revision r WHERE r.field_entry_id=e.field_entry_id ORDER BY version_no DESC LIMIT 1)r ON true LEFT JOIN src_course.field_review q USING(field_revision_id) WHERE e.entry_ref LIKE 'field-v2:%' AND q.field_revision_id IS NULL AND EXISTS(SELECT 1 FROM src_course.request_receipt p WHERE p.scope='field-delivered' AND p.request_key=r.field_revision_id::text)");
    res.json({ state: 'ready', pending: row.pending+full.pending, training: Boolean(training) });
  }));
  router.get('/field-entries',gate,handle(async(req,res)=> {
    res.set('Cache-Control', 'no-store');
    const { who: actorId, training } = await access(database.query,req.session.user,false,req.session.mfaVerified===true);
    const { before = null } = req.query;
    if (before !== null && !id(before)) problem(422, 'invalid_cursor');
    const pendingOnly = req.query.status === 'pending';
    if (req.query.status !== undefined && !pendingOnly) problem(422,'invalid_status');
    // Anchor to the original revision's exact database timestamp, even if a review
    // or a correction removed that revision from the pending list between requests.
    const {rows:entries}=await database.query(`SELECT e.field_entry_id::text AS "entryId",r.field_revision_id::text AS "revisionId",e.client_uuid AS "clientId",r.version_no AS version,
      r.occurred_on::text AS date,r.latitude::text,r.longitude::text,r.note,p.full_name AS recorder,e.recorded_by::text AS "recorderId",
      coalesce(pr.name,b.name) AS target,e.pillar_code AS pillar,d.minutes,coalesce(q.decision,'pending') AS "reviewStatus",q.reason,
      EXISTS(SELECT 1 FROM src_course.field_media m WHERE m.field_revision_id=r.field_revision_id) OR
      EXISTS(SELECT 1 FROM src_course.field_consent c WHERE c.field_revision_id=r.field_revision_id) AS "hasProtectedAttachments"
      ${visitRows}
        AND ($4::bigint IS NULL OR (r.created_at, r.field_revision_id) < (
          SELECT created_at, field_revision_id FROM src_course.field_revision WHERE field_revision_id=$4))
      ORDER BY r.created_at DESC, r.field_revision_id DESC LIMIT $5`,
      [...visitParams(training, pendingOnly), before, pageSize + 1]);
    // Review needs the identity but not the recorder's full project directory.
    res.json({
      staffId: req.session.user.id, actorId, trainingRole: training?.role,
      entries: entries.slice(0, pageSize),
      nextBefore: entries.length > pageSize ? entries[pageSize - 1].revisionId : null,
    });
  }));
  router.post('/field-entries/:id/review',writeGate,handle(async(req,res)=> {
    const body=req.body;
    if(!id(req.params.id)||!exactKeys(body,['revisionId','decision','reason'])||!id(body.revisionId)||!['approved','rejected'].includes(body.decision)||typeof body.reason!=='string'||!body.reason.trim()||body.reason.length>700) problem(422,'invalid_review');
    const result=await database.transaction(async query=> {
      await query('SET LOCAL search_path=src_course,pg_catalog');
      const { who, training } = await access(query,req.session.user,true,req.session.mfaVerified===true);
      if (training && training.role !== 'reviewer') problem(403,'independent_review_required');
      const {rows:[entry]}=await query(`SELECT recorded_by::text AS owner FROM src_course.field_entry
        WHERE field_entry_id=$1 AND entry_type='visit' AND entry_ref LIKE $2
          AND ($3::bigint IS NULL OR project_id=$3) FOR UPDATE`,[req.params.id,prefix+'%',training?.target.id ?? null]);
      if(!entry) problem(404,'not_found');
      if(entry.owner===who) problem(403,'independent_review_required');
      const {rows:[revision]}=await query(`SELECT field_revision_id::text AS id FROM src_course.field_revision WHERE field_entry_id=$1 ORDER BY version_no DESC LIMIT 1`,[req.params.id]);
      if(revision?.id!==body.revisionId) problem(409,'revision_conflict');
      const {rows:[existing]}=await query(`SELECT decision,reason,reviewed_by::text AS actor FROM src_course.field_review WHERE field_revision_id=$1`,[body.revisionId]);
      if(existing) {
        if(existing.decision!==body.decision || existing.reason!==body.reason || existing.actor!==who) problem(409,'already_reviewed');
        return {revisionId:body.revisionId,reviewStatus:existing.decision};
      }
      const {rows:[attachments]}=await query(`SELECT EXISTS(SELECT 1 FROM src_course.field_media WHERE field_revision_id=$1)
        OR EXISTS(SELECT 1 FROM src_course.field_consent WHERE field_revision_id=$1) AS present`,[body.revisionId]);
      if(attachments.present) problem(422,'unsupported_attachments');
      await query(`INSERT INTO src_course.field_review(field_revision_id,decision,reviewed_by,reviewed_at,reason) VALUES($1,$2,$3,clock_timestamp(),$4)`,[body.revisionId,body.decision,who,body.reason]);
      await audit(query,who,'field.visit.'+body.decision,body.revisionId);
      return {revisionId:body.revisionId,reviewStatus:body.decision};
    });
    res.json(result);
  }));
  registerFieldWorkflow(router, { requireStaff, fail }, database, { handle, gate:operationalGate, writeGate:operationalWriteGate, accountMap, actor:fieldActor, audit, targetExists:(query,body)=>targetExists(query,body,false), projectRef, enabled, security });
}
