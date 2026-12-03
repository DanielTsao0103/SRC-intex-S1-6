import { useState } from 'react';
import type { LocalRecord } from './storage';
import { bootstrap, captureSignature, readJobs, sendVisit, type Bootstrap, type VisitJob } from './connection';
export function VisitConnection({records,disabled}:{records:LocalRecord[];disabled:boolean}) {
  const [info,setInfo]=useState<Bootstrap|null>(null);const [jobs,setJobs]=useState<VisitJob[]>([]);
  const [selection,setSelection]=useState<Record<string,string>>({});const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
  async function check(){setBusy(true);setMessage('');try{const data=await bootstrap();setInfo(data);setJobs(await readJobs());setMessage('Connected. Select the actual database target before sending a test visit.');}catch(error){setInfo(null);setMessage(error instanceof Error?error.message:'Connection unavailable.');}finally{setBusy(false);}}
  async function send(record:LocalRecord){
    const selected=selection[record.id];if(selected===undefined||selected==='')return;
    const target=info?.targets[Number(selected)];if(!target)return;
    setBusy(true);setMessage('');
    try{const job=await sendVisit(record,target);setJobs(await readJobs());setMessage(job.signature===captureSignature(record)?'Server receipt saved. The visit is delivered for staff review; approval is separate.':'The previously pending snapshot was delivered. Your newer local edits are retained; send again to submit their revision.');}
    catch(error){setMessage(error instanceof Error?error.message:'Could not send. Keep your local record and retry.');}finally{setBusy(false);}
  }
  return <section aria-label="Database visit connection"><h3>Database connection: test visits</h3>
    <p>This first connection sends text-only visits to the real staff review API when enabled. Photos, stories, people counts and business metrics remain local. Use synthetic data while account isolation and the full workflow are being completed.</p>
    <p><a href="../#/login">Staff sign in</a> · <a href="../#/admin/field-review">Open staff review</a></p>
    <button type="button" disabled={busy||disabled} onClick={()=>void check()}>Check database connection</button>
    <p role="status">{message}</p>
    {info&&<><p>Connected staff account: {info.staffId}. Database recorder: {info.actorId}.</p>
    {records.filter(record=>!record.trashedAt&&record.status==='queued').map(record=>{
      const job=jobs.find(item=>item.recordId===record.id);const delivered=Boolean(job?.receipt&&job.signature===captureSignature(record));
      return <div key={record.id}><h4>{record.data.project} · {record.id}</h4>
        {job?.receipt&&<p>Delivered revision {job.receipt.revisionId}. Staff review may have changed; check staff review for current status.</p>}
        {job&&!job.receipt&&<p>A pending snapshot is retained. Retrying sends that same snapshot before any newer edits.</p>}
        <label>Actual project/business and pillar<select value={selection[record.id]??''} onChange={event=>setSelection(old=>({...old,[record.id]:event.target.value}))} disabled={busy}>
          <option value="">Select the database target</option>{info.targets.map((target,index)=><option key={`${target.kind}:${target.id}:${target.pillar}`} value={index}>{target.name} · {target.kind} · {target.pillar}</option>)}
        </select></label>{job&&<p>This entry is bound to {job.target.name} · {job.target.pillar}. Revisions retain that target.</p>}
        <button type="button" disabled={busy||disabled||(selection[record.id]??'')===''||delivered||record.data.entryType!=='visit'||Boolean(record.photos?.length)||Boolean(record.conflictOf)||records.some(other=>other.conflictOf===record.id)} onClick={()=>void send(record)}>{delivered?'This saved version was delivered':job&&!job.receipt?'Retry pending visit':'Send test visit'}</button>
      </div>;
    })}</>}
  </section>;
}
