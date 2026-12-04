import { publicHistory } from './site-numbers.mjs';
import { withImpactSamples } from './impact-samples.mjs';
import { randomUUID } from 'node:crypto';
import { CaptureError, digest, inspectJpeg, insist, isId, isUuid, validateCapture } from './fieldPayload.mjs';

const txStart = query => query('SET LOCAL search_path=src_course,pg_catalog');
const lock = (query,key) => query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[key]);
// Existing installations can read real approvals throughout an independent owner migration.
// Both branches use the same province, release, withdrawal and consent rules.
async function impactSource(query) {
  const { rows: [schema] } = await query("SELECT to_regclass('src_course.public_impact_report') IS NOT NULL AS installed");
  if (schema.installed) return 'src_course.public_impact_report';
  return `(SELECT c.release_ref::text AS id, c.public_title AS title, c.public_summary AS summary,
    c.province_code, c.pillar_code, c.occurred_on, c.released_at, c.media_asset_id,
    c.field_revision_id, e.entry_type,
    CASE WHEN e.entry_type='people_served' THEN r.people_served_count END AS service_count,
    NULL::integer AS example_employees, false AS sample
    FROM src_course.current_field_releases c
    JOIN src_course.field_entry e USING (field_entry_id)
    JOIN src_course.field_revision r USING (field_revision_id)
    WHERE e.entry_ref LIKE 'field-v2:%' AND c.province_code IS NOT NULL) AS approved`;
}

const latestReleasedHeadcounts = `
  SELECT DISTINCT ON (b.business_id) b.business_id, b.report_month, v.employee_headcount
  FROM src_course.business_report b
  JOIN src_course.report_revision v USING (business_report_id)
  JOIN src_course.report_review q USING (report_revision_id)
  JOIN src_course.current_field_releases c ON c.report_revision_id=v.report_revision_id
  JOIN src_course.field_entry e ON e.field_entry_id=c.field_entry_id
  WHERE q.decision='approved' AND e.entry_ref LIKE 'field-v2:%'
    AND ($1::text[] IS NULL OR c.pillar_code=ANY($1))
    AND ($2::text IS NULL OR c.province_code=$2)
  ORDER BY b.business_id, b.report_month DESC, v.version_no DESC`;
async function receipt(query,scope,key) { return (await query('SELECT result,fingerprint FROM src_course.request_receipt WHERE scope=$1 AND request_key=$2',[scope,key])).rows[0]; }
async function keep(query,scope,key,value,fingerprint=digest(JSON.stringify(value))) {
  await query('INSERT INTO src_course.request_receipt(scope,request_key,fingerprint,result) VALUES($1,$2,$3,$4::jsonb)',[scope,key,fingerprint,JSON.stringify(value)]);
}
async function evidence(query,actor,label,excerpt) {
  const ref=randomUUID();
  const {rows:[doc]}=await query(`INSERT INTO src_course.document(document_ref,title,access_class) VALUES($1,$2,'private') RETURNING document_id`,[ref,label]);
  const {rows:[version]}=await query(`INSERT INTO src_course.document_version(document_id,version_no,object_key,sha256,mime_type,uploaded_by,uploaded_at)
    VALUES($1,1,$2,$3,'text/plain',$4,clock_timestamp()) RETURNING document_version_id`,[doc.document_id,'field-evidence/'+ref,digest(excerpt),actor]);
  await query('INSERT INTO src_course.document_text_evidence(document_version_id,excerpt) VALUES($1,$2)',[version.document_version_id,excerpt]);
  return version.document_version_id;
}
async function person(query,name) {
  return (await query(`INSERT INTO src_course.person(person_ref,full_name,created_at) VALUES($1,$2,clock_timestamp()) RETURNING person_id`,[randomUUID(),name])).rows[0].person_id;
}
async function attachFacts(query,body,revision,entry,actor) {
  const consents=[];
  for(const grant of body.people) {
    insist(entry.owner===actor,'original_recorder_consent_required',403);
    const subject=await person(query,grant.name);
    const giver=await person(query,grant.minor?grant.guardian:grant.giver);
    const {rows:[consent]}=await query(`INSERT INTO src_course.consent(consent_ref,subject_person_id,given_by_person_id,subject_was_minor,guardian_relationship,scope,granted_at)
      VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING consent_id::text AS id`,[randomUUID(),subject,giver,grant.minor,grant.minor?grant.relationship:null,grant.scope,grant.date+'T00:00:00+11:00']);
    await query('INSERT INTO src_course.field_consent(field_revision_id,consent_id) VALUES($1,$2)',[revision,consent.id]);
    const policy=await evidence(query,actor,grant.policyLabel,grant.policyText);
    // This is the recorder's exact submitted evidence, pending independent verification.
    const proof=await evidence(query,actor,'Recorded consent evidence',JSON.stringify(grant));
    await query(`INSERT INTO src_course.field_consent_submission(consent_id,version_no,recorded_by,granted_on,policy_label,policy_version_id,evidence_version_id,allows_story,allows_media)
      VALUES($1,1,$2,$3,$4,$5,$6,$7,$8)`,[consent.id,actor,grant.date,grant.policyLabel,policy,proof,grant.allowsStory,grant.allowsMedia]);
    consents.push({clientId:grant.id,consentId:consent.id});
  }
  const photos=[];
  for(const photo of body.photos) {
    const {rows:[media]}=await query(`INSERT INTO src_course.media_asset(media_ref,object_key,sha256,mime_type,byte_size,alt_text,uploaded_by,uploaded_at)
      VALUES($1,$2,$3,'image/jpeg',$4,$5,$6,clock_timestamp()) RETURNING media_asset_id::text AS id`,
      ['field-v2:'+body.operationId+':'+photo.id,'private-field/'+body.operationId+'/'+photo.id,photo.sha256,photo.bytes,photo.alt,actor]);
    await query('INSERT INTO src_course.field_photo_transfer(media_asset_id,no_people_declared) VALUES($1,$2)',[media.id,body.noPeople]);
    await query('INSERT INTO src_course.field_media(field_revision_id,media_asset_id,caption) VALUES($1,$2,$3)',[revision,media.id,photo.alt]);
    for(const consent of consents) await query('INSERT INTO src_course.media_consent(media_asset_id,consent_id) VALUES($1,$2)',[media.id,consent.consentId]);
    photos.push({clientId:photo.id,mediaId:media.id});
  }
  const metrics=body.metrics;
  if(body.entryType==='visit' && metrics.minutes!==null) await query('INSERT INTO src_course.field_visit_duration(field_revision_id,minutes) VALUES($1,$2)',[revision,metrics.minutes]);
  if(body.entryType==='people_served') await query(`INSERT INTO src_course.field_count_context(field_revision_id,metric_definition_id,source_reference) VALUES($1,1,$2)`,[revision,metrics.source]);
  let reportId=null;
  if(body.entryType==='business_metrics') {
    await lock(query,'business-report:'+body.targetId+':'+metrics.month);
    let {rows:[report]}=await query('SELECT business_report_id FROM src_course.business_report WHERE business_id=$1 AND report_month=$2',[body.targetId,metrics.month+'-01']);
    if(!report) report=(await query(`INSERT INTO src_course.business_report(business_id,report_month,created_at) VALUES($1,$2,clock_timestamp()) RETURNING business_report_id`,[body.targetId,metrics.month+'-01'])).rows[0];
    const {rows:[next]}=await query('SELECT coalesce(max(version_no),0)+1 AS version FROM src_course.report_revision WHERE business_report_id=$1',[report.business_report_id]);
    const {rows:[result]}=await query(`INSERT INTO src_course.report_revision(business_report_id,version_no,field_revision_id,currency_code,sales_amount,donation_amount,grant_amount,paid_minutes,volunteer_minutes,employee_headcount,hours_source,source_reference,revenue_basis,submitted_by,submitted_at,created_at)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'manual',$11,$12,$13,clock_timestamp(),clock_timestamp()) RETURNING report_revision_id::text AS id`,
      [report.business_report_id,next.version,revision,metrics.currency,metrics.revenue,metrics.donations,metrics.grants,metrics.paidMinutes,metrics.volunteerMinutes,metrics.employees,metrics.source,metrics.basis,actor]);
    reportId=result.id;
    await query('INSERT INTO src_course.report_headcount_context(report_revision_id,metric_definition_id,source_reference) VALUES($1,2,$2)',[reportId,metrics.source]);
  }
  return {photos,consents,reportId};
}
async function captureRow(query,body,entry,base,version,actor) {
  return (await query(`INSERT INTO src_course.field_revision(field_entry_id,version_no,base_revision_id,client_operation_uuid,occurred_on,latitude,longitude,location_status,people_served_count,story_text,note,created_by,created_at)
    VALUES($1,$2,$3,$4,$5,$6,$7,'captured',$8,$9,$10,$11,clock_timestamp()) RETURNING field_revision_id::text AS id`,
    [entry,version,base,body.operationId,body.date,body.location.latitude,body.location.longitude,body.entryType==='people_served'?body.metrics.count:null,body.entryType==='story'?body.note:null,body.note,actor])).rows[0].id;
}
async function entryFor(query,revision,who,write=false) {
  const {rows:[row]}=await query(`SELECT e.field_entry_id::text AS id,e.recorded_by::text AS owner,r.created_by::text AS author,r.version_no AS version,
    e.entry_type AS type,r.field_revision_id::text AS revision FROM src_course.field_entry e JOIN src_course.field_revision r USING(field_entry_id)
    WHERE r.field_revision_id=$1 AND e.entry_ref LIKE 'field-v2:%' ${write?'FOR UPDATE OF e':''}`,[revision]);
  insist(row,'not_found',404);
  return row;
}
async function activeConflicts(query,entry) {
  return (await query(`SELECT c.request_key AS id,c.result FROM src_course.request_receipt c
    WHERE c.scope=$1 AND NOT EXISTS(SELECT 1 FROM src_course.request_receipt r WHERE r.scope=$2 AND r.request_key=c.request_key)`,['field-conflict:'+entry,'field-resolution:'+entry])).rows;
}
async function snapshot(query,revision) {
  const {rows:[row]}=await query(`SELECT result FROM src_course.request_receipt WHERE scope LIKE 'field-capture:%' AND result->>'revisionId'=$1 LIMIT 1`,[revision]);
  insist(row,'capture_snapshot_missing',409);return row.result;
}
async function photoBytes(query,media) {
  const {rows}=await query('SELECT bytes FROM src_course.field_photo_chunk WHERE media_asset_id=$1 ORDER BY start_offset',[media]);
  return Buffer.concat(rows.map(row=>row.bytes));
}

