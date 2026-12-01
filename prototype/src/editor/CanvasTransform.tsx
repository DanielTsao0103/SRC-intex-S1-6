import { useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { bounded, effectiveLayout, elementDeclarations, type ElementLayout } from './elementLayout';
import type { EditingPreview, ElementSelection } from './PageComposer';

export function readElement(element:HTMLElement):ElementSelection {
 const style=element.ownerDocument.defaultView!.getComputedStyle(element);
 return {id:element.dataset.editId!,text:element.textContent||'',href:element.getAttribute('href')||undefined,field:element.dataset.editField as 'title'|'body'|undefined,kind:element.dataset.editKind==='decoration'?'decoration':'text',label:element.getAttribute('aria-label')||element.textContent?.trim().slice(0,60)||element.dataset.editId!,width:element.offsetWidth||parseFloat(style.width),height:element.offsetHeight||parseFloat(style.height),fontSize:parseFloat(style.fontSize)};
}
interface Rect { left:number;top:number;width:number;height:number }
/** Keep transient pointer movement out of history; commit exactly once on pointer-up. */
export function useCanvasTransform(editing:EditingPreview|null,nodes:Map<string,HTMLDivElement>) {
 const [rect,setRect]=useState<Rect|null>(null);const [target,setTarget]=useState<HTMLElement|null>(null);
 const cancel=useRef<null|(()=>void)>(null);const active=useRef(false);const suppressClick=useRef(false);
 function measure(element:HTMLElement){const r=element.getBoundingClientRect();setRect({left:r.left,top:r.top,width:r.width,height:r.height});}
 useLayoutEffect(()=>{
  cancel.current?.();
  const element=editing?.inspect&&editing.element?nodes.get(editing.selected)?.querySelector<HTMLElement>(`[data-edit-id="${editing.element}"]`):null;
  setTarget(element||null);if(!element){setRect(null);return;}
  const view=element.ownerDocument.defaultView!;const update=()=>measure(element);update();
  const resize=()=>{cancel.current?.();update();};
  view.addEventListener('scroll',update,true);view.addEventListener('resize',resize);
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(update):null;observer?.observe(element);
  return()=>{cancel.current?.();view.removeEventListener('scroll',update,true);view.removeEventListener('resize',resize);observer?.disconnect();};
 },[editing?.page,editing?.selected,editing?.element,editing?.inspect,editing?.breakpoint,editing?.document]);
 useLayoutEffect(()=>{if(target&&!active.current)measure(target);},[editing?.document,target]);
 function begin(event:ReactPointerEvent,sectionId:string,element:HTMLElement,mode:'move'|'resize',edge='se') {
  if(!editing?.inspect||!editing.transform||event.button!==0)return;
  event.preventDefault();event.stopPropagation();cancel.current?.();suppressClick.current=false;
  const selection=readElement(element);editing.selectElement?.(sectionId,selection);setTarget(element);measure(element);
  if(editing.selected!==sectionId||editing.element!==selection.id)return;
  const capture=event.currentTarget as HTMLElement,pointerId=event.pointerId;try{capture.setPointerCapture(pointerId);}catch{/* Older embedded browsers still receive window events. */}
  const section=editing.document.sections.find(s=>s.id===sectionId)!;
  const original=effectiveLayout(section.elements?.[selection.id]?.layout,editing.breakpoint);
  const start={x:event.clientX,y:event.clientY,width:element.offsetWidth,height:element.offsetHeight,font:selection.fontSize||16};
  const view=element.ownerDocument.defaultView!,css=element.getAttribute('style');let patch:ElementLayout={};let moved=false;
  // Native pointer coordinates already use the iframe's CSS pixels, including canvas zoom.
  const move=(e:PointerEvent)=>{
   if(e.pointerId!==pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)+Math.abs(dy)<2&&!moved)return;moved=true;active.current=true;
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
  };
  const restore=()=>{if(css===null)element.removeAttribute('style');else element.setAttribute('style',css);};
  const cleanup=()=>{try{if(capture.hasPointerCapture(pointerId))capture.releasePointerCapture(pointerId);}catch{/* Capture can end before cancellation. */}view.removeEventListener('pointermove',move);view.removeEventListener('pointerup',finish);view.removeEventListener('pointercancel',abort);view.removeEventListener('keydown',key);view.removeEventListener('blur',abort);active.current=false;cancel.current=null;};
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
 const overlay=editing?.inspect&&target&&rect&&createPortal(<div className="canvas-transform" style={rect} data-canvas-ui="true"><button className="canvas-move-handle" aria-label="Move selected element" title="Drag to move. Arrow keys nudge; Shift moves 10px. Escape cancels." onPointerDown={e=>begin(e,editing.selected,target,'move')} onKeyDown={e=>nudge(e)}>{target.dataset.editKind==='decoration'?'Bubble':target.dataset.editField==='title'?'Heading':'Element'} <span aria-hidden="true">↔</span></button>{['nw','ne','sw','se'].map(edge=><button key={edge} className={`canvas-resize-handle handle-${edge}`} aria-label={`Resize selected element ${edge}`} title="Drag to resize. Arrow keys adjust size." onPointerDown={e=>begin(e,editing.selected,target,'resize',edge)} onKeyDown={e=>nudge(e,true)}/>)}</div>,target.ownerDocument.body);
 return {begin,overlay,consumeClick:()=>{const result=suppressClick.current;suppressClick.current=false;return result;}};
}
