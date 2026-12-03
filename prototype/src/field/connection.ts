import type { LocalRecord } from './storage';
export interface Target { kind: 'project' | 'business'; id: string; name: string; pillar: string }
export interface Bootstrap { staffId: string; actorId: string; targets: Target[]; supportedTypes: string[]; mediaSupported: boolean; trainingRole?: 'recorder' | 'reviewer' }
export interface VisitPayload { clientId: string; operationId: string; baseRevisionId: string | null; targetKind: 'project' | 'business'; targetId: string; pillar: string; date: string; capturedAt: string; latitude: number; longitude: number; minutes: number | null; note: string }
export interface Receipt { clientId: string; operationId: string; entryId: string; revisionId: string; version: number; reviewStatus: 'pending' }
export interface VisitJob { recordId: string; staffId: string; signature: string; target: Target; payload: VisitPayload; receipt?: Receipt; training?: boolean }
export interface ReviewEntry { entryId: string; revisionId: string; clientId: string; version: number; date: string; latitude: string; longitude: string; note: string; recorder: string; recorderId: string; target: string; pillar: string; minutes: number | null; reviewStatus: string; reason: string | null; hasProtectedAttachments: boolean }
const messages: Record<string,string> = {
  field_connection_disabled: 'The database connection is not enabled on this server yet.',
  field_account_changed: 'The signed-in account changed. Sign in as the original sender and retry.',
  field_identity_unlinked: 'An administrator must link your staff login to your field database account before connecting.',
  unauthenticated: 'Sign in on the main website, then check the connection again.', forbidden: 'Your account is not permitted to use this field connection.',
  revision_conflict: 'The server has a newer revision. Your local work is retained; ask staff to compare versions.',
  operation_reused: 'This delivery identifier was used with different information. Your local work is retained.',
  invalid_training_visit: 'Queue a new training visit with the assigned Education project and fictional location.',
  invalid_target: 'That project/business and pillar are no longer available. Refresh the connection.',
  entry_identity_changed: 'A delivered entry keeps its original project/business and pillar. Make a separate entry for another target.',
  independent_review_required: 'A different staff member must review this entry.', already_reviewed: 'This revision was already reviewed. Refresh the queue.',
};
export class ConnectionError extends Error {
  constructor(public code: string, public status: number) { super(messages[code] ?? 'Could not complete the database request. Your local work is retained.'); }
}
export async function api<T>(path: string, body?: unknown, expectedStaffId?: string): Promise<T> {
  const controller = new AbortController(); const timer = setTimeout(()=>controller.abort(),15000);
  try {
    let csrf = '';
    if(body!==undefined) {
      const response = await fetch('/api/v1/session',{credentials:'same-origin',cache:'no-store',redirect:'error',signal:controller.signal});
      if(!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new ConnectionError('unavailable',response.status);
      const session = await response.json();
      if(!session.authenticated || typeof session.csrfToken!=='string') throw new ConnectionError('unauthenticated',401);
      if(expectedStaffId && session.user?.id!==expectedStaffId) throw new ConnectionError('field_account_changed',409);
      csrf=session.csrfToken;
    }
    const response=await fetch('/api/v1'+path,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',redirect:'error',signal:controller.signal,
      headers:{Accept:'application/json',...(body===undefined?{}:{'Content-Type':'application/json','X-CSRF-Token':csrf,'X-Field-Staff-Id':expectedStaffId??''})},body:body===undefined?undefined:JSON.stringify(body)});
    if(!response.headers.get('content-type')?.includes('application/json')) throw new ConnectionError('unavailable',response.status);
    const data=await response.json();
    if(!response.ok) throw new ConnectionError(data.code??'unavailable',response.status);
    return data as T;
  } catch(error) { if(error instanceof ConnectionError) throw error; throw new ConnectionError('network',0); }
  finally {clearTimeout(timer);}
}
export const bootstrap = () => api<Bootstrap>('/field/bootstrap');
export const captureSignature = (record: LocalRecord) => JSON.stringify({data:record.data,location:record.location,photos:record.photos?.map(p=>p.id),consent:record.consentEvidence,training:record.training});

/** A receipt confirms only the exact capture saved before delivery. */
export function deliveryReceipt(record: LocalRecord, job?: VisitJob): Receipt | undefined {
  // Restoring from Trash changes queue membership, but not what the server received.
  if (!record.trashedAt && job?.receipt?.clientId === record.id &&
      job.receipt.operationId === job.payload.operationId && job.signature === captureSignature(record)) {
    return job.receipt;
  }
}

export function trainingTarget(info: Bootstrap): Target | undefined {
  const [target] = info.targets;
  if (info.trainingRole === 'recorder' && info.targets.length === 1 && target.kind === 'project' && target.pillar === 'EDU') return target;
}

