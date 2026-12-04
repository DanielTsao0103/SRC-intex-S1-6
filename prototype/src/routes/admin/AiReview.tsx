import { useEffect,useMemo,useRef,useState } from 'react';
import { aiApi,type AiRun } from '../../data/aiApi';
import { currentUser } from '../../data/authApi';
import { useDraftWarning } from '../../editor/useDraftWarning';
import { Control,Panel,timestamp } from './shared';

type OwnerSuggestion = { suggestedOwner?: string; keepingOwner?: boolean };
export function AiInquiryPanel({id,suggestedOwner,keepingOwner}:{id:string}&OwnerSuggestion){
  return <AiWorkspace key={id} path={`/api/v1/inquiries/${id}/ai`} suggestedOwner={suggestedOwner} keepingOwner={keepingOwner} />;
}
export function AiDonorUpdates(){return currentUser()?.role==='Admin'?<AiWorkspace path="/api/v1/donor-drafts" donor />:<p>Donor-update drafts are available to an Admin.</p>;}
function AiWorkspace({path,donor=false,suggestedOwner,keepingOwner}:{path:string;donor?:boolean}&OwnerSuggestion){
  const api=useMemo(aiApi,[]);
  const [items,setItems]=useState<AiRun[]>([]),[configured,setConfigured]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  const [automatic,setAutomatic]=useState(false);
  const [month,setMonth]=useState(()=>new Date().toISOString().slice(0,7));
  const retryKeys=useRef<Record<string,string>>({});
  const alive=useRef(true);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false};},[]);
  async function load(){const result=await api.list(path);if(alive.current){setItems(result.data.items);setConfigured(result.data.configured);setAutomatic(result.data.automaticEnabled);}}
  useEffect(()=>{void load().catch(()=>{if(alive.current)setNotice('AI history could not load. Manual inquiry tools remain available.');});},[path]);
  useEffect(()=>{
    if(!items.some(row=>row.automatic&&(row.state==='queued'||row.state==='generating')))return;
    const timer=window.setTimeout(()=>{void load().catch(()=>{if(alive.current)setNotice('Automatic status could not refresh. Reload AI history to check it.');});},10000);
    return()=>window.clearTimeout(timer);
  },[items,path]);
  async function generate(purpose:string,manual=false){
    setBusy(true);setNotice('');
    const key=purpose+':'+month+':'+manual;
    retryKeys.current[key]??=crypto.randomUUID();
    try{
      const {data}=await api.generate(path,{purpose,month,manual,requestId:retryKeys.current[key]});
      if(!alive.current)return;
      delete retryKeys.current[key];setItems(old=>[data,...old.filter(row=>row.id!==data.id)]);
      setNotice(data.status==='failed'?'AI was unavailable. Create a manual draft or retry later. Your inquiry is preserved.':'Draft saved. Review it before approval.');
    }catch{if(alive.current)setNotice('Draft could not finish. Reload AI history before retrying; manual processing is available.');}
    finally{if(alive.current)setBusy(false);}
  }
  return <Panel title={donor?'Donor update drafts':'AI assistance'}>
    <p>{donor?'Uses approved, publicly cleared field figures for the selected month. Figures and source references are added by the application.':'Uses selected inquiry fields and coarse message signals. Names, contact details, raw messages, photos and private notes are never sent to the model.'}</p>
    <p>Suggestions can be wrong. Staff review is required. AI drafts stay private until reviewed. Approval alone does not send a message.</p>
    {!donor&&automatic&&<p>New inquiries and additional details trigger triage and a reply draft. Review replies in the Email workspace.</p>}
    {!configured&&<p>The AI service is not configured. Manual drafts remain available.</p>}
    {donor&&<Control label="Reporting month"><input type="month" required value={month} onChange={event=>setMonth(event.target.value)} /></Control>}
    <div className="admin-filters">
      {(donor?['donor_update']:['triage','reply_draft']).map(purpose=><div key={purpose}>
        <button disabled={busy||!configured||(donor&&!month)} onClick={()=>generate(purpose)}>Generate {purpose==='triage'?'triage':purpose==='reply_draft'?'reply draft':'donor update'}</button>{' '}
        <button className="button-secondary" disabled={busy||(donor&&!month)} onClick={()=>generate(purpose,true)}>Create manual {purpose==='triage'?'triage':purpose==='reply_draft'?'reply':'donor update'}</button>
      </div>)}
      <button className="button-secondary" disabled={busy} onClick={()=>load().catch(()=>setNotice('AI history is temporarily unavailable.'))}>Reload AI history</button>
    </div>
    <p role="status" aria-live="polite">{notice}</p>
    {!items.length&&<p>No saved AI drafts yet.</p>}
    {items.map(row=><AiRunReview key={row.id+':'+row.version} row={row} suggestedOwner={suggestedOwner} keepingOwner={keepingOwner}
      onChange={next=>setItems(old=>old.map(item=>item.id===next.id?next:item))} />)}
  </Panel>;
}
export function AiRunReview({row,onChange,onDirty,suggestedOwner,keepingOwner}:{row:AiRun;onChange:(row:AiRun)=>void;onDirty?:(dirty:boolean)=>void}&OwnerSuggestion){
  const api=useMemo(aiApi,[]);
  const [output,setOutput]=useState(row.output??{}),[reason,setReason]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  const dirty=JSON.stringify(output)!==JSON.stringify(row.output??{});
  useDraftWarning(dirty,'Leave and discard unsaved AI draft edits?');
  useEffect(()=>{onDirty?.(dirty);return()=>onDirty?.(false);},[dirty,onDirty]);
  const unresolved=row.purpose==='reply_draft' && /\[[^\]]+\]/.test(String(output.body)+' '+String(output.subject));
  const editable=!row.superseded&&row.status==='draft'&&row.state==='ready';
  async function review(action:'edit'|'approve'|'reject'){
    setBusy(true);setNotice('');
    try{const result=await api.review(row,action,output,reason);onChange(result.data);}
    catch{setNotice('Review was not confirmed. Keep your edits and reload history to check the saved version or changed sources.');}
    finally{setBusy(false);}
  }
  const change=(key:string,value:string|boolean)=>setOutput(old=>({...old,[key]:value}));
  return <article className="admin-panel">
    <h3>{row.purpose==='triage'?'Inquiry triage':row.purpose==='reply_draft'?'Reply draft':'Donor update'} · {row.status}</h3>
    <p>{timestamp(row.createdAt)} · {row.provider} / {row.model}{row.costUsd!=null?` · Reported cost $${row.costUsd.toFixed(6)}`:''}</p>
    {row.superseded&&<p>Earlier version. Review the latest information before sending.</p>}
    {row.template&&<p>AI generation failed. This is a local template. Check every question against the forms before sending.</p>}
    {row.withDetails&&<p>Includes the additional partnership form.</p>}
    {row.state==='queued'&&<p>{row.error==='ai_monthly_request_limit'?'AI assistance is waiting for the next monthly request allowance. Manual processing remains available.':'AI assistance is queued. Temporary provider failures are retried a limited number of times.'}</p>}
    {row.state==='generating'&&<p>{row.automatic?'AI assistance is processing. Interrupted work is recovered by the server.':'Generation has not finished. Reload history; a server interruption may require a new attempt.'}</p>}
    {row.status==='failed'&&<p>Manual review needed. No usable output was saved.</p>}
    {row.output&&<>
      {row.purpose==='triage'?<>
        {([['inquiryType','Suggested category',['donor','funder','university','business','volunteer/mentor','other']],['pillar','Suggested pillar',['education','basic-needs','job-creation','unknown']],['likelyValue','Opportunity fit',['low','medium','high','unknown']]] as const).map(([key,label,values])=><Control key={key} label={label}><select disabled={!editable||busy} value={String(output[key])} onChange={e=>change(key,e.target.value)}>{values.map(value=><option key={value}>{value}</option>)}</select></Control>)}
        <label><input type="checkbox" disabled={!editable||busy} checked={output.potentialSpam===true} onChange={e=>change('potentialSpam',e.target.checked)} />Possible spam</label>
        <Control label="Triage explanation"><textarea maxLength={600} disabled={!editable||busy} value={String(output.reason??'')} onChange={e=>change('reason',e.target.value)} /></Control>
        <p>Suggested queue: {row.suggestedOwnerQueue}.</p>
        {!row.superseded&&row.status!=='rejected'&&(suggestedOwner
          ? <p>Suggested owner: <strong>{suggestedOwner}</strong>. {keepingOwner
            ? 'They already own this inquiry.'
            : 'They have the fewest open inquiries among eligible staff. Confirm or choose another owner under Status and owner.'}</p>
          : <p>Review the owner under Status and owner.</p>)}
      </>:<>
        {row.purpose==='reply_draft'&&<Control label="Reply subject"><input maxLength={160} disabled={!editable||busy} value={String(output.subject??'')} onChange={e=>change('subject',e.target.value)} /></Control>}
        <Control label="Draft text"><textarea rows={6} maxLength={4000} disabled={!editable||busy} value={String(output.body??'')} onChange={e=>change('body',e.target.value)} /></Control>
      </>}
      {row.sources.length>0&&<><h4>Protected source figures</h4><ul>{row.sources.map(source=><li key={source.releaseId}>{source.figure} · <a href={`/api/v1/ai/sources/${source.releaseId}`} target="_blank" rel="noreferrer">Verify source</a></li>)}</ul><p>These figures are calculated by the application. Enter no numbers or citations in the donor introduction.</p></>}
      {editable&&<>
        <Control label="Reason for correction"><input maxLength={600} disabled={busy} value={reason} onChange={e=>setReason(e.target.value)} /></Control>
        <button disabled={busy||!dirty||!reason.trim()} onClick={()=>review('edit')}>Save correction</button>{' '}
        {unresolved&&<p role="alert">Replace the bracketed prompts with verified information before approving.</p>}
        <button disabled={busy||dirty||unresolved} onClick={()=>review('approve')}>Approve {row.purpose==='triage'?'triage':'draft'}</button>{' '}
        <button className="button-secondary" disabled={busy||dirty} onClick={()=>review('reject')}>Reject draft</button>
      </>}
      {!row.superseded&&row.status==='approved'&&row.purpose!=='triage'&&<button onClick={async()=>{
        try{
          const {data:fresh}=await api.approvedCopy(row);
          const text=[fresh.output?.subject,fresh.output?.body,...fresh.sources.map(source=>`${source.figure} [source ${source.releaseId}] ${window.location.origin}/api/v1/ai/sources/${source.releaseId}`)].filter(Boolean).join('\n\n');
          await navigator.clipboard.writeText(text);setNotice('Current approval and sources checked. Draft copied; review the recipient before sending.');
        }catch{setNotice('Copy is unavailable: approval, sources or clipboard access may have changed. Reload history before sending.');}
      }}>Copy approved draft</button>}
      {!!row.reviewHistory?.length&&<details><summary>Correction history ({row.reviewHistory.length})</summary><ul>{row.reviewHistory.map((event,index)=><li key={index}>{timestamp(event.at)} · {event.reason}</li>)}</ul></details>}
    </>}
    <p role="status">{notice}</p>
  </article>;
}
