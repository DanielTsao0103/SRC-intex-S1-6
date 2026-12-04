import {randomUUID} from 'node:crypto';
import {AI_PROMPT_VERSION,inquirySignals,validateAiOutput} from './ai-provider.mjs';
import {lockAiBudget,readAiBudget} from './ai-budget.mjs';

const retryable=error=>error==='provider_or_format_failure'||error==='provider_incomplete'||error==='provider_http_429'||/^provider_http_5\d\d$/.test(error);
// The follow-up is append-only and can be submitted once. Its presence identifies the source version.
export const partnerColumns = `p.participant_type,p.goal,p.timing,p.details,
  coalesce(r.giving_range='receipt',false) AS receipt_requested,
  EXISTS(SELECT FROM src_course.inquiry_partnership_answer
    WHERE inquiry_id=q.inquiry_id AND question_code='giftRequest') AS gift_reported,
  (SELECT jsonb_object_agg(question_code,answer) FROM src_course.inquiry_partnership_answer
   WHERE inquiry_id=q.inquiry_id AND question_code NOT LIKE 'gift%') AS answers`;
// Only one partnership response can exist. A later response supersedes any earlier approval.
export const currentInputs = `(CASE WHEN pg_input_is_valid(a.output_text,'jsonb')
    THEN coalesce(a.output_text::jsonb->>'withDetails','false') ELSE 'false' END =
    (EXISTS(SELECT FROM src_course.inquiry_partnership form WHERE form.inquiry_id=q.inquiry_id))::text)`;
const sourceSql=`SELECT q.archived_at,r.inquiry_revision_id,r.inquiry_type_code,r.message,${partnerColumns},
  coalesce((SELECT array_agg(pillar_code) FROM src_course.inquiry_pillar WHERE inquiry_revision_id=r.inquiry_revision_id),'{}') AS pillars,
  coalesce((SELECT array_agg(support_code) FROM src_course.inquiry_support WHERE inquiry_revision_id=r.inquiry_revision_id),'{}') AS support
  FROM src_course.inquiry_revision original JOIN src_course.inquiry q USING(inquiry_id)
  JOIN LATERAL(SELECT * FROM src_course.inquiry_revision WHERE inquiry_id=q.inquiry_id ORDER BY version_no DESC LIMIT 1)r ON true
  LEFT JOIN src_course.inquiry_partnership p ON p.inquiry_id=q.inquiry_id
  WHERE original.inquiry_revision_id=$1`;

// A failed provider run stays in history. This separate local draft requires staff completion.
function staffTemplate({ declaredType, signals, triage, partnership }) {
  const topic = {
    donor: 'giving to SR&C', funder: 'funding a project', university: 'a university project',
    business: 'a business partnership', 'volunteer/mentor': 'volunteering with SR&C',
    other: 'working with SR&C',
  }[triage?.inquiryType ?? declaredType] ?? 'working with SR&C';
  const prompts = [
    signals.receiptReview && 'Ask an administrator to check the gift and issuer. Do not confirm payment or deductibility.',
    signals.asksAboutRequirements && 'Explain the requirements and qualifications.',
    signals.asksAboutCosts && 'Confirm costs or fees.',
    signals.asksAboutTiming && 'Check the requested timing and explain the schedule.',
    signals.asksAboutProcess && 'Explain how to get started.',
    partnership?.choices.nextStep === 'Email me to arrange a call' && 'Suggest a time and contact for a call.',
    'Answer any other questions and give one verified next step.',
  ].filter(Boolean).map(text => '[' + text + ']');
  return { subject: 'Your questions about ' + topic,
    body: ['Hello,', 'Thank you for your interest in ' + topic + '.', ...prompts, 'The SR&C team'].join('\n\n') };
}