// Called inside the capture transaction, after checking replay receipts. A typed
// name never changes an existing assignment or resurrects an archived record.
async function resolveNamedTarget(query, body, projectRef) {
  const project = body.targetKind === 'project';
  const name = body.targetName;
  const {rows:[{key}]} = await query('SELECT lower(normalize($1::text, NFC)) AS key', [name]);
  await lock(query, 'field-name:' + body.targetKind + ':' + key);
  const {rows} = await query(project
    ? `SELECT project_id::text AS id, archived_at, project_ref AS ref FROM src_course.project
       WHERE lower(normalize(btrim(regexp_replace(name,'[[:space:]]+',' ','g')), NFC))=$1 LIMIT 2 FOR SHARE`
    : `SELECT business_id::text AS id, archived_at FROM src_course.business
       WHERE lower(normalize(btrim(regexp_replace(name,'[[:space:]]+',' ','g')), NFC))=$1 LIMIT 2 FOR SHARE`, [key]);
  if (rows.length) {
    insist(rows.length === 1 && !rows[0].archived_at && (!project || rows[0].ref !== projectRef), 'target_name_conflict', 422);
    const assigned = await query(project
      ? 'SELECT 1 FROM src_course.project_pillar WHERE project_id=$1 AND pillar_code=$2'
      : 'SELECT 1 FROM src_course.business_pillar WHERE business_id=$1 AND pillar_code=$2', [rows[0].id, body.pillar]);
    insist(assigned.rowCount === 1, 'target_name_conflict', 422);
    return rows[0].id;
  }
  insist(!body.baseRevisionId, 'entry_identity_changed', 409);
  const {rows:[created]} = await query(project
    ? `INSERT INTO src_course.project(project_ref,name,description,status)
       VALUES($1,$2,'Entered by Field staff','active') RETURNING project_id::text AS id`
    : `INSERT INTO src_course.business(business_ref,name,activity,ownership_state)
       VALUES($1,$2,'Activity not recorded','unknown') RETURNING business_id::text AS id`,
    ['field-name:' + randomUUID(), name]);
  await query(project
    ? 'INSERT INTO src_course.project_pillar(project_id,pillar_code) VALUES($1,$2)'
    : 'INSERT INTO src_course.business_pillar(business_id,pillar_code) VALUES($1,$2)', [created.id, body.pillar]);
  return created.id;
}

