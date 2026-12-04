import { createHash } from 'node:crypto';
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export const isId = value => typeof value === 'string' && /^[1-9][0-9]{0,17}$/.test(value);
export const isUuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
export class CaptureError extends Error { constructor(status, code, details = {}) { super(code); Object.assign(this, { status, code, details }); } }
export const insist = (ok, code = 'invalid_capture', status = 422, details) => { if (!ok) throw new CaptureError(status, code, details); };
const object = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => keys.includes(key));
const text = (value, max, required = false) => typeof value === 'string' && value.length <= max && (!required || value.trim().length > 0);
const whole = (value, max = 2147483647) => Number.isInteger(value) && value >= 0 && value <= max;
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
const instant = value => typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const money = value => typeof value === 'string' && /^(0|[1-9][0-9]{0,11})(\.[0-9]{1,2})?$/.test(value);
export function validateCapture(input) {
  insist(object(input, ['clientId','operationId','baseRevisionId','entryType','targetKind','targetId','targetName','pillar','date','location','note','metrics','people','noPeople','photos']));
  insist(isUuid(input.clientId) && isUuid(input.operationId) && (input.baseRevisionId === null || isId(input.baseRevisionId)));
  insist(['visit','people_served','business_metrics','story'].includes(input.entryType));
  insist(['project','business'].includes(input.targetKind) && ['EDU','BASIC','JOB'].includes(input.pillar));
  const named = input.targetId === 'new';
  if (named) {
    insist(text(input.targetName,120,true) && !/[\u0000-\u001f\u007f]/u.test(input.targetName), 'invalid_target_name');
  } else insist(isId(input.targetId) && input.targetName === undefined);
  const today = new Date(Date.now()+11*3600000).toISOString().slice(0,10);
  insist(date(input.date) && input.date <= today && text(input.note,4000));
  const loc=input.location;
  insist(object(loc,['latitude','longitude','accuracy','capturedAt']) && typeof loc.latitude==='number' && Number.isFinite(loc.latitude) && Math.abs(loc.latitude)<=90 && typeof loc.longitude==='number' && Number.isFinite(loc.longitude) && Math.abs(loc.longitude)<=180 && typeof loc.accuracy==='number' && Number.isFinite(loc.accuracy) && loc.accuracy>=0 && instant(loc.capturedAt),'location_required');
  const metrics=input.metrics;
  if(input.entryType==='visit') insist(object(metrics,['minutes']) && (metrics.minutes===null || whole(metrics.minutes,1440)));
  if(input.entryType==='people_served') insist(object(metrics,['count','source']) && whole(metrics.count) && text(metrics.source,700,true),'count_source_required');
  if(input.entryType==='business_metrics') {
    insist(input.targetKind==='business' && object(metrics,['employees','paidMinutes','volunteerMinutes','revenue','donations','grants','currency','month','basis','source']));
    insist(whole(metrics.employees) && whole(metrics.paidMinutes) && whole(metrics.volunteerMinutes) && money(metrics.revenue) && money(metrics.donations) && money(metrics.grants));
    insist(['SBD','USD'].includes(metrics.currency) && /^\d{4}-(0[1-9]|1[0-2])$/.test(metrics.month) && ['cash_collections','recognized_sales','unconfirmed'].includes(metrics.basis) && text(metrics.source,700,true),'business_source_required');
  }
  if(input.entryType==='story') insist(object(metrics,[]) && input.note.trim().length>0,'story_required');
  insist(Array.isArray(input.people) && input.people.length<=20 && typeof input.noPeople==='boolean' && Array.isArray(input.photos) && input.photos.length<=4);
  const people=input.people.map(person=> {
    insist(object(person,['id','name','giver','date','scope','minor','guardian','relationship','guardianConsent','consented','policyLabel','policyText','evidenceText','allowsStory','allowsMedia']));
    insist(isUuid(person.id) && text(person.name,160,true) && text(person.giver,160,true) && date(person.date) && person.date<=today && text(person.scope,500,true) && person.consented===true && typeof person.minor==='boolean','consent_required');
    insist(text(person.guardian,160) && text(person.relationship,160) && typeof person.guardianConsent==='boolean' && (!person.minor || (person.guardianConsent && person.guardian.trim() && person.relationship.trim())),'guardian_required');
    insist(text(person.policyLabel,120,true) && text(person.policyText,4000,true) && text(person.evidenceText,4000,true),'consent_evidence_required');
    insist(typeof person.allowsStory==='boolean' && typeof person.allowsMedia==='boolean' && (person.allowsStory || person.allowsMedia),'consent_scope_required');
    return Object.fromEntries(['id','name','giver','date','scope','minor','guardian','relationship','guardianConsent','consented','policyLabel','policyText','evidenceText','allowsStory','allowsMedia'].map(key=>[key,person[key]]));
  });
  insist(new Set(people.map(p=>p.id)).size===people.length && input.noPeople===(people.length===0),'people_declaration_required');
  if(input.entryType==='story') insist(people.length>0,'story_consent_required');
  const photos=input.photos.map(photo=> {
    insist(object(photo,['id','bytes','width','height','sha256','alt']) && isUuid(photo.id) && whole(photo.bytes,250000) && photo.bytes>0 && whole(photo.width,1280) && photo.width>0 && whole(photo.height,1280) && photo.height>0 && typeof photo.sha256==='string' && /^[0-9a-f]{64}$/.test(photo.sha256) && text(photo.alt,300,true),'invalid_photo');
    return Object.fromEntries(['id','bytes','width','height','sha256','alt'].map(key=>[key,photo[key]]));
  });
  insist(new Set(photos.map(p=>p.id)).size===photos.length,'duplicate_photo');
  return {clientId:input.clientId,operationId:input.operationId,baseRevisionId:input.baseRevisionId,entryType:input.entryType,targetKind:input.targetKind,targetId:input.targetId,...(named ? {targetName:input.targetName.trim().replace(/\s+/gu,' ')} : {}),pillar:input.pillar,date:input.date,location:{latitude:loc.latitude,longitude:loc.longitude,accuracy:loc.accuracy,capturedAt:loc.capturedAt},note:input.note,metrics:{...metrics},people,noPeople:input.noPeople,photos};
}
// A bounded marker parser checks dimensions and rejects metadata-bearing JPEGs.
// Entropy decoding is still performed by the browser; no uploaded file is executed.
export function inspectJpeg(bytes) {
  insist(bytes.length>=12 && bytes[0]===255 && bytes[1]===216 && bytes.at(-2)===255 && bytes.at(-1)===217,'invalid_jpeg');
  let offset=2, width, height, scanned=false;
  while(offset<bytes.length-2) {
    insist(bytes[offset]===255,'invalid_jpeg');
    while(bytes[offset]===255) offset++;
    const marker=bytes[offset++];
    if(marker===218) { scanned=true; break; }
    insist(marker!==0 && marker!==216 && marker!==217 && offset+2<=bytes.length,'invalid_jpeg');
    const length=bytes.readUInt16BE(offset);insist(length>=2 && offset+length<=bytes.length,'invalid_jpeg');
    insist(marker!==225 && marker!==237 && marker!==254,'photo_metadata_not_allowed');
    if([192,193,194].includes(marker)) { insist(length>=8,'invalid_jpeg');height=bytes.readUInt16BE(offset+3);width=bytes.readUInt16BE(offset+5); }
    offset+=length;
  }
  insist(scanned && width>0 && height>0 && Math.max(width,height)<=1280,'invalid_jpeg');
  return {width,height};
}
