import { createApiClient,isRecord } from './http';
import { currentCsrfToken } from './authApi';
export interface AiRun {
  id:string;purpose:'triage'|'reply_draft'|'donor_update';status:'draft'|'approved'|'rejected'|'failed';version:number;
  state:'queued'|'generating'|'ready'|'failed';output:Record<string,string|boolean>|null;model:string;provider:string;automatic?:boolean;template?:boolean;withDetails?:boolean;superseded?:boolean;
  suggestedOwnerQueue:string|null;error?:string;costUsd:number|null;createdAt:string;
  sources:{revisionId:string;releaseId:string;figure:string}[];
  reviewHistory?:{reason:string;at:string}[];
}
export function decodeAiRun(value:unknown):AiRun {
  if(!isRecord(value)||typeof value.id!=='string'||!Number.isInteger(value.version)||!['draft','approved','rejected','failed'].includes(String(value.status))
    ||!['triage','reply_draft','donor_update'].includes(String(value.purpose))||!Array.isArray(value.sources)
    ||!(value.output===null||isRecord(value.output)))throw Error('Invalid AI result.');
  return value as unknown as AiRun;
}
export function aiApi(){
  const api=createApiClient({origin:window.location.origin,csrfToken:currentCsrfToken,timeoutMs:30000});
  return {
    list(path:string){return api.request({path,decode:value=>{
      if(!isRecord(value)||!Array.isArray(value.items)||typeof value.configured!=='boolean')throw Error('Invalid AI history.');
      return {items:value.items.map(decodeAiRun),configured:value.configured,automaticEnabled:value.automaticEnabled===true};
    }});},
    generate(path:string,body:{requestId:string;[key:string]:unknown}){return api.request({path,method:'POST',body,idempotencyKey:body.requestId,decode:decodeAiRun});},
    approvedCopy(row:AiRun){return api.request({path:`/api/v1/ai-runs/${row.id}/approved-copy`,decode:decodeAiRun});},
    review(row:AiRun,action:'edit'|'approve'|'reject',output?:unknown,reason?:string){return api.request({path:`/api/v1/ai-runs/${row.id}`,method:'PATCH',etag:`"ai-v${row.version}"`,body:{version:row.version,action,...(action==='edit'?{output,reason}:{})},decode:decodeAiRun});},
  };
}