export function registerFieldWorkflow(router,auth,database,context) {
  const {handle,gate,writeGate,accountMap,actor,audit,targetExists,projectRef}=context;
  const who=(query,req,write=false)=>actor(query,req.session.user,accountMap,write,req.session.mfaVerified===true);
  const feature=fn=>handle(async(req,res)=>{if(!context.enabled)return auth.fail(res,503,'field_connection_disabled');try {await fn(req,res);}catch(error){if(error instanceof CaptureError) return auth.fail(res,error.status,error.code,error.details);throw error;}});
  const transaction=async(req,work)=>database.transaction(async query=>{await txStart(query);return work(query,await who(query,req,true));});
  // Preserve field account mapping and MFA. The photo register never grants field access.
  router.get('/field/consent-photos',gate,feature(async(req,res)=>{
    insist(req.session.user.role==='Admin','forbidden',403);
    await who(database.query,req);
    const { rows } = await database.query(`SELECT DISTINCT ON (m.media_asset_id)
      m.media_asset_id::text AS media, f.field_revision_id::text AS revision, m.alt_text AS alt,
      m.uploaded_at AS "uploadedAt", t.complete,
      CASE WHEN m.withdrawn_at IS NOT NULL OR EXISTS (
        SELECT FROM src_course.media_consent mc JOIN src_course.consent c USING(consent_id)
        WHERE mc.media_asset_id=m.media_asset_id AND c.withdrawn_at IS NOT NULL
      ) THEN 'withdrawn' WHEN EXISTS (
        SELECT FROM src_course.media_consent mc JOIN src_course.field_consent_decision d USING(consent_id)
        WHERE mc.media_asset_id=m.media_asset_id AND d.decision='rejected'
      ) OR q.decision='rejected' OR EXISTS (
        SELECT FROM src_course.media_consent mc JOIN src_course.field_consent_submission s USING(consent_id)
        WHERE mc.media_asset_id=m.media_asset_id AND NOT s.allows_media
      ) THEN 'held' WHEN t.complete AND q.decision='approved' THEN 'approved' ELSE 'pending' END AS decision
      FROM src_course.field_media f JOIN src_course.media_asset m USING(media_asset_id)
      JOIN src_course.field_photo_transfer t USING(media_asset_id)
      JOIN src_course.field_revision r USING(field_revision_id) JOIN src_course.field_entry e USING(field_entry_id)
      LEFT JOIN src_course.field_review q USING(field_revision_id)
      WHERE e.entry_ref LIKE 'field-v2:%' ORDER BY m.media_asset_id DESC, f.field_revision_id DESC`);
    res.json({photos:rows.map(({media,...p})=>({...p,id:'field-'+media,source:'Field',name:p.alt,
      place:'',credit:'Field report '+p.revision,version:0,src:p.complete && p.decision!=='withdrawn'
        ? '/api/v1/field/records/'+p.revision+'/photos/'+media+'/bytes' : ''}))});
  }));
  router.get('/field/records/options',gate,feature(async(req,res)=>{
    const actorId=await who(database.query,req);
    const {rows:targets}=await database.query(`SELECT 'project' AS kind,p.project_id::text AS id,p.name,m.pillar_code AS pillar FROM src_course.project p JOIN src_course.project_pillar m USING(project_id) WHERE p.archived_at IS NULL AND p.project_ref<>$1
      UNION ALL SELECT 'business',p.business_id::text,p.name,m.pillar_code FROM src_course.business p JOIN src_course.business_pillar m USING(business_id) WHERE p.archived_at IS NULL ORDER BY name,pillar LIMIT 1000`,[projectRef]);
    // Explain a short dropdown without disclosing archived names or training data.
    let catalog;
    if (req.query.catalog === 'summary' && req.session.user.role === 'Admin') {
      const {rows} = await database.query(`WITH items AS (
        SELECT 'project' AS kind, p.archived_at IS NOT NULL AS archived,
          EXISTS (SELECT 1 FROM src_course.project_pillar m WHERE m.project_id=p.project_id) AS assigned
          FROM src_course.project p WHERE p.project_ref<>$1
        UNION ALL
        SELECT 'business', b.archived_at IS NOT NULL,
          EXISTS (SELECT 1 FROM src_course.business_pillar m WHERE m.business_id=b.business_id)
          FROM src_course.business b
      ) SELECT kind, count(*)::int AS total, count(*) FILTER (WHERE archived)::int AS archived,
          count(*) FILTER (WHERE NOT archived AND NOT assigned)::int AS unassigned,
          count(*) FILTER (WHERE NOT archived AND assigned)::int AS eligible
        FROM items GROUP BY kind`, [projectRef]);
      const empty = {total:0, archived:0, unassigned:0, eligible:0};
      catalog = {project:empty, business:empty};
      for (const {kind, ...counts} of rows) catalog[kind] = counts;
    }
    res.json({catalog,actorId,staffId:req.session.user.id,role:req.session.user.role,displayName:req.session.user.displayName||req.session.user.username,targets,refreshedAt:new Date().toISOString(),schema:2});
  }));
  router.post('/field/records/retire',writeGate,feature(async(req,res)=>{
    insist(req.body&&Object.keys(req.body).every(k=>['clientId','operationId'].includes(k))&&isUuid(req.body.clientId)&&isUuid(req.body.operationId),'invalid_operation');
    const result=await transaction(req,async(query,actorId)=>{const {clientId,operationId}=req.body;await lock(query,'field-v2:'+clientId);const accepted=await receipt(query,'field-capture:'+actorId,operationId);if(accepted){insist(accepted.result.clientId===clientId,'operation_reused',409);return {state:'accepted',clientId,operationId,receipt:accepted.result};}const prior=await receipt(query,'field-cancelled:'+actorId,operationId);if(prior){insist(prior.result.clientId===clientId,'operation_reused',409);return prior.result;}const value={state:'cancelled',clientId,operationId};await keep(query,'field-cancelled:'+actorId,operationId,value);await query("INSERT INTO src_course.audit_event(event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary) VALUES($1,$2,'field.operation.cancelled','field_operation',$3,clock_timestamp(),'Retired an unaccepted snapshot for correction')",[randomUUID(),actorId,operationId]);return value;});res.json(result);
  }));
  router.get('/field/records/:revision/recovery',gate,feature(async(req,res)=>{
    insist(isId(req.params.revision),'not_found',404);const actorId=await who(database.query,req),entry=await entryFor(database.query,req.params.revision);insist(entry.owner===actorId,'forbidden',403);const capture=await snapshot(database.query,req.params.revision);const resolved=capture.conflictId?await receipt(database.query,'field-resolution:'+entry.id,capture.conflictId):null;let resolution=null;if(resolved){const chosen=await snapshot(database.query,resolved.result.revisionId);resolution={revisionId:chosen.revisionId,choose:resolved.result.choose,note:chosen.snapshot.note};}res.json({clientId:capture.clientId,state:resolution?'resolved':'conflict',resolution});
  }));
  router.post('/field/records/sync',writeGate,feature(async(req,res)=>{
    const body=validateCapture(req.body),fingerprint=digest(JSON.stringify(body));
    const result=await transaction(req,async(query,actorId)=>{
      await lock(query,'field-v2:'+body.clientId);
      const scope='field-capture:'+actorId;
      insist(!await receipt(query,'field-cancelled:'+actorId,body.operationId),'operation_cancelled',410);
      const prior=await receipt(query,scope,body.operationId);
      if(prior) {insist(prior.fingerprint===fingerprint,'operation_reused',409);return prior.result;}
      if (body.targetId === 'new') {
        body.targetId = await resolveNamedTarget(query, body, projectRef);
        delete body.targetName;
      }
      await targetExists(query,body);
      let {rows:[entry]}=await query(`SELECT field_entry_id::text AS id,recorded_by::text AS owner,entry_ref,entry_type,project_id::text,business_id::text,pillar_code FROM src_course.field_entry WHERE client_uuid=$1 FOR UPDATE`,[body.clientId]);
      if(entry) {
        insist(entry.entry_ref==='field-v2:'+body.clientId && (entry.owner===actorId||req.session.user.role==='Admin'),'forbidden',403);
        insist(entry.entry_type===body.entryType && entry.pillar_code===body.pillar && entry.project_id===(body.targetKind==='project'?body.targetId:null) && entry.business_id===(body.targetKind==='business'?body.targetId:null),'entry_identity_changed',409);
        insist(!(await activeConflicts(query,entry.id)).length,'unresolved_conflict',409);
      }
      const {rows:[latest]}=entry?await query('SELECT field_revision_id::text AS id,version_no FROM src_course.field_revision WHERE field_entry_id=$1 ORDER BY version_no DESC LIMIT 1',[entry.id]):{rows:[]};
      if(body.baseRevisionId) {
        const {rows:[base]}=await query('SELECT field_entry_id::text AS entry FROM src_course.field_revision WHERE field_revision_id=$1',[body.baseRevisionId]);
        insist(base?.entry===entry?.id,'invalid_base_revision',409);
      } else insist(!entry,'revision_conflict',409,{latestRevisionId:latest?.id});
      if(!entry) entry=(await query(`INSERT INTO src_course.field_entry(client_uuid,entry_ref,entry_type,project_id,business_id,pillar_code,recorded_by,captured_at,synced_at)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,clock_timestamp()) RETURNING field_entry_id::text AS id,recorded_by::text AS owner`,[body.clientId,'field-v2:'+body.clientId,body.entryType,body.targetKind==='project'?body.targetId:null,body.targetKind==='business'?body.targetId:null,body.pillar,actorId,body.location.capturedAt])).rows[0];
      const revisionId=await captureRow(query,body,entry.id,body.baseRevisionId,(latest?.version_no??0)+1,actorId);
      const children=await attachFacts(query,body,revisionId,entry,actorId);
      const conflict=latest&&latest.id!==body.baseRevisionId;
      const result={clientId:body.clientId,operationId:body.operationId,entryId:entry.id,revisionId,version:(latest?.version_no??0)+1,state:conflict?'conflict':'pending_upload',reviewStatus:'pending',snapshot:body,...children};
      if(conflict) { result.conflictId=body.operationId;await keep(query,'field-conflict:'+entry.id,body.operationId,{incoming:revisionId,server:latest.id,base:body.baseRevisionId}); }
      await keep(query,scope,body.operationId,result,fingerprint);
      await audit(query,actorId,conflict?'field.conflict.preserved':'field.capture.received',revisionId);
      return result;
    });res.json(result);
  }));
  router.get('/field/records/:revision/photos/:media',gate,feature(async(req,res)=>{
    insist(isId(req.params.revision)&&isId(req.params.media),'not_found',404);
    await who(database.query,req);await entryFor(database.query,req.params.revision);
    const {rows:[row]}=await database.query(`SELECT m.sha256,m.byte_size,t.next_offset,t.complete FROM src_course.field_media f JOIN src_course.media_asset m USING(media_asset_id) JOIN src_course.field_photo_transfer t USING(media_asset_id) WHERE f.field_revision_id=$1 AND m.media_asset_id=$2 AND m.withdrawn_at IS NULL`,[req.params.revision,req.params.media]);
    insist(row,'not_found',404);res.json({offset:row.next_offset,complete:row.complete,sha256:row.sha256,bytes:Number(row.byte_size)});
  }));
  router.post('/field/records/:revision/photos/:media',writeGate,feature(async(req,res)=>{
    insist(isId(req.params.revision)&&isId(req.params.media)&&req.body&&Object.keys(req.body).every(key=>['offset','chunk'].includes(key))&&Number.isInteger(req.body.offset)&&req.body.offset>=0&&typeof req.body.chunk==='string'&&/^[A-Za-z0-9+/]*={0,2}$/.test(req.body.chunk),'invalid_chunk');
    const bytes=Buffer.from(req.body.chunk,'base64');insist(bytes.length>0&&bytes.length<=32768&&bytes.toString('base64')===req.body.chunk,'invalid_chunk');
    const result=await transaction(req,async(query,actorId)=>{
      const entry=await entryFor(query,req.params.revision,actorId,true);insist(entry.author===actorId,'forbidden',403);
      const {rows:[row]}=await query(`SELECT m.byte_size,t.next_offset,t.complete FROM src_course.field_media f JOIN src_course.media_asset m USING(media_asset_id) JOIN src_course.field_photo_transfer t USING(media_asset_id)
        WHERE f.field_revision_id=$1 AND m.media_asset_id=$2 AND m.withdrawn_at IS NULL FOR UPDATE OF t`,[req.params.revision,req.params.media]);
      insist(row,'not_found',404);const offset=req.body.offset;
      const {rows:[prior]}=await query('SELECT bytes FROM src_course.field_photo_chunk WHERE media_asset_id=$1 AND start_offset=$2',[req.params.media,offset]);
      if(prior) {insist(prior.bytes.equals(bytes),'chunk_reused',409);return {offset:row.next_offset,complete:row.complete};}
      insist(!row.complete&&row.next_offset===offset&&offset+bytes.length<=Number(row.byte_size),'upload_offset',409,{offset:row.next_offset});
      await query('INSERT INTO src_course.field_photo_chunk(media_asset_id,start_offset,bytes) VALUES($1,$2,$3)',[req.params.media,offset,bytes]);
      await query('UPDATE src_course.field_photo_transfer SET next_offset=$2 WHERE media_asset_id=$1',[req.params.media,offset+bytes.length]);
      return {offset:offset+bytes.length,complete:false};
    });res.json(result);
  }));
  router.post('/field/records/:revision/photos/:media/complete',writeGate,feature(async(req,res)=>{
    insist(isId(req.params.revision)&&isId(req.params.media),'not_found',404);
    const result=await transaction(req,async(query,actorId)=>{
      const entry=await entryFor(query,req.params.revision,actorId,true);insist(entry.author===actorId,'forbidden',403);
      const {rows:[row]}=await query(`SELECT m.sha256,m.byte_size,t.next_offset,t.complete FROM src_course.field_media f JOIN src_course.media_asset m USING(media_asset_id) JOIN src_course.field_photo_transfer t USING(media_asset_id)
        WHERE f.field_revision_id=$1 AND m.media_asset_id=$2 AND m.withdrawn_at IS NULL FOR UPDATE OF t`,[req.params.revision,req.params.media]);
      insist(row,'not_found',404);insist(row.next_offset===Number(row.byte_size),'upload_incomplete',409);
      const bytes=await photoBytes(query,req.params.media);insist(bytes.length===Number(row.byte_size)&&digest(bytes)===row.sha256,'photo_checksum',422);const dimensions=inspectJpeg(bytes);
      const capture=await snapshot(query,req.params.revision);const photo=capture.snapshot.photos.find(p=>capture.photos.some(ref=>ref.mediaId===req.params.media&&ref.clientId===p.id));
      insist(photo&&photo.width===dimensions.width&&photo.height===dimensions.height,'photo_dimensions');
      if(!row.complete) await query('UPDATE src_course.field_photo_transfer SET complete=true WHERE media_asset_id=$1',[req.params.media]);
      return {complete:true,sha256:row.sha256,offset:row.next_offset};
    });res.json(result);
  }));
  router.post('/field/records/:revision/delivered',writeGate,feature(async(req,res)=>{
    insist(isId(req.params.revision),'not_found',404);
    const result=await transaction(req,async(query,actorId)=>{
      const entry=await entryFor(query,req.params.revision,actorId,true);insist(entry.author===actorId,'forbidden',403);
      const prior=await receipt(query,'field-delivered',req.params.revision);if(prior)return prior.result;
      const {rows:[unfinished]}=await query(`SELECT count(*)::int AS n FROM src_course.field_media f JOIN src_course.field_photo_transfer t USING(media_asset_id) WHERE field_revision_id=$1 AND NOT t.complete`,[req.params.revision]);
      insist(unfinished.n===0,'upload_incomplete',409);
      const conflicts=await activeConflicts(query,entry.id);const capture=await snapshot(query,req.params.revision);
      const result={clientId:capture.clientId,operationId:capture.operationId,entryId:entry.id,revisionId:req.params.revision,state:conflicts.length?'conflict':'delivered',reviewStatus:'pending',deliveredAt:new Date().toISOString()};
      await keep(query,'field-delivered',req.params.revision,result);await audit(query,actorId,'field.delivery.confirmed',req.params.revision);return result;
    });res.json(result);
  }));
  router.get('/field/records',gate,feature(async(req,res)=>{
    const actorId=await who(database.query,req);const before=req.query.before??'9223372036854775807';insist(typeof before==='string'&&/^[1-9][0-9]{0,18}$/.test(before),'invalid_cursor');
    const review=req.query.review??'all';
    insist(['all','pending','approved','rejected','published'].includes(review),'invalid_filter');
    // A published version can remain live while its replacement awaits review.
    const revisions=review==='published'
      ? 'JOIN src_course.current_field_releases live ON live.field_entry_id=e.field_entry_id JOIN src_course.field_revision r ON r.field_revision_id=live.field_revision_id'
      : 'JOIN LATERAL(SELECT * FROM src_course.field_revision v WHERE v.field_entry_id=e.field_entry_id ORDER BY version_no DESC LIMIT 1)r ON true';
    const {rows}=await database.query(`SELECT e.field_entry_id::text AS "entryId",e.client_uuid AS "clientId",e.entry_type AS "entryType",e.recorded_by::text AS "ownerId",r.created_by::text AS "authorId",r.field_revision_id::text AS "revisionId",r.version_no AS version,r.occurred_on::text AS date,e.pillar_code AS pillar,coalesce(p.name,b.name) AS target,
      coalesce(q.decision,'pending') AS "reviewStatus",q.reviewed_at AS "reviewedAt",q.reason,
      EXISTS(SELECT 1 FROM src_course.request_receipt a WHERE a.scope='field-delivered' AND a.request_key=r.field_revision_id::text) AS delivered,
      (SELECT count(*)::int FROM src_course.field_media f WHERE f.field_revision_id=r.field_revision_id) AS "photoCount"
      FROM src_course.field_entry e ${revisions}
      LEFT JOIN src_course.project p ON p.project_id=e.project_id LEFT JOIN src_course.business b ON b.business_id=e.business_id
      LEFT JOIN src_course.field_review q ON q.field_revision_id=r.field_revision_id
      WHERE e.entry_ref LIKE 'field-v2:%' AND r.field_revision_id<$1::bigint AND ($2::boolean=false OR e.recorded_by=$3)
        AND ($4::text IN ('all','published') OR ($4='pending' AND q.field_revision_id IS NULL)
          OR ($4='rejected' AND q.decision='rejected')
          OR ($4='approved' AND q.decision='approved' AND NOT EXISTS(
            SELECT 1 FROM src_course.current_field_releases live WHERE live.field_revision_id=r.field_revision_id)))
      ORDER BY r.field_revision_id DESC LIMIT 21`,[before,req.query.scope==='mine',actorId,review]);
    res.json({entries:rows.slice(0,20),next:rows.length>20?rows[19].revisionId:null});
  }));
  router.get('/field/records/:revision',gate,feature(async(req,res)=>{
    insist(isId(req.params.revision),'not_found',404);await who(database.query,req);const entry=await entryFor(database.query,req.params.revision);
    const capture=await snapshot(database.query,req.params.revision);
    const {rows:reviews}=await database.query(`SELECT q.decision,q.reason,q.reviewed_at AS at,p.full_name AS actor FROM src_course.field_review q JOIN src_course.account a ON a.account_id=q.reviewed_by JOIN src_course.person p USING(person_id) WHERE q.field_revision_id=$1`,[req.params.revision]);
    const {rows:grants}=await database.query(`SELECT c.consent_id::text AS id,c.scope,c.withdrawn_at AS "withdrawnAt",p.full_name AS subject,s.policy_label AS "policyLabel",s.granted_on::text AS date,s.allows_story AS "allowsStory",s.allows_media AS "allowsMedia",d.decision,d.reason,
      policy.excerpt AS "policyText",proof.excerpt AS "evidenceText" FROM src_course.field_consent f JOIN src_course.consent c USING(consent_id) JOIN src_course.person p ON p.person_id=c.subject_person_id
      JOIN src_course.field_consent_submission s USING(consent_id) LEFT JOIN src_course.field_consent_decision d USING(consent_id,version_no)
      JOIN src_course.document_text_evidence policy ON policy.document_version_id=s.policy_version_id JOIN src_course.document_text_evidence proof ON proof.document_version_id=s.evidence_version_id WHERE f.field_revision_id=$1 ORDER BY c.consent_id`,[req.params.revision]);
    const {rows:photos}=await database.query(`SELECT m.media_asset_id::text AS id,m.alt_text AS alt,m.byte_size::int AS bytes,t.next_offset AS offset,t.complete,m.withdrawn_at AS "withdrawnAt" FROM src_course.field_media f JOIN src_course.media_asset m USING(media_asset_id) JOIN src_course.field_photo_transfer t USING(media_asset_id) WHERE field_revision_id=$1`,[req.params.revision]);
    const {rows:history}=await database.query('SELECT field_revision_id::text AS id,version_no AS version,created_at AS at FROM src_course.field_revision WHERE field_entry_id=$1 ORDER BY version_no DESC LIMIT 50',[entry.id]);
    const conflicts=await activeConflicts(database.query,entry.id);
    res.json({entry,capture,grants:grants.map(grant=>{try{const proof=JSON.parse(grant.evidenceText);return {...grant,evidenceText:proof.evidenceText,giver:proof.giver,guardian:proof.guardian,minor:proof.minor,relationship:proof.relationship};}catch{return grant;}}),photos,reviews,history,conflicts});
  }));
  router.get('/field/records/:revision/photos/:media/bytes',gate,feature(async(req,res)=>{
    insist(isId(req.params.revision)&&isId(req.params.media),'not_found',404);await who(database.query,req);await entryFor(database.query,req.params.revision);
    const {rows:[row]}=await database.query(`SELECT m.media_asset_id FROM src_course.field_media f JOIN src_course.media_asset m USING(media_asset_id) JOIN src_course.field_photo_transfer t USING(media_asset_id)
      WHERE f.field_revision_id=$1 AND m.media_asset_id=$2 AND t.complete AND m.withdrawn_at IS NULL AND NOT EXISTS(SELECT 1 FROM src_course.media_consent mc JOIN src_course.consent c USING(consent_id) WHERE mc.media_asset_id=m.media_asset_id AND c.withdrawn_at IS NOT NULL)`,[req.params.revision,req.params.media]);
    insist(row,'not_found',404);res.set({'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cache-Control':'private, no-store','Content-Disposition':'inline'}).send(await photoBytes(database.query,req.params.media));
  }));
  router.post('/field/records/:revision/consents/:consent/verify',writeGate,feature(async(req,res)=>{
    insist(isId(req.params.revision)&&isId(req.params.consent)&&['verified','rejected'].includes(req.body?.decision)&&typeof req.body.reason==='string'&&req.body.reason.trim()&&req.body.reason.length<=700,'invalid_consent_review');
    const result=await transaction(req,async(query,actorId)=>{
      const entry=await entryFor(query,req.params.revision,actorId,true);insist(entry.owner!==actorId&&entry.author!==actorId,'independent_review_required',403);
      const {rows:[proof]}=await query('SELECT s.version_no FROM src_course.field_consent f JOIN src_course.field_consent_submission s USING(consent_id) WHERE f.field_revision_id=$1 AND f.consent_id=$2 ORDER BY version_no DESC LIMIT 1',[req.params.revision,req.params.consent]);insist(proof,'not_found',404);
      const {rows:[prior]}=await query('SELECT decision,reason,reviewer::text AS actor FROM src_course.field_consent_decision WHERE consent_id=$1 AND version_no=$2',[req.params.consent,proof.version_no]);
      if(prior) {insist(prior.decision===req.body.decision&&prior.reason===req.body.reason&&prior.actor===actorId,'already_reviewed',409);return prior;}
      await query('INSERT INTO src_course.field_consent_decision(consent_id,version_no,decision,reviewer,reason) VALUES($1,$2,$3,$4,$5)',[req.params.consent,proof.version_no,req.body.decision,actorId,req.body.reason]);
      await audit(query,actorId,'field.consent.'+req.body.decision,req.params.revision);return {decision:req.body.decision};
    });res.json(result);
  }));
  router.post('/field/records/:revision/review',writeGate,feature(async(req,res)=>{
    insist(isId(req.params.revision)&&['approved','rejected'].includes(req.body?.decision)&&typeof req.body.reason==='string'&&req.body.reason.trim()&&req.body.reason.length<=700&&Object.keys(req.body).every(key=>['decision','reason'].includes(key)),'invalid_review');
    const result=await transaction(req,async(query,actorId)=>{
      const entry=await entryFor(query,req.params.revision,actorId,true);insist(entry.owner!==actorId&&entry.author!==actorId,'independent_review_required',403);
      const {rows:[latest]}=await query('SELECT field_revision_id::text AS id FROM src_course.field_revision WHERE field_entry_id=$1 ORDER BY version_no DESC LIMIT 1',[entry.id]);
      insist(latest.id===req.params.revision,'revision_conflict',409);insist(!(await activeConflicts(query,entry.id)).length,'unresolved_conflict',409);
      insist(await receipt(query,'field-delivered',req.params.revision),'upload_incomplete',409);
      const {rows:[prior]}=await query('SELECT decision,reason,reviewed_by::text AS actor FROM src_course.field_review WHERE field_revision_id=$1',[req.params.revision]);
      if(prior) {insist(prior.decision===req.body.decision&&prior.reason===req.body.reason&&prior.actor===actorId,'already_reviewed',409);return prior;}
      if(req.body.decision==='approved') {
        const {rows:[bad]}=await query(`SELECT count(*)::int AS n FROM src_course.field_consent f JOIN src_course.consent c USING(consent_id) LEFT JOIN src_course.consent_evidence e USING(consent_id) WHERE f.field_revision_id=$1 AND (c.withdrawn_at IS NOT NULL OR e.consent_id IS NULL)`,[req.params.revision]);
        insist(bad.n===0,'consent_verification_required');
      }
      await query('INSERT INTO src_course.field_review(field_revision_id,decision,reviewed_by,reviewed_at,reason) VALUES($1,$2,$3,clock_timestamp(),$4)',[req.params.revision,req.body.decision,actorId,req.body.reason]);
      const capture=await snapshot(query,req.params.revision);
      if(capture.reportId) await query('INSERT INTO src_course.report_review(report_revision_id,decision,reviewed_by,reviewed_at,reason) VALUES($1,$2,$3,clock_timestamp(),$4)',[capture.reportId,req.body.decision,actorId,req.body.reason]);
      await audit(query,actorId,'field.capture.'+req.body.decision,req.params.revision);return {revisionId:req.params.revision,reviewStatus:req.body.decision};
    });res.json(result);
  }));
  router.post('/field/records/:revision/resolve',writeGate,feature(async(req,res)=>{
    insist(isId(req.params.revision)&&['incoming','server'].includes(req.body?.choose)&&typeof req.body.conflictId==='string'&&typeof req.body.reason==='string'&&req.body.reason.trim()&&req.body.reason.length<=700,'invalid_resolution');
    const result=await transaction(req,async(query,actorId)=>{
      const entry=await entryFor(query,req.params.revision,actorId,true);const conflict=await receipt(query,'field-conflict:'+entry.id,req.body.conflictId);insist(conflict,'not_found',404);
      const old=await receipt(query,'field-resolution:'+entry.id,req.body.conflictId);if(old) {insist(old.result.choose===req.body.choose&&old.result.actorId===actorId&&old.result.reason===req.body.reason,'resolution_changed',409);return old.result;}
      for(const revision of [conflict.result.incoming,conflict.result.server]) insist(await receipt(query,'field-delivered',revision),'upload_incomplete',409);
      const source=await snapshot(query,conflict.result[req.body.choose]);
      const {rows:[latest]}=await query('SELECT field_revision_id::text AS id,version_no FROM src_course.field_revision WHERE field_entry_id=$1 ORDER BY version_no DESC LIMIT 1',[entry.id]);
      insist(latest.id===conflict.result.incoming,'revision_conflict',409);
      const body={...source.snapshot,operationId:randomUUID(),baseRevisionId:latest.id};
      const revisionId=await captureRow(query,body,entry.id,latest.id,latest.version_no+1,actorId);
      await query(`INSERT INTO src_course.field_media(field_revision_id,media_asset_id,caption) SELECT $1,media_asset_id,caption FROM src_course.field_media WHERE field_revision_id=$2`,[revisionId,source.revisionId]);
      await query(`INSERT INTO src_course.field_consent(field_revision_id,consent_id) SELECT $1,consent_id FROM src_course.field_consent WHERE field_revision_id=$2`,[revisionId,source.revisionId]);
      await query(`INSERT INTO src_course.field_visit_duration(field_revision_id,minutes) SELECT $1,minutes FROM src_course.field_visit_duration WHERE field_revision_id=$2`,[revisionId,source.revisionId]);
      await query(`INSERT INTO src_course.field_count_context(field_revision_id,metric_definition_id,source_reference,evidence_version_id) SELECT $1,metric_definition_id,source_reference,evidence_version_id FROM src_course.field_count_context WHERE field_revision_id=$2`,[revisionId,source.revisionId]);
      let reportId=null;
      if(source.reportId) {
        await lock(query,'business-report:'+body.targetId+':'+body.metrics.month);
        const {rows:[report]}=await query(`INSERT INTO src_course.report_revision(business_report_id,version_no,field_revision_id,currency_code,sales_amount,donation_amount,grant_amount,paid_minutes,volunteer_minutes,employee_headcount,hours_source,source_reference,revenue_basis,submitted_by,submitted_at,created_at)
          SELECT business_report_id,(SELECT max(x.version_no)+1 FROM src_course.report_revision x WHERE x.business_report_id=r.business_report_id),$1,currency_code,sales_amount,donation_amount,grant_amount,paid_minutes,volunteer_minutes,employee_headcount,hours_source,source_reference,revenue_basis,$2,clock_timestamp(),clock_timestamp() FROM src_course.report_revision r WHERE report_revision_id=$3 RETURNING report_revision_id::text AS id`,[revisionId,actorId,source.reportId]);
        reportId=report.id;await query(`INSERT INTO src_course.report_headcount_context(report_revision_id,metric_definition_id,source_reference,evidence_version_id) SELECT $1,metric_definition_id,source_reference,evidence_version_id FROM src_course.report_headcount_context WHERE report_revision_id=$2`,[reportId,source.reportId]);
      }
      const capture={...source,revisionId,operationId:body.operationId,version:latest.version_no+1,snapshot:body,reportId,state:'delivered'};
      delete capture.conflictId;await keep(query,'field-capture:'+actorId,body.operationId,capture,digest(JSON.stringify(body)));
      await keep(query,'field-delivered',revisionId,{entryId:entry.id,revisionId,state:'delivered',reviewStatus:'pending',deliveredAt:new Date().toISOString()});
      const result={revisionId,choose:req.body.choose,actorId,reason:req.body.reason};await keep(query,'field-resolution:'+entry.id,req.body.conflictId,result);await audit(query,actorId,'field.conflict.resolved',revisionId);return result;
    });res.json(result);
  }));
  router.post('/field/records/:revision/release',writeGate,feature(async(req,res)=>{
    insist(req.session.user.role==='Admin','forbidden',403);
    insist(isId(req.params.revision)&&req.body&&typeof req.body.title==='string'&&req.body.title.trim()&&req.body.title.length<=100&&typeof req.body.summary==='string'&&req.body.summary.length<=300&&['SB-RB','SB-MK','SB-TE','SB-ML','SB-CT','SB-GU','SB-CE','SB-WE','SB-IS','SB-CH'].includes(req.body.province)&&(req.body.mediaId===null||isId(req.body.mediaId)),'invalid_release');
    const photoDescription=req.body.photoDescription===undefined
      ? (req.body.summary.trim()||req.body.title.trim())
      : req.body.photoDescription;
    insist(req.body.mediaId===null||(typeof photoDescription==='string'&&photoDescription.trim()&&photoDescription.length<=300),'invalid_release');
    const result=await transaction(req,async(query,actorId)=>{
      const entry=await entryFor(query,req.params.revision,actorId,true);insist(!(await activeConflicts(query,entry.id)).length,'unresolved_conflict',409);
      const {rows:[latest]}=await query(`SELECT r.field_revision_id::text AS id FROM src_course.field_revision r JOIN src_course.field_review q USING(field_revision_id) WHERE r.field_entry_id=$1 AND q.decision='approved' ORDER BY r.version_no DESC LIMIT 1`,[entry.id]);insist(latest?.id===req.params.revision,'approved_revision_required',409);
      const capture=await snapshot(query,req.params.revision);
      const key=req.body.operationId??randomUUID();insist(isUuid(key),'invalid_operation');const fingerprint=digest(JSON.stringify({actorId,title:req.body.title,summary:req.body.summary,province:req.body.province,mediaId:req.body.mediaId,...(req.body.photoDescription===undefined?{}:{photoDescription})}));const prior=await receipt(query,'field-release:'+req.params.revision,key);if(prior){insist(prior.fingerprint===fingerprint,'operation_reused',409);return prior.result;}
      const {rows:[version]}=await query('SELECT coalesce(max(version_no),0)+1 AS n FROM src_course.field_public_release WHERE field_revision_id=$1',[req.params.revision]);
      const releaseId=randomUUID();
      await query(`INSERT INTO src_course.field_public_release(release_ref,field_revision_id,version_no,actor_account_id,province_code,public_title,public_summary,media_asset_id,photo_description,report_revision_id)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,[releaseId,req.params.revision,version.n,actorId,req.body.province,req.body.title,req.body.summary,req.body.mediaId,req.body.mediaId?photoDescription.trim():null,capture.reportId]);
      await keep(query,'field-release:'+req.params.revision,key,{releaseId},fingerprint);await audit(query,actorId,'field.public.released',req.params.revision);return {releaseId};
    });res.json(result);
  }));
  router.post('/field/records/:revision/withdraw',writeGate,feature(async(req,res)=>{
    insist(req.session.user.role==='Admin','forbidden',403);insist(isId(req.params.revision)&&typeof req.body?.reason==='string'&&req.body.reason.trim()&&req.body.reason.length<=700,'withdrawal_reason_required');
    const result=await transaction(req,async(query,actorId)=>{
      await entryFor(query,req.params.revision,actorId,true);
      if(req.body.consentId) {
        insist(isId(req.body.consentId),'not_found',404);
        const changed=await query(`UPDATE src_course.consent SET withdrawn_at=clock_timestamp() WHERE consent_id=$1 AND withdrawn_at IS NULL AND EXISTS(SELECT 1 FROM src_course.field_consent f WHERE f.consent_id=$1 AND f.field_revision_id=$2) RETURNING consent_id`,[req.body.consentId,req.params.revision]);
        insist(changed.rowCount|| (await query('SELECT 1 FROM src_course.field_consent WHERE consent_id=$1 AND field_revision_id=$2',[req.body.consentId,req.params.revision])).rowCount,'not_found',404);
      } else {
        const {rows:[version]}=await query('SELECT coalesce(max(version_no),0)+1 AS n FROM src_course.field_public_release WHERE field_revision_id=$1',[req.params.revision]);
        await query('INSERT INTO src_course.field_public_release(release_ref,field_revision_id,version_no,actor_account_id) VALUES($1,$2,$3,$4)',[randomUUID(),req.params.revision,version.n,actorId]);
      }
      await keep(query,'field-withdrawal:'+req.params.revision,randomUUID(),{actorId,reason:req.body.reason,consentId:req.body.consentId??null});await audit(query,actorId,'field.public.withdrawn',req.params.revision);return {withdrawn:true};
    });res.json(result);
  }));
  router.get('/public/field/history', feature(async (req, res) => {
    insist(!Object.keys(req.query).length, 'invalid_filter');
    const rows = await publicHistory(database.query);
    res.set('Cache-Control', 'no-store').json({ data: rows });
  }));

  router.get('/public/field/program-figures', feature(async (req, res) => {
    insist(Object.keys(req.query).every(key => key === 'preview' && req.query.preview === '1'), 'invalid_filter');
    const { rows: [data] } = await database.query(`
      WITH jobs AS (${latestReleasedHeadcounts})
      SELECT sum(service_count) FILTER (WHERE pillar_code='EDU')::text AS "educationServices",
        sum(service_count) FILTER (WHERE pillar_code='BASIC')::text AS "basicNeedsServices",
        sum(service_count)::text AS "totalServices",
        max(occurred_on) FILTER (WHERE pillar_code='EDU' AND service_count IS NOT NULL)::text AS "educationServicesAsOf",
        max(occurred_on) FILTER (WHERE pillar_code='BASIC' AND service_count IS NOT NULL)::text AS "basicNeedsServicesAsOf",
        coalesce((SELECT max(report_month) FROM jobs WHERE employee_headcount IS NOT NULL),
          max(occurred_on) FILTER (WHERE example_employees IS NOT NULL))::text AS "paidEmployeesAsOf",
        coalesce((SELECT sum(employee_headcount) FROM jobs), sum(example_employees))::text AS "paidEmployees",
        max(occurred_on)::text AS "asOf", coalesce(bool_or(sample),false) AS sample
      FROM ${await impactSource(database.query)} WHERE NOT sample OR $3`, [['JOB'], null, req.query.preview === '1']);
    res.set('Cache-Control', 'no-store').json({ data });
  }));

  router.get('/public/field/results', feature(async (req, res) => {
    const type = req.query.entryType ?? null;
    insist(type === null || ['people_served','visit','business_metrics','story'].includes(type), 'invalid_filter');
    insist(req.query.pillar === undefined || typeof req.query.pillar === 'string', 'invalid_filter');
    const pillars = req.query.pillar?.split(',') ?? null;
    const province = req.query.province ?? null;
    insist(pillars === null || (pillars.length <= 3 && pillars.every(key => ['EDU','BASIC','JOB'].includes(key))), 'invalid_filter');
    insist(province === null || ['SB-RB','SB-MK','SB-TE','SB-ML','SB-CT','SB-GU','SB-CE','SB-WE','SB-IS','SB-CH'].includes(province), 'invalid_filter');
    insist(req.query.preview === undefined || req.query.preview === '1', 'invalid_filter');
    insist(req.query.sample === undefined || (req.query.sample === 'impact-map' && req.query.preview === '1'), 'invalid_filter');
    const filters = [pillars, province];
    const showBusinesses = type === null || type === 'business_metrics';
    const result = await database.transaction(async query => {
      await query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
      // Group before paging the details so an older province remains on the map.
      const { rows: [summary] } = await query(`
        WITH reports AS (
          SELECT * FROM ${req.query.sample === 'impact-map' ? withImpactSamples(await impactSource(query)) : await impactSource(query)}
          WHERE ($1::text[] IS NULL OR pillar_code=ANY($1)) AND ($2::text IS NULL OR province_code=$2)
            AND (NOT sample OR $3) AND ($4::text IS NULL OR entry_type=$4)
        ), provinces AS (
          SELECT province_code AS province, count(*)::int AS reports, sum(service_count)::text AS services,
            array_agg(DISTINCT pillar_code ORDER BY pillar_code) AS programs
          FROM reports GROUP BY province_code
        ), details AS (
          SELECT id, title, summary, province_code AS province, pillar_code AS pillar,
            occurred_on::text AS date, released_at AS "releasedAt", media_asset_id::text AS "mediaId",
            field_revision_id::text AS "revisionId", entry_type AS "entryType",
            CASE WHEN media_asset_id IS NOT NULL THEN (SELECT c.photo_description
              FROM src_course.current_field_releases c WHERE c.release_ref::text = reports.id) END AS "photoDescription"
          FROM reports ORDER BY released_at DESC, occurred_on DESC, id LIMIT 100
        )
        SELECT max(occurred_on)::text AS "asOf", coalesce(bool_or(sample),false) AS sample,
          count(*)::int AS "reportCount", sum(service_count)::text AS services,
          sum(example_employees)::text AS "exampleEmployees",
          max(occurred_on) FILTER (WHERE service_count IS NOT NULL)::text AS "serviceAsOf",
          max(occurred_on) FILTER (WHERE example_employees IS NOT NULL)::text AS "exampleMonth",
          coalesce((SELECT jsonb_agg(p ORDER BY province) FROM provinces p),'[]') AS provinces,
          coalesce((SELECT jsonb_agg(d ORDER BY "releasedAt" DESC, date DESC, id) FROM details d),'[]') AS entries
        FROM reports`, [...filters, req.query.preview === '1', type]);
      const {rows:business}=showBusinesses ? await query(`SELECT b.business_id::text AS "businessId",b.name,r.report_month::text AS month,v.currency_code AS currency,v.sales_amount::text AS revenue,v.employee_headcount AS employees,v.paid_minutes AS "paidMinutes",v.volunteer_minutes AS "volunteerMinutes",v.revenue_basis AS basis,v.field_revision_id::text AS "revisionId",c.pillar_code AS pillar,c.province_code AS province
        FROM src_course.business_report r JOIN src_course.report_revision v USING(business_report_id) JOIN src_course.report_review q USING(report_revision_id) JOIN src_course.business b USING(business_id) JOIN src_course.current_field_releases c ON c.report_revision_id=v.report_revision_id JOIN src_course.field_entry e ON e.field_entry_id=c.field_entry_id
        WHERE q.decision='approved' AND v.report_revision_id IN(SELECT report_revision_id FROM src_course.current_field_releases) AND b.archived_at IS NULL AND e.entry_ref LIKE 'field-v2:%' AND ($1::text[] IS NULL OR c.pillar_code=ANY($1)) AND ($2::text IS NULL OR c.province_code=$2)
        ORDER BY r.report_month DESC,v.version_no DESC LIMIT 101`,filters) : { rows: [] };
      // Deduplicate business-month facts, then choose the latest month per business for paid headcount.
      const monthly=[...new Map(business.slice(0, 100).map(row=>[row.businessId+':'+row.month,row]).reverse()).values()];
      const { rows: [headcount] } = showBusinesses ? await query(`
        WITH latest AS (${latestReleasedHeadcounts})
        SELECT sum(employee_headcount)::text AS employees, max(report_month)::text AS month FROM latest`, filters) : { rows: [{ employees: null }] };
      const exact = value => Number.isSafeInteger(Number(value)) ? Number(value) : value;
      const { services, exampleEmployees, exampleMonth, ...publicSummary } = summary;
      const employees = headcount.employees ?? exampleEmployees;
      return {
        ...publicSummary, monthly, employeeMonth: headcount.month ?? exampleMonth,
        serviceInstances: exact(services ?? '0'), hasServiceObservations: services !== null,
        serviceDefinition: 'Each time someone receives help counts once. A person can receive help more than once.',
        paidEmployees: exact(employees ?? '0'), hasEmployeeObservations: employees !== null,
        employeeDefinition: 'The latest published month-end headcount for each business.',
        truncated: summary.reportCount > 100 || business.length > 100
      };
    });
    res.set('Cache-Control','no-store').json(result);
  }));
  router.get('/public/field/photos/:release',feature(async(req,res)=>{
    const {rows:[row]}=await database.query('SELECT media_asset_id::text AS id FROM src_course.current_field_releases WHERE release_ref::text=$1 AND media_asset_id IS NOT NULL',[req.params.release]);insist(row,'not_found',404);
    res.set({'Content-Type':'image/jpeg','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}).send(await photoBytes(database.query,row.id));
  }));
}
