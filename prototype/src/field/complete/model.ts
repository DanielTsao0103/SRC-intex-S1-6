import type {CapturedLocation,LocalPhoto} from '../capture';
export const pillarNames: Record<string, string> = {
  EDU: 'Education',
  BASIC: 'Basic human needs',
  JOB: 'Job creation',
};
export interface Target {kind:'project'|'business';id:string;name:string;pillar:string}
export interface Options {staffId:string;actorId:string;role:'Admin'|'Editor';displayName:string;targets:Target[];refreshedAt:string;schema:2}
export interface PersonGrant {id:string;name:string;giver:string;date:string;scope:string;minor:boolean;guardian:string;relationship:string;guardianConsent:boolean;consented:boolean;policyLabel:string;policyText:string;evidenceText:string;allowsStory:boolean;allowsMedia:boolean}
export type EntryType='visit'|'people_served'|'business_metrics'|'story';
export interface Draft {target:string;targetName?:string;entryType:EntryType;date:string;note:string;location:CapturedLocation;photos:LocalPhoto[];photoAlts:Record<string,string>;people:PersonGrant[];noPeople:boolean;minutes:string;count:string;employees:string;paidMinutes:string;volunteerMinutes:string;revenue:string;donations:string;grants:string;currency:string;month:string;basis:string;source:string}
export interface FieldRecord {id:string;clientId:string;draft:Draft;savedAt:string;status:'draft'|'queued';queuedOperationId?:string;baseRevisionId:string|null;conflictOf?:string;archived?:boolean}
export interface CapturePayload {clientId:string;operationId:string;baseRevisionId:string|null;entryType:EntryType;targetKind:'project'|'business';targetId:string;targetName?:string;pillar:string;date:string;location:{latitude:number;longitude:number;accuracy:number;capturedAt:string};note:string;metrics:Record<string,string|number|null>;people:PersonGrant[];noPeople:boolean;photos:{id:string;bytes:number;width:number;height:number;sha256:string;alt:string}[]}
export interface CaptureReceipt {clientId:string;operationId:string;entryId:string;revisionId:string;state:string;reviewStatus:string;photos:{clientId:string;mediaId:string}[];conflictId?:string;version:number}
export interface QueueJob {id:string;queuedAt:string;staffId:string;recordId:string;signature:string;payload:CapturePayload;files:{id:string;blob:Blob}[];state:'queued'|'syncing'|'failed'|'blocked'|'conflict'|'delivered'|'resolved'|'cancelled';attempts:number;nextAt:number;error?:string;failureStatus?:number;resolution?:{revisionId:string;choose:string;note:string};receipt?:CaptureReceipt;delivery?:{revisionId:string;state:string;deliveredAt:string};progress:Record<string,number>}
export function newDraft():Draft {return {target:'project:new:',entryType:'visit',date:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),note:'',location:{status:'unresolved',reason:'Not captured yet.'},photos:[],photoAlts:{},people:[],noPeople:false,minutes:'',count:'',employees:'',paidMinutes:'',volunteerMinutes:'',revenue:'',donations:'',grants:'',currency:'SBD',month:'',basis:'',source:''};}
export function newPerson():PersonGrant{return {id:crypto.randomUUID(),name:'',giver:'',date:newDraft().date,scope:'',minor:false,guardian:'',relationship:'',guardianConsent:false,consented:false,policyLabel:'',policyText:'',evidenceText:'',allowsStory:false,allowsMedia:false};}
// Both the saved-record check and the form use the same rules. The form can
// focus a specific control without having to parse translated error messages.
export function draftTarget(d: Draft, options: Options | null): Target | undefined {
  const [kind, id, pillar] = d.target.split(':');
  if (id === 'new' && (kind === 'project' || kind === 'business') && Object.hasOwn(pillarNames, pillar)) {
    return {kind, id, pillar, name: (d.targetName ?? '').trim().replace(/\s+/gu, ' ')};
  }
  return options?.targets.find(t => `${t.kind}:${t.id}:${t.pillar}` === d.target);
}

export function matchingTargets(targets: Target[], name: string) {
  const normalize = (text: string) => text.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
  const key = normalize(name);
  return new Map(targets.filter(t => key && normalize(t.name) === key).map(t => [t.id, t]));
}

