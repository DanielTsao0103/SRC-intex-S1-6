import { useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { bounded, effectiveLayout, elementDeclarations, type ElementLayout } from './elementLayout';
import { contentBox, peerElements, snapBox, measureGaps, formatMeasure, defaultCanvasOptions, type Guide, type Gap } from './alignment';
import type { EditingPreview, ElementSelection } from './PageComposer';

export function readElement(element:HTMLElement):ElementSelection {
 const style = element.ownerDocument.defaultView!.getComputedStyle(element);
 const isImage = element.dataset.editKind === 'image';
 // Decorative arrows and icons stay attached to the control, outside its editable label.
 const copy = element.cloneNode(true) as HTMLElement;
 copy.querySelectorAll('[aria-hidden="true"]').forEach(node => node.remove());
 copy.querySelectorAll('br').forEach(node => node.replaceWith('\n'));
 const text = copy.textContent?.trim() || '';
 return {
   id: element.dataset.editId!, text, href: element.dataset.editField === 'button' ? undefined : element.getAttribute('href') || undefined,
   field: element.dataset.editField as ElementSelection['field'],
   kind: isImage ? 'image' : element.dataset.editKind === 'decoration' ? 'decoration' : 'text',
   label: element.getAttribute('aria-label') || element.getAttribute('alt') || text.slice(0,60) || (isImage ? 'Section photo' : element.dataset.editId!),
   width: element.offsetWidth || parseFloat(style.width), height: element.offsetHeight || parseFloat(style.height),
   fontSize: parseFloat(style.fontSize),
 };
}
interface Rect { left:number;top:number;width:number;height:number }
/** Keep transient pointer movement out of history; commit exactly once on pointer-up. */
export function useCanvasTransform(editing:EditingPreview|null,nodes:Map<string,HTMLDivElement>) {
 const [guides,setGuides]=useState<Guide[]>([]);const [gaps,setGaps]=useState<Gap[]>([]);
 const options=editing?.canvasOptions||defaultCanvasOptions;
 const [rect,setRect]=useState<Rect|null>(null);const [target,setTarget]=useState<HTMLElement|null>(null);
 const cancel=useRef<null|(()=>void)>(null);const active=useRef(false);const suppressClick=useRef(false);
 function measure(element:HTMLElement){const r=element.getBoundingClientRect();setRect({left:r.left,top:r.top,width:r.width,height:r.height});const section=element.closest<HTMLElement>('[data-section-id]');setGaps(options.measurements&&section?measureGaps(r,peerElements(element,section).map(p=>p.getBoundingClientRect()),contentBox(element,section)):[]);}
 useLayoutEffect(()=>{
  cancel.current?.();
  const element=editing?.inspect&&editing.element?nodes.get(editing.selected)?.querySelector<HTMLElement>(`[data-edit-id="${editing.element}"]`):null;
  setTarget(element||null);setGuides([]);if(!element){setRect(null);setGaps([]);return;}
  const view=element.ownerDocument.defaultView!;const update=()=>measure(element);update();
  const scroll=()=>{cancel.current?.();update();};
  const resize=()=>{cancel.current?.();update();};
  view.addEventListener('scroll',scroll,true);view.addEventListener('resize',resize);
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(update):null;observer?.observe(element);
  return()=>{cancel.current?.();view.removeEventListener('scroll',scroll,true);view.removeEventListener('resize',resize);observer?.disconnect();};
 },[editing?.page,editing?.selected,editing?.element,editing?.inspect,editing?.breakpoint,editing?.document,JSON.stringify(options)]);
 useLayoutEffect(()=>{if(target&&!active.current)measure(target);},[editing?.document,target]);
 function begin(event:ReactPointerEvent,sectionId:string,element:HTMLElement,mode:'move'|'resize',edge='se') {
  if(!editing?.inspect||!editing.transform||event.button!==0)return;
  event.preventDefault();event.stopPropagation();cancel.current?.();suppressClick.current=false;
  const selection=readElement(element);editing.selectElement?.(sectionId,selection);setTarget(element);measure(element);
  if(editing.selected!==sectionId||editing.element!==selection.id)return;
  const capture=event.currentTarget as HTMLElement,pointerId=event.pointerId;try{capture.setPointerCapture(pointerId);}catch{/* Older embedded browsers still receive window events. */}
  const section=editing.document.sections.find(s=>s.id===sectionId)!;
  const original=effectiveLayout(section.elements?.[selection.id]?.layout,editing.breakpoint);
  const startRect=element.getBoundingClientRect(),sectionNode=element.closest<HTMLElement>('[data-section-id]');
  const snapTargets=sectionNode?[contentBox(element,sectionNode),...peerElements(element,sectionNode).map(p=>p.getBoundingClientRect())]:[];
  const start={x:event.clientX,y:event.clientY,width:element.offsetWidth,height:element.offsetHeight,font:selection.fontSize||16};
  const view=element.ownerDocument.defaultView!,css=element.getAttribute('style');let patch:ElementLayout={};let moved=false;
  // Native pointer coordinates already use the iframe's CSS pixels, including canvas zoom.
  const move=(e:PointerEvent)=>{
   if(e.pointerId!==pointerId)return;
   let dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)+Math.abs(dy)<2&&!moved)return;moved=true;active.current=true;
   const candidate=mode==='move'?{left:startRect.left+dx,top:startRect.top+dy,width:startRect.width,height:startRect.height}:{left:startRect.left+(edge.includes('w')?dx:0),top:startRect.top+(edge.includes('n')?dy:0),width:startRect.width+(edge.includes('w')?-dx:dx),height:startRect.height+(edge.includes('n')?-dy:dy)};
   const documentBox=(r:{left:number;top:number;width:number;height:number})=>({left:r.left+view.scrollX,top:r.top+view.scrollY,width:r.width,height:r.height});
   const snapped=snapBox(documentBox(candidate),snapTargets.map(documentBox),{...options,snap:options.snap&&!e.altKey&&(mode==='move'||!original.rotate)},mode==='resize'?edge:undefined);
   dx+=snapped.dx;dy+=snapped.dy;
   if(mode==='move')patch={x:bounded('x',(original.x||0)+dx),y:bounded('y',(original.y||0)+dy)};
   else {
    const nextWidth=bounded('width',start.width+(edge.includes('w')?-dx:dx)),nextHeight=bounded('height',start.height+(edge.includes('n')?-dy:dy));
    patch={width:nextWidth,height:nextHeight};
    if(edge.includes('w'))patch.x=bounded('x',(original.x||0)+start.width-nextWidth);
    if(edge.includes('n'))patch.y=bounded('y',(original.y||0)+start.height-nextHeight);
    if(selection.kind!=='decoration')patch.fontSize=bounded('fontSize',start.font*nextWidth/Math.max(1,start.width));
   }
   for(const [key,value] of Object.entries(elementDeclarations({...original,...patch})))element.style.setProperty(key,value,'important');
   element.style.setProperty('max-width','none','important');element.style.setProperty('box-sizing','border-box');measure(element);
   const actual=element.getBoundingClientRect();setGuides(snapped.guides.map(g=>({...g,at:g.at-(g.axis==='x'?view.scrollX:view.scrollY),from:g.from-(g.axis==='x'?view.scrollY:view.scrollX),to:g.to-(g.axis==='x'?view.scrollY:view.scrollX)})).filter(g=>(g.axis==='x'?[actual.left,actual.left+actual.width/2,actual.right]:[actual.top,actual.top+actual.height/2,actual.bottom]).some(v=>Math.abs(v-g.at)<1)));
  };
  const restore=()=>{if(css===null)element.removeAttribute('style');else element.setAttribute('style',css);};
  const cleanup=()=>{try{if(capture.hasPointerCapture(pointerId))capture.releasePointerCapture(pointerId);}catch{/* Capture can end before cancellation. */}view.removeEventListener('pointermove',move);view.removeEventListener('pointerup',finish);view.removeEventListener('pointercancel',abort);view.removeEventListener('keydown',key);view.removeEventListener('blur',abort);active.current=false;cancel.current=null;setGuides([]);};
  const abort=(e?:Event)=>{if(e?.type==='pointercancel'&&(e as PointerEvent).pointerId!==pointerId)return;cleanup();restore();measure(element);};
  const finish=(e:PointerEvent)=>{if(e.pointerId!==pointerId)return;suppressClick.current=moved;cleanup();restore();if(moved)editing.transform?.(sectionId,selection.id,patch,editing.document);measure(element);};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();abort();}};
  cancel.current=abort;view.addEventListener('pointermove',move);view.addEventListener('pointerup',finish);view.addEventListener('pointercancel',abort);view.addEventListener('keydown',key);view.addEventListener('blur',abort);
 }
 function nudge(event:ReactKeyboardEvent,resize=false) {
  if(!editing?.transform||!target||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
  event.preventDefault();const amount=event.shiftKey?10:1,dx=event.key==='ArrowRight'?amount:event.key==='ArrowLeft'?-amount:0,dy=event.key==='ArrowDown'?amount:event.key==='ArrowUp'?-amount:0;
  const section=editing.document.sections.find(s=>s.id===editing.selected)!;const value=effectiveLayout(section.elements?.[editing.element!]?.layout,editing.breakpoint);
  const patch=resize?{width:bounded('width',target.offsetWidth+dx),height:bounded('height',target.offsetHeight+dy)}:{x:bounded('x',(value.x||0)+dx),y:bounded('y',(value.y||0)+dy)};
  editing.transform(editing.selected,editing.element!,patch,editing.document);
 }
 useLayoutEffect(()=>{const view=target?.ownerDocument.defaultView||nodes.get(editing?.selected||'')?.ownerDocument.defaultView;if(!view||!editing?.inspect)return;const history=(e:KeyboardEvent)=>{const el=e.target as HTMLElement;if(el?.closest?.('input,textarea,select,[contenteditable=true]'))return;if((e.metaKey||e.ctrlKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();cancel.current?.();editing.history?.(e.key.toLowerCase()==='y'||e.shiftKey?'redo':'undo');}};view.addEventListener('keydown',history);return()=>view.removeEventListener('keydown',history);},[target,editing?.history,editing?.inspect,editing?.selected]);
 const overlay=editing?.inspect&&target&&rect&&createPortal(<><div className="canvas-guide-layer" aria-hidden="true" data-canvas-ui="true">{guides.map((g,i)=><div key={`guide-${i}`} className={`canvas-smart-guide guide-${g.axis}`} style={g.axis==='x'?{left:g.at,top:g.from,height:g.to-g.from}:{left:g.from,top:g.at,width:g.to-g.from}}/>)}{options.measurements&&gaps.map((g,i)=><div key={`gap-${i}`} className={`canvas-gap gap-${g.axis}`} style={g.axis==='x'?{left:g.from,top:g.at,width:g.to-g.from}:{left:g.at,top:g.from,height:g.to-g.from}}><span>{formatMeasure(g.distance,options.unit)}</span></div>)}</div><div className="canvas-transform" style={rect} data-canvas-ui="true"><button className="canvas-move-handle" aria-label="Move selected element" title="Drag to move. Arrow keys nudge; Shift moves 10px. Escape cancels." onPointerDown={e=>begin(e,editing.selected,target,'move')} onKeyDown={e=>nudge(e)}>{target.dataset.editKind==='decoration'?'Bubble':target.dataset.editField==='title'?'Heading':'Element'} <span aria-hidden="true">↔</span></button>{options.measurements&&<span className="canvas-size-label" aria-hidden="true">{formatMeasure(rect.width,options.unit)} × {formatMeasure(rect.height,options.unit)}</span>}{['nw','ne','sw','se'].map(edge=><button key={edge} className={`canvas-resize-handle handle-${edge}`} aria-label={`Resize selected element ${edge}`} title="Drag to resize. Arrow keys adjust size." onPointerDown={e=>begin(e,editing.selected,target,'resize',edge)} onKeyDown={e=>nudge(e,true)}/>)}</div></>,target.ownerDocument.body);
 return {begin,overlay,consumeClick:()=>{const result=suppressClick.current;suppressClick.current=false;return result;}};
}
