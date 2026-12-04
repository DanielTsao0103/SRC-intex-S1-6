import { createHash,randomUUID } from 'node:crypto';
import { actorId, inquiryEditorScope, inquiryEditorSubject } from './database.mjs';
import { createAiProvider,AI_PROMPT_VERSION,inquirySignals,validateAiOutput,aiQueues } from './ai-provider.mjs';
import { lockAiBudget,readAiBudget } from './ai-budget.mjs';
import { createAiIntake, currentInputs, partnerColumns } from './ai-intake.mjs';

const problem=(status,code)=>{throw Object.assign(Error(code),{status,aiCode:code});};
const keyOk=value=>typeof value==='string' && /^[a-zA-Z0-9_-]{16,100}$/.test(value);
const monthOk=value=>typeof value==='string' && /^20\d\d-(0[1-9]|1[0-2])$/.test(value);
const safeJson=value=>{try{return JSON.parse(value);}catch{return null;}};
const serialize=row=>({id:row.run_ref,purpose:row.purpose,status:row.status,version:row.row_version,
  createdAt:row.created_at,reviewedAt:row.reviewed_at,model:row.model,provider:row.provider,
  ...publicOutput(row.output_text),reviewHistory:row.review_history ?? [],superseded:row.is_current===false,
  suggestedOwnerQueue:row.purpose==='triage' ? (safeJson(row.output_text)?.output?.potentialSpam ? 'general' : aiQueues[safeJson(row.output_text)?.output?.inquiryType] ?? 'general') : null});
function publicOutput(text){
  const value=safeJson(text)??{};
  return {state:value.state,output:value.output??null,sources:value.sources??[],costUsd:value.costUsd??null,error:value.error??null,automatic:Boolean(value.automation || value.template),template:Boolean(value.template),withDetails:Boolean(value.withDetails)};
}
const inquirySql=`SELECT q.inquiry_id,q.archived_at,r.inquiry_revision_id,r.inquiry_type_code,r.message,${partnerColumns},
  coalesce((SELECT array_agg(pillar_code) FROM src_course.inquiry_pillar WHERE inquiry_revision_id=r.inquiry_revision_id),'{}') AS pillars,
  coalesce((SELECT array_agg(support_code) FROM src_course.inquiry_support WHERE inquiry_revision_id=r.inquiry_revision_id),'{}') AS support
  FROM src_course.inquiry q JOIN LATERAL(SELECT * FROM src_course.inquiry_revision WHERE inquiry_id=q.inquiry_id ORDER BY version_no DESC LIMIT 1)r ON true LEFT JOIN src_course.inquiry_partnership p ON p.inquiry_id=q.inquiry_id WHERE q.inquiry_ref=$1 AND ${inquiryEditorScope('q', '$2')}`;
const figuresSql=`SELECT field_revision_id::text AS "revisionId",release_ref::text AS "releaseId",figure FROM src_course.donor_update_figures
  WHERE figure_date >= $1::date AND figure_date < ($1::date + interval '1 month') ORDER BY field_revision_id LIMIT 101`;

