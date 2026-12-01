import { historyLine, updateDemo, getDemoState } from '../demo/state';
import { blankSection, media, safeIdentifier, safeSlug, validateSite, type SiteSettings, type SectionData, sameDocument, validatePage, type PageDocument, type PageId } from './model';

/** Built-in page renderers stay attached to their original template. */
function validIdentity(id:string,document:PageDocument):boolean {
  const state=getDemoState(),page=Object.hasOwn(state.editor,id)?state.editor[id]:undefined;
  return !!document.meta&&!(id==='home'&&(document.meta.slug!=='/'||document.meta.archived))&&(!page||page.custom||document.template===page.published.template);
}

/** Mutations stay in the existing resettable demo store, never browser storage. */
export function changePage(id: PageId, change: (doc: PageDocument)=>PageDocument): void {
  updateDemo(old=>{if(old.role==='Viewer'||!Object.hasOwn(old.editor,id))return old;const page=old.editor[id];const draft=change(page.draft);if(sameDocument(draft,page.draft))return old;return {...old,editor:{...old.editor,[id]:{...page,draft,past:[...page.past,page.draft].slice(-60),future:[]}}};});
}
export function travelPage(id: PageId,direction:'undo'|'redo'): void {
  updateDemo(old=>{if(old.role==='Viewer'||!Object.hasOwn(old.editor,id)||!['undo','redo'].includes(direction))return old;const page=old.editor[id],list=direction==='undo'?page.past:page.future;const doc=list.at(-1);if(!doc)return old;return {...old,editor:{...old.editor,[id]:{...page,draft:doc,past:direction==='undo'?page.past.slice(0,-1):[...page.past,page.draft],future:direction==='undo'?[...page.future,page.draft]:page.future.slice(0,-1)}}};});
}
export function savePage(id: PageId): void {
  updateDemo(old=>{const page=Object.hasOwn(old.editor,id)?old.editor[id]:undefined;if(old.role==='Viewer'||!page||validatePage(page.draft).length||!validIdentity(id,page.draft)||!availableSlug(page.draft.meta?.slug||'/',id))return old;const event=historyLine(`${id} page draft saved in memory`);return {...old,editor:{...old.editor,[id]:{...page,saved:page.draft,revisions:[...page.revisions,{id:(page.revisions.at(-1)?.id||0)+1,document:page.draft,at:event.at,actor:event.actor}]}},content:{...old.content,history:[...old.content.history,event]}};});
}
export function publishPage(id: PageId): void {
  updateDemo(old=>{const page=Object.hasOwn(old.editor,id)?old.editor[id]:undefined;if(old.role==='Viewer'||!page||!availableSlug(page.saved.meta?.slug||'/',id)||!sameDocument(page.draft,page.saved)||validatePage(page.saved).length||!validIdentity(id,page.saved))return old;const event=historyLine(`${id} saved revision published in demo`);return {...old,editor:{...old.editor,[id]:{...page,aliases:Array.from(new Set([...(page.aliases||[]),...(page.publishedRevision>0&&page.published.meta?.slug!==page.saved.meta?.slug?[page.published.meta!.slug]:[])])),published:page.saved,publishedRevision:page.revisions.at(-1)!.id}},content:{...old.content,...(id==='home'?{published:page.saved.sections[0].title!}:{}),history:[...old.content.history,event]}};});
}