export function matchesConnection(record: LocalRecord, info: Bootstrap): boolean {
  if (!record.training) return info.trainingRole === undefined && !record.data.note.startsWith('[Training] ');
  const target = trainingTarget(info);
  return !!target && record.training.staffId === info.staffId && record.training.projectId === target.id;
}
export function visitPayload(record: LocalRecord, target: Target, operationId: string, baseRevisionId: string|null): VisitPayload {
  if(record.trashedAt || record.status!=='queued' || record.conflictOf || record.data.entryType!=='visit' || (record.photos?.length??0)>0 || record.data.consents.some(p=>p.person.trim()) || record.location?.status!=='captured') throw new Error('This first connection supports queued visits with GPS and no photos or depicted people. Other entries stay saved locally.');
  const hours=record.data.hours.trim(); const minutes=hours ? Math.round(Number(hours)*60) : null;
  if(hours && (!Number.isFinite(Number(hours)) || Number(hours)<0 || Math.abs(Number(hours)*60-(minutes??0))>0.000001 || (minutes??0)>1440)) throw new Error('Visit hours must represent whole minutes, up to 24 hours.');
  return {clientId:record.id,operationId,baseRevisionId,targetKind:target.kind,targetId:target.id,pillar:target.pillar,date:record.data.date,capturedAt:record.location.capturedAt,latitude:record.location.latitude,longitude:record.location.longitude,minutes,note:record.data.note};
}
async function openJobs(): Promise<IDBDatabase> {
  return new Promise((resolve,reject)=> {
    let blocked=false;const request=indexedDB.open('src-field-connection',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('jobs',{keyPath:'recordId'});
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>{blocked=true;reject(new Error('Close other field tabs before opening the connection store.'));};
    request.onsuccess=()=>{if(blocked){request.result.close();return;}request.result.onversionchange=()=>request.result.close();resolve(request.result);};
  });
}
export async function readJobs(): Promise<VisitJob[]> {
  const db=await openJobs();
  try {return await new Promise((resolve,reject)=>{const tx=db.transaction('jobs');const request=tx.objectStore('jobs').getAll();tx.oncomplete=()=>resolve(request.result);tx.onabort=tx.onerror=()=>reject(tx.error);});} finally {db.close();}
}
async function changeJob(recordId:string, update:(old:VisitJob|undefined)=>VisitJob):Promise<VisitJob> {
  const db=await openJobs();
  try {return await new Promise((resolve,reject)=>{
    const tx=db.transaction('jobs','readwrite');const store=tx.objectStore('jobs');let next:VisitJob;let error:unknown;
    const get=store.get(recordId);get.onsuccess=()=>{try {next=update(get.result);store.put(next);} catch(failure){error=failure;tx.abort();}};
    tx.oncomplete=()=>resolve(next);tx.onabort=tx.onerror=()=>reject(error??tx.error);
  });} finally {db.close();}
}
export async function sendVisit(record:LocalRecord,target:Target):Promise<VisitJob> {
  const info=await bootstrap();
  if (!matchesConnection(record, info)) throw new Error('Check the connection again with the original recorder and project.');
  if (record.training && (target.kind !== 'project' || target.id !== record.training.projectId || target.pillar !== 'EDU' ||
      record.data.pillar !== 'Education' || !record.data.note.startsWith('[Training] ') ||
      record.location?.status !== 'captured' || record.location.latitude !== 0 || record.location.longitude !== 0)) {
    throw new Error('Queue a new training visit using the assigned Education project and fictional location.');
  }
  const signature=captureSignature(record);
  const job=await changeJob(record.id,old=> {
    if(old && old.staffId!==info.staffId) throw new Error('This entry is bound to another staff login. Sign in as its original sender.');
    if (old && (Boolean(old.training) !== Boolean(record.training) || (record.training && old.signature !== signature)))
      throw new Error('The training record changed. Reopen the original visit before retrying.');
    if(old && (!old.receipt || old.signature===signature)) return old;
    const effectiveTarget=old?.target??target;
    if(!info.targets.some(item=>item.kind===effectiveTarget.kind&&item.id===effectiveTarget.id&&item.pillar===effectiveTarget.pillar)) throw new Error('Refresh the connection and select a valid target.');
    return {recordId:record.id,staffId:info.staffId,signature,training:!!record.training,target:effectiveTarget,payload:visitPayload(record,effectiveTarget,crypto.randomUUID(),old?.receipt?.revisionId??null)};
  });
  if(job.receipt) return job;
  const receipt=await api<Receipt>('/field-entries/sync',job.payload,job.staffId);
  if(receipt.clientId!==job.recordId || receipt.operationId!==job.payload.operationId || !/^[1-9][0-9]*$/.test(receipt.revisionId) || !/^[1-9][0-9]*$/.test(receipt.entryId) || receipt.reviewStatus!=='pending') throw new Error('The server returned an unexpected receipt. Keep this entry and retry.');
  return changeJob(record.id,old=> {
    if(old?.payload.operationId!==job.payload.operationId) throw new Error('The local delivery changed in another tab. Reopen the queue.');
    return {...old,receipt};
  });
}
