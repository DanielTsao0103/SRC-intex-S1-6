import { useMediaLibrary } from './ImageLibrary';
import { useMarquee } from './useMarquee';
import { CopiedElements } from './CopiedElements';
import { useElementMotion } from './elementMotion';
import { observeElements } from './observeElements';
import type { FramedPhoto } from './photoFrame';
import { FrameSurface, editableTarget } from './FrameSurface';
import type { CanvasOptions } from './alignment';
import { useCanvasTransform, readElement } from './CanvasTransform';
import { elementRules, washFilter, type ElementLayout } from './elementLayout';
import { Children, Fragment, isValidElement, createContext, createElement, useContext, useEffect, useRef, type ReactNode, type HTMLAttributes, type Ref } from 'react';
import { useDemoState } from '../demo/state';
import { safeHref, displayedSection, type PageDocument, type PageId, type SectionData, type ResponsiveStyle, type Breakpoint } from './model';
import { Reveal } from '../components/Reveal';
import { AutoElements } from './AutoElements';

export interface ElementSelection { id:string; text:string; parents?:string[]; control?:boolean; screenReaderOnly?:boolean; href?:string; kind?:'text'|'decoration'|'image'; field?:'title'|'body'|'button'; label?:string; width?:number;height?:number;fontSize?:number; lineHeight?:number; tracking?:number; color?:number; fill?:number; weight?:number; detail?: string; photoKey?: string; photo?: FramedPhoto }
export interface EditingPreview {
  headerTools?: import('./HeaderActions').HeaderTools;
  activateElement?: (section: string, item: ElementSelection) => void;
  marquee?: boolean;
  dropPhoto?: (sectionId: string, photoId: string, x: number, y: number) => void;
  selectionIds?: string[];
  selectMany?: (section: string, items: ElementSelection[], additive: boolean) => void;
  toggleElement?: (section: string, element: ElementSelection) => void;
  canvasOptions?:CanvasOptions; history?:(direction:'undo'|'redo')=>void; page:PageId; document:PageDocument; breakpoint:Breakpoint; transform?:(sectionId:string,elementId:string,patch:ElementLayout,expected:PageDocument)=>void; selected:string; inspect:boolean; select:(id:string)=>void; element?:string; catalog?:(items:ElementSelection[])=>void; selectElement?:(section:string,element:ElementSelection)=>void; editText?:(section:string,element:ElementSelection)=>void }
export const PreviewContext=createContext<EditingPreview|null>(null);
export const DocumentContext=createContext<{page:string;document:PageDocument}|null>(null);
export const SectionContext=createContext<SectionData|null>(null);
const slots:Record<string,string[]>={home:['hero','intro','collaborators','pillars','islands','support','accountability','gallery','faq','social','closing'],donor:['hero','priorities','mission','evidence','connect'],volunteer:['hero','options','programs','gallery','connect']};
/** Explicitly registered presentation fields preserve React rendering and escape all text. */
type EditableProps = HTMLAttributes<HTMLElement> & {
  id: string; as?: 'h1'|'h2'|'h3'|'p'|'a'|'span'|'strong'|'div'|'button';
  ref?: Ref<HTMLElement>; keepDisplay?: boolean; type?: 'button'; href?: string; target?: string; rel?: string;
  field?: 'title'|'body'|'button'; kind?: 'text'|'decoration';
};

// A card has one public link and independently editable text inside it.
// The visible action label owns the destination, even when the card is clicked.
const CardContext = createContext<{ id: string; href: string } | null>(null);
export function LinkedCard({ id, href, children, ...props }: {
  id: string; href: string; children: ReactNode; className?: string; target?: string; rel?: string;
}) {
  const value = useContext(SectionContext)?.elements?.[id];
  const destination = safeHref(value?.href) ? value.href : href;
  return <CardContext.Provider value={{ id, href: destination }}>
    <a {...props} data-select-action={id} href={value?.hidden ? undefined : destination}>{children}</a>
  </CardContext.Provider>;
}