async function addTemplate(query, row, envelope, source) {
  if (!source || source.archived_at || String(source.inquiry_revision_id) !== String(row.inquiry_revision_id)
    || Boolean(source.participant_type) !== Boolean(envelope.withDetails)) return;
  const ref = 'AI-AUTO-LOCAL-' + row.inquiry_revision_id + (envelope.withDetails ? '-details' : '') + '-v1';
  const output = staffTemplate({ ...inquirySignals(source), triage: envelope.triage });
  const draft = { state:'ready', withDetails:Boolean(envelope.withDetails), output, sources:[], costUsd:0, template:true };
  await query(`INSERT INTO src_course.ai_run(run_ref,inquiry_revision_id,purpose,provider,model,prompt_version,
      input_field_allowlist,output_text,status,created_at)
    SELECT $1,$2,'reply_draft','manual','staff-template-v1',$3,'[]',$4,'draft',now()
    WHERE NOT EXISTS(SELECT FROM src_course.ai_run a JOIN src_course.inquiry_revision r USING(inquiry_revision_id)
      JOIN src_course.inquiry q USING(inquiry_id) WHERE a.inquiry_revision_id=$2 AND a.purpose='reply_draft'
      AND a.status<>'failed' AND ${currentInputs})
    ON CONFLICT(run_ref) DO NOTHING`, [ref,row.inquiry_revision_id,AI_PROMPT_VERSION,JSON.stringify(draft)]);
}

