import { validElementLayouts, type ElementLayouts } from './elementLayout.ts';
export const defaultHeadline = 'Rising Together, Caring Forever';

export type PageId = string;
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';
export interface ResponsiveStyle { headingSize?: number; bodySize?: number; paddingTop?: number; paddingBottom?: number; maxWidth?: number; align?: 'left'|'center'|'right'; }
export type MotionEffect = 'fade' | 'up' | 'down' | 'left' | 'right' | 'zoom';
export interface MotionStep {
  effect: MotionEffect;
  duration: number;
  delay: number;
  distance?: number;
}
export interface MotionPoint { x: number; y: number; opacity: number }
export interface MotionPath {
  trigger: 'load' | 'enter' | 'threshold' | 'scroll';
  from: MotionPoint;
  to: MotionPoint;
  unit: 'px' | '%';
  /** Heights from the top of the viewport, measured at the untransformed center. */
  start: number;
  end: number;
  duration: number;
  delay: number;
  easing: 'linear' | 'ease-out' | 'ease-in-out';
}
// Omitted inherits the template. Explicit false disables the built-in path.
export interface ElementMotion { enter?: MotionStep; exit?: MotionStep; path?: MotionPath | false }
export interface ElementValue { hidden?: true; copy?: 'text' | 'link' | 'image' | 'box' | 'tracker'; image?: string; metric?: string; text?: string; href?: string; layout?: ElementLayouts; motion?: ElementMotion }
export interface PageMeta { label: string; slug: string; archived: boolean }
export interface SiteSettings { pictures?: Record<string, string>; brand: string; tagline: string; footer: string; actionLabel: string; actionHref: string; navigation: {label:string;href:string}[]; footerLinks: {label:string;href:string}[] }
export interface SiteEditorState {
  version?: number; revision?: number; destinations?: string[];
  usesDefaults?: boolean;
  draft: SiteSettings; saved: SiteSettings; published: SiteSettings;
  past: SiteSettings[]; future: SiteSettings[];
  deletedPages: { page: EditorPage; deletedAt: string }[];
}
export function initialSite(): SiteEditorState { const value:SiteSettings={brand:'SR&C',tagline:'Rising Together, Caring Forever',footer:'Education. Basic human needs. Job creation.',actionLabel:'Get involved',actionHref:'#/work-with-us',navigation:[['Home','#/'],['About','#/about'],['Our work','#/our-work'],['Universities','#/university-project-board'],['SR&C Startups','#/startups'],['Volunteer','#/volunteer'],['Accountability','#/impact'],['Work With Us','#/work-with-us']].map(([label,href])=>({label,href})),footerLinks:[['Contact','#/contact'],['Privacy','#/privacy'],['Businesses','#/businesses']].map(([label,href])=>({label,href}))};return {draft:value,saved:value,published:value,past:[],future:[],deletedPages:[]}; }
/** Live figures a tracker can show: staff-released highlights and the published website numbers. */
export const trackerMetrics = ['educationServices','basicNeedsServices','paidEmployees','totalServices','school_fees','wash_stations','safe_water','food_support','local_employees','microloans','population','islands','rural','poverty','grid','internet','entrants','jobs','founded','children','grandchildren'] as const;
export type SectionKind = 'builtin' | 'text' | 'photo' | 'cta' | 'split' | 'cards' | 'faq' | 'quote';
/** Kinds an editor can add. Each one stores its words as ordinary titles, body text and element text. */
export const addableKinds = ['text', 'photo', 'split', 'cards', 'faq', 'quote', 'cta'] as const;
export const kindNames: Record<Exclude<SectionKind, 'builtin'>, string> = { text: 'Text section', photo: 'Photo story', split: 'Photo and text', cards: 'Three cards', faq: 'Questions and answers', quote: 'Quote', cta: 'Call to action' };
export const themes = ['original', 'light', 'blue', 'sand', 'navy'] as const;
export interface SectionData {
  id: string; slot: string; name: string; kind: SectionKind; fields: ('title' | 'body' | 'image')[];
  title?: string; body?: string; image?: string; pictures?: Record<string, string>; button?: string; href?: string;
  groups?: string[][];
  elements?: Record<string,ElementValue>; responsive?: Partial<Record<Breakpoint,ResponsiveStyle>>;
  hidden: boolean; theme: (typeof themes)[number]; spacing: 'original' | 'compact' | 'roomy';
}
export type HeaderKey = 'login' | 'work';
export type HeaderOrder = 'column' | 'column-reverse' | 'row' | 'row-reverse';
export type HeaderAction = { text?: string; href?: string; hidden?: true };
export type PageHeader = Partial<Record<HeaderKey, HeaderAction>> & {
  layout?: Partial<Record<Breakpoint, HeaderOrder>>;
};
function validHeader(header: unknown): boolean {
  if (!record(header) || !onlyKeys(header, ['login','work','layout'])) return false;
  const layout = header.layout;
  if (layout !== undefined && (!record(layout) || !onlyKeys(layout, ['desktop','tablet','mobile']) ||
      !Object.values(layout).every(v => typeof v === 'string' && ['row','row-reverse','column','column-reverse'].includes(v)))) return false;
  return [header.login, header.work].every(item => item === undefined ||
    (record(item) && onlyKeys(item, ['text','href','hidden']) &&
      (item.text === undefined || (typeof item.text === 'string' && !!item.text.trim() && item.text.length <= 40)) &&
      (item.href === undefined || safeHref(item.href)) && (item.hidden === undefined || item.hidden === true)));
}

