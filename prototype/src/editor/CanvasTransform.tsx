import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { moveLayers } from './layerSelection';
import { measurePhoto } from './photoFrame';
import { createPortal } from 'react-dom';
import { bounded, effectiveLayout, elementDeclarations, type ElementLayout } from './elementLayout';
import { contentBox, peerElements, snapBox, measureGaps, formatMeasure, defaultCanvasOptions, type Guide, type Gap } from './alignment';
import type { EditingPreview, ElementSelection } from './PageComposer';

// Only an opaque computed sRGB value can be represented by a solid color input.
function solidColor(value: string): number | undefined {
 const parts = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(value);
 return parts ? (Number(parts[1]) << 16) + (Number(parts[2]) << 8) + Number(parts[3]) : undefined;
}

export function readElement(element:HTMLElement):ElementSelection {
 const style = element.ownerDocument.defaultView!.getComputedStyle(element);
 const isImage = element.dataset.editKind === 'image';
 const fontSize = parseFloat(style.fontSize);
 // Computed line height is in pixels, but saved typography uses a multiplier.
 const lineHeight = parseFloat(style.lineHeight) / fontSize;
 const tracking = parseFloat(style.letterSpacing);
 // Decorative arrows and icons stay attached to the control, outside its editable label.
 const copy = element.cloneNode(true) as HTMLElement;
 copy.querySelectorAll('[aria-hidden="true"]').forEach(node => node.remove());
 copy.querySelectorAll('br').forEach(node => node.replaceWith('\n'));
 const text = copy.textContent?.trim() || '';
 const parents: string[] = [];
 for (let parent = element.parentElement; parent && !parent.dataset.sectionId; parent = parent.parentElement) {
   if (parent.dataset.editId) parents.push(parent.dataset.editId);
 }
 return {
   parents, control: element.matches('button, input, select, textarea, summary, details') || !!element.closest('summary'),
   screenReaderOnly: !!element.closest('.visually-hidden'),
   detail: element.dataset.editDetail, photoKey: element.dataset.photoKey,
   photo: isImage ? measurePhoto(element as HTMLImageElement, style) : undefined,
   id: element.dataset.editId!, text: element.dataset.editLabel ?? element.dataset.imageLabel ?? text, href: element.dataset.editHref ?? element.getAttribute('href') ?? undefined,
   field: element.dataset.editField as ElementSelection['field'],
   kind: isImage ? 'image' : element.dataset.editKind === 'decoration' ? 'decoration' : 'text',
   label: element.dataset.editLabel || element.dataset.imageLabel || element.getAttribute('aria-label') || element.getAttribute('alt') || text.slice(0,60) || (isImage ? 'Section photo' : element.dataset.editId!),
   width: element.offsetWidth || parseFloat(style.width), height: element.offsetHeight || parseFloat(style.height),
   fontSize,
   lineHeight: Number.isFinite(lineHeight) ? lineHeight : undefined,
   tracking: Number.isFinite(tracking) ? tracking : undefined,
   color: solidColor(style.color), fill: solidColor(style.backgroundColor), weight: parseInt(style.fontWeight, 10),
 };
}
// This existing focus stop works in both the iframe and WebKit's host input mode.
function canvasHost(element: HTMLElement) {
 return element.ownerDocument.defaultView?.frameElement?.closest<HTMLElement>('.editor-preview-host');
}
function isHistoryShortcut(event: KeyboardEvent) {
 return (event.metaKey || event.ctrlKey) && ['z', 'y'].includes(event.key.toLowerCase());
}
interface Rect { left:number;top:number;width:number;height:number }
function selectionBounds(nodes: HTMLElement[]) {
 const rects = nodes.map(node => node.getBoundingClientRect());
 const left = Math.min(...rects.map(rect => rect.left));
 const top = Math.min(...rects.map(rect => rect.top));
 const right = Math.max(...rects.map(rect => rect.right));
 const bottom = Math.max(...rects.map(rect => rect.bottom));
 return { left, top, right, bottom, width: right - left, height: bottom - top };
}
/** Keep transient pointer movement out of history; commit exactly once on pointer-up. */
export function useCanvasTransform(editing:EditingPreview|null,nodes:Map<string,HTMLDivElement>) {
 const [guides,setGuides]=useState<Guide[]>([]);
 // An active drag can show dimensions even when there are no measurable gaps.
 const [gaps, setGaps] = useState<Gap[] | null>(null);
 const options=editing?.canvasOptions||defaultCanvasOptions;
 const [rect,setRect]=useState<Rect|null>(null);const [target,setTarget]=useState<HTMLElement|null>(null);
 const cancel=useRef<null|(()=>void)>(null);const active=useRef(false);const suppressClick=useRef(false);
 const ids = editing?.selectionIds ?? [];
 function layers(element: HTMLElement) {
   const section = element.closest<HTMLElement>('[data-section-id]');
   if (!section || section.dataset.sectionId !== editing?.selected || ids.length < 2 ||
       !ids.includes(element.dataset.editId!)) return [element];
   return Array.from(section.querySelectorAll<HTMLElement>('[data-edit-id]'))
     .filter(node => ids.includes(node.dataset.editId!));
 }
 function measure(element: HTMLElement) {
   const { changingPath, playingMotion } = element.ownerDocument.body.dataset;
   if (changingPath || playingMotion) return;
   const group = layers(element);
   const r = selectionBounds(group);
   setRect({ left:r.left, top:r.top, width:r.width, height:r.height });
   if (!active.current || !options.measurements) {
     setGaps(null);
     return;
   }
   const section = element.closest<HTMLElement>('[data-section-id]');
   setGaps(group.length === 1 && section
     ? measureGaps(r, peerElements(element, section).map(p=>p.getBoundingClientRect()), contentBox(element, section)) : []);
 }
 useLayoutEffect(()=>{
  cancel.current?.();
  const element=editing?.inspect&&editing.element?nodes.get(editing.selected)?.querySelector<HTMLElement>(`[data-edit-id="${editing.element}"]`):null;
  if(element?.dataset.editKind==='image'){setTarget(null);setRect(null);setGaps(null);return;}
  setTarget(element||null);setGuides([]);if(!element){setRect(null);setGaps(null);return;}
  const view=element.ownerDocument.defaultView!;const update=()=>measure(element);update();
  const scroll=()=>{cancel.current?.();update();};
  const resize=()=>{cancel.current?.();update();};
  view.addEventListener('scroll',scroll,true);view.addEventListener('resize',resize);
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(update):null;const group = layers(element);
  // Canceling the preview transform restores the element without a resize event.
  const motion = new MutationObserver(update);
  motion.observe(element.ownerDocument.body, { attributeFilter: ['data-changing-path', 'data-playing-motion'] });
  for (const node of group) {
    observer?.observe(node);
    if (group.length > 1) node.dataset.selectedMember = 'true';
  }
  return () => {
    motion.disconnect();
    observer?.disconnect();
    for (const node of group) delete node.dataset.selectedMember;
    cancel.current?.();
    view.removeEventListener('scroll', scroll, true);
    view.removeEventListener('resize', resize);
  };
 },[editing?.page,editing?.selected,editing?.element,editing?.inspect,editing?.breakpoint,editing?.document,JSON.stringify(options),ids.join(',')]);
 useLayoutEffect(()=>{if(target&&!active.current)measure(target);},[editing?.document,target]);
 function begin(event:ReactPointerEvent,sectionId:string,element:HTMLElement,mode:'move'|'resize',edge='se') {
  if(!editing?.inspect||!editing.transform||event.button!==0)return;
  if (element.ownerDocument.body.dataset.changingPath) return;
  event.preventDefault();event.stopPropagation();cancel.current?.();suppressClick.current=false;
  // preventDefault keeps native links inert but also suppresses focus on click.
  if (event.pointerType !== 'touch') canvasHost(element)?.focus({ preventScroll: true });
  const selection = readElement(element);
  const group = layers(element);
  if (group.length === 1) {
    editing.selectElement?.(sectionId, selection);
    setTarget(element);
  }
  measure(element);
  if (!element.matches('details, a, button') && (editing.selected !== sectionId || (editing.element !== selection.id && group.length === 1))) return;
  // Capturing on the section retargets clicks and breaks double-click editing.
  // A resize or move handle keeps its own capture outside the page content.
  const origin = event.currentTarget as HTMLElement;
  const capture = origin.hasAttribute('data-section-id') ? element : origin;
  const pointerId = event.pointerId;
  try{capture.setPointerCapture(pointerId);}catch{/* Older embedded browsers still receive window events. */}
  const section=editing.document.sections.find(s=>s.id===sectionId)!;
  const original=effectiveLayout(section.elements?.[selection.id]?.layout,editing.breakpoint);
  const startRect=selectionBounds(group),sectionNode=element.closest<HTMLElement>('[data-section-id]');
  const snapTargets=sectionNode?[contentBox(element,sectionNode),...peerElements(element,sectionNode).filter(peer => !group.some(member => peer.contains(member) || member.contains(peer))).map(p=>p.getBoundingClientRect())]:[];
  const start={x:event.clientX,y:event.clientY,width:element.offsetWidth,height:element.offsetHeight,font:selection.fontSize||16};
  const view=element.ownerDocument.defaultView!;
  const saved = group.map(node => ({ node, css: node.getAttribute('style') }));
  let patch:ElementLayout={};let moved=false;
  // A host-side pointer uses the scaled viewport. All document geometry is
  // measured in the preview's original CSS pixels.
  const eventView=origin.ownerDocument.defaultView!;
  const scale=eventView===view?1:origin.getBoundingClientRect().width/view.innerWidth;
  const move=(e:PointerEvent)=>{
   if(e.pointerId!==pointerId)return;
   let dx=(e.clientX-start.x)/scale,dy=(e.clientY-start.y)/scale;if(Math.abs(dx)+Math.abs(dy)<2&&!moved)return;moved=true;active.current=true;
   const candidate=mode==='move'?{left:startRect.left+dx,top:startRect.top+dy,width:startRect.width,height:startRect.height}:{left:startRect.left+(edge.includes('w')?dx:0),top:startRect.top+(edge.includes('n')?dy:0),width:startRect.width+(edge.includes('w')?-dx:dx),height:startRect.height+(edge.includes('n')?-dy:dy)};
   const documentBox=(r:{left:number;top:number;width:number;height:number})=>({left:r.left+view.scrollX,top:r.top+view.scrollY,width:r.width,height:r.height});
   const snapped=snapBox(documentBox(candidate),snapTargets.map(documentBox),{...options,snap:options.snap&&!e.altKey&&(mode==='move'||!original.rotate)},mode==='resize'?edge:undefined);
   dx+=snapped.dx;dy+=snapped.dy;
   if (mode === 'move' && group.length > 1) {
     const patches = moveLayers(section, ids, editing.breakpoint, { x: dx, y: dy });
     for (const node of group) {
       const position = patches[node.dataset.editId!];
       for (const [key, value] of Object.entries(elementDeclarations(position))) {
         node.style.setProperty(key, value, 'important');
       }
     }
     patch = patches[selection.id];
   } else if(mode==='move')patch={x:bounded('x',(original.x||0)+dx),y:bounded('y',(original.y||0)+dy)};
   else {
    const nextWidth=bounded('width',start.width+(edge.includes('w')?-dx:dx)),nextHeight=bounded('height',start.height+(edge.includes('n')?-dy:dy));
    patch={width:nextWidth,height:nextHeight};
    if(edge.includes('w'))patch.x=bounded('x',(original.x||0)+start.width-nextWidth);
    if(edge.includes('n'))patch.y=bounded('y',(original.y||0)+start.height-nextHeight);
    if(selection.kind!=='decoration')patch.fontSize=bounded('fontSize',start.font*nextWidth/Math.max(1,start.width));
   }
   for(const [key,value] of Object.entries(elementDeclarations({...original,...patch})))element.style.setProperty(key,value,'important');
   if(mode==='resize')element.style.setProperty('max-width','none','important');element.style.setProperty('box-sizing','border-box');measure(element);
   const actual=selectionBounds(group);setGuides(snapped.guides.map(g=>({...g,at:g.at-(g.axis==='x'?view.scrollX:view.scrollY),from:g.from-(g.axis==='x'?view.scrollY:view.scrollX),to:g.to-(g.axis==='x'?view.scrollY:view.scrollX)})).filter(g=>(g.axis==='x'?[actual.left,actual.left+actual.width/2,actual.right]:[actual.top,actual.top+actual.height/2,actual.bottom]).some(v=>Math.abs(v-g.at)<1)));
  };
  const restore = () => {
    for (const { node, css } of saved) {
      if (css === null) node.removeAttribute('style');
      else node.setAttribute('style', css);
    }
  };
  const cleanup=()=>{try{if(capture.hasPointerCapture(pointerId))capture.releasePointerCapture(pointerId);}catch{/* Capture can end before cancellation. */}eventView.removeEventListener('pointermove',move);eventView.removeEventListener('pointerup',finish);eventView.removeEventListener('pointercancel',abort);eventView.removeEventListener('keydown',key);eventView.removeEventListener('blur',abort);active.current=false;cancel.current=null;setGuides([]);};
  const abort=(e?:Event)=>{if(e?.type==='pointercancel'&&(e as PointerEvent).pointerId!==pointerId)return;cleanup();restore();measure(element);};
  const finish=(e:PointerEvent)=>{if(e.pointerId!==pointerId)return;suppressClick.current=moved;cleanup();restore();if(moved)editing.transform?.(sectionId,selection.id,patch,editing.document);measure(element);};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();abort();}};
  cancel.current=abort;eventView.addEventListener('pointermove',move);eventView.addEventListener('pointerup',finish);eventView.addEventListener('pointercancel',abort);eventView.addEventListener('keydown',key);eventView.addEventListener('blur',abort);
 }
 function selectionKey(event: KeyboardEvent, resize = false) {
  if (!editing?.inspect || !editing.transform || !target || !editing.element ||
      event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === 'Escape') {
   event.preventDefault();
   if (cancel.current) cancel.current();
   else editing.select(editing.selected);
   return;
  }
  if (cancel.current) return;
  if (event.key === 'Enter' && !resize && target.dataset.editKind !== 'decoration') {
   event.preventDefault();
   if (!event.repeat) editing.editText?.(editing.selected, readElement(target));
   return;
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  const section = editing.document.sections.find(s => s.id === editing.selected);
  if (!section) return;
  const value = effectiveLayout(section.elements?.[editing.element]?.layout, editing.breakpoint);
  const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
  const delta = (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1) * (event.shiftKey ? 10 : 1);
  // Override just the changed axis. The other one should still inherit desktop adjustments.
  const axis = resize ? (horizontal ? 'width' : 'height') : (horizontal ? 'x' : 'y');
  const start = resize ? (horizontal ? target.offsetWidth : target.offsetHeight) : (horizontal ? value.x : value.y) ?? 0;
  const next = bounded(axis, start + delta);
  if (next !== start) editing.transform(editing.selected, editing.element, { [axis]: next }, editing.document);
 }
 useLayoutEffect(() => {
  if (!target || !editing?.inspect) return;
  const host = canvasHost(target);
  if (!host) return;
  // Only the focused preview region owns these shortcuts. Never intercept typing or tabbing.
  const onKey = (event: KeyboardEvent) => {
   if (event.target !== host || target.ownerDocument.body.dataset.changingPath ||
       target.ownerDocument.querySelector('dialog[open]')) return;
   // The host window owns undo/redo. Restore any transient drag before it reads the draft.
   if (isHistoryShortcut(event)) cancel.current?.();
   else selectionKey(event);
  };
  host.addEventListener('keydown', onKey);
  return () => host.removeEventListener('keydown', onKey);
 });
 useLayoutEffect(()=>{const view=target?.ownerDocument.defaultView||nodes.get(editing?.selected||'')?.ownerDocument.defaultView;if(!view||!editing?.inspect)return;const history=(e:KeyboardEvent)=>{const el=e.target as HTMLElement;if(el?.closest?.('dialog,input,textarea,select,[contenteditable=true]'))return;if(isHistoryShortcut(e)){e.preventDefault();cancel.current?.();editing.history?.(e.key.toLowerCase()==='y'||e.shiftKey?'redo':'undo');}};view.addEventListener('keydown',history);return()=>view.removeEventListener('keydown',history);},[target,editing?.history,editing?.inspect,editing?.selected]);
 const overlay=editing?.inspect&&target&&rect&&createPortal(<><div className="canvas-guide-layer" aria-hidden="true" data-canvas-ui="true">{guides.map((g,i)=><div key={`guide-${i}`} className={`canvas-smart-guide guide-${g.axis}`} style={g.axis==='x'?{left:g.at,top:g.from,height:g.to-g.from}:{left:g.from,top:g.at,width:g.to-g.from}}/>)}{gaps?.map((g,i)=><div key={`gap-${i}`} className={`canvas-gap gap-${g.axis}`} style={g.axis==='x'?{left:g.from,top:g.at,width:g.to-g.from}:{left:g.at,top:g.from,height:g.to-g.from}}><span>{formatMeasure(g.distance,options.unit)}</span></div>)}</div><div className="canvas-transform" style={rect} data-canvas-ui="true"><button className="canvas-move-handle" aria-label="Move selected element" title="Drag to move. Arrow keys nudge; Shift moves 10px. Escape cancels." onPointerDown={e=>begin(e,editing.selected,target,'move')} onKeyDown={e=>selectionKey(e.nativeEvent)}>{ids.length > 1 ? ids.length + ' selected' : target.dataset.editKind==='decoration'?'Layer':target.dataset.editField==='title'?'Heading':'Element'} <span aria-hidden="true">↔</span></button>{gaps&&<span className="canvas-size-label" aria-hidden="true">{formatMeasure(rect.width,options.unit)} × {formatMeasure(rect.height,options.unit)}</span>}{ids.length < 2 && ['nw','ne','sw','se'].map(edge=><button key={edge} className={`canvas-resize-handle handle-${edge}`} aria-label={`Resize selected element ${edge}`} title="Drag to resize. Arrow keys adjust size." onPointerDown={e=>begin(e,editing.selected,target,'resize',edge)} onKeyDown={e=>selectionKey(e.nativeEvent,true)}/>)}</div></>,target.ownerDocument.body);
 return {begin,overlay,refresh:()=>{if(target)measure(target);},consumeClick:()=>{const result=suppressClick.current;suppressClick.current=false;return result;}};
}