// The pending ai_run is the durable work record, committed with the inquiry.
// No new tables, credentials, personal-data copies or provider calls in intake.
export function createAiIntake(db,{provider,enabled=false,draftReplies=true,startAt=null,monthlyLimit=300,pollMs=5000,leaseMs=120000,maxAttempts=3}={}) {
  let running=false,timer=null,inFlight=null;
  const cutover=typeof startAt==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(startAt)&&Number.isFinite(Date.parse(startAt))?startAt:null;
  const tx=work=>db.transaction(async query=>{await query('SET LOCAL search_path=pg_catalog,src_course');return work(query);});
  async function enqueue(query,{inquiryRevisionId,withDetails=false,triage=null}) {
    if(!enabled)return;
    const purpose=triage?'reply_draft':'triage';
    const ref=`AI-AUTO-${triage?'REPLY-':''}${inquiryRevisionId}${withDetails?'-details':''}-v1`;
    const envelope={state:'queued',output:null,sources:[],costUsd:null,error:null,withDetails,
      ...(triage?{triage}:{}),
      automation:{attemptCount:0,attemptsThisMonth:0,budgetMonth:null,nextAttemptAt:null,leaseUntil:null,leaseToken:null}};
    await query(`INSERT INTO src_course.ai_run(run_ref,inquiry_revision_id,purpose,provider,model,prompt_version,input_field_allowlist,output_text,status,created_at)
      VALUES($1,$2,$8,$3,$4,$5,$6,$7,'draft',now()) ON CONFLICT(run_ref) DO NOTHING`,
      [ref,inquiryRevisionId,provider.provider,provider.model,AI_PROMPT_VERSION,
        JSON.stringify(['declaredType','declaredPillars','supportTypes','signals','partnership',...(triage?['triage']:[])]),JSON.stringify(envelope),purpose]);
  }
  // A rolling release can leave a terminal failure on the previous worker.
  // Recover only current, unhandled runs from the two-form workflow once at startup.
  let checkedFailures=false;
  async function recoverFailed() {
    await tx(async query=>{
      const {rows}=await query(`SELECT a.* FROM src_course.ai_run a
        JOIN src_course.inquiry_revision r USING(inquiry_revision_id)
        JOIN src_course.inquiry q USING(inquiry_id)
        WHERE a.status='failed' AND a.run_ref LIKE 'AI-AUTO-%' AND a.prompt_version=$1
          AND q.archived_at IS NULL AND ${currentInputs}
          AND a.output_text::jsonb->>'error'<>'source_changed'
          AND NOT EXISTS(SELECT FROM src_course.ai_run newer WHERE newer.inquiry_revision_id=a.inquiry_revision_id
            AND newer.ai_run_id>a.ai_run_id AND newer.purpose IN ('triage','reply_draft'))
          AND NOT EXISTS(SELECT FROM src_course.email_outbox o WHERE o.inquiry_id=q.inquiry_id AND o.kind='approved_reply')`,
        [AI_PROMPT_VERSION]);
      for(const row of rows) {
        const {rows:[source]}=await query(sourceSql,[row.inquiry_revision_id]);
        await addTemplate(query,row,JSON.parse(row.output_text),source);
      }
    });
    checkedFailures=true;
  }
  async function claim() {
    return tx(async query=>{
      await lockAiBudget(query);
      const {rows:[row]}=await query(`SELECT * FROM src_course.ai_run
        WHERE run_ref LIKE 'AI-AUTO-%' AND purpose IN ('triage','reply_draft') AND status='draft' AND (
          (output_text::jsonb->>'state'='queued' AND coalesce((output_text::jsonb #>> '{automation,nextAttemptAt}')::timestamptz,'-infinity')<=clock_timestamp()) OR
          (output_text::jsonb->>'state'='generating' AND (output_text::jsonb #>> '{automation,leaseUntil}')::timestamptz<=clock_timestamp()))
        ORDER BY created_at,ai_run_id FOR UPDATE SKIP LOCKED LIMIT 1`);
      if(!row)return null;
      const envelope=JSON.parse(row.output_text),job=envelope.automation;
      if(envelope.state==='generating'){job.costIncomplete=true;envelope.costUsd=null;}
      const {rows:[source]}=await query(sourceSql,[row.inquiry_revision_id]);
      const sourceChanged=!source||source.archived_at||String(source.inquiry_revision_id)!==String(row.inquiry_revision_id)
        ||Boolean(source.participant_type)!==Boolean(envelope.withDetails);
      if(sourceChanged||job.attemptCount>=maxAttempts){
        envelope.state='failed';envelope.error=sourceChanged?'source_changed':'automatic_attempt_limit';
        job.leaseToken=null;job.leaseUntil=null;
        await query(`UPDATE src_course.ai_run SET status='failed',output_text=$2,row_version=row_version+1 WHERE ai_run_id=$1`,[row.ai_run_id,JSON.stringify(envelope)]);
        if(!sourceChanged && draftReplies)await addTemplate(query,row,envelope,source);
        return null;
      }
      const budget=await readAiBudget(query);
      if(budget.total>=monthlyLimit){
        envelope.state='queued';envelope.error='ai_monthly_request_limit';
        job.nextAttemptAt=budget.next_month;job.leaseToken=null;job.leaseUntil=null;
        await query('UPDATE src_course.ai_run SET output_text=$2,row_version=row_version+1 WHERE ai_run_id=$1',[row.ai_run_id,JSON.stringify(envelope)]);
        return null;
      }
      job.attemptsThisMonth=job.budgetMonth===budget.month?job.attemptsThisMonth+1:1;
      job.budgetMonth=budget.month;job.attemptCount++;job.leaseToken=randomUUID();
      job.leaseUntil=new Date(new Date(budget.now).getTime()+leaseMs).toISOString();job.nextAttemptAt=null;
      envelope.state='generating';envelope.error=null;
      await query('UPDATE src_course.ai_run SET output_text=$2,row_version=row_version+1 WHERE ai_run_id=$1',[row.ai_run_id,JSON.stringify(envelope)]);
      return {row,envelope,projection:{...inquirySignals(source),...(envelope.triage?{triage:envelope.triage}:{})}};
    });
  }
  async function processOne() {
    if(!enabled||!provider.configured)return false;
    if(draftReplies && !checkedFailures)await recoverFailed();
    // During a rolling release an old instance may accept a form without the
    // new hook. Recover only revisions received after the explicit cutover.
    if(cutover)await tx(async query=>{
      const {rows}=await query(`SELECT r.inquiry_revision_id FROM src_course.inquiry q
        JOIN LATERAL(SELECT inquiry_revision_id,created_at FROM src_course.inquiry_revision
          WHERE inquiry_id=q.inquiry_id ORDER BY version_no DESC LIMIT 1)r ON true
        WHERE q.archived_at IS NULL AND r.created_at >= $1::timestamptz
          AND NOT EXISTS(SELECT 1 FROM src_course.ai_run a WHERE a.run_ref='AI-AUTO-'||r.inquiry_revision_id||'-v1'
            OR (a.inquiry_revision_id=r.inquiry_revision_id AND a.purpose='triage' AND a.status='approved'))
        ORDER BY r.inquiry_revision_id LIMIT 10`,[cutover]);
      for(const row of rows)await enqueue(query,{inquiryRevisionId:row.inquiry_revision_id});
    });
    const item=await claim();
    if(!item)return false;
    let result;
    try{
      result=await provider.generate(item.row.purpose,item.projection);
      if(result.ok)validateAiOutput(item.row.purpose,result.output);
    }catch{result={ok:false,error:'provider_or_format_failure'};}
    const error=result.ok?null:typeof result.error==='string'&&/^[a-z0-9_]{1,70}$/.test(result.error)?result.error:'provider_or_format_failure';
    await tx(async query=>{
      const {rows:[current]}=await query(`SELECT * FROM src_course.ai_run WHERE ai_run_id=$1 FOR UPDATE`,[item.row.ai_run_id]);
      const currentEnvelope=JSON.parse(current.output_text);
      // An expired worker cannot overwrite a later attempt, review or result.
      if(current.status!=='draft'||currentEnvelope.automation?.leaseToken!==item.envelope.automation.leaseToken)return;
      const {rows:[source]}=await query(sourceSql,[current.inquiry_revision_id]);
      const changed=!source||source.archived_at||String(source.inquiry_revision_id)!==String(current.inquiry_revision_id)
        ||Boolean(source.participant_type)!==Boolean(currentEnvelope.withDetails);
      const job=currentEnvelope.automation;
      const retry=!changed&&!result.ok&&retryable(error)&&job.attemptCount<maxAttempts;
      const now=(await query('SELECT clock_timestamp() AS now')).rows[0].now;
      job.leaseToken=null;job.leaseUntil=null;
      job.nextAttemptAt=retry?new Date(new Date(now).getTime()+30000*2**(job.attemptCount-1)).toISOString():null;
      const usable=result.ok&&!changed;
      const reportedCost=typeof result.costUsd==='number'&&Number.isFinite(result.costUsd)&&result.costUsd>=0;
      job.costIncomplete=job.costIncomplete||!reportedCost;
      const next={withDetails:Boolean(currentEnvelope.withDetails),...(currentEnvelope.triage?{triage:currentEnvelope.triage}:{}),state:usable?'ready':retry?'queued':'failed',output:usable?result.output:null,sources:[],
        costUsd:job.costIncomplete?null:(currentEnvelope.costUsd??0)+result.costUsd,
        error:changed?'source_changed':error,automation:job};
      await query(`UPDATE src_course.ai_run SET output_text=$2,status=$3,model=$4,provider=$5,row_version=row_version+1 WHERE ai_run_id=$1`,
        [current.ai_run_id,JSON.stringify(next),usable||retry?'draft':'failed',result.model??current.model,result.provider??current.provider]);
      if(draftReplies && !changed && !usable && !retry)await addTemplate(query,current,next,source);
      // Commit the draft job with triage, never with an outbound mail job.
      if (usable && draftReplies && current.purpose==='triage') {
        const { inquiryType, pillar, likelyValue, potentialSpam } = result.output;
        await enqueue(query,{inquiryRevisionId:current.inquiry_revision_id,withDetails:next.withDetails,
          triage:{inquiryType,pillar,likelyValue,potentialSpam}});
      }
    });
    return true;
  }
  function runOnce() {
    if(inFlight)return inFlight;
    const task=processOne();inFlight=task;
    void task.finally(()=>{if(inFlight===task)inFlight=null;}).catch(()=>{});
    return task;
  }
  function schedule(delay=pollMs){
    if(!running)return;
    clearTimeout(timer);
    timer=setTimeout(async()=>{
      let more=false;
      try{more=await runOnce();}catch{console.warn(JSON.stringify({event:'ai_intake_worker_deferred'}));}
      finally{schedule(more?0:pollMs);}
    },delay);timer.unref();
  }
  return {enabled,enqueue,runOnce,
    start(){if(enabled&&!running){running=true;schedule(0);}},
    wake(){if(running&&!inFlight)schedule(0);},
    async stop(){running=false;clearTimeout(timer);await inFlight?.catch(()=>{});},
  };
}
