/** Canvas math uses iframe CSS pixels, independent of the outer preview zoom. */
export interface Box { left:number; top:number; width:number; height:number }
export interface Guide { axis:'x'|'y'; at:number; from:number; to:number; label?:string }
export interface Gap { axis:'x'|'y'; from:number; to:number; at:number; distance:number }
export type MeasureUnit='px'|'mm'|'cm';
export interface CanvasOptions { snap:boolean; grid:boolean; gridSize:number; measurements:boolean; unit:MeasureUnit }
export const defaultCanvasOptions:CanvasOptions={snap:true,grid:false,gridSize:8,measurements:true,unit:'px'};
export const usableBox=(r:Box)=>[r.left,r.top,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0;
const right=(r:Box)=>r.left+r.width, bottom=(r:Box)=>r.top+r.height;
const marks=(r:Box,axis:'x'|'y')=>axis==='x'?[r.left,r.left+r.width/2,right(r)]:[r.top,r.top+r.height/2,bottom(r)];
export function formatMeasure(px:number,unit:MeasureUnit='px'):string {
 const value=unit==='mm'?px*25.4/96:unit==='cm'?px*2.54/96:px;
 return `${Number(value.toFixed(unit==='px'?1:2))} ${unit==='px'?'px':`CSS ${unit}`}`;
}
export function snapBox(box:Box,targets:Box[],options:CanvasOptions,edge?:string,tolerance=6):{dx:number;dy:number;guides:Guide[]} {
 const result={dx:0,dy:0,guides:[] as Guide[]};if(!usableBox(box)||!options.snap)return result;
 for(const axis of ['x','y'] as const){
  const active=edge?(axis==='x'?[edge.includes('w')?box.left:right(box)]:[edge.includes('n')?box.top:bottom(box)]):marks(box,axis);
  let best:{delta:number;at:number;target:Box}|undefined;
  for(const target of targets.filter(usableBox))for(const at of marks(target,axis))for(const value of active){
   const delta=at-value;
   if(Math.abs(delta)<=tolerance&&(!best||Math.abs(delta)<Math.abs(best.delta)))best={delta,at,target};
  }
  if(best){
   result[axis==='x'?'dx':'dy']=best.delta;
   result.guides.push({axis,at:best.at,from:Math.min(axis==='x'?box.top:box.left,axis==='x'?best.target.top:best.target.left),to:Math.max(axis==='x'?bottom(box):right(box),axis==='x'?bottom(best.target):right(best.target))});
  }else if(options.grid&&Number.isFinite(options.gridSize)&&options.gridSize>0){
   const value=active[0];const at=Math.round(value/options.gridSize)*options.gridSize;
   if(Math.abs(at-value)<=tolerance){result[axis==='x'?'dx':'dy']=at-value;result.guides.push({axis,at,from:axis==='x'?box.top:box.left,to:axis==='x'?bottom(box):right(box),label:'Grid'});}
  }
 }
 return result;
}
/** Report actual empty space only; overlap is not presented as a positive gap. */
export function measureGaps(box:Box,peers:Box[],container?:Box):Gap[] {
 if(!usableBox(box))return [];
 const found:Record<string,Gap>={};
 const take=(side:string,gap:Gap)=>{if(gap.distance>=0&&Number.isFinite(gap.distance)&&(!found[side]||gap.distance<found[side].distance))found[side]=gap;};
 for(const p of peers.filter(usableBox)){
  const overlapY=Math.min(bottom(box),bottom(p))-Math.max(box.top,p.top);
  const overlapX=Math.min(right(box),right(p))-Math.max(box.left,p.left);
  if(overlapY>0){const at=(Math.max(box.top,p.top)+Math.min(bottom(box),bottom(p)))/2;
   if(right(p)<=box.left)take('left',{axis:'x',from:right(p),to:box.left,at,distance:box.left-right(p)});
   if(p.left>=right(box))take('right',{axis:'x',from:right(box),to:p.left,at,distance:p.left-right(box)});
  }
  if(overlapX>0){const at=(Math.max(box.left,p.left)+Math.min(right(box),right(p)))/2;
   if(bottom(p)<=box.top)take('top',{axis:'y',from:bottom(p),to:box.top,at,distance:box.top-bottom(p)});
   if(p.top>=bottom(box))take('bottom',{axis:'y',from:bottom(box),to:p.top,at,distance:p.top-bottom(box)});
  }
 }
 if(container&&usableBox(container)){
  if(box.left>=container.left)take('left',{axis:'x',from:container.left,to:box.left,at:box.top+box.height/2,distance:box.left-container.left});
  if(right(box)<=right(container))take('right',{axis:'x',from:right(box),to:right(container),at:box.top+box.height/2,distance:right(container)-right(box)});
  if(box.top>=container.top)take('top',{axis:'y',from:container.top,to:box.top,at:box.left+box.width/2,distance:box.top-container.top});
  if(bottom(box)<=bottom(container))take('bottom',{axis:'y',from:bottom(box),to:bottom(container),at:box.left+box.width/2,distance:bottom(container)-bottom(box)});
 }
 return Object.values(found).filter(g=>g.distance>.5);
}
export type AlignAction='left'|'center'|'right'|'top'|'middle'|'bottom';
export function alignmentDelta(box:Box,reference:Box,action:AlignAction):{x:number;y:number} {
 if(!usableBox(box)||!usableBox(reference))return {x:0,y:0};
 const x=action==='left'?reference.left-box.left:action==='center'?reference.left+reference.width/2-box.left-box.width/2:action==='right'?right(reference)-right(box):0;
 const y=action==='top'?reference.top-box.top:action==='middle'?reference.top+reference.height/2-box.top-box.height/2:action==='bottom'?bottom(reference)-bottom(box):0;
 return {x,y};
}
/** Automatic spacing keeps outer items fixed; an exact gap keeps only the first fixed. */
export function distributeBoxes(boxes:Box[],axis:'x'|'y',requestedGap?:number):{offsets:number[];gap:number}|null {
 if(boxes.length<2||boxes.some(b=>!usableBox(b)))return null;
 const start=(b:Box)=>axis==='x'?b.left:b.top,size=(b:Box)=>axis==='x'?b.width:b.height;
 const sorted=boxes.map((box,index)=>({box,index})).sort((a,b)=>start(a.box)-start(b.box)||a.index-b.index);
 const first=sorted[0].box,last=sorted[sorted.length-1].box;
 const gap=requestedGap??(start(last)+size(last)-start(first)-boxes.reduce((n,b)=>n+size(b),0))/(boxes.length-1);
 if(!Number.isFinite(gap)||gap<0)return null;
 const offsets=boxes.map(()=>0);let cursor=start(first);
 for(const {box,index} of sorted){offsets[index]=cursor-start(box);cursor+=size(box)+gap;}
 return {offsets,gap};
}
/** Parent content box excludes its padding/border; use the nearest meaningful block. */
export function contentBox(element:HTMLElement,section:HTMLElement):Box {
 let parent=element.parentElement;
 while(parent&&parent!==section&&(parent.getBoundingClientRect().width<element.getBoundingClientRect().width+1||['H1','H2','H3','P','A','SPAN','STRONG'].includes(parent.tagName)))parent=parent.parentElement;
 const node=parent||section,r=node.getBoundingClientRect(),s=node.ownerDocument.defaultView!.getComputedStyle(node);
 const n=(v:string)=>parseFloat(v)||0,left=n(s.paddingLeft)+n(s.borderLeftWidth),top=n(s.paddingTop)+n(s.borderTopWidth);
 return {left:r.left+left,top:r.top+top,width:Math.max(0,r.width-left-n(s.paddingRight)-n(s.borderRightWidth)),height:Math.max(0,r.height-top-n(s.paddingBottom)-n(s.borderBottomWidth))};
}
export function peerElements(element:HTMLElement,section:HTMLElement):HTMLElement[] {
 return Array.from(section.querySelectorAll<HTMLElement>('[data-edit-id]')).filter(p=>p!==element&&!p.contains(element)&&!element.contains(p)&&usableBox(p.getBoundingClientRect())&&p.ownerDocument.defaultView!.getComputedStyle(p).visibility!=='hidden');
}
