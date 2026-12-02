import { validElementLayouts, type ElementLayouts } from './elementLayout';
import { defaultHeadline } from '../fixtures/admin';

export type PageId = string;
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';
export interface ResponsiveStyle { headingSize?: number; bodySize?: number; paddingTop?: number; paddingBottom?: number; maxWidth?: number; align?: 'left'|'center'|'right'; }
export interface ElementValue { text?: string; href?: string; layout?: ElementLayouts }
export interface PageMeta { label: string; slug: string; archived: boolean }
export interface SiteSettings { brand: string; tagline: string; footer: string; actionLabel: string; actionHref: string; navigation: {label:string;href:string}[]; footerLinks: {label:string;href:string}[] }
export interface SiteEditorState {
  draft: SiteSettings; saved: SiteSettings; published: SiteSettings;
  past: SiteSettings[]; future: SiteSettings[];
  deletedPages: { page: EditorPage; deletedAt: string }[];
}
export function initialSite(): SiteEditorState { const value:SiteSettings={brand:'SR&C',tagline:'Care today. Possibility tomorrow.',footer:'Education. Basic human needs. Job creation.',actionLabel:'Get involved',actionHref:'#/work-with-us',navigation:[['Home','#/'],['About','#/about'],['Work With Us','#/work-with-us'],['Volunteer','#/volunteer'],['Solomon Islands','#/solomon-islands']].map(([label,href])=>({label,href})),footerLinks:[['Contact','#/contact'],['Privacy','#/privacy'],['Accountability','#/impact'],['Impact','#/impact'],['Businesses','#/businesses']].map(([label,href])=>({label,href}))};return {draft:value,saved:value,published:value,past:[],future:[],deletedPages:[]}; }
export type SectionKind = 'builtin' | 'text' | 'photo' | 'cta';
export interface SectionData {
  id: string; slot: string; name: string; kind: SectionKind; fields: ('title' | 'body' | 'image')[];
  title?: string; body?: string; image?: string; button?: string; href?: string;
  elements?: Record<string,ElementValue>; responsive?: Partial<Record<Breakpoint,ResponsiveStyle>>;
  hidden: boolean; theme: 'original' | 'light' | 'blue'; spacing: 'original' | 'compact' | 'roomy';
}
export interface PageDocument { schema: 1; meta?: PageMeta; template?: string; sections: SectionData[] }
export interface PageRevision { id: number; document: PageDocument; at: string; actor: string }
export interface EditorPage { aliases?: string[]; id: string; custom: boolean; draft: PageDocument; saved: PageDocument; published: PageDocument; revisions: PageRevision[]; past: PageDocument[]; future: PageDocument[]; publishedRevision: number }
export const pages: { id: PageId; label: string; href: string }[] = [{id:'home',label:'Home',href:'#/'},{id:'donor',label:'Work With Us',href:'#/work-with-us'},{id:'volunteer',label:'Volunteer',href:'#/volunteer'}];
export const destinations = [['#/work-with-us','Donor page'],['#/volunteer','Volunteer page'],['#/inquiry?type=donor','Donor inquiry'],['#/inquiry?type=volunteer%2Fmentor','Volunteer inquiry'],['#/about','About SR&C'],['#/impact','Accountability']] as const;
export const media = [
  {id:'solomon-learning',name:'Learning in the Solomon Islands',place:'Solomon Islands, 2013',credit:'Irene Scott / AusAID · CC BY 2.0',alt:'Teacher Thelma Awasi leads an agriculture lesson with students in the Solomon Islands',context:'Archival education photo, not an SR&C project or endorsement.'},
  {id:'island-coast',name:'Uepi aerial',place:'Solomon Islands',credit:'Yvonne Green / DFAT · CC BY 2.0',alt:'Aerial view of Uepi in the Solomon Islands',context:'Landscape, not an SR&C project.'},
  {id:'shoreline',name:'Nggatokae shoreline',place:'Solomon Islands',credit:'Alex DeCiccio · CC BY-SA 4.0',alt:'Palm trees along the Nggatokae shoreline in the Solomon Islands',context:'Landscape, not an SR&C project.'},
  {id:'palm-island',name:'Marovo Lagoon',place:'Solomon Islands',credit:'Xplore Dive · CC BY 2.0',alt:'A palm tree over Marovo Lagoon in the Solomon Islands',context:'Landscape, not an SR&C project.'},
  {id:'group-house',name:'Village group',place:'Solomon Islands',credit:'Photo supplied by the SR&C team · photographer to confirm',alt:'Children and adults standing together on a village path in front of a thatched-roof house',context:'Supplied for this prototype; people, location, consent and license to be confirmed.'},
  {id:'education-kids',name:'Students at school',place:'Solomon Islands',credit:'Photo supplied by the SR&C team · photographer to confirm',alt:'Children in green and blue school uniforms gathered with adults outside a school building',context:'Supplied for this prototype; people, location, consent and license to be confirmed.'},
  {id:'water-tank-workers',name:'Water tank team',place:'Solomon Islands',credit:'Photo supplied by the SR&C team · photographer to confirm',alt:'A team of workers in orange and yellow work shirts standing beside a large water tank',context:'Supplied for this prototype; people, location, consent and license to be confirmed.'},
  {id:'field-officers',name:'Field officers',place:'Solomon Islands',credit:'Photo supplied by the SR&C team · photographer to confirm',alt:'Two women in blue polo shirts smiling on a covered porch',context:'Supplied for this prototype; people, location, consent and license to be confirmed.'},
  {id:'service-cambodia',name:'Sharing time in Cambodia',place:'Cambodia, 2010',credit:'Eddie Harrison / U.S. Navy · Public domain',alt:'Georgia Ferris of Latter-day Saint Charities playing a game with children and adults in Cambodia',context:'Archival service photo, not an SR&C project or endorsement.'},
  {id:'service-ecuador',name:'A classroom in Ecuador',place:'Ecuador, 2011',credit:'Brian A. Goyak / U.S. Navy · Public domain',alt:'Latter-day Saint Charities volunteer Kristen Lee teaching toothbrushing to students in Ecuador',context:'Archival service photo, not an SR&C project or endorsement.'},
];
const block = (slot: string, name: string, title?: string, body?: string, image?: string): SectionData => ({id:slot,slot,name,kind:'builtin',fields:[...(title!==undefined?['title' as const]:[]),...(body!==undefined?['body' as const]:[]),...(image?['image' as const]:[])],title,body,image,hidden:false,theme:'original',spacing:'original'});
export function initialEditor(): Record<PageId, EditorPage> {
  const documents: Record<PageId, PageDocument> = {
    home:{schema:1,sections:[block('hero','Welcome hero',defaultHeadline,'Education. Basic human needs. Job creation.\nA future with more possibility starts with care.','group-house'),block('intro','Our purpose','Family at the heart.\nCommunity in every step.','A chance to keep learning. Work that supports a family. Care that is within reach. SR&C aims to help communities in the Solomon Islands build on their own strengths, with more choices for the future.'),block('collaborators','Prospective collaborators','Good work grows together.','Education, service and opportunity. A few organizations we would love to connect with.'),block('pillars','Three pillars'),block('islands','Solomon Islands feature','A place full of life.\nA future shaped together.','Across the islands, distance can make learning, services and work harder to reach. Our starting point is the knowledge already here—and the opportunities communities want to create.','shoreline'),{...block('support','Ways to support'),hidden:true},block('accountability','Accountability · protected'),{...block('gallery','Service photography · credited'),hidden:true},block('faq','Questions and answers'),block('social','Social channels · coming soon'),block('closing','Closing invitation','Be part of\nwhat comes next.',undefined,'palm-island')]},
    donor:{schema:1,sections:[block('hero','Donor hero','Give possibility\na place to grow.','Education. Essential care. Meaningful work. Help shape a future with more opportunity in the Solomon Islands.','solomon-learning'),block('priorities','Mission priorities','Care for today.\nOpportunity for tomorrow.','SR&C brings together three connected priorities in the Solomon Islands.'),block('mission','Locally led proposal','Local people.\nLasting capability.'),block('evidence','Funding definitions · protected'),block('connect','Donor / partner invitation','Find your place\nin what comes next.')]},
    volunteer:{schema:1,sections:[block('hero','Volunteer hero','Your time.\nSomeone’s next step.','Share what you know. Learn from the people around you. Explore how your time and experience could support locally led work.','service-cambodia'),block('options','Volunteer paths','Choose how you’d like to help.'),block('programs','Independent program links'),block('gallery','Service photography · credited'),block('connect','Volunteer invitation','Bring your care.\nBuild on local strengths.','SR&C’s proposed model puts paid local mentors at the center, with outside volunteers supporting their work.')]},
  };
  const makePage = (id:string, doc: PageDocument): EditorPage => ({id,custom:false,draft:doc,saved:doc,published:doc,revisions:[{id:1,document:doc,at:new Date().toISOString(),actor:'Demo fixture'}],past:[],future:[],publishedRevision:1});
  return Object.fromEntries(pages.map(page=>{const doc={...documents[page.id],meta:{label:page.label,slug:page.href.slice(1),archived:false},template:page.id};return [page.id,makePage(page.id,doc)];}));
}
export const sameDocument = (a: PageDocument,b: PageDocument): boolean => JSON.stringify(a)===JSON.stringify(b);
/** Runtime validation is shared by the inspector, file imports and AI commands. */
const record = (v:unknown): v is Record<string,unknown> => !!v && typeof v==='object' && !Array.isArray(v) && (Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
const onlyKeys = (value:Record<string,unknown>,keys:readonly string[]):boolean => Object.keys(value).every(key=>keys.includes(key));
export const safeIdentifier = (value:unknown):value is string => typeof value==='string'&&/^[-a-zA-Z0-9_]{1,100}$/.test(value)&&!Object.hasOwn(Object.prototype,value)&&value!=='prototype';
export const builtinSlots:Record<string,readonly string[]> = {
  home:['hero','intro','collaborators','pillars','islands','support','accountability','gallery','faq','social','closing'],
  donor:['hero','priorities','mission','evidence','connect'],volunteer:['hero','options','programs','gallery','connect'],
  ...Object.fromEntries(['about','education','needs','jobs','businesses','impact','solomon-islands','mission-video','privacy','contact'].map(template=>[template,['hero']])),
};
export function safeHref(value:unknown):value is string {
  if(typeof value!=='string'||value.length>500||/[\u0000-\u0020\u007f<>"\\]/.test(value))return false;
  if(/^#\/(?:[a-z0-9/?=&%_-]*)$/i.test(value))return true;
  if(!/^https:\/\//i.test(value))return false;
  try { const url=new URL(value);return url.protocol==='https:'&&!!url.hostname&&!url.username&&!url.password; } catch { return false; }
}
export const safeSlug = (v:unknown): v is string => typeof v==='string' && /^\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && !/^\/(admin|field|inquiry|mentorship)$/.test(v);
export function validatePage(value: unknown): string[] {
  if(!record(value)||!onlyKeys(value,['schema','meta','template','sections'])||value.schema!==1||!Array.isArray(value.sections))return ['Choose a valid version 1 page document.'];
  const errors:string[]=[];
  if(value.meta!==undefined&&(!record(value.meta)||!onlyKeys(value.meta,['label','slug','archived'])||typeof value.meta.label!=='string'||!value.meta.label.trim()||value.meta.label.length>60||typeof value.meta.archived!=='boolean'||typeof value.meta.slug!=='string'||!(value.meta.slug==='/'||safeSlug(value.meta.slug)||/^\/pillars\/[a-z-]+$/.test(value.meta.slug))))errors.push('Page name or address is invalid.');
  if(value.template!==undefined&&(typeof value.template!=='string'||!(value.template==='generic'||Object.hasOwn(builtinSlots,value.template))))errors.push('Unknown page template.');
  if(!value.sections.length||value.sections.length>24)errors.push('Use between 1 and 24 sections.');
  if(!record(value.sections[0])||value.sections[0].slot!=='hero'||value.sections[0].hidden)errors.push('Keep the welcome hero visible and first.');
  const ids=new Set<string>();
  for(const s of value.sections){
    if(!record(s)||!onlyKeys(s,['id','slot','name','kind','fields','title','body','image','button','href','elements','responsive','hidden','theme','spacing'])||!safeIdentifier(s.id)||!safeIdentifier(s.slot)||typeof s.name!=='string'||!s.name.trim()||s.name.length>100||typeof s.kind!=='string'||!['builtin','text','photo','cta'].includes(s.kind)||!Array.isArray(s.fields)||s.fields.length>3||new Set(s.fields).size!==s.fields.length||s.fields.some(f=>typeof f!=='string'||!['title','body','image'].includes(f))||typeof s.hidden!=='boolean'||typeof s.theme!=='string'||!['original','light','blue'].includes(s.theme)||typeof s.spacing!=='string'||!['original','compact','roomy'].includes(s.spacing)){errors.push('Invalid section structure.');continue;}
    if(s.kind==='builtin') {
      if(typeof value.template!=='string'||!Object.hasOwn(builtinSlots,value.template)||!builtinSlots[value.template].includes(s.slot))errors.push('This section is not registered for the page template.');
      const defaults=initialEditor();
      const original=typeof value.template==='string'&&Object.hasOwn(defaults,value.template)?defaults[value.template].draft.sections.find(section=>section.slot===s.slot):undefined;
      if(original&&JSON.stringify(s.fields)!==JSON.stringify(original.fields))errors.push('Keep the registered fields for built-in sections.');
    } else if(!s.fields.includes('title')||!s.fields.includes('body')||(s.kind==='photo'&&!s.fields.includes('image')))errors.push('Keep the content fields required by this section type.');
    if(ids.has(s.id))errors.push('Section identifiers must be unique.'); ids.add(s.id);
    for(const [key,max] of [['title',160],['body',1200],['button',60]] as const)if(s[key]!==undefined&&(typeof s[key]!=='string'||s[key].length>max))errors.push(`${s.name}: invalid ${key}.`);
    if(!s.hidden&&s.fields.includes('title')&&(typeof s.title!=='string'||!s.title.trim()))errors.push(`${s.name}: add a heading.`);
    if(s.image!==undefined&&!media.some(m=>m.id===s.image))errors.push(`${s.name}: choose a library image.`);
    if(s.fields.includes('image')&&!media.some(m=>m.id===s.image))errors.push(`${s.name}: choose a library image.`);
    if(s.href!==undefined&&!safeHref(s.href))errors.push(`${s.name}: invalid link.`);
    if(s.kind==='cta'&&(typeof s.button!=='string'||!s.button.trim()||!safeHref(s.href)))errors.push(`${s.name}: choose a button label and destination.`);
    if(s.elements!==undefined){if(!record(s.elements)||Object.keys(s.elements).length>100)errors.push('Invalid element collection.');else for(const [id,v] of Object.entries(s.elements)){if(!safeIdentifier(id)||!record(v)||!onlyKeys(v,['text','href','layout'])||(v.layout!==undefined&&!validElementLayouts(v.layout))||(v.text!==undefined&&(typeof v.text!=='string'||v.text.length>1200))||(v.href!==undefined&&!safeHref(v.href)))errors.push('Invalid element text or link.');}}
    if(s.responsive!==undefined){if(!record(s.responsive)||Object.keys(s.responsive).some(k=>!['desktop','tablet','mobile'].includes(k)))errors.push('Invalid responsive settings.');else for(const style of Object.values(s.responsive)){if(!record(style)){errors.push('Invalid device style.');continue;}for(const [key,v] of Object.entries(style)){if(key==='align'){if(typeof v!=='string'||!['left','center','right'].includes(v))errors.push('Invalid alignment.');}else {const bounds:Record<string,number[]>={headingSize:[18,144],bodySize:[12,36],paddingTop:[0,240],paddingBottom:[0,240],maxWidth:[280,1800]};if(!Object.hasOwn(bounds,key)||typeof v!=='number'||!Number.isFinite(v)||v<bounds[key][0]||v>bounds[key][1])errors.push('Invalid device style size.');}}}}
  }
  return [...new Set(errors)];
}
export function validateSite(value:unknown): string[] {
  if(!record(value)||!onlyKeys(value,['brand','tagline','footer','actionLabel','actionHref','navigation','footerLinks']))return ['Invalid website settings.'];
  for(const key of ['brand','tagline','footer','actionLabel'])if(typeof value[key]!=='string'||!value[key].trim()||value[key].length>180)return ['Use short, nonempty website labels.'];
  if(!safeHref(value.actionHref))return ['Invalid header button link.'];
  for(const key of ['navigation','footerLinks'])if(!Array.isArray(value[key])||value[key].length>10||value[key].some((v:unknown)=>!record(v)||!onlyKeys(v,['label','href'])||typeof v.label!=='string'||!v.label.trim()||v.label.length>60||!safeHref(v.href)))return ['Use up to 10 named, valid links per menu.'];
  return [];
}
export function blankSection(kind: Exclude<SectionKind,'builtin'>='text',id=`section-${Date.now()}-${Math.random().toString(36).slice(2,7)}`):SectionData {
 return {id,slot:id,name:kind==='photo'?'Photo story':kind==='cta'?'Call to action':'Text section',kind,fields:['title','body',...(kind==='photo'?['image' as const]:[])],title:'A new chapter, together.',body:'Tell your community’s story here.',image:kind==='photo'?'shoreline':undefined,button:kind==='cta'?'Get involved':undefined,href:kind==='cta'?'#/work-with-us':undefined,hidden:false,theme:'light',spacing:'original'};
}