export function EditableElement({id, as='span', field, keepDisplay, children, kind='text', ...props}: EditableProps) {
  const section = useContext(SectionContext);
  const preview = useContext(PreviewContext);
  const value = section?.elements?.[id];
  const card = useContext(CardContext);
  if (value?.hidden) return null;
  const text = field ? section?.[field] : value?.text;
  let content = children;
  if (text !== undefined) {
    const parts = Children.toArray(children);
    const arrow = parts.find(child =>
      isValidElement<HTMLAttributes<HTMLElement>>(child) && child.props['aria-hidden'] === 'true');
    // Older edits may already include the arrow in the saved label.
    const suffix = isValidElement<{children: ReactNode}>(arrow) ? arrow.props.children : undefined;
    const prefix = parts.at(-2);
    const space = typeof prefix === 'string' && prefix.endsWith(' ') ? ' ' : '';
    content = typeof suffix === 'string' && !text.trimEnd().endsWith(suffix) ? <>{text}{space}{arrow}</> : text;
  }
  const redirect = as === 'button' && safeHref(value?.href);
  return createElement(redirect ? 'a' : as, {
    'data-edit-href': as === 'button' ? value?.href ?? '' : card?.id === id ? card.href : undefined,
    ...props, ...(as === 'a' && !field && safeHref(value?.href) ? {href: value.href} : {}),
    ...(redirect ? { href: value?.href, type: undefined, onClick: undefined } : {}),
    'data-edit-id': section ? id : undefined, 'data-edit-kind': kind, 'data-edit-field': field,
    style: {...(as === 'span' && !keepDisplay ? {display:'inline-block'} : {}), ...(text?.includes('\n') && as!=='a' && as!=='button' ? {whiteSpace:'pre-line'} : {}), ...props.style},
    'data-element-selected': preview?.inspect && preview.element === id && preview.selected === section?.id ? true : undefined,
  }, content);
}
// One selection owns the surface, icon and text. Only preview and public
// views run the underlying interaction. A detail field edits the second line.
export function ActionCard({ id, label, detail, icon, onClick, className, pressed, controls, dialog }: {
  id: string; label: string; detail: string; icon: ReactNode; onClick: () => void;
  className?: string; pressed?: boolean; controls?: string; dialog?: boolean;
}) {
  const section = useContext(SectionContext);
  const item = section?.elements?.[id];
  if (item?.hidden) return null;
  const name = item?.text ?? label;
  const description = section?.elements?.[id + '-detail']?.text ?? detail;
  const attributes = { className, 'data-edit-id': section ? id : undefined, 'data-edit-kind': 'text',
    'data-edit-label': name, 'data-edit-detail': description, 'data-edit-href': item?.href ?? '' };
  const contents = dialog
    ? <><span><h3>{name}</h3><p>{description}</p></span>{icon}</>
    : <>{icon}<span><strong>{name}</strong><small>{description}</small></span></>;
  return safeHref(item?.href) ? <a {...attributes} href={item.href}>{contents}</a>
    : <button {...attributes} type="button" aria-haspopup={dialog ? 'dialog' : undefined}
        aria-pressed={pressed} aria-controls={controls} onClick={onClick}>{contents}</button>;
}

export function EditableQuestion({ id, question, answer, children, expanded }: {
  id: string; question: string; answer?: string; children?: ReactNode; expanded?: boolean;
}) {
  const section = useContext(SectionContext);
  const preview = useContext(PreviewContext);
  const label = section?.elements?.[id + '-question']?.text ?? question;
  const detail = answer === undefined ? undefined : section?.elements?.[id + '-answer']?.text ?? answer;
  return <details className={expanded ? 'cms-faq-item' : undefined}
    open={expanded && !preview?.inspect} key={preview?.inspect ? 'editing' : 'reading'}
    data-edit-id={id + '-question'} data-edit-kind="text" data-edit-label={label} data-edit-detail={detail}>
    <summary><span>{label}</span>{!expanded && <span aria-hidden="true">+</span>}</summary>
    {detail === undefined ? children : <p>{detail}</p>}
  </details>;
}

export function EditableText({field,children,original}:{field:'title'|'body';children:ReactNode;original?:string}) {
 const section=useContext(SectionContext);const value=section?.[field];
 return <span className="cms-text" data-edit-id={`field-${field}`} data-edit-field={field}>{value===undefined||value===original?children:value.split('\n').map((line,index)=><Fragment key={index}>{index>0&&<><br />{' '}</>}{line}</Fragment>)}</span>;
}
export function EditableImage({fallback,eager=false,className='',children}:{fallback:string;eager?:boolean;className?:string;children?:ReactNode}) {
 const section=useContext(SectionContext);
 const {resolve}=useMediaLibrary();
 if (!section?.image && children) return <>{children}</>;
 const asset=resolve(section?.image||fallback);if(!asset)return null;
 return <img data-edit-id="field-image" data-edit-kind="image" data-photo-key={asset.id} className={`landscape ${className}`} src={asset.src} alt={asset.alt} width={1600} height={1100} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding="async"/>;
}
export function MediaCredit({fallback,children}:{fallback:string;children?:ReactNode}) {
 const section=useContext(SectionContext);
 const {resolve}=useMediaLibrary();
 if (!section?.image && children) return <>{children}</>;
 const asset=resolve(section?.image||fallback);return asset?<>{asset.place} · {asset.credit}{asset.context && <><br/>{asset.context}</>}</>:null;}