export function draftProblems(d: Draft, options: Options) {
  const problems: {field: string; message: string}[] = [];
  const add = (field: string, message: string) => problems.push({field, message});
  const today = new Date(Date.now() + 11 * 3600000).toISOString().slice(0, 10);
  const validDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
  const target = draftTarget(d, options);
  const [kind, id] = d.target.split(':');
  const named = id === 'new' && (kind === 'project' || kind === 'business');
  if (named && (!d.targetName?.trim() || d.targetName.length > 120 || /[\u0000-\u001f\u007f]/u.test(d.targetName)))
    add('name', 'Enter a name of up to 120 characters.');
  else if (named && matchingTargets(options.targets.filter(t => t.kind === kind), d.targetName ?? '').size > 1)
    add('name', 'Several records have this name. Choose the matching reference number.');
  const hasProject = named || options.targets.some(t => t.kind === kind && t.id === id);
  if (!hasProject) add('name', 'Enter a current project or business name.');
  else if (!target) add('pillar', 'Choose a pillar for this project or business.');
  if (!['visit', 'people_served', 'business_metrics', 'story'].includes(d.entryType)) add('type', 'Choose an entry type.');
  if (!validDate(d.date)) add('date', 'Enter a valid date.');
  else if (d.date > today) add('date', 'Date cannot be in the future in Solomon Islands time.');

  function whole(field: string, value: string, label: string) {
    if (!/^\d+$/.test(value))
      add(field, label + ' needs a whole number of zero or more.');
    else if (field === 'minutes' && Number(value) > 1440)
      add(field, 'Visit duration cannot exceed 1,440 minutes.');
    else if (Number(value) > 2147483647)
      add(field, label + ' cannot exceed 2,147,483,647.');
  }
  if (d.entryType === 'visit' && d.minutes.trim()) {
    whole('minutes', d.minutes, 'Visit duration');
  }
  if (d.entryType === 'people_served') whole('count', d.count, 'People served');
  if (d.entryType === 'business_metrics') {
    if (hasProject && kind !== 'business') add('project', 'Choose a business for monthly metrics.');
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(d.month)) add('month', 'Choose a reporting month.');
    whole('employees', d.employees, 'Paid employees at month end');
    for (const [field, label] of [['paidMinutes', 'Paid work hours'], ['volunteerMinutes', 'Volunteer hours']] as const) {
      if (!/^\d+$/.test(d[field]) || Number(d[field]) > 2147483647)
        add(field, 'Enter ' + label + ' and choose any extra minutes.');
    }
    for (const [field, label] of [
      ['revenue', 'Monthly sales revenue'],
      ['donations', 'Donations received in the month'],
      ['grants', 'Grants received in the month'],
    ] as const) {
      if (!/^(0|[1-9][0-9]{0,11})(\.[0-9]{1,2})?$/.test(d[field]))
        add(field, label + ' needs an amount of zero or more with up to two decimal places.');
    }
    if (!d.basis) add('basis', 'Choose a revenue basis.');
  }
  if ((d.entryType === 'people_served' || d.entryType === 'business_metrics') && !d.source.trim())
    add('source', 'Complete Source and measurement scope.');

  const loc = d.location;
  if (loc.status !== 'captured' || !Number.isFinite(loc.latitude) || Math.abs(loc.latitude) > 90 ||
      !Number.isFinite(loc.longitude) || Math.abs(loc.longitude) > 180 || !Number.isFinite(loc.accuracy) ||
      loc.accuracy < 0 || !Number.isFinite(Date.parse(loc.capturedAt)) || new Date(loc.capturedAt).toISOString() !== loc.capturedAt)
    add('location', 'Capture the GPS location at the visit site.');

  if (d.people.length > 20) add('people', 'Keep at most 20 people per entry.');
  if (d.photos.length || d.entryType === 'story') {
    d.photos.forEach((photo, i) => {
      if (!d.photoAlts[photo.id]?.trim()) add('photo-' + i, 'Add a description for photo ' + (i + 1) + '.');
    });
    if (d.entryType === 'story' && !d.people.length) add('people', 'Add the person in the story and record consent.');
    else if (d.noPeople !== (d.people.length === 0)) add('people', 'List the people shown or confirm no people appear in the photos.');
    d.people.forEach((person, i) => {
      const prefix = 'Person ' + (i + 1) + ' · ';
      const field = 'person-' + i + '-';
      const missing = (['name','giver','scope','policyLabel','policyText','evidenceText'] as const)
        .find(key => !person[key].trim());
      if (missing) add(field + missing, prefix + 'complete the name and consent details.');
      if (!validDate(person.date) || person.date > today) add(field + 'date', prefix + 'choose a valid consent date up to today.');
      if (!person.consented) add(field + 'consented', prefix + 'confirm consent was recorded.');
      if (!person.allowsStory && !person.allowsMedia) add(field + 'allowsStory', prefix + 'select at least one permitted use.');
      if (person.minor) {
        const absent = !person.guardian.trim() ? 'guardian' : !person.relationship.trim() ? 'relationship' :
          !person.guardianConsent ? 'guardianConsent' : null;
        if (absent) add(field + absent, prefix + 'record the guardian’s name, relationship and consent.');
      }
    });
  }
  if (d.entryType === 'story' && !d.note.trim()) add('note', 'Enter the story.');
  return problems;
}

export function draftIssues(d: Draft, options: Options): string[] {
  return draftProblems(d, options).map(problem => problem.message);
}
export function metrics(d:Draft):CapturePayload['metrics']{return d.entryType==='visit'?{minutes:d.minutes.trim()?Number(d.minutes):null}:d.entryType==='people_served'?{count:Number(d.count),source:d.source}:d.entryType==='business_metrics'?{employees:Number(d.employees),paidMinutes:Number(d.paidMinutes),volunteerMinutes:Number(d.volunteerMinutes),revenue:d.revenue,donations:d.donations,grants:d.grants,currency:d.currency,month:d.month,basis:d.basis,source:d.source}:{};}

// Group the saved version, not just its last send. A later local edit stays visible.
export function recordGroup(record: FieldRecord, job: QueueJob | undefined, reviewStatus: string | undefined, hasConflict: boolean) {
  if (record.conflictOf || hasConflict || reviewStatus === 'rejected' ||
      job?.state === 'failed' || job?.state === 'blocked' || job?.state === 'conflict') return 'attention';
  if (record.status === 'draft') return 'drafts';
  if (job?.state === 'queued' || job?.state === 'syncing') return 'waiting';
  if (job?.state === 'delivered' && job.delivery?.state === 'delivered' &&
      job.receipt?.clientId === record.clientId && job.receipt.revisionId === job.delivery.revisionId &&
      (!record.queuedOperationId || record.queuedOperationId === job.id)) return 'sent';
  return 'attention';
}
