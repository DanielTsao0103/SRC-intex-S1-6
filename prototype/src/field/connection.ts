import type { LocalRecord } from './storage';
export interface Target { kind: 'project' | 'business'; id: string; name: string; pillar: string }
export interface Bootstrap { staffId: string; actorId: string; targets: Target[]; supportedTypes: string[]; mediaSupported: boolean; trainingRole?: 'recorder' | 'reviewer' }
export interface VisitPayload { clientId: string; operationId: string; baseRevisionId: string | null; targetKind: 'project' | 'business'; targetId: string; pillar: string; date: string; capturedAt: string; latitude: number; longitude: number; minutes: number | null; note: string }
export interface Receipt { clientId: string; operationId: string; entryId: string; revisionId: string; version: number; reviewStatus: 'pending' }
export interface VisitJob { recordId: string; staffId: string; signature: string; target: Target; payload: VisitPayload; receipt?: Receipt; rejected?: 'invalid_visit'; training?: boolean }
export interface ReviewEntry { entryId: string; revisionId: string; clientId: string; version: number; date: string; latitude: string; longitude: string; note: string; recorder: string; recorderId: string; target: string; pillar: string; minutes: number | null; reviewStatus: string; reason: string | null; hasProtectedAttachments: boolean }
const messages: Record<string,string> = {
  field_connection_disabled: 'The database connection is not enabled on this server yet.',
  field_account_changed: 'The signed-in account changed. Sign in as the original sender and retry.',
  field_identity_unlinked: 'An administrator must link your staff login to your field database account before connecting.',
  unauthenticated: 'Sign in on the main website, then check the connection again.', forbidden: 'Your account is not permitted to use this field connection.',
  revision_conflict: 'The server has a newer revision. Your local work is retained; ask staff to compare versions.',
  operation_reused: 'This delivery identifier was used with different information. Your local work is retained.',
  invalid_visit: 'The server rejected this visit. Check the note, date and hours, then queue the corrected visit.',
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
// Match validateVisit in deploy/beanstalk/field.mjs without shortening local records.
export const VISIT_NOTE_LIMIT = 1500;

export function deliveryRestriction(record: LocalRecord): string | undefined {
  const { data } = record;
  if (data.entryType !== 'visit') return 'Only text visits can be sent to staff.';
  if (record.photos?.length || data.consents.some(person => person.person.trim())) {
    return 'Visits with photos or consent records stay on this browser.';
  }
  if (data.note.length > VISIT_NOTE_LIMIT) return 'Shorten the note to 1,500 characters or fewer to send it.';
  if (!record.training && data.note.startsWith('[Training] ')) return 'Remove the reserved [Training] prefix to send this visit.';
  const minutes = Number(data.hours) * 60;
  if (!Number.isFinite(minutes) || minutes < 0 || Math.abs(minutes - Math.round(minutes)) > 0.000001 || minutes > 1440) {
    return 'Visit hours must represent whole minutes, up to 24 hours.';
  }
}

/** The offline card and online send controls must describe the same saved operation. */
export function deliveryState(record: LocalRecord, job?: VisitJob) {
  const pending = !!job && !job.receipt && !job.rejected;
  return {
    receipt: deliveryReceipt(record, job),
    restriction: deliveryRestriction(record),
    pending,
    earlierPending: pending && job.signature !== captureSignature(record),
    rejected: !!job?.rejected && job.signature === captureSignature(record),
  };
}

export function visitPayload(record: LocalRecord, target: Target, operationId: string, baseRevisionId: string | null): VisitPayload {
  if (record.trashedAt || record.status !== 'queued' || record.conflictOf || record.location?.status !== 'captured') {
    throw new Error('Queue a visit with GPS and resolve any conflicting edits before sending.');
  }
  const restriction = deliveryRestriction(record);
  if (restriction) throw new Error(restriction);
  const minutes = record.data.hours.trim() ? Math.round(Number(record.data.hours) * 60) : null;
  return { clientId: record.id, operationId, baseRevisionId, targetKind: target.kind, targetId: target.id,
    pillar: target.pillar, date: record.data.date, capturedAt: record.location.capturedAt,
    latitude: record.location.latitude, longitude: record.location.longitude, minutes, note: record.data.note };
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
export async function sendVisit(record: LocalRecord, target: Target, retryOperation?: string): Promise<VisitJob> {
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
    // A Retry button can outlive its pending operation in another tab.
    // Never turn that click into a submission of the current draft.
    if (retryOperation !== undefined) {
      if (!old || old.payload.operationId !== retryOperation || old.rejected) {
        throw new Error('The pending visit changed. Check the connection again before sending.');
      }
      return old;
    }
    // Uncertain writes must always retry the same operation, even after an edit.
    if (old && !old.receipt && !old.rejected) return old;
    if (old && old.signature === signature) {
      if (old.rejected) throw new ConnectionError(old.rejected, 422);
      return old;
    }
    const effectiveTarget = old?.target ?? target;
    if (!info.targets.some(item => item.kind === effectiveTarget.kind && item.id === effectiveTarget.id &&
        item.pillar === effectiveTarget.pillar)) throw new Error('Refresh the connection and select a valid target.');
    const baseRevisionId = old?.receipt?.revisionId ?? old?.payload.baseRevisionId ?? null;
    return { recordId: record.id, staffId: info.staffId, signature, training: !!record.training, target: effectiveTarget,
      payload: visitPayload(record, effectiveTarget, crypto.randomUUID(), baseRevisionId) };
  });
  if(job.receipt) return job;
  let receipt: Receipt;
  try {
    receipt = await api<Receipt>('/field-entries/sync', job.payload, job.staffId);
  } catch (error) {
    // The server validates before opening its write transaction. Only that
    // explicit rejection lets a corrected capture replace a pending operation.
    if (error instanceof ConnectionError && error.status === 422 && error.code === 'invalid_visit') {
      await changeJob(record.id, current => {
        if (!current) throw new Error('Reopen the local queue to check this visit.');
        if (current.payload.operationId !== job.payload.operationId || current.receipt) return current;
        return { ...current, rejected: 'invalid_visit' };
      });
    }
    throw error;
  }
  if(receipt.clientId!==job.recordId || receipt.operationId!==job.payload.operationId || !/^[1-9][0-9]*$/.test(receipt.revisionId) || !/^[1-9][0-9]*$/.test(receipt.entryId) || receipt.reviewStatus!=='pending') throw new Error('The server returned an unexpected receipt. Keep this entry and retry.');
  return changeJob(record.id,old=> {
    if(old?.payload.operationId!==job.payload.operationId) throw new Error('The local delivery changed in another tab. Reopen the queue.');
    return { ...old, receipt, rejected: undefined };
  });
}