const cardDefaults=[['Learn','Tell visitors what this card is about in a sentence or two.'],['Join','Explain one way people can take part.'],['Give','Share how support helps, using only verified facts.']];
const faqDefaults=[['What is this question?','Write a short, honest answer here.'],['Who can help?','Say who to contact and how.'],['How do I start?','Explain the first step.']];
function ItemText({id,as,className,children}:{id:string;as:'h3'|'p';className?:string;children:ReactNode}) {return <EditableElement as={as} id={id} className={className}>{children}</EditableElement>;}
function AddedSection({section}:{section:SectionData}) {
 const Heading=section.slot==='hero'?'h1':'h2';
 const head=<><p className="section-kicker">SR&amp;C</p><Heading tabIndex={section.slot==='hero'?-1:undefined}><EditableText field="title">{section.title}</EditableText></Heading></>;
 const picture=<figure><EditableImage fallback="shoreline"/><figcaption><MediaCredit fallback="shoreline"/></figcaption></figure>;
 const body=<p><EditableText field="body">{section.body}</EditableText></p>;
 const kind=section.kind;
 return <section className={`cms-added cms-added-${kind} section-space`}><Reveal>
  {kind==='split'?<div className="cms-split"><div>{head}{body}</div>{picture}</div>:<>
   {head}
   {kind==='photo'&&picture}
   {kind==='quote'?<blockquote className="cms-quote"><EditableElement as="p" id="quote-text" className="cms-quote-text">{section.body}</EditableElement><EditableElement as="p" id="quote-by" className="cms-quote-by">Name, role</EditableElement></blockquote>:body}
   {kind==='cards'&&<div className="cms-cards">{cardDefaults.map(([t,b],n)=><article key={n} className="cms-card"><ItemText as="h3" id={`card-${n+1}-title`}>{t}</ItemText><ItemText as="p" id={`card-${n+1}-body`}>{b}</ItemText></article>)}</div>}
   {kind==='faq'&&<div className="cms-faq">{faqDefaults.map(([q,a],n)=><EditableQuestion key={n} id={`faq-${n+1}`} question={q} answer={a} expanded />)}</div>}
   {kind==='cta'&&<EditableElement as="a" id="field-button" field="button" className="pill pill-dark" href={section.href}>{section.button}<span aria-hidden="true">↗</span></EditableElement>}
  </>}
 </Reveal></section>;
}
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
 const {resolve:resolveMedia}=useMediaLibrary();
 const bgSrc=(_id:string,v:{image?:string;copy?:string})=>v.image&&!v.copy?resolveMedia(v.image)?.src:undefined;
 const nodes=useRef(new Map<string,HTMLDivElement>());
 useElementMotion(doc, nodes.current, !!editing?.inspect);
 // A photo opens the credited library. It has no independent drag or resize handles.
 const marquee = useMarquee(editing);
 const transform=useCanvasTransform(editing?.element === 'field-image' ? null : editing,nodes.current);
 useEffect(()=>{if(!editing?.inspect)return;const node=nodes.current.get(editing.selected),view=node?.ownerDocument.defaultView;if(node&&view&&view!==window)view.scrollTo({top:Math.max(0,node.getBoundingClientRect().top+view.scrollY-8),behavior:'instant'});},[editing?.page,editing?.inspect]);
 useEffect(() => {
   const publish = editing?.catalog;
   if (!publish) return;
   const node = nodes.current.get(editing.selected);
   if (!node) { publish([]); return; }
   return observeElements(node, publish);
 }, [editing?.selected, editing?.page, editing?.catalog, doc]);
 const originals=Children.toArray(children),builtins=Object.fromEntries((slots[page]||['hero']).map((slot,i)=>[slot,originals[i]]));
 return <>{doc.sections.filter(s=>!s.hidden).map(section=>{const selector=`[data-page-id="${pageId}"][data-section-id="${section.id}"]`;const style=section.responsive;const staticPage=!['home','donor','volunteer','generic'].includes(doc.template||page);return <SectionContext.Provider key={section.id} value={displayedSection(section)}><div ref={node=>{if(node)nodes.current.set(section.id,node);else nodes.current.delete(section.id);}} className={`cms-section cms-tone-${section.theme} cms-space-${section.spacing}`} data-page-id={pageId} data-section-id={section.id} data-box-select={editing?.inspect && editing.marquee || undefined} data-bleed={Object.values(section.elements??{}).some(v=>Object.values(v.layout??{}).some(l=>l.bleed===1))||undefined} data-overlay={Object.values(section.elements??{}).some(v=>v.copy&&Object.values(v.layout??{}).some(l=>l.anchorX!==undefined||l.anchorY!==undefined))||undefined} data-selected={editing?.inspect&&editing.selected===section.id?true:undefined}
 onDragOver={editing?.inspect&&editing.dropPhoto?event=>{if(Array.from(event.dataTransfer.types).includes('text/x-src-photo')){event.preventDefault();event.dataTransfer.dropEffect='copy';}}:undefined}
 onDrop={editing?.inspect&&editing.dropPhoto?event=>{const photo=event.dataTransfer.getData('text/x-src-photo');if(!photo)return;event.preventDefault();event.stopPropagation();const r=event.currentTarget.getBoundingClientRect();editing.dropPhoto!(section.id,photo,Math.round(((event.clientX-r.left)/r.width)*1000)/10,Math.round(((event.clientY-r.top)/r.height)*1000)/10);}:undefined}
 onPointerDownCapture={editing?.inspect?event=>{
   // Touch swipes scroll the page. A tap selects, and a dedicated handle moves.
   if (marquee.start(event, event.target as Element) || event.shiftKey || event.pointerType === 'touch') return;
   const el=(event.target as HTMLElement).closest<HTMLElement>('[data-edit-id]');if(el && el.dataset.editKind !== 'image')transform.begin(event,section.id,el,'move');}:undefined}
 onDoubleClickCapture={editing?.inspect ? event => {
   const element = (event.target as HTMLElement).closest<HTMLElement>('[data-edit-id]');
   if (!element || element.dataset.editKind === 'image' || element.dataset.editKind === 'decoration') return;
   event.preventDefault();
   event.stopPropagation();
   editing.editText?.(section.id, readElement(element));
 } : undefined}
 onClickCapture={editing ? event => {
   const target = event.target as HTMLElement;
   if (!editing.inspect) {
     if (target.closest('a')) event.preventDefault();
     return;
   }
   // Clicking the colored strip beside a full-width band selects the band itself.
   const element = editableTarget(target) ?? Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-band]')).find(band => {
     const box = band.getBoundingClientRect();
     return event.clientY >= box.top && event.clientY <= box.bottom;
   }) ?? null;
   event.preventDefault();
   event.stopPropagation();
   if (marquee.consumeClick() || transform.consumeClick()) return;
   if (element && event.shiftKey && editing.toggleElement) {
     editing.toggleElement(section.id, readElement(element));
     return;
   }
   if (element && editing.selectElement) (editing.activateElement ?? editing.selectElement)(section.id, readElement(element));
   else editing.select(section.id);
 } : undefined}>
 <style>{(style?rules(selector,style.desktop||{},staticPage)+`@media(max-width:1024px){${rules(selector,style.tablet||{},staticPage)}}@media(max-width:600px){${rules(selector,style.mobile||{},staticPage)}}`:'')+Object.entries(section.elements||{}).map(([id,v])=>v.layout?elementRules(`${selector} [data-edit-id="${id}"]`,v.layout,bgSrc(id,v)):(bgSrc(id,v)?elementRules(`${selector} [data-edit-id="${id}"]`,{},bgSrc(id,v)):'')).join('')}</style>
 {Object.entries(section.elements||{}).flatMap(([id,v])=>{const f=v.layout&&!bgSrc(id,v)?washFilter(`${selector} [data-edit-id="${id}"]`,v.layout):null;return f?[f]:[];}).map(f=><svg key={f.id} width="0" height="0" aria-hidden="true" style={{position:'absolute'}} focusable="false"><filter id={f.id} colorInterpolationFilters="sRGB"><feFlood floodColor={f.color} floodOpacity={f.opacity} result="wash"/><feComposite in="wash" in2="SourceAlpha" operator="in" result="tint"/><feBlend in="tint" in2="SourceGraphic"/></filter></svg>)}
 {editing?.inspect&&<button className="canvas-select" type="button" aria-label={`Select ${section.name}`} onClick={()=>editing.select(section.id)}>{section.name}</button>}
 {section.kind==='builtin'?builtins[section.slot]:<AddedSection section={section}/>}
 <CopiedElements section={section}/>
 <AutoElements section={section} inspect={!!editing?.inspect}/>
 </div></SectionContext.Provider>;})}{transform.overlay}{editing&&<FrameSurface editing={editing} transform={transform} marquee={marquee}/>}</>;
}