export interface PageDocument { schema: 1; header?: PageHeader; meta?: PageMeta; template?: string; sections: SectionData[] }
export interface PageRevision { id: number; document: PageDocument; at: string; actor: string }
export interface EditorPage { version?: number; linked?: boolean; copySource?: { id: string; version: number }; aliases?: string[]; id: string; custom: boolean; draft: PageDocument; saved: PageDocument; published: PageDocument; revisions: PageRevision[]; past: PageDocument[]; future: PageDocument[]; publishedRevision: number }
export const pages: { id: PageId; label: string; href: string }[] = [{id:'home',label:'Home',href:'#/'},{id:'donor',label:'Work With Us',href:'#/work-with-us'},{id:'volunteer',label:'Volunteer',href:'#/volunteer'}];
export const destinations = [['#/work-with-us','Donor page'],['#/volunteer','Volunteer page'],['#/inquiry?type=donor','Donor inquiry'],['#/inquiry?type=volunteer%2Fmentor','Volunteer inquiry'],['#/about','About SR&C'],['#/impact','Accountability']] as const;
export const media = [
  {id:'island-coast',name:'Uepi aerial',place:'Solomon Islands',credit:'Yvonne Green / DFAT · CC BY 2.0',alt:'Aerial view of Uepi in the Solomon Islands',context:'Landscape, not an SR&C project.'},
  {id:'shoreline',name:'Nggatokae shoreline',place:'Solomon Islands',credit:'Alex DeCiccio · CC BY-SA 4.0',alt:'Palm trees along the Nggatokae shoreline in the Solomon Islands',context:'Landscape, not an SR&C project.'},
  {id:'palm-island',name:'Marovo Lagoon',place:'Solomon Islands',credit:'Xplore Dive · CC BY 2.0',alt:'A palm tree over Marovo Lagoon in the Solomon Islands',context:'Landscape, not an SR&C project.'},
  {id:'founders',name:'Founders',place:'',credit:'SR&C',alt:'The founders of Solomon Rise and Care Association',context:''},
  {id:'mission-poster',name:'Mission video poster',place:'',credit:'SR&C',alt:'SR&C mission video poster',context:''},
  {id:'group-house',name:'Village group',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Children and adults standing together on a village path in front of a thatched-roof house',context:''},
  {id:'education-kids',name:'Students at school',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Children in green and blue school uniforms gathered with adults outside a school building',context:''},
  {id:'water-tank-workers',name:'Water tank team',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A team of workers in orange and yellow work shirts standing beside a large water tank',context:''},
  {id:'field-officers',name:'Field officers',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Two women in blue polo shirts smiling on a covered porch',context:''},
  {id:'volunteer-hero',name:'Water station team',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A group of local workers and visitors crouched and standing beside a block foundation for a water tank',context:''},
  {id:'classroom-visit',name:'Classroom',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Children in green uniforms seated at long desks in a classroom while adults help',context:''},
  {id:'business-class',name:'Small business class',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A group of women gathered around a table in a small business class',context:''},
  {id:'office-team',name:'Office team',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A group of men and women posing together in an office',context:''},
  {id:'beach-gathering',name:'Beach gathering',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Children and adults standing together on a beach in front of a large tree',context:''},
  {id:'school-group',name:'School group',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Children in green and blue uniforms posing with adults outside a school',context:''},
  {id:'children-sitting',name:'Children sitting together',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Three children sitting together on the ground under banana plants',context:''},
  {id:'tank-tower',name:'Water tank on a tower',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A water tank on a wooden tower above a village path with children below',context:''},
  {id:'wash-sink',name:'Concrete wash sink',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A concrete hand-washing sink beside a blue building',context:''},
  {id:'village-at-tank',name:'Village at the water tank',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A crowd of children and adults gathered around a large tan water tank',context:''},
  {id:'beside-tank',name:'Beside a water tank',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Two women standing beside a large tan water tank',context:''},
  {id:'bathroom-frame',name:'Bathroom under construction',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'The timber frame of a new bathroom being built on stilts',context:''},
  {id:'new-bathroom',name:'Finished bathroom',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A new bathroom with a blue door on a raised platform',context:''},
  {id:'old-shelter',name:'Home repair, before',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'An old corrugated metal shelter before repair',context:''},
  {id:'boardwalk-child',name:'Village boardwalk',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A child standing on a wooden boardwalk through green fields',context:''},
  {id:'mother-baby',name:'Mother and baby',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A smiling woman holding a baby in a yard',context:''},
  {id:'team-visit',name:'Team visit',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Three men posing for a photo together inside a building',context:''},
  {id:'new-tank',name:'New water tank',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A new tan water tank on a concrete block base',context:''},
  {id:'tank-crew',name:'Tank installation crew',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Workers and visitors standing in front of a water tank on a block base',context:''},
  {id:'pipe-laying',name:'Laying water pipe',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Workers laying pipe and cement beside a large rock and tree',context:''},
  {id:'water-line',name:'Water line construction',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Workers building a water line over a rocky stream bed',context:''},
  {id:'pipe-setting',name:'Setting water pipe',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Workers setting pipe and blocks beside a rock face',context:''},
  {id:'leaders-lobby',name:'Two leaders in a lobby',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Two men standing together in a glass-walled office lobby',context:''},
  {id:'plain-room',name:'Small concrete room',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A simple concrete room with a window and a wooden door frame',context:''},
  {id:'blue-tank-house',name:'Blue water tank by a house',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Two people and a worker beside a large blue water tank next to a green house',context:''},
  {id:'children-blue-tank',name:'Children at the blue tank',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Children and adults gathered beneath a blue water tank on a house on stilts',context:''},
  {id:'tank-neighbors',name:'Water tank with neighbors',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Two women standing in front of a tan water tank beside a house',context:''},
  {id:'washing-buckets',name:'Hand-washing buckets',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A woman standing beside buckets and bins near a green building',context:''},
  {id:'village-porch',name:'Village porch',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A woman on a wooden porch with two dogs resting',context:''},
  {id:'children-boat',name:'Children by the boat',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Children gathered beside a boat on a pebble beach',context:''},
  {id:'lagoon-village',name:'Village on the water',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Houses and a pier at the edge of a lagoon with palm trees',context:''},
  {id:'woman-flowers',name:'Woman with red flowers',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A smiling woman holding a bag in front of red flowering bushes',context:''},
  {id:'girls-containers',name:'Girls with water containers',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Two girls holding containers beside barrels under a house',context:''},
  {id:'boys-rocks',name:'Boys on the rocks',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Boys on a rocky beach, one on a rock and one holding a wooden board',context:''},
  {id:'child-in-tree',name:'Child in a tree',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A child in a tree at the edge of a village road',context:''},
  {id:'woman-new-building',name:'Woman at a new building',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'A woman standing in the frame of a building under construction',context:''},
  {id:'children-black-sand',name:'Children on the beach',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Children playing on black sand at the shore',context:''},
  {id:'tank-crew-two',name:'Tank installation crew, second photo',place:'Solomon Islands',credit:'Photo courtesy of SR&C',alt:'Workers and visitors standing in front of a water tank on a block base',context:''},
];
const workPaths = {
  title: 'Three ways to work with SR&C.',
  body: 'Choose a path to start an inquiry with your interests already selected.',
};

/** Older drafts stored placeholder fields separately from the copy the visitor saw.
 * Keep intentional edits, including edits made through the original canvas controls. */
export function displayedSection(section: SectionData): SectionData {
  if (section.kind !== 'builtin' || section.slot !== 'priorities') return section;
  const title = section.title === 'Three connected\npriorities.'
    ? section.elements?.['work-paths-heading']?.text ?? workPaths.title : section.title;
  const body = section.body === 'Each one helps families stand on their own.' ||
    section.body === 'Pick the one that fits you. Each button opens the inquiry form with your type already selected.'
    ? section.elements?.['work-paths-description']?.text ?? workPaths.body : section.body;
  return title === section.title && body === section.body ? section : { ...section, title, body };
}

const block = (slot: string, name: string, title?: string, body?: string, image?: string): SectionData => ({id:slot,slot,name,kind:'builtin',fields:[...(title!==undefined?['title' as const]:[]),...(body!==undefined?['body' as const]:[]),...(image?['image' as const]:[])],title,body,image,hidden:false,theme:'original',spacing:'original'});
export function initialEditor(): Record<PageId, EditorPage> {
  const documents: Record<PageId, PageDocument> = {
    home:{schema:1,sections:[block('hero','Welcome hero',defaultHeadline,'Education. Basic human needs. Job creation.','group-house'),block('intro','Our purpose','Uplifting families\nin the Solomon Islands.','Solomon Rise and Care Association bridges the gap between need and opportunity, so families can live with dignity, faith and self-reliance. We keep children in school, provide clean water, repair homes and create jobs for local people.'),block('collaborators','Partners','Working alongside others.','SR&C works with The Church of Jesus Christ of Latter-day Saints and is funded mainly by Orchard Charities.'),block('pillars','Three pillars'),block('islands','The people we serve','Families waiting\non a start.','About 61% of people in the Solomon Islands live on less than $3.65 a day. Each year about 9,000 young people enter the job market, but only about 2,100 formal jobs are created. SR&C works with the families and young people who need that start the most.','education-kids'),{...block('support','Ways to support'),hidden:true},block('accountability','Accountability · protected'),{...block('gallery','Service photography · credited'),hidden:true},block('faq','Questions and answers'),block('social','Social channels'),{...block('closing','Closing invitation','Be part of\nwhat comes next.',undefined,'palm-island'),hidden:true}]},
    donor:{schema:1,sections:[block('hero','Donor hero','Help families in\nthe Solomon Islands.','Education. Basic human needs. Job creation.','beach-gathering'),block('priorities','Mission priorities',workPaths.title,workPaths.body),block('mission','Local jobs','Local people.\nLocal jobs.'),block('evidence','Funding definitions · protected'),block('connect','Donor / partner invitation','Find your place\nin what comes next.')]},
    volunteer:{schema:1,sections:[block('hero','Volunteer hero','Your time.\nSomeone’s next step.','Share what you know and support the work of SR&C’s local team.','volunteer-hero'),block('options','Volunteer paths','Choose how you’d like to help.'),block('programs','Independent program links'),block('gallery','Service photography · credited'),block('connect','Volunteer invitation','Bring your care.\nBuild on local strengths.','Support the work of SR&C’s local team.')]},
  };
  const makePage = (id:string, doc: PageDocument): EditorPage => ({id,custom:false,draft:doc,saved:doc,published:doc,revisions:[{id:1,document:doc,at:new Date().toISOString(),actor:'Demo fixture'}],past:[],future:[],publishedRevision:1});
  return Object.fromEntries(pages.map(page=>{const doc={...documents[page.id],meta:{label:page.label,slug:page.href.slice(1),archived:false},template:page.id};return [page.id,makePage(page.id,doc)];}));
}
export const sameDocument = (a: PageDocument,b: PageDocument): boolean => JSON.stringify(a)===JSON.stringify(b);
/** Runtime validation is shared by the inspector, file imports and AI commands. */
const record = (v:unknown): v is Record<string,unknown> => !!v && typeof v==='object' && !Array.isArray(v) && (Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
const onlyKeys = (value:Record<string,unknown>,keys:readonly string[]):boolean => Object.keys(value).every(key=>keys.includes(key));
const directions = new Set<string>(['up', 'down', 'left', 'right']);

function wholeNumber(value: unknown, min: number, max: number): boolean {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

/** Store preset names, milliseconds and optional slide distances in CSS pixels. */
function validMotionStep(value: unknown): value is MotionStep {
  if (!record(value) || !onlyKeys(value, ['effect', 'duration', 'delay', 'distance'])) return false;
  if (!wholeNumber(value.duration, 100, 1200) || !wholeNumber(value.delay, 0, 1000)) return false;
  if (value.effect === 'fade' || value.effect === 'zoom') return !Object.hasOwn(value, 'distance');
  return typeof value.effect === 'string' && directions.has(value.effect) &&
    (!Object.hasOwn(value, 'distance') || wholeNumber(value.distance, 4, 120));
}

function validPathPoint(point: unknown, limit: number): point is MotionPoint {
  return record(point) && onlyKeys(point, ['x', 'y', 'opacity']) &&
    wholeNumber(point.x, -limit, limit) && wholeNumber(point.y, -limit, limit) &&
    wholeNumber(point.opacity, 0, 100);
}

function validMotionPath(value: unknown): value is MotionPath {
  if (!record(value) || !onlyKeys(value, ['trigger', 'from', 'to', 'unit', 'start', 'end', 'duration', 'delay', 'easing'])) return false;
  const limit = value.unit === '%' ? 300 : 2000;
  return (value.unit === 'px' || value.unit === '%') &&
    validPathPoint(value.from, limit) && validPathPoint(value.to, limit) &&
    typeof value.trigger === 'string' && ['load', 'enter', 'threshold', 'scroll'].includes(value.trigger) &&
    typeof value.easing === 'string' && ['linear', 'ease-out', 'ease-in-out'].includes(value.easing) &&
    wholeNumber(value.start, 1, 100) && wholeNumber(value.end, 0, 99) &&
    Number(value.end) < Number(value.start) &&
    wholeNumber(value.duration, 100, 5000) && wholeNumber(value.delay, 0, 3000);
}

function validElementMotion(value: unknown): value is ElementMotion {
  if (!record(value) || !onlyKeys(value, ['enter', 'exit', 'path'])) return false;
  return Object.keys(value).length > 0 && Object.entries(value).every(([key, step]) =>
    key === 'path' ? step === false || validMotionPath(step) : validMotionStep(step));
}

/** A rendered item belongs to at most one group, scoped to its section. */
function validGroups(groups: unknown, elements: unknown): boolean {
  if (!Array.isArray(groups) || groups.length > 50) return false;
  const seen = new Set<string>();
  for (const group of groups) {
    if (!Array.isArray(group) || group.length < 2 || group.length > 100) return false;
    for (const id of group) {
      if (!safeIdentifier(id) || id === 'field-image' || seen.has(id)) return false;
      if (id.startsWith('copy-') && (!record(elements) || !Object.hasOwn(elements, id))) return false;
      seen.add(id);
    }
  }
  return seen.size <= 100;
}

export const safeIdentifier = (value:unknown):value is string => typeof value==='string'&&/^[-a-zA-Z0-9_]{1,100}$/.test(value)&&!Object.hasOwn(Object.prototype,value)&&value!=='prototype';
export const builtinSlots:Record<string,readonly string[]> = {
  home:['hero','intro','collaborators','pillars','islands','support','accountability','gallery','faq','social','closing'],
  donor:['hero','priorities','mission','evidence','connect'],volunteer:['hero','options','programs','gallery','connect'],
  ...Object.fromEntries(['about','education','needs','jobs','businesses','startups','university','impact','solomon-islands','mission-video','privacy','contact'].map(template=>[template,['hero']])),
};
export function safeHref(value:unknown):value is string {
  if(typeof value!=='string'||value.length>500||/[\u0000-\u0020\u007f<>"\\]/.test(value))return false;
  if(/^#\/(?:[a-z0-9/?=&%_-]*)$/i.test(value))return true;
  if(!/^https:\/\//i.test(value))return false;
  try { const url=new URL(value);return url.protocol==='https:'&&!!url.hostname&&!url.username&&!url.password; } catch { return false; }
}
// Both the workshop and the server use this validator before reserving an address.
const reservedPages = new Set(['/admin', '/field', '/inquiry', '/mentorship', '/our-work',
  '/get-involved', '/staff', '/account', '/me', '/login', '/register', '/email-preferences']);
export const safeSlug = (v:unknown): v is string => typeof v==='string' && /^\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && !reservedPages.has(v);
// Registered actions and disclosure labels must keep a visible name. Include
// pre-existing action IDs so older documents need no data migration.
export function requiresElementLabel(id: string): boolean {
  return id === 'hero-wordmark' || id.endsWith('-action') || id.endsWith('-question') ||
    /^work-path-.+-(read|extra)$/.test(id) || id === 'work-path-volunteer' ||
    /^pillar-.+-(support|volunteer)$/.test(id);
}

export function validatePage(value: unknown): string[] {
  if(!record(value)||!onlyKeys(value,['schema','meta','template','sections','header'])||value.schema!==1||!Array.isArray(value.sections))return ['Choose a valid version 1 page document.'];
  const errors:string[]=[];
  if (value.header !== undefined && !validHeader(value.header)) errors.push('Check the header labels, links and arrangement.');
  if(value.meta!==undefined&&(!record(value.meta)||!onlyKeys(value.meta,['label','slug','archived'])||typeof value.meta.label!=='string'||!value.meta.label.trim()||value.meta.label.length>60||typeof value.meta.archived!=='boolean'||typeof value.meta.slug!=='string'||!(value.meta.slug==='/'||safeSlug(value.meta.slug)||/^\/pillars\/[a-z-]+$/.test(value.meta.slug))))errors.push('Page name or address is invalid.');
  if(value.template!==undefined&&(typeof value.template!=='string'||!(value.template==='generic'||Object.hasOwn(builtinSlots,value.template))))errors.push('Unknown page template.');
  if(!value.sections.length||value.sections.length>24)errors.push('Use between 1 and 24 sections.');
  if(!record(value.sections[0])||value.sections[0].slot!=='hero'||value.sections[0].hidden)errors.push('Keep the welcome hero visible and first.');
  const ids=new Set<string>();
  for(const s of value.sections){
    if(!record(s)||!onlyKeys(s,['id','slot','name','kind','fields','title','body','image','pictures','button','href','elements','groups','responsive','hidden','theme','spacing'])||!safeIdentifier(s.id)||!safeIdentifier(s.slot)||typeof s.name!=='string'||!s.name.trim()||s.name.length>100||typeof s.kind!=='string'||!['builtin','text','photo','cta','split','cards','faq','quote'].includes(s.kind)||!Array.isArray(s.fields)||s.fields.length>3||new Set(s.fields).size!==s.fields.length||s.fields.some(f=>typeof f!=='string'||!['title','body','image'].includes(f))||typeof s.hidden!=='boolean'||typeof s.theme!=='string'||!(themes as readonly string[]).includes(s.theme)||typeof s.spacing!=='string'||!['original','compact','roomy'].includes(s.spacing)){errors.push('Invalid section structure.');continue;}
    if(s.kind==='builtin') {
      if(typeof value.template!=='string'||!Object.hasOwn(builtinSlots,value.template)||!builtinSlots[value.template].includes(s.slot))errors.push('This section is not registered for the page template.');
      const defaults=initialEditor();
      const original=typeof value.template==='string'&&Object.hasOwn(defaults,value.template)?defaults[value.template].draft.sections.find(section=>section.slot===s.slot):undefined;
      if(original&&JSON.stringify(s.fields)!==JSON.stringify(original.fields))errors.push('Keep the registered fields for built-in sections.');
    } else if(!s.fields.includes('title')||!s.fields.includes('body')||((s.kind==='photo'||s.kind==='split')&&!s.fields.includes('image')))errors.push('Keep the content fields required by this section type.');
    if(ids.has(s.id))errors.push('Section identifiers must be unique.'); ids.add(s.id);
    for(const [key,max] of [['title',160],['body',1200],['button',60]] as const)if(s[key]!==undefined&&(typeof s[key]!=='string'||s[key].length>max))errors.push(`${s.name}: invalid ${key}.`);
    if(!s.hidden&&s.fields.includes('title')&&(typeof s.title!=='string'||!s.title.trim()))errors.push(`${s.name}: add a heading.`);
    if ((s.image !== undefined || s.fields.includes('image')) && !isPhoto(s.image))
      errors.push(`${s.name}: choose a library image.`);
    const slots = Object.keys(originalPictures(typeof value.template === 'string' ? value.template : undefined, s as unknown as SectionData));
    if (s.pictures !== undefined && (s.kind !== 'builtin' || !slots.length || !validPictures(s.pictures, slots)))
      errors.push(`${s.name}: choose a valid section picture.`);
    if(s.href!==undefined&&!safeHref(s.href))errors.push(`${s.name}: invalid link.`);
    if(s.kind==='cta'&&(typeof s.button!=='string'||!s.button.trim()||!safeHref(s.href)))errors.push(`${s.name}: choose a button label and destination.`);
    if (s.groups !== undefined && !validGroups(s.groups, s.elements))
      errors.push(`${s.name}: check the items in each group.`);
    if (s.elements !== undefined) {
      if (!record(s.elements) || Object.keys(s.elements).length > 100) {
        errors.push('Invalid element collection.');
      } else for (const [id,v] of Object.entries(s.elements)) {
        if (!safeIdentifier(id) || !record(v) || !onlyKeys(v,['text','href','layout','motion','copy','hidden','image','metric']) ||
            (v.hidden !== undefined && (v.hidden !== true || v.copy !== undefined || (typeof v.href !== 'string' && !id.startsWith('auto-')))) ||
            (v.metric !== undefined && (v.copy !== 'tracker' || !(trackerMetrics as readonly string[]).includes(v.metric as string))) ||
            (v.image !== undefined && ((v.copy !== 'image' && !(v.copy === undefined && id.startsWith('auto-x-'))) || !media.some(item => item.id === v.image))) ||
            (v.layout !== undefined && !validElementLayouts(v.layout, id,
              slots.includes(id))) ||
            (v.text !== undefined && (typeof v.text !== 'string' || v.text.length > 1200))) {
          errors.push('Invalid element text or layout.');
          continue;
        }
        if (v.copy !== undefined || id.startsWith('copy-')) {
          const validKind = v.copy === 'link' ? safeHref(v.href)
            : v.copy === 'image' ? v.href === undefined && typeof v.image === 'string'
            : v.copy === 'tracker' ? v.href === undefined && typeof v.metric === 'string'
            : (v.copy === 'text' || v.copy === 'box') && v.href === undefined;
          const needsText = v.copy !== 'box';
          if (!/^copy-[a-z0-9-]+$/.test(id) || !validKind || typeof v.text !== 'string' || (needsText && !v.text.trim()))
            errors.push(`${s.name}: give each copy a label and each copied link a destination.`);
        }
        if (v.motion !== undefined && !validElementMotion(v.motion))
          errors.push(`${s.name}: check the animation effect, timing, distance and scroll range.`);
        if (typeof v.text === 'string' && !v.text.trim() && (requiresElementLabel(id) || v.href !== undefined))
          errors.push(`${s.name}: add a visible label.`);
        if (v.href !== undefined && !safeHref(v.href))
          errors.push(`${s.name}: use a page address starting with #/ or a full https:// link.`);
      }
    }
    if(s.responsive!==undefined){if(!record(s.responsive)||Object.keys(s.responsive).some(k=>!['desktop','tablet','mobile'].includes(k)))errors.push('Invalid responsive settings.');else for(const style of Object.values(s.responsive)){if(!record(style)){errors.push('Invalid device style.');continue;}for(const [key,v] of Object.entries(style)){if(key==='align'){if(typeof v!=='string'||!['left','center','right'].includes(v))errors.push('Invalid alignment.');}else {const bounds:Record<string,number[]>={headingSize:[18,144],bodySize:[12,36],paddingTop:[0,240],paddingBottom:[0,240],maxWidth:[280,1800]};if(!Object.hasOwn(bounds,key)||typeof v!=='number'||!Number.isFinite(v)||v<bounds[key][0]||v>bounds[key][1])errors.push('Invalid device style size.');}}}}
  }
  return [...new Set(errors)];
}
// The work panel opens from main navigation only. Other links need a real route.
export function unavailableLinks(settings: SiteSettings, destinations: string[]): string[] {
  const available = new Set([...destinations, '/inquiry']);
  const links = [{ label: 'Header button', href: settings.actionHref },
    ...settings.navigation.filter(link => link.href !== '#/our-work'), ...settings.footerLinks];
  return links.filter(link => link.href.startsWith('#/') && !available.has(link.href.slice(1).split('?')[0]))
    .map(link => link.label);
}
export function validateSite(value:unknown): string[] {
  if(!record(value)||!onlyKeys(value,['brand','tagline','footer','actionLabel','actionHref','navigation','footerLinks','pictures']))return ['Invalid website settings.'];
  if (value.pictures !== undefined && !validPictures(value.pictures, [...logos, ...menuPhotos]))
    return ['Choose a valid website logo or menu photo.'];
  for(const key of ['brand','tagline','footer','actionLabel'])if(typeof value[key]!=='string'||!value[key].trim()||value[key].length>180)return ['Use short, nonempty website labels.'];
  if(!safeHref(value.actionHref))return ['Invalid header button link.'];
  for(const key of ['navigation','footerLinks'])if(!Array.isArray(value[key])||value[key].length>10||value[key].some((v:unknown)=>!record(v)||!onlyKeys(v,['label','href'])||typeof v.label!=='string'||!v.label.trim()||v.label.length>60||!safeHref(v.href)))return ['Use up to 10 named, valid links per menu.'];
  return [];
}
export function blankSection(kind: Exclude<SectionKind,'builtin'>='text',id=`section-${Date.now()}-${Math.random().toString(36).slice(2,7)}`):SectionData {
 const withImage=kind==='photo'||kind==='split';
 const title:Record<string,string>={faq:'Questions people ask.',cards:'Three ways we help.',quote:'In their own words.',split:'A story about our work.'};
 const body:Record<string,string>={faq:'Short, honest answers for visitors.',cards:'Give each card a short title and one or two sentences.',quote:'Add a real quote here, with the speaker’s permission.',split:'Tell this part of the story next to a photo.'};
 return {id,slot:id,name:kindNames[kind],kind,fields:['title','body',...(withImage?['image' as const]:[])],title:title[kind]??'A new chapter, together.',body:body[kind]??'Tell your community’s story here.',image:withImage?'shoreline':undefined,button:kind==='cta'?'Get involved':undefined,href:kind==='cta'?'#/work-with-us':undefined,hidden:false,theme:'light',spacing:'original'};
}


export type ImageKind = 'photo' | 'logo';
export type ImageMetadata = (typeof media)[number] & { kind: ImageKind };
export const logos = ['header-logo', 'footer-logo', 'partner-church', 'partner-orchard'];
export const menuPhotos = ['work-education', 'work-basic-needs', 'work-job-creation'];

/** Copy one picture onto its destination without carrying across private text or links. */
export function withSitePicture(source: SiteSettings, slot: string, image?: string): SiteSettings {
  const { pictures, ...rest } = source;
  const updated = { ...pictures };
  if (image) updated[slot] = image;
  else delete updated[slot];
  return Object.keys(updated).length ? { ...rest, pictures: updated } : rest;
}
// Photos already rendered by the template are references too. This lets
// withdrawal checks see the original file even when a draft stores only a crop.
const gallery = { 'gallery-classroom': 'classroom-visit', 'gallery-business': 'business-class',
  'gallery-office': 'office-team', 'gallery-school': 'school-group' };
export const templatePictures: Record<string, Record<string, Record<string, string>>> = {
  home: {
    intro: { 'mission-poster': 'mission-poster' },
    pillars: { 'pillar-education': 'education-kids', 'pillar-basic-needs': 'water-tank-workers',
      'pillar-job-creation': 'field-officers' },
    accountability: { 'accountability-background': 'island-coast' },
    gallery,
  },
  volunteer: { gallery },
  about: { hero: { 'founders-photo': 'founders' } },
};

export function originalPictures(template: string | undefined, section: SectionData) {
  return section.kind === 'builtin' && template && Object.hasOwn(templatePictures, template)
    ? templatePictures[template][section.slot] ?? {} : {};
}

export function isUploadId(id: unknown): id is string {
  return typeof id === 'string' && /^upload-[a-f0-9]{32}$/.test(id);
}

function isPhoto(id: unknown): boolean {
  return isUploadId(id) || media.some(item => item.id === id);
}

// Documents store only stable asset IDs. The server verifies type and availability on every write.
function validPictures(value: unknown, slots: string[]): boolean {
  return record(value) && Object.entries(value).every(([slot, id]) =>
    slots.includes(slot) && (isUploadId(id) || (!logos.includes(slot) && isPhoto(id))));
}

export function imageReferences(document: PageDocument | SiteSettings): { id: string; kind: ImageKind }[] {
  if ('sections' in document) return document.sections.flatMap(section =>
    [...(section.image ? [section.image] : []), ...Object.values({ ...originalPictures(document.template, section), ...section.pictures })]
      .map(id => ({ id, kind: 'photo' as const })));
  return Object.entries(document.pictures ?? {}).map(([slot, id]) =>
    ({ id, kind: logos.includes(slot) ? 'logo' : 'photo' }));
}