export function createAiService(db,{provider=createAiProvider(),monthlyLimit=300}={}) {
  let active=0;
  const tx=work=>db.transaction(async query=>{await query('SET LOCAL search_path=pg_catalog,src_course');return work(query);});
  async function generate({inquiryRef=null,purpose,month=null,requestId,user=null,manual=false}) {
    if (!keyOk(requestId) || !['triage','reply_draft','donor_update'].includes(purpose) ||
      (purpose==='donor_update' ? !monthOk(month) : !inquiryRef)) problem(422,'validation');
    if (active>=2) problem(429,'ai_busy');
    active++;
    try {
      const prepared=await tx(async query=>{
        let inquiry=null,sources=[];
        if(inquiryRef){inquiry=(await query(inquirySql,[inquiryRef,inquiryEditorSubject(user)])).rows[0];if(!inquiry || inquiry.archived_at)problem(404,'not_found');}
        else {sources=(await query(figuresSql,[month+'-01'])).rows;if(!sources.length)problem(422,'no_approved_figures');if(sources.length>100)problem(422,'too_many_figures');}
        const ref='AI-'+createHash('sha256').update(JSON.stringify([purpose,inquiryRef,month,requestId])).digest('hex');
        await lockAiBudget(query);
        const existing=(await query('SELECT * FROM src_course.ai_run WHERE run_ref=$1',[ref])).rows[0];
        if(existing)return {existing};
        const count=await readAiBudget(query);
        if(!manual && count.total>=monthlyLimit)problem(429,'ai_monthly_request_limit');
        const actor=user?await actorId(query,user):null;
        const signals=inquiry?inquirySignals(inquiry):null;
        const projection=signals ?? {approvedFigureCount:sources.length,pillars:['education','basic-needs','job-creation']};
        const envelope={state:'generating',output:null,sources,costUsd:null,withDetails:Boolean(inquiry?.participant_type)};
        const {rows:[row]}=await query(`INSERT INTO src_course.ai_run(run_ref,inquiry_revision_id,purpose,provider,model,prompt_version,input_field_allowlist,output_text,status,created_at,created_by,period_month)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,'draft',now(),$9,$10) RETURNING *`,[ref,inquiry?.inquiry_revision_id ?? null,purpose,manual?'manual':provider.provider,manual?'manual':provider.model,AI_PROMPT_VERSION,
          JSON.stringify(Object.keys(projection)),JSON.stringify(envelope),actor,month?month+'-01':null]);
        for(const source of sources){
          await query('INSERT INTO src_course.ai_source(ai_run_id,field_revision_id) VALUES($1,$2)',[row.ai_run_id,source.revisionId]);
          await query('INSERT INTO src_course.ai_public_source(ai_run_id,field_revision_id,release_ref,figure) VALUES($1,$2,$3,$4)',[row.ai_run_id,source.revisionId,source.releaseId,source.figure]);
        }
        return {row,projection,sources};
      });
      if(prepared.existing)return serialize(prepared.existing);
      let result;
      if(manual)result={ok:true,output:purpose==='triage'?{inquiryType:'other',pillar:'unknown',likelyValue:'unknown',potentialSpam:false,reason:'Manual recommendation awaiting staff completion.'}:purpose==='reply_draft'?{subject:'Thank you for your interest in SR&C',body:'Thank you for getting in touch. A staff member will review your inquiry.'}:{body:'Here is an update drawn from approved field records.'},provider:'manual',model:'manual',costUsd:0};
      else result=await provider.generate(purpose,prepared.projection);
      return tx(async query=>{
        const {rows:[row]}=await query(`UPDATE src_course.ai_run SET output_text=$2,status=$3,model=$4,provider=$5,row_version=row_version+1
          WHERE ai_run_id=$1 AND row_version=1 RETURNING *`,[prepared.row.ai_run_id,JSON.stringify({withDetails:Boolean(prepared.projection.partnership),state:result.ok?'ready':'failed',output:result.output ?? null,sources:prepared.sources,costUsd:result.costUsd ?? null,error:result.ok?null:result.error}),result.ok?'draft':'failed',result.model ?? provider.model,result.provider ?? provider.provider]);
        return serialize(row);
      });
    } finally {active--;}
  }
  async function review(ref,body,user) {
    if(!Number.isInteger(body?.version)||!['edit','approve','reject'].includes(body.action))problem(422,'validation');
    return tx(async query=>{
      const {rows:[row]}=await query(`SELECT a.* FROM src_course.ai_run a
        LEFT JOIN src_course.inquiry_revision r USING(inquiry_revision_id)
        LEFT JOIN src_course.inquiry q USING(inquiry_id)
        WHERE a.run_ref=$1 AND ${inquiryEditorScope('q', '$2')} FOR UPDATE OF a`,[ref,inquiryEditorSubject(user)]);
      if(!row)problem(404,'not_found');
      if(row.purpose==='donor_update'&&user.role!=='Admin')problem(403,'forbidden');
      if(row.row_version!==body.version || row.status!=='draft')problem(409,'stale_ai_run');
      const envelope=safeJson(row.output_text);
      if(envelope?.state!=='ready')problem(409,'ai_not_ready');
      if(row.purpose==='reply_draft' && body.action==='approve' &&
          (/[\r\n]/.test(envelope.output.subject) || /\[[^\]]+\]/.test(envelope.output.subject+' '+envelope.output.body))) {
        problem(422,'review_required');
      }
      if(row.inquiry_revision_id){
        const {rows:[source]}=await query(`SELECT q.archived_at,r.inquiry_revision_id::text AS latest, EXISTS(SELECT FROM src_course.inquiry_partnership WHERE inquiry_id=q.inquiry_id) AS details FROM src_course.inquiry_revision original
          JOIN src_course.inquiry q USING(inquiry_id) JOIN LATERAL(SELECT inquiry_revision_id FROM src_course.inquiry_revision WHERE inquiry_id=q.inquiry_id ORDER BY version_no DESC LIMIT 1)r ON true WHERE original.inquiry_revision_id=$1 AND ${inquiryEditorScope('q', '$2')} FOR UPDATE OF q`,[row.inquiry_revision_id,inquiryEditorSubject(user)]);
        if(!source && user.role==='Editor')problem(404,'not_found');
        if(!source||source.archived_at||source.latest!==String(row.inquiry_revision_id)||source.details!==Boolean(envelope.withDetails))problem(409,'source_changed');
      }
      if(row.purpose==='donor_update'){
        const {rows:[source]}=await query(`SELECT EXISTS(SELECT 1 FROM src_course.ai_public_source WHERE ai_run_id=$1) AND NOT EXISTS(
          SELECT 1 FROM src_course.ai_public_source s WHERE s.ai_run_id=$1 AND NOT EXISTS(SELECT 1 FROM src_course.donor_update_figures f WHERE f.release_ref=s.release_ref AND f.figure=s.figure)) AS valid`,[row.ai_run_id]);
        if(!source.valid)problem(409,'source_changed');
      }
      const actor=await actorId(query,user);
      if(body.action==='edit'){
        if(typeof body.reason!=='string'||!body.reason.trim()||body.reason.length>600)problem(422,'review_reason_required');
        try{validateAiOutput(row.purpose,body.output);}catch{problem(422,'invalid_ai_output');}
        await query(`INSERT INTO src_course.ai_override(ai_run_id,override_no,field_name,old_value,new_value,reason,actor_account_id,created_at)
          SELECT $1,coalesce(max(override_no),0)+1,'output',$2,$3,$4,$5,now() FROM src_course.ai_override WHERE ai_run_id=$1`,[row.ai_run_id,JSON.stringify(envelope.output),JSON.stringify(body.output),body.reason.trim(),actor]);
        envelope.output=body.output;
      }
      const status=body.action==='approve'?'approved':body.action==='reject'?'rejected':'draft';
      const {rows:[updated]}=await query(`UPDATE src_course.ai_run SET output_text=$2,status=$3,row_version=row_version+1,
        reviewed_by=CASE WHEN $3 IN ('approved','rejected') THEN $4::bigint ELSE NULL END,reviewed_at=CASE WHEN $3 IN ('approved','rejected') THEN now() ELSE NULL END
        WHERE ai_run_id=$1 RETURNING *`,[row.ai_run_id,JSON.stringify(envelope),status,actor]);
      await query(`INSERT INTO src_course.audit_event(event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary)
        VALUES($1,$2,$3,'ai_run',$4,now(),$5)`,[randomUUID(),actor,'ai.'+body.action,ref,'Staff '+body.action+' for '+row.purpose]);
      updated.review_history=(await query('SELECT reason,created_at AS at FROM src_course.ai_override WHERE ai_run_id=$1 ORDER BY override_no',[row.ai_run_id])).rows;
      return serialize(updated);
    });
  }
  async function currentTriage(inquiryRef,user=null){
    const {rows:[row]}=await db.query(`SELECT r.inquiry_revision_id::text AS source_revision,a.*
      FROM src_course.inquiry q JOIN LATERAL(SELECT inquiry_revision_id FROM src_course.inquiry_revision
        WHERE inquiry_id=q.inquiry_id ORDER BY version_no DESC LIMIT 1)r ON true
      LEFT JOIN LATERAL(SELECT * FROM src_course.ai_run a WHERE a.inquiry_revision_id=r.inquiry_revision_id AND a.purpose='triage' AND a.status<>'rejected' AND ${currentInputs}
        ORDER BY (a.status='approved') DESC,CASE WHEN pg_input_is_valid(a.output_text,'jsonb')
          THEN a.output_text::jsonb->>'state'='ready' ELSE false END DESC,a.created_at DESC,a.ai_run_id DESC LIMIT 1)a ON true
      WHERE q.inquiry_ref=$1 AND q.archived_at IS NULL AND ${inquiryEditorScope('q', '$2')}`,[inquiryRef,inquiryEditorSubject(user)]);
    if(!row)problem(404,'not_found');
    if(!row.run_ref)return {inquiryId:inquiryRef,sourceRevisionId:row.source_revision,state:'not_requested',requiresReview:true,result:null};
    const run=serialize(row);
    if(run.state==='ready'){
      try{validateAiOutput('triage',run.output);}catch{return {inquiryId:inquiryRef,sourceRevisionId:row.source_revision,state:'failed',requiresReview:true,result:null};}
    }
    return {inquiryId:inquiryRef,sourceRevisionId:row.source_revision,state:run.state??'failed',
      requiresReview:run.status!=='approved',result:run};
  }
  return {generate,review,currentTriage,configured:provider.configured};
}