/** Creating and renaming a page only affects its draft until explicit publication. */
export function createPage(label:string,slug:string,source?:PageId): string | null {
  const old=getDemoState(); if(old.role==='Viewer'||Object.keys(old.editor).length>=40||(source!==undefined&&!Object.hasOwn(old.editor,source)))return null;
  const id=`page-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  const base=source?old.editor[source]?.draft:undefined;
  const hero={...blankSection('text','hero'),slot:'hero',name:'Welcome hero',title:label};
  const doc:PageDocument={schema:1,template:base?.template||'generic',meta:{label,slug,archived:false},sections:base?base.sections.map((s,i)=>({...s,id:i===0?'hero':`${id}-${i}`})):[hero]};
  if(validatePage(doc).length||!availableSlug(slug,id))return null;
  updateDemo(s=>({...s,editor:{...s.editor,[id]:{id,custom:true,draft:doc,saved:doc,published:doc,revisions:[{id:1,document:doc,at:new Date().toISOString(),actor:`Demo ${s.role}`}],past:[],future:[],publishedRevision:0}}}));return id;
}
export function availableSlug(slug:string,id:string):boolean {
  if(typeof slug!=='string'||(id==='home'&&slug!=='/')||(!safeSlug(slug)&&slug!=='/'&&!/^\/pillars\/[a-z-]+$/.test(slug)))return false;
  if(['/inquiry','/inquiry/done','/admin','/field','/mentorship'].includes(slug))return false;
  return !Object.entries(getDemoState().editor).some(([key,p])=>key!==id&&(p.draft.meta?.slug===slug||p.published.meta?.slug===slug||p.aliases?.includes(slug)));
}
export function deletePage(id:string):boolean {
 const state=getDemoState(),page=Object.hasOwn(state.editor,id)?state.editor[id]:undefined;
 if(state.role==='Viewer'||!page?.custom||(page.publishedRevision>0&&!page.published.meta?.archived))return false;
 const editor={...state.editor};delete editor[id];updateDemo(s=>({...s,editor}));return true;
}
export function changeSite(patch:Partial<SiteSettings>):void { updateDemo(s=>s.role==='Viewer'?s:({...s,site:{...s.site,draft:{...s.site.draft,...patch}}})); }
export function saveSite():boolean {const s=getDemoState();if(s.role==='Viewer'||validateSite(s.site.draft).length)return false;updateDemo(v=>({...v,site:{...v.site,saved:v.site.draft}}));return true;}
export function publishSite():boolean {const s=getDemoState();if(s.role==='Viewer'||JSON.stringify(s.site.draft)!==JSON.stringify(s.site.saved)||validateSite(s.site.saved).length)return false;updateDemo(v=>({...v,site:{...v.site,published:v.site.saved}}));return true;}

/** Backups contain public presentation drafts only, never inquiries or staff records. */
export function exportDrafts() { const s=getDemoState();return structuredClone({schema:1,site:s.site.draft,pages:Object.fromEntries(Object.entries(s.editor).map(([id,p])=>[id,{custom:p.custom,document:p.draft}]))}); }
export function importDrafts(value:unknown):{ok:boolean;message:string} {
  const s=getDemoState();if(s.role==='Viewer')return {ok:false,message:'Viewer mode cannot change drafts.'};
  if(!value||typeof value!=='object'||Array.isArray(value))return {ok:false,message:'Choose a valid SR&C draft backup.'};
  const v=value as ReturnType<typeof exportDrafts>;
  if(Object.keys(v).some(key=>!['schema','site','pages'].includes(key))||v.schema!==1||!v.pages||typeof v.pages!=='object'||Array.isArray(v.pages)||Object.keys(v.pages).length>40||validateSite(v.site).length)return {ok:false,message:'Backup structure or website settings are invalid.'};
  const editor={...s.editor};const slugs=new Set<string>();
  for(const [id,item] of Object.entries(v.pages)){
    if(!safeIdentifier(id)||!item||typeof item!=='object'||Array.isArray(item)||Object.keys(item).some(key=>!['custom','document'].includes(key))||typeof item.custom!=='boolean'||validatePage(item.document).length||!item.document.meta||!validIdentity(id,item.document)||(!Object.hasOwn(s.editor,id)&&!item.custom)|| (Object.hasOwn(s.editor,id)&&item.custom!==s.editor[id].custom))return {ok:false,message:`Invalid page in backup: ${id}. No changes imported.`};
    if(slugs.has(item.document.meta.slug))return {ok:false,message:'Page addresses must be unique.'};slugs.add(item.document.meta.slug);
    const existing=Object.hasOwn(s.editor,id)?s.editor[id]:undefined;
    editor[id]=existing?{...existing,draft:item.document,past:[...existing.past,existing.draft].slice(-60),future:[]}:{id,custom:true,draft:item.document,saved:item.document,published:item.document,publishedRevision:0,revisions:[{id:1,document:item.document,at:new Date().toISOString(),actor:'Imported draft'}],past:[],future:[]};
  }
  if(Object.keys(editor).length>40)return {ok:false,message:'Use no more than 40 pages.'};
  const all=Object.values(editor).map(p=>p.draft.meta?.slug);if(new Set(all).size!==all.length)return {ok:false,message:'A page address conflicts with another draft.'};
  for(const [id,p] of Object.entries(editor))if(Object.entries(editor).some(([other,q])=>other!==id&&q.publishedRevision>0&&(q.published.meta?.slug===p.draft.meta?.slug||q.aliases?.includes(p.draft.meta!.slug))))return {ok:false,message:'A page address is already published by another page.'};
  // Detach caller-owned objects so later edits cannot mutate saved or public revisions.
  const importedEditor=structuredClone(editor),importedSite=structuredClone(v.site);
  updateDemo(old=>({...old,editor:importedEditor,site:{...old.site,draft:importedSite}}));return {ok:true,message:'Backup imported into drafts. Review, save and publish each page when ready.'};
}
const stateVersions=new WeakMap<object,number>();let nextVersion=0;
/** A reset or undo must invalidate old commands even when the text matches again. */
export function draftVersion():string {const state=getDemoState();if(!stateVersions.has(state))stateVersions.set(state,++nextVersion);return `session-${stateVersions.get(state)}`;}
export function automationSnapshot() {return {...exportDrafts(),version:draftVersion(),capabilities:['set_section','add_section','remove_section','move_section','create_page','set_element','set_site'],commandHelp:{expectedVersion:'Required: current version from this snapshot',set_section:'pageId, sectionId, patch (title/body/image/theme/spacing/responsive/hidden)',set_element:'pageId, sectionId, elementId, patch (text/href/layout; layout uses desktop/tablet/mobile numeric x,y,width,height,fontSize,rotate,opacity,radius,layer)',add_section:'pageId, section (validated SectionData), index >= 1',remove_section:'pageId, sectionId (not hero)',move_section:'pageId, sectionId, index >= 1',create_page:'label, slug',set_site:'patch (brand/tagline/footer/actionLabel/actionHref/navigation/footerLinks)'},media,limits:'Draft-only. Use the UI to save and publish. No executable HTML, CSS, JavaScript, production credentials or private records.'};}
export function applyAutomation(value:unknown):{ok:boolean;message:string} {
 const no=(message:string)=>({ok:false,message});
 if(getDemoState().role==='Viewer')return no('Viewer mode cannot edit.');
 if(!value||typeof value!=='object'||Array.isArray(value))return no('Invalid command.');
 const c=value as Record<string,unknown>;if(c.expectedVersion!==draftVersion())return no('Draft changed. Read a fresh snapshot and retry with its version.');
 if(c.operation==='create_page'){if(typeof c.label!=='string'||typeof c.slug!=='string')return no('Name and address required.');const id=createPage(c.label,c.slug);return id?{ok:true,message:`Created draft ${id}.`}:no('Invalid or duplicate page address.');}
 if(c.operation==='set_site'){if(!c.patch||typeof c.patch!=='object'||Array.isArray(c.patch))return no('Invalid website patch.');const next={...getDemoState().site.draft,...c.patch};if(validateSite(next).length)return no('Invalid website settings.');changeSite(c.patch);return {ok:true,message:'Website draft updated.'};}
 if(typeof c.pageId!=='string'||!Object.hasOwn(getDemoState().editor,c.pageId))return no('Unknown page.');
 const page=getDemoState().editor[c.pageId];let draft=JSON.parse(JSON.stringify(page.draft)) as PageDocument;const index=draft.sections.findIndex(s=>s.id===c.sectionId);
 if(c.operation==='add_section'){if(typeof c.index!=='number'||!Number.isInteger(c.index)||c.index<1||c.index>draft.sections.length)return no('Choose an insertion position after the hero.');draft.sections.splice(c.index,0,c.section as SectionData);}
 else {if(index<0)return no('Unknown section.');const section=draft.sections[index];
 if(c.operation==='set_section'){if(!c.patch||typeof c.patch!=='object'||Array.isArray(c.patch)||Object.keys(c.patch).some(k=>!['title','body','image','theme','spacing','responsive','hidden','button','href'].includes(k)))return no('Unsupported section field.');draft.sections[index]={...section,...c.patch};}
 else if(c.operation==='set_element'){if(typeof c.elementId!=='string'||!c.patch||typeof c.patch!=='object'||Array.isArray(c.patch))return no('Invalid element patch.');draft.sections[index]={...section,elements:{...section.elements,[c.elementId]:c.patch}};}
 else if(c.operation==='remove_section'){if(index===0)return no('Keep the welcome hero.');draft.sections.splice(index,1);}
 else if(c.operation==='move_section'){if(index===0||typeof c.index!=='number'||!Number.isInteger(c.index)||c.index<1||c.index>=draft.sections.length)return no('Invalid section position.');draft.sections.splice(index,1);draft.sections.splice(c.index,0,section);}
 else return no('Unsupported draft operation.');}
 const errors=validatePage(draft);if(errors.length)return no(errors.join(' '));changePage(c.pageId,()=>draft);return {ok:true,message:'Draft updated. Review it in the editor.'};
}
