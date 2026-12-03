import type { CanvasOptions } from './alignment';
import { useCanvasTransform, readElement } from './CanvasTransform';
import { elementRules, type ElementLayout } from './elementLayout';
import { Children, Fragment, createContext, createElement, useContext, useEffect, useRef, type ReactNode, type HTMLAttributes } from 'react';
import { useDemoState } from '../demo/state';
import { media, type PageDocument, type PageId, type SectionData, type ResponsiveStyle, type Breakpoint } from './model';
import { Reveal } from '../components/Reveal';

export interface ElementSelection { id:string; text:string; href?:string; kind?:'text'|'decoration'; field?:'title'|'body'; label?:string; width?:number;height?:number;fontSize?:number }
export interface EditingPreview { canvasOptions?:CanvasOptions; history?:(direction:'undo'|'redo')=>void; page:PageId; document:PageDocument; breakpoint:Breakpoint; transform?:(sectionId:string,elementId:string,patch:ElementLayout,expected:PageDocument)=>void; selected:string; inspect:boolean; select:(id:string)=>void; element?:string; catalog?:(items:ElementSelection[])=>void; selectElement?:(section:string,element:ElementSelection)=>void }
export const PreviewContext=createContext<EditingPreview|null>(null);
export const DocumentContext=createContext<{page:string;document:PageDocument}|null>(null);
const SectionContext=createContext<SectionData|null>(null);
const slots:Record<string,string[]>={home:['hero','intro','collaborators','pillars','islands','support','accountability','gallery','faq','social','closing'],donor:['hero','priorities','mission','evidence','connect'],volunteer:['hero','options','programs','gallery','connect']};
/** Explicitly registered presentation fields preserve React rendering and escape all text. */
export function EditableElement({id,as='span',children,kind='text',...props}:HTMLAttributes<HTMLElement>&{id:string;as?:'h1'|'h2'|'h3'|'p'|'a'|'span'|'strong';href?:string;target?:string;rel?:string;children?:ReactNode;kind?:'text'|'decoration'}) {
 const section=useContext(SectionContext),preview=useContext(PreviewContext);const value=section?.elements?.[id];
 return createElement(as,{...props,...(value?.href!==undefined?{href:value.href}:{}),'data-edit-id':section?id:undefined,'data-edit-kind':kind,style:{...(as==='span'?{display:'inline-block'}:{}),...props.style},'data-element-selected':preview?.inspect&&preview.element===id&&preview.selected===section?.id?true:undefined},value?.text??children);
}
export function EditableText({field,children}:{field:'title'|'body';children:ReactNode}) {
 const section=useContext(SectionContext);const value=section?.[field];
 return <span className="cms-text" data-edit-id={`field-${field}`} data-edit-field={field}>{value===undefined?children:value.split('\n').map((line,index)=><Fragment key={index}>{index>0&&<><br />{' '}</>}{line}</Fragment>)}</span>;
}
export function EditableImage({fallback,eager=false,className=''}:{fallback:string;eager?:boolean;className?:string}) {
 const section=useContext(SectionContext);const asset=media.find(m=>m.id===(section?.image||fallback));if(!asset)return null;
 return <img className={`landscape ${className}`} src={`${import.meta.env.BASE_URL}images/${asset.id}.webp`} alt={asset.alt} width={1600} height={1100} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding="async"/>;
}
export function MediaCredit({fallback}:{fallback:string}) {const section=useContext(SectionContext);const asset=media.find(m=>m.id===(section?.image||fallback));return asset?<>{asset.place} · {asset.credit}<br/>{asset.context}</>:null;}
function AddedSection({section}:{section:SectionData}) {const Heading=section.slot==='hero'?'h1':'h2';return <section className={`cms-added cms-added-${section.kind} section-space`}><Reveal><p className="section-kicker">SR&amp;C</p><Heading tabIndex={section.slot==='hero'?-1:undefined}><EditableText field="title">{section.title}</EditableText></Heading>{section.kind==='photo'&&<figure><EditableImage fallback="shoreline"/><figcaption><MediaCredit fallback="shoreline"/></figcaption></figure>}<p><EditableText field="body">{section.body}</EditableText></p>{section.kind==='cta'&&<a className="pill pill-dark" href={section.href}>{section.button}<span aria-hidden="true">↗</span></a>}</Reveal></section>;}
function rules(selector:string,s:ResponsiveStyle,staticPage=false):string {
 let css='';const put=(target:string,key:string,value:unknown)=>{if(value!==undefined)css+=`${selector}${target}{${key}:${typeof value==='number'?`${value}px`:value}!important}`;};
 put(' :is(h1,h2,h3)','font-size',s.headingSize);put(' p','font-size',s.bodySize);put(staticPage?'':' > section','padding-top',s.paddingTop);put(staticPage?'':' > section','padding-bottom',s.paddingBottom);put('','text-align',s.align);put(' :is(h1,h2,p)','max-width',s.maxWidth);return css;
}
/** The exact same component tree renders drafts in the iframe and published pages. */
export function PageComposer({page,children}:{page:PageId;children?:ReactNode}) {
 const state=useDemoState(),preview=useContext(PreviewContext),override=useContext(DocumentContext);
 const editing=preview&&(preview.page===page||preview.document.template===page)?preview:null;
 const doc=editing?.document||override?.document||state.editor[page]?.published;if(!doc)return null;
 const pageId=editing?.page||override?.page||page;
 const nodes=useRef(new Map<string,HTMLDivElement>());
 const transform=useCanvasTransform(editing,nodes.current);
 useEffect(()=>{if(!editing?.inspect)return;const node=nodes.current.get(editing.selected),view=node?.ownerDocument.defaultView;if(node&&view&&view!==window)view.scrollTo({top:Math.max(0,node.getBoundingClientRect().top+view.scrollY-8),behavior:'instant'});},[editing?.page,editing?.inspect]);
 useEffect(()=>{if(!editing?.catalog)return;const node=nodes.current.get(editing.selected);editing.catalog(Array.from(node?.querySelectorAll<HTMLElement>('[data-edit-id]')||[]).map(readElement));},[editing?.selected,editing?.page,doc]);
 const originals=Children.toArray(children),builtins=Object.fromEntries((slots[page]||['hero']).map((slot,i)=>[slot,originals[i]]));
 return <>{doc.sections.filter(s=>!s.hidden).map(section=>{const selector=`[data-page-id="${pageId}"][data-section-id="${section.id}"]`;const style=section.responsive;const staticPage=!['home','donor','volunteer','generic'].includes(doc.template||page);return <SectionContext.Provider key={section.id} value={section}><div ref={node=>{if(node)nodes.current.set(section.id,node);else nodes.current.delete(section.id);}} className={`cms-section cms-tone-${section.theme} cms-space-${section.spacing}`} data-page-id={pageId} data-section-id={section.id} data-selected={editing?.inspect&&editing.selected===section.id?true:undefined}
 onPointerDownCapture={editing?.inspect?event=>{const el=(event.target as HTMLElement).closest<HTMLElement>('[data-edit-id]');if(el)transform.begin(event,section.id,el,'move');}:undefined}
 onClickCapture={editing?event=>{if(editing.inspect){event.preventDefault();event.stopPropagation();if(transform.consumeClick())return;const element=(event.target as HTMLElement).closest<HTMLElement>('[data-edit-id]');if(element&&editing.selectElement)editing.selectElement(section.id,readElement(element));else editing.select(section.id);}else if((event.target as HTMLElement).closest('a'))event.preventDefault();}:undefined}>
 <style>{(style?rules(selector,style.desktop||{},staticPage)+`@media(max-width:1024px){${rules(selector,style.tablet||{},staticPage)}}@media(max-width:600px){${rules(selector,style.mobile||{},staticPage)}}`:'')+Object.entries(section.elements||{}).map(([id,v])=>v.layout?elementRules(`${selector} [data-edit-id="${id}"]`,v.layout):'').join('')}</style>
 {editing?.inspect&&<button className="canvas-select" type="button" aria-label={`Select ${section.name}`} onClick={()=>editing.select(section.id)}>{section.name}</button>}
 {section.kind==='builtin'?builtins[section.slot]:<AddedSection section={section}/>}
 </div></SectionContext.Provider>;})}{transform.overlay}</>;
}