export function registerAi(router,{requireStaff,wrap,fail},db,options={}) {
  const provider=options.provider??createAiProvider();
  const service=createAiService(db,{...options,provider});
  const automatic=createAiIntake(db,{provider,enabled:options.autoEnabled??process.env.AI_AUTO_TRIAGE==='true',
    startAt:options.autoStartAt??process.env.AI_AUTO_TRIAGE_FROM,monthlyLimit:options.monthlyLimit??300});
  const domainQuery=(sql,params)=>db.transaction(async query=>{await query('SET LOCAL search_path=pg_catalog,src_course');return query(sql,params);});
  const read=requireStaff({roles:['Admin','Editor']});
  const write=requireStaff({roles:['Admin','Editor'],write:true});
  const admin=requireStaff({roles:['Admin'],write:true});
  const handle=fn=>wrap(async(req,res)=>{try{await fn(req,res);}catch(error){if(error.aiCode)return fail(res,error.status,error.aiCode);throw error;}});
  // Only reviewers may read the message and form answers alongside each unsent draft.
  router.get('/mail/replies',read,handle(async(req,res)=>{
    const cursor=req.query.before??null;
    if(cursor!==null && (typeof cursor!=='string'||!/^\d{1,18}$/.test(cursor)))problem(422,'validation');
    const {rows}=await db.query(`SELECT a.*,q.inquiry_ref,r.submitted_name,r.submitted_email,r.message,
      r.inquiry_type_code,p.participant_type,p.goal,p.timing,p.details,p.contact_role,
      CASE WHEN p.use_original_organization THEN first.submitted_organization ELSE p.organization_name END AS affiliation,
      (SELECT json_agg(json_build_object('label',question_label,'answer',answer) ORDER BY question_code)
        FROM src_course.inquiry_partnership_answer WHERE inquiry_id=q.inquiry_id AND question_code NOT LIKE 'gift%') AS answers,
      (SELECT t.output_text FROM src_course.ai_run t WHERE t.inquiry_revision_id=r.inquiry_revision_id
         AND t.purpose='triage' AND t.status IN ('approved','draft') AND pg_input_is_valid(t.output_text,'jsonb')
         AND t.output_text::jsonb->>'state'='ready' AND coalesce(t.output_text::jsonb->>'withDetails','false')=(p.inquiry_id IS NOT NULL)::text
         ORDER BY (t.status='approved') DESC,t.ai_run_id DESC LIMIT 1) AS triage
      FROM src_course.ai_run a JOIN src_course.inquiry_revision r USING(inquiry_revision_id)
      JOIN src_course.inquiry q USING(inquiry_id)
      JOIN src_course.inquiry_revision first ON first.inquiry_id=q.inquiry_id AND first.version_no=1
      LEFT JOIN src_course.inquiry_partnership p ON p.inquiry_id=q.inquiry_id
      WHERE a.purpose='reply_draft' AND a.status IN ('draft','approved') AND q.archived_at IS NULL
        AND ($1::bigint IS NULL OR a.ai_run_id<$1) AND ${currentInputs} AND ${inquiryEditorScope('q', '$2')}
        AND NOT EXISTS(SELECT FROM src_course.inquiry_revision n WHERE n.inquiry_id=q.inquiry_id AND n.version_no>r.version_no)
        AND NOT EXISTS(SELECT FROM src_course.email_outbox o WHERE o.kind='approved_reply' AND o.inquiry_id=q.inquiry_id
          AND (o.ai_run_id=a.ai_run_id OR a.run_ref LIKE 'AI-AUTO-%') AND o.status NOT IN ('suppressed','failed'))
        AND EXISTS(SELECT FROM src_course.current_communication_permission c WHERE c.recipient_email=lower(btrim(first.submitted_email))
          AND c.action='grant' AND c.purpose='inquiry_followup')
        AND NOT EXISTS(SELECT FROM src_course.mail_suppression s WHERE s.recipient_email=lower(btrim(first.submitted_email)))
        AND lower(btrim(first.submitted_email))=lower(btrim(r.submitted_email))
      ORDER BY a.ai_run_id DESC LIMIT 26`,[cursor,inquiryEditorSubject(req.session.user)]);
    const items=rows.slice(0,25).map(row=>({
      inquiry:row.inquiry_ref,name:row.submitted_name,email:row.submitted_email,message:row.message,
      type:row.inquiry_type_code,triage:safeJson(row.triage)?.output??null,
      details:row.participant_type?{participant:row.participant_type,organization:row.affiliation,role:row.contact_role,
        goal:row.goal,timing:row.timing,notes:row.details,answers:row.answers??[]}:null,
      draft:serialize(row),
    }));
    res.set('Cache-Control','no-store').json({data:{items,next:rows.length>25?String(rows[24].ai_run_id):null}});
  }));
  router.get('/inquiries/:id/ai/triage',read,handle(async(req,res)=>{
    res.set('Cache-Control','no-store').json({data:await service.currentTriage(req.params.id,req.session.user)});
  }));
  router.get('/inquiries/:id/ai',read,handle(async(req,res)=>{
    const {rows}=await db.query(`SELECT a.*,(${currentInputs} AND NOT EXISTS(SELECT 1 FROM src_course.inquiry_revision latest WHERE latest.inquiry_id=q.inquiry_id AND latest.version_no>r.version_no)) AS is_current FROM src_course.ai_run a JOIN src_course.inquiry_revision r USING(inquiry_revision_id)
      JOIN src_course.inquiry q USING(inquiry_id) WHERE q.inquiry_ref=$1 AND ${inquiryEditorScope('q', '$2')} ORDER BY a.created_at DESC LIMIT 20`,[req.params.id,inquiryEditorSubject(req.session.user)]);
    for(const row of rows){row.review_history=(await db.query('SELECT reason,created_at AS at FROM src_course.ai_override WHERE ai_run_id=$1 ORDER BY override_no',[row.ai_run_id])).rows;}
    res.set('Cache-Control','no-store').json({data:{items:rows.map(serialize),configured:service.configured,automaticEnabled:automatic.enabled}});
  }));
  router.post('/inquiries/:id/ai',write,handle(async(req,res)=>{
    if(!['triage','reply_draft'].includes(req.body?.purpose))return fail(res,422,'validation');
    res.json({data:await service.generate({inquiryRef:req.params.id,purpose:req.body.purpose,requestId:req.body.requestId,user:req.session.user,manual:req.body.manual===true})});
  }));
  router.get('/donor-drafts',read,handle(async(req,res)=>{
    if(req.session.user.role!=='Admin')return fail(res,403,'forbidden');
    const {rows}=await db.query("SELECT * FROM src_course.ai_run WHERE purpose='donor_update' ORDER BY created_at DESC LIMIT 20");
    for(const row of rows){row.review_history=(await db.query('SELECT reason,created_at AS at FROM src_course.ai_override WHERE ai_run_id=$1 ORDER BY override_no',[row.ai_run_id])).rows;}
    res.set('Cache-Control','no-store').json({data:{items:rows.map(serialize),configured:service.configured}});
  }));
  router.post('/donor-drafts',admin,handle(async(req,res)=>res.json({data:await service.generate({purpose:'donor_update',month:req.body?.month,requestId:req.body?.requestId,user:req.session.user,manual:req.body?.manual===true})})));
  router.patch('/ai-runs/:id',write,handle(async(req,res)=>res.json({data:await service.review(req.params.id,req.body,req.session.user)})));
  router.get('/ai-runs/:id/approved-copy',read,handle(async(req,res)=>{
    const {rows:[row]}=await db.query(`SELECT a.* FROM src_course.ai_run a
      LEFT JOIN src_course.inquiry_revision r USING(inquiry_revision_id)
      LEFT JOIN src_course.inquiry q USING(inquiry_id)
      WHERE a.run_ref=$1 AND ${inquiryEditorScope('q', '$2')}`,[req.params.id,inquiryEditorSubject(req.session.user)]);
    if(!row||row.status!=='approved')return fail(res,409,'approval_required');
    if(row.purpose==='donor_update'){
      if(req.session.user.role!=='Admin')return fail(res,403,'forbidden');
      const {rows:[source]}=await domainQuery(`SELECT EXISTS(SELECT 1 FROM src_course.ai_public_source WHERE ai_run_id=$1) AND NOT EXISTS(
        SELECT 1 FROM src_course.ai_public_source s WHERE s.ai_run_id=$1 AND NOT EXISTS(SELECT 1 FROM src_course.donor_update_figures f WHERE f.release_ref=s.release_ref AND f.figure=s.figure)) AS valid`,[row.ai_run_id]);
      if(!source.valid)return fail(res,409,'source_changed');
    }else{
      const {rows:[source]}=await db.query(`SELECT q.archived_at,r.inquiry_revision_id::text AS latest, EXISTS(SELECT FROM src_course.inquiry_partnership WHERE inquiry_id=q.inquiry_id) AS details FROM src_course.inquiry_revision original
        JOIN src_course.inquiry q USING(inquiry_id) JOIN LATERAL(SELECT inquiry_revision_id FROM src_course.inquiry_revision WHERE inquiry_id=q.inquiry_id ORDER BY version_no DESC LIMIT 1)r ON true WHERE original.inquiry_revision_id=$1 AND ${inquiryEditorScope('q', '$2')}`,[row.inquiry_revision_id,inquiryEditorSubject(req.session.user)]);
      if(!source||source.archived_at||source.latest!==String(row.inquiry_revision_id)||source.details!==Boolean(safeJson(row.output_text)?.withDetails))return fail(res,409,'source_changed');
    }
    res.set('Cache-Control','no-store').json({data:serialize(row)});
  }));
  router.get('/ai/sources/:id',handle(async(req,res)=>{
    if(!/^[a-f0-9-]{36}$/i.test(req.params.id))return fail(res,404,'not_found');
    const {rows:[source]}=await domainQuery('SELECT release_ref,figure FROM src_course.donor_update_figures WHERE release_ref::text=$1',[req.params.id]);
    if(!source)return fail(res,404,'not_found');
    res.set('Cache-Control','no-store').json({data:source});
  }));
  return {...service,automatic};
}
