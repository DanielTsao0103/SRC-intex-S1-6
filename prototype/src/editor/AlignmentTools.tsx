import { useState } from 'react';
import type { ElementSelection } from './PageComposer';
import type { AlignAction } from './alignment';

export type ArrangeAction=AlignAction|'match-width'|'match-height'|'distribute-x'|'distribute-y'|'gap-x'|'gap-y';
export interface ArrangeRequest { action:ArrangeAction; ids:string[]; reference:string; gap:number }
/** Buttons and checkboxes provide precise alignment without requiring a drag gesture. */
export function AlignmentTools({element,catalog,readOnly,arrange}:{element:ElementSelection;catalog:ElementSelection[];readOnly:boolean;arrange:(request:ArrangeRequest)=>void}) {
 const [included,setIncluded]=useState<string[]>([]),[reference,setReference]=useState('parent'),[gap,setGap]=useState(24);
 const ids=[element.id,...included.filter(id=>id!==element.id&&catalog.some(item=>item.id===id))];
 const send=(action:ArrangeAction)=>arrange({action,ids,reference,gap});
 return <section className="alignment-tools" aria-label="Alignment tools"><h3>Align & space</h3>
  <label className="editor-field">Align relative to<select disabled={readOnly} value={reference} onChange={e=>setReference(e.target.value)}><option value="parent">Containing layout</option><option value="section">Entire section</option><option value="selection">Selection bounds</option>{catalog.filter(item=>item.id!==element.id).map(item=><option key={item.id} value={item.id}>{item.label||item.id}</option>)}</select></label>
  <div className="alignment-buttons" role="group" aria-label="Align selected elements">{([['left','Left'],['center','Center'],['right','Right'],['top','Top'],['middle','Middle'],['bottom','Bottom']] as [AlignAction,string][]).map(([action,label])=><button key={action} type="button" className="button-secondary" disabled={readOnly} onClick={()=>send(action)} aria-label={`Align ${label.toLowerCase()}`}>{label}</button>)}</div>
  <details className="alignment-selection"><summary>Arrange several elements <span>{ids.length} selected</span></summary><p className="editor-hint">The current element stays selected. Add others from this section for shared alignment or equal gaps.</p>{catalog.filter(item=>item.id!==element.id).map(item=><label key={item.id}><input type="checkbox" disabled={readOnly} checked={included.includes(item.id)} onChange={e=>setIncluded(e.target.checked?[...included,item.id]:included.filter(id=>id!==item.id))}/><span>{item.label||item.id}</span></label>)}</details>
  <div className="arrange-buttons"><button className="button-secondary" disabled={readOnly||ids.length<3} onClick={()=>send('distribute-x')}>Distribute horizontally</button><button className="button-secondary" disabled={readOnly||ids.length<3} onClick={()=>send('distribute-y')}>Distribute vertically</button></div>
  <p className="editor-hint">Distribute keeps the two outer items fixed and evens the gaps. Select at least three elements.</p>
  <label className="editor-field">Exact gap (px)<input type="number" min={0} max={500} step={1} value={gap} disabled={readOnly} onChange={e=>setGap(Math.min(500,Math.max(0,Number(e.target.value)||0)))}/></label>
  <div className="arrange-buttons"><button className="button-secondary" disabled={readOnly||ids.length<2} onClick={()=>send('gap-x')}>Set horizontal gaps</button><button className="button-secondary" disabled={readOnly||ids.length<2} onClick={()=>send('gap-y')}>Set vertical gaps</button></div>
  <p className="editor-hint">Exact gaps keep the first item fixed and move the following items in visual order. Each action is one undo step.</p>
  <div className="arrange-buttons"><button className="button-secondary" disabled={readOnly||['parent','section','selection'].includes(reference)} onClick={()=>send('match-width')}>Match width</button><button className="button-secondary" disabled={readOnly||['parent','section','selection'].includes(reference)} onClick={()=>send('match-height')}>Match height</button></div>
  <p className="editor-hint">Choose another element as the reference to match its size. Alignment uses visible bounds, including rotation.</p>
 </section>;
}
