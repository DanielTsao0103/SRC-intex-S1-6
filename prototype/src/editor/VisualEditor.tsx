import { hostedEditor, sendPage, useWorkspace, editorMessage } from './hosted';
import { useDraftWarning } from './useDraftWarning';
import { AlignmentTools, type ArrangeRequest } from './AlignmentTools';
import { alignmentDelta, contentBox, defaultCanvasOptions, distributeBoxes, usableBox, type Box, type AlignAction } from './alignment';
import { ElementInspector } from './ElementInspector';
import { bounded, effectiveLayout, breakpointFor, type ElementLayout } from './elementLayout';
import { focusAdminHeading } from '../app/focusAdminHeading';
import { Layout } from '../app/Layout';
import { useEffect, useState } from 'react';
import { useDemoState, getDemoState } from '../demo/state';
import { RenderEditorPage } from './registry';
import { PageTools, ResponsiveControls, BackupTools, devices } from './BuilderTools';
import { SiteSettingsPanel } from './SiteSettingsPanel';
import { AutomationPanel } from './automation/AutomationPanel';
import { changePage, publishPage, savePage, travelPage, travelSite, automationSnapshot, applyAutomation, availableSlug } from './actions';
import { destinations, media, sameDocument, validatePage, type PageDocument, type PageId, type SectionData, type SectionKind } from './model';
import { PreviewContext, type ElementSelection } from './PageComposer';
import { PreviewFrame } from './PreviewFrame';
import { timestamp, Title } from '../routes/admin/shared';
import './editor.css';

export function VisualEditor() {
  const state = useDemoState();
  if (hostedEditor && state.role === 'Viewer') return <>
    <Title>Website editor</Title>
    <p>Only Admins and Editors can open private website drafts. <a href="#/">View the public website</a></p>
  </>;
  return <Workspace />;
}

function Workspace() {
  const { workspace, error, retry } = useWorkspace();
  useEffect(() => {
    // Replacing the loading heading releases focus. Leave sidebar navigation alone.
    if (workspace && document.activeElement === document.body) focusAdminHeading();
  }, [workspace]);
  if (hostedEditor && !workspace) return <>
    <Title>Website editor</Title>
    {error ? <p role="alert">{error} <button type="button" onClick={retry}>Retry loading drafts</button></p>
      : <p role="status">Opening saved website drafts…</p>}
  </>;
  return <EditorCanvas images={workspace?.images} />;
}

function EditorCanvas({ images }: { images?: string[] }) {
  const [busy, setBusy] = useState(false);
  const state=useDemoState();
  const [pageId, setPageId] = useState<PageId>(() => {
    const previous = hostedEditor && window.history.state?.editorPage;
    return typeof previous === 'string' && Object.hasOwn(state.editor, previous) ? previous : 'home';
  });
  const [selectedId,setSelectedId]=useState('hero');
  const [canvasOptions,setCanvasOptions]=useState(defaultCanvasOptions);const [revertTarget,setRevertTarget]=useState<'saved'|'published'|null>(null);
  const [toolsOpen,setToolsOpen]=useState(false);const [panel,setPanel]=useState('canvas');
  const [width,setWidth]=useState(1280);const [inspect,setInspect]=useState(true);const [insert,setInsert]=useState(false);
  const [feedback, setFeedback] = useState<{ message: string; saved?: boolean }>({ message: '' });
  const setNotice = (message: string) => setFeedback({ message });
  const [height,setHeight]=useState(900);const [element,setElement]=useState<ElementSelection|null>(null);const [catalog,setCatalog]=useState<ElementSelection[]>([]);
  const pages = Object.values(state.editor).map(p => {
    const changed = p.draft !== p.saved && !sameDocument(p.draft, p.saved);
    const unsaved = changed || (hostedEditor && p.custom && !p.version);
    let status = '';
    if (p.linked) status = ' · Read only';
    else if (hostedEditor && unsaved) status = ' · Unsaved';
    else if (p.draft.meta?.archived) status = ' · Archived';
    else if (!p.publishedRevision && (!hostedEditor || p.custom)) status = ' · Draft';
    return { id: p.id, label: (p.draft.meta?.label || p.id) + status, href: '#' + p.draft.meta?.slug, changed, unsaved };
  });
  useDraftWarning(hostedEditor && pages.some(option => option.unsaved));
  const page=state.editor[pageId]||state.editor.home;const current=pages.find(p=>p.id===pageId)||pages[0];
  const editable = state.role !== 'Viewer' && !busy && !page.linked;
  const choosePage = (id: string) => {
    // Remember just this tab's selection. Reload still fetches the authorized draft from the server.
    if (hostedEditor) window.history.replaceState({ ...window.history.state, editorPage: id }, '');
    setPageId(id);
    setSelectedId('hero');
    setElement(null);
    setRevertTarget(null);
    setNotice('');
  };
  const selected=page.draft.sections.find(s=>s.id===selectedId)||page.draft.sections[0];
  const index = page.draft.sections.indexOf(selected);
  const dirty = current.changed;
  const errors = validatePage(page.draft);
  if (!availableSlug(page.draft.meta?.slug || '/', pageId)) errors.push('Choose a unique page address.');
  const savedWithoutChanges = hostedEditor && !!page.version && !dirty;
  const notice = feedback.saved && dirty ? '' : feedback.message;
  const hasPublicPage = !hostedEditor || (!page.published.meta?.archived && (!page.custom || page.publishedRevision > 0));
  const unapproved = page.draft.sections.filter(section => section.image && images && !images.includes(section.image));
  if (unapproved.length) errors.push('Replace unapproved photos before saving.');
  function replacePhotos() {
    if (!images?.length) return;
    changePage(pageId, doc => ({ ...doc, sections: doc.sections.map((section, index) =>
      unapproved.includes(section) ? { ...section, image: images[index % images.length] } : section) }));
    setNotice('Review the replacement photos in the preview. You can choose another image in the inspector.');
  }
  async function persist(publish: boolean) {
    setBusy(true);
    setNotice(publish ? 'Publishing…' : 'Saving draft…');
    try {
      await sendPage(page, publish);
      const published = page.saved.meta?.archived ? 'Archived. This page is hidden from visitors.' : 'Published to the website.';
      setFeedback({ saved: true, message: publish ? published : 'Draft saved privately. Publish when ready.' });
    } catch (error) {
      setNotice(editorMessage(error));
    } finally {
      setBusy(false);
    }
  }
  const update=(patch:Partial<SectionData>):void=>changePage(pageId,doc=>({...doc,sections:doc.sections.map(s=>s.id===selected.id?{...s,...patch}:s)}));
  function transformElement(sectionId:string,elementId:string,patch:ElementLayout,expected:PageDocument):void {
    if(!editable||getDemoState().editor[pageId]?.draft!==expected){setNotice('Draft changed during the gesture. Please try again.');return;}
    const breakpoint=breakpointFor(width);
    changePage(pageId,doc=>({...doc,sections:doc.sections.map(s=>s.id!==sectionId?s:{...s,elements:{...s.elements,[elementId]:{...s.elements?.[elementId],layout:{...s.elements?.[elementId]?.layout,[breakpoint]:{...s.elements?.[elementId]?.layout?.[breakpoint],...patch}}}}})}));
    setNotice('Position and size updated in draft. Undo is available.');
  }
  const history=(direction:'undo'|'redo')=>{if(!editable)return;travelPage(pageId,direction);setNotice(direction==='undo'?'Last draft change undone.':'Draft change redone.');};
  useEffect(()=>{const handler=(event:KeyboardEvent)=>{if(!editable)return;const target=event.target as HTMLElement;if(target.closest?.('input,textarea,select,[contenteditable=true]'))return;if((event.metaKey||event.ctrlKey)&&['z','y'].includes(event.key.toLowerCase())){event.preventDefault();const direction=event.key.toLowerCase()==='y'||event.shiftKey?'redo':'undo';if(target.closest?.('.site-settings-panel')){travelSite(direction);setNotice(`Website settings ${direction==='undo'?'undone':'redone'}.`);}else history(direction);}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler);},[pageId,editable]);
  useEffect(()=>{if(element&&!catalog.some(item=>item.id===element.id))setElement(null);},[catalog]);
  function arrangeElements(request:ArrangeRequest):void {
    if(!editable)return;
    const doc=document.querySelector<HTMLIFrameElement>('iframe[title="Website preview"]')?.contentDocument;
    const section=Array.from(doc?.querySelectorAll<HTMLElement>('[data-section-id]')||[]).find(node=>node.dataset.sectionId===selected.id);
    if(!section){setNotice('Select a visible section before aligning.');return;}
    const nodes=Array.from(section.querySelectorAll<HTMLElement>('[data-edit-id]'));
    const chosen=request.ids.map(id=>nodes.find(node=>node.dataset.editId===id)).filter((node):node is HTMLElement=>!!node&&usableBox(node.getBoundingClientRect()));
    if(chosen.length!==request.ids.length||chosen.some(node=>chosen.some(other=>other!==node&&(node.contains(other)||other.contains(node))))){setNotice('Choose visible, separate elements before arranging. Nested elements cannot be arranged together.');return;}
    const boxes=chosen.map(node=>node.getBoundingClientRect());
    let reference:Box;const referenceNode=nodes.find(node=>node.dataset.editId===request.reference);
    if(request.reference==='parent')reference=contentBox(chosen[0],section);
    else if(request.reference==='section')reference=section.getBoundingClientRect();
    else if(request.reference==='selection'){const left=Math.min(...boxes.map(b=>b.left)),top=Math.min(...boxes.map(b=>b.top));reference={left,top,width:Math.max(...boxes.map(b=>b.right))-left,height:Math.max(...boxes.map(b=>b.bottom))-top};}
    else if(referenceNode)reference=referenceNode.getBoundingClientRect();
    else {setNotice('Choose an available alignment reference.');return;}
    if(!usableBox(reference)){setNotice('This layout has no measurable content area. Choose another reference.');return;}
    const bp=breakpointFor(width),patches:Record<string,ElementLayout>={};
    const axis=request.action.endsWith('-x')?'x':'y';
    const spacing=request.action.startsWith('distribute')||request.action.startsWith('gap');
    const distribution=spacing?distributeBoxes(boxes,axis,request.action.startsWith('gap')?request.gap:undefined):null;
    if(spacing&&!distribution){setNotice('These elements overlap along that direction. Use an exact gap or choose a different selection.');return;}
    for(let i=0;i<chosen.length;i++){
      const id=chosen[i].dataset.editId!,old=effectiveLayout(selected.elements?.[id]?.layout,bp);
      let patch:ElementLayout;
      if(spacing)patch={[axis]:(old[axis]||0)+distribution!.offsets[i]};
      else if(request.action==='match-width'||request.action==='match-height'){
        if(!referenceNode)return;
        const key=request.action==='match-width'?'width':'height';patch={[key]:key==='width'?referenceNode.offsetWidth:referenceNode.offsetHeight};
      }else {const delta=alignmentDelta(boxes[i],reference,request.action as AlignAction);patch={x:(old.x||0)+delta.x,y:(old.y||0)+delta.y};}
      if(Object.entries(patch).some(([key,value])=>Math.abs(bounded(key as keyof ElementLayout,value)-value)>.02)){setNotice('That arrangement exceeds the canvas limits. Move the selection closer together first.');return;}
      patches[id]=patch;
    }
    changePage(pageId,current=>({...current,sections:current.sections.map(item=>item.id!==selected.id?item:{...item,elements:{...item.elements,...Object.fromEntries(Object.entries(patches).map(([id,patch])=>[id,{...item.elements?.[id],layout:{...item.elements?.[id]?.layout,[bp]:{...item.elements?.[id]?.layout?.[bp],...patch}}}]))}})}));
    setNotice(`${chosen.length} element${chosen.length===1?'':'s'} arranged for ${bp}. Undo reverses the whole action.`);
  }
  function move(from:number,to:number):void {
    if(from<1||to<1||to>=page.draft.sections.length)return;
    changePage(pageId,doc=>{const sections=[...doc.sections];const [section]=sections.splice(from,1);sections.splice(to,0,section);return {...doc,sections};});
    setNotice(`Section moved to position ${to+1}. Public page unchanged.`);
  }
  function add(kind:Exclude<SectionKind,'builtin'>):void {
    const id=`added-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
    const name={text:'Text section',photo:'Photo story',cta:'Call to action'}[kind];
    const section:SectionData={id,slot:id,name,kind,fields:['title','body',...(kind==='photo'?['image' as const]:[])],title:'A little care. A new possibility.',body:'Write your verified message here. Use fictional content while exploring this prototype.',image:kind==='photo'?'shoreline':undefined,button:kind==='cta'?'Get involved':undefined,href:kind==='cta'?'#/work-with-us':undefined,hidden:false,theme:'light',spacing:'original'};
    changePage(pageId,doc=>({...doc,sections:[...doc.sections.slice(0,index+1),section,...doc.sections.slice(index+1)]}));setSelectedId(id);setInsert(false);setNotice(`${name} added after the selected section.`);
  }
  function duplicate():void {
    const copy={...selected,id:`copy-${Date.now()}`,name:`${selected.name} copy`};
    changePage(pageId,doc=>({...doc,sections:[...doc.sections.slice(0,index+1),copy,...doc.sections.slice(index+1)]}));setSelectedId(copy.id);setNotice('Section duplicated in draft.');
  }
  function remove():void {
    const next=page.draft.sections[Math.max(0,index-1)].id;
    changePage(pageId,doc=>({...doc,sections:doc.sections.filter(s=>s.id!==selected.id)}));setSelectedId(next);setNotice('Section removed from draft. Undo is available.');
  }
  return <div className="visual-editor" data-panel={panel}>
    <div className="editor-title-row"><div><Title>Website editor</Title></div><div className="editor-header-actions">
      <a className="editor-site-link" href="#/admin/home">Back to workspace</a>
      {hostedEditor && <a className="editor-site-link" href="#/admin/settings?task=website">Navigation and footer</a>}
      {!hostedEditor && <><button className="button-secondary" disabled={!editable} aria-expanded={toolsOpen} onClick={()=>setToolsOpen(!toolsOpen)}>Website tools</button><button className="button-secondary" disabled={!editable} aria-expanded={toolsOpen} onClick={()=>setToolsOpen(true)}>Navigation</button></>}
      {hasPublicPage && <a className="editor-site-link" href={hostedEditor ? '#' + page.published.meta?.slug : current.href}
        target={hostedEditor ? '_blank' : undefined} rel={hostedEditor ? 'noopener' : undefined}
        aria-label={hostedEditor ? 'View public page in a new tab' : undefined}>View public page ↗</a>}
    </div></div>
    <div className="editor-topbar">
      <div className="editor-save-state">
        <span className={current.unsaved ? 'dirty-dot' : 'saved-dot'} />
        {current.unsaved ? 'Unsaved changes' : hostedEditor ? (page.version ? 'Saved to database' : 'Ready to save') : 'Saved in session'}
        <small>{hostedEditor && !page.publishedRevision ? (page.custom ? 'Private draft' : 'Original website version') : 'Published version ' + page.publishedRevision}</small>
      </div>
      <div className="editor-toolbar-actions">
      <button className="button-secondary" disabled={!editable||!page.past.length} onClick={()=>history('undo')} title="Undo (Ctrl/Cmd+Z)">Undo</button><button className="button-secondary" disabled={!editable||!page.future.length} onClick={()=>history('redo')} title="Redo (Ctrl/Cmd+Shift+Z)">Redo</button>
      <details className="editor-restore-menu" onKeyDown={event=>{if(event.key==='Escape'){event.currentTarget.removeAttribute('open');event.currentTarget.querySelector('summary')?.focus();}}}><summary>Restore</summary><div className="editor-recovery"><h3>Revert page changes</h3><button className="button-secondary" disabled={!editable||!dirty} onClick={event=>{setRevertTarget('saved');event.currentTarget.closest('details')?.removeAttribute('open');}}>Revert to saved draft</button><button className="button-secondary" disabled={!editable||page.publishedRevision===0||sameDocument(page.draft,page.published)} onClick={event=>{setRevertTarget('published');event.currentTarget.closest('details')?.removeAttribute('open');}}>Restore published version</button><p className="editor-hint">Both restore the draft only and can be undone. Ctrl/Cmd+Z undoes; Shift+Ctrl/Cmd+Z redoes.</p></div></details>
      <button className="button-secondary" disabled={!editable || !!errors.length || savedWithoutChanges} onClick={() => {
        if (hostedEditor) return void persist(false);
        savePage(pageId);
        setNotice('Draft saved in memory. Public page unchanged.');
      }}>Save draft</button>
      <button disabled={!editable||dirty||!!errors.length||(hostedEditor && (!page.version || page.publishedRevision === page.revisions.at(-1)?.id))} onClick={()=>{if (hostedEditor) return void persist(true);publishPage(pageId);setNotice('Saved revision published to the local demo. Nothing deployed or saved to a server.');}}>{hostedEditor ? 'Publish' : 'Publish (demo)'}</button>
    </div></div>
    <p className="editor-notice" role="status">{page.linked ? 'Read only. Linked media or field evidence requires source review before editing or copying.' : unapproved.length ? <>
      {unapproved.length === 1 ? 'One photo needs approval.' : unapproved.length + ' photos need approval.'} {images?.length ? <button type="button" disabled={!editable} onClick={replacePhotos}>Replace with approved photos</button> : 'No approved photos are available.'}
    </> : notice}</p>{revertTarget&&<div className="editor-revert-confirm" role="group" aria-label="Confirm draft restore"><p>Replace this draft with the {revertTarget==='saved'?'last saved':'published'} version? You can Undo this restore.</p><button disabled={!editable} onClick={()=>{if(editable){changePage(pageId,()=>page[revertTarget]);setNotice('Draft restored. Public page unchanged; Undo is available.');}setRevertTarget(null);}}>Restore draft</button><button className="button-secondary" disabled={!editable} onClick={()=>setRevertTarget(null)}>Cancel restore</button></div>}
    <div className="editor-panel-tabs" role="group" aria-label="Editor panels">{['pages','canvas','inspector'].map(tab=><button disabled={busy || state.role === 'Viewer'} key={tab} aria-pressed={panel===tab} onClick={()=>setPanel(tab)}>{tab}</button>)}</div>
    <div className="editor-layout">
      <aside className="editor-outline" aria-label="Pages and sections"><label className="editor-field">Page<select disabled={busy} value={pageId} onChange={e=>{choosePage(e.target.value);setInsert(false);}}>{pages.map(p=><option value={p.id} key={p.id}>{p.label}</option>)}</select></label>
        <PageTools hosted={hostedEditor} pageId={pageId} select={choosePage} readOnly={!editable} notice={setNotice}/>
        <div className="editor-outline-heading"><h2>Sections</h2><span>{page.draft.sections.length}</span></div><p className="editor-hint">Drag to reorder, or use Move up / down.</p>
        <ol className="section-outline">{page.draft.sections.map((section,i)=><li key={section.id} draggable={editable&&i>0} onDragStart={event=>{event.dataTransfer.setData('text/plain',section.id);event.dataTransfer.effectAllowed='move';}} onDragOver={event=>{if(editable&&i>0)event.preventDefault();}} onDrop={event=>{event.preventDefault();if(!editable)return;const from=page.draft.sections.findIndex(s=>s.id===event.dataTransfer.getData('text/plain'));move(from,i);}}><button disabled={!editable} type="button" aria-pressed={section.id===selected.id} onClick={()=>{setSelectedId(section.id);setElement(null);setInsert(false);const d=document.querySelector<HTMLIFrameElement>('iframe[title="Website preview"]')?.contentDocument;const node=d?.querySelector<HTMLElement>(`[data-section-id="${section.id}"]`);if(node&&d?.defaultView)d.defaultView.scrollTo({top:node.getBoundingClientRect().top+d.defaultView.scrollY,behavior:'instant'});}}><span className="section-grip" aria-hidden="true">{i===0?'◈':'⠿'}</span><span>{section.name}{section.hidden&&<small>Hidden on page</small>}</span></button></li>)}</ol>
        <button className="insert-toggle button-secondary" disabled={!editable||page.draft.sections.length>=24} aria-expanded={insert} onClick={()=>setInsert(!insert)}>+ Add section</button>
        {insert&&<div className="section-library"><h3>Insert after selection</h3>{(['text','photo','cta'] as const).map(kind=><button key={kind} disabled={!editable} className="button-secondary" onClick={()=>add(kind)}>{kind==='text'?'Text section':kind==='photo'?'Photo story':'Call to action'} <span aria-hidden="true">+</span></button>)}</div>}
        <p className="editor-hint">{hostedEditor ? 'Keep the welcome section first. New pages are available at their published address.' : 'Keep a welcome section first. Edit shared navigation and footer in Website settings in Website tools.'}</p>
      </aside>
      <section className="editor-stage" aria-label="Page canvas"><div className="canvas-toolbar"><div className="device-controls" role="group" aria-label="Preview size">{([[1280,'Desktop'],[768,'Tablet'],[390,'Mobile']] as const).map(([size,label])=><button key={size} disabled={!editable} aria-pressed={width===size} onClick={()=>{setWidth(size);setHeight(size===390?844:size===768?1024:900);}}>{label}</button>)}</div><button className="preview-toggle" disabled={!editable} aria-pressed={!inspect} onClick={()=>setInspect(!inspect)}>{inspect?'Preview mode':'Back to editing'}</button></div>
        <div className="device-preset-row"><label>Device preview<select aria-label="Device preview" value={devices.find(d=>d[1]===width&&d[2]===height)?.[0]||'Custom'} onChange={e=>{const device=devices.find(d=>d[0]===e.target.value);if(device){setWidth(device[1]);setHeight(device[2]);}}}>{devices.map(([label])=><option key={label}>{label}</option>)}<option>Custom</option></select></label><label>Width<input aria-label="Preview width" type="number" min={280} max={1920} value={width} onChange={e=>setWidth(Math.min(1920,Math.max(280,Number(e.target.value)||280)))}/></label><label>Height<input aria-label="Preview height" type="number" min={400} max={1400} value={height} onChange={e=>setHeight(Math.min(1400,Math.max(400,Number(e.target.value)||400)))}/></label></div>
        <div className="canvas-address"><span aria-hidden="true">◇</span> sr-c.local{current.href.slice(1)}<span>{width}px</span></div>
        <div className="canvas-alignment-toolbar" role="group" aria-label="Canvas alignment options"><label><input type="checkbox" checked={canvasOptions.snap} onChange={e=>setCanvasOptions({...canvasOptions,snap:e.target.checked})}/>Snap</label><label><input type="checkbox" checked={canvasOptions.grid} onChange={e=>setCanvasOptions({...canvasOptions,grid:e.target.checked})}/>Grid snap</label><label>Grid size<select aria-label="Snap grid size" value={canvasOptions.gridSize} onChange={e=>setCanvasOptions({...canvasOptions,gridSize:Number(e.target.value)})}>{[4,8,16,24,32].map(size=><option key={size} value={size}>{size}px</option>)}</select></label><label><input type="checkbox" checked={canvasOptions.measurements} onChange={e=>setCanvasOptions({...canvasOptions,measurements:e.target.checked})}/>Distances</label><label>Units<select aria-label="Measurement units" value={canvasOptions.unit} onChange={e=>setCanvasOptions({...canvasOptions,unit:e.target.value as 'px'|'mm'|'cm'})}><option value="px">Pixels</option><option value="mm">CSS mm</option><option value="cm">CSS cm</option></select></label></div>{canvasOptions.unit!=='px'&&<p className="canvas-unit-note">CSS units are screen-layout conversions, not a physical ruler. 96px = 25.4 CSS mm.</p>}
        <PreviewFrame width={width} height={height} inspect={inspect&&editable}><PreviewContext.Provider value={{canvasOptions,history,page:pageId,document:page.draft,breakpoint:breakpointFor(width),transform:transformElement,selected:selected.id,element:element?.id,catalog:setCatalog,inspect:inspect&&editable,select:id=>{setSelectedId(id);setElement(null);},selectElement:(section,value)=>{setSelectedId(section);setElement(value);}}}><Layout path={page.draft.meta?.slug||'/'} onReset={()=>{}} preview><RenderEditorPage id={pageId} document={page.draft}/></Layout></PreviewContext.Provider></PreviewFrame>
        <p className="canvas-caption">{inspect?'Drag to align; pink guides show matching edges and centers. Hold Alt to bypass snapping. Escape cancels.':'Preview only: navigation stays in the editor.'}</p>
      </section>
      <aside className="editor-inspector" aria-label="Section inspector"><p className="editor-eyebrow">INSPECTOR</p><h2>{selected.name}</h2><p className="editor-hint">{selected.kind==='builtin'?'Registered page component':'Reusable page section'}</p>
        {!!catalog.length&&<label className="editor-field">Elements<select disabled={!editable} value={element?.id||''} onChange={e=>setElement(catalog.find(item=>item.id===e.target.value)||null)}><option value="">Choose an element, or click it</option>{catalog.map(item=><option key={item.id} value={item.id}>{item.label||item.text.trim().slice(0,65)||item.id}</option>)}</select></label>}
        {element&&<div className="element-inspector"><h3>{element.kind==='decoration'?'Selected bubble':element.field==='title'?'Selected heading':'Selected element'}</h3><p className="editor-hint">{element.id.replaceAll('-',' ')}</p>{element.kind!=='decoration'&&<label className="editor-field">Element text<textarea readOnly={!editable} maxLength={element.field==='title'?160:1200} value={element.field?selected[element.field]||'':selected.elements?.[element.id]?.text??element.text} onChange={e=>element.field?update({[element.field]:e.target.value}):update({elements:{...selected.elements,[element.id]:{...selected.elements?.[element.id],text:e.target.value}}})}/></label>}{element.href!==undefined&&<label className="editor-field">Link destination<input readOnly={!editable} value={selected.elements?.[element.id]?.href??element.href} onChange={e=>update({elements:{...selected.elements,[element.id]:{...selected.elements?.[element.id],href:e.target.value}}})}/><small>Use #/page-address or a complete https:// link.</small></label>}<AlignmentTools key={`${pageId}-${selected.id}-${element.id}`} element={element} catalog={catalog} readOnly={!editable} arrange={arrangeElements}/><ElementInspector element={element} value={selected.elements?.[element.id]} breakpoint={breakpointFor(width)} readOnly={!editable} change={value=>update({elements:{...selected.elements,[element.id]:value}})}/><button className="button-secondary" disabled={!editable||!selected.elements?.[element.id]} onClick={()=>{const elements={...selected.elements};delete elements[element.id];update({elements});setElement(null);}}>Reset this element</button></div>}
        {selected.fields.includes('title')&&<label className="editor-field">{pageId==='home'&&selected.slot==='hero'?'Headline draft':'Heading'}<textarea name="headline" readOnly={!editable} maxLength={160} value={selected.title||''} onChange={e=>update({title:e.target.value})} /><small>{selected.title?.length||0}/160</small></label>}
        {selected.fields.includes('body')&&<label className="editor-field">Supporting text<textarea readOnly={!editable} maxLength={1200} value={selected.body||''} onChange={e=>update({body:e.target.value})}/></label>}
        {selected.kind==='cta'&&<><label className="editor-field">Button label<input readOnly={!editable} maxLength={60} value={selected.button||''} onChange={e=>update({button:e.target.value})}/></label><label className="editor-field">Button destination<select disabled={!editable} value={selected.href} onChange={e=>update({href:e.target.value})}>{destinations.map(([href,label])=><option key={href} value={href}>{label}</option>)}</select></label></>}
        {!selected.fields.length&&<div className="protected-content"><strong>Connected content</strong><p>This component keeps its approved links, source labels and data rules. You can arrange it, but cannot type over impact figures or attribution.</p></div>}
        {selected.fields.includes('image')&&<details className="editor-media"><summary>Image library</summary><p>Choose a credited image. Source captions stay attached.</p><div className="media-grid">{media.filter(asset => !images || images.includes(asset.id)).map(asset=><button key={asset.id} disabled={!editable} type="button" aria-pressed={selected.image===asset.id} aria-label={`Use ${asset.name}`} onClick={()=>{update({image:asset.id});setNotice(`${asset.name} selected; attribution preserved.`);}}><img src={`${import.meta.env.BASE_URL}images/${asset.id}.webp`} alt="" loading="lazy"/><span>{asset.name}</span></button>)}</div><p>{media.find(m=>m.id===selected.image)?.credit}</p><a href={`${import.meta.env.BASE_URL}images/credits.txt`} target="_blank" rel="noreferrer">Read photo sources ↗</a></details>}
        {<><div className="inspector-divider"/><h3>Layout</h3><label className="editor-field">Color theme<select disabled={!editable} value={selected.theme} onChange={e=>update({theme:e.target.value as SectionData['theme']})}><option value="original">Original design</option><option value="light">Light</option><option value="blue">Soft blue</option></select></label><label className="editor-field">Section spacing<select disabled={!editable} value={selected.spacing} onChange={e=>update({spacing:e.target.value as SectionData['spacing']})}><option value="original">Original spacing</option><option value="compact">Compact</option><option value="roomy">Roomy</option></select></label></>}
        <ResponsiveControls section={selected} width={width} update={update} readOnly={!editable}/><div className="inspector-divider"/><h3>Arrange</h3><div className="arrange-buttons"><button className="button-secondary" disabled={!editable||index<=1} onClick={()=>move(index,index-1)}>Move up</button><button className="button-secondary" disabled={!editable||index===0||index===page.draft.sections.length-1} onClick={()=>move(index,index+1)}>Move down</button><button className="button-secondary" disabled={!editable||index===0||page.draft.sections.length>=24} onClick={duplicate}>Duplicate</button><button className="button-secondary" disabled={!editable||index===0} onClick={()=>{update({hidden:!selected.hidden});setNotice(selected.hidden?'Section shown in draft.':'Section hidden in draft.');}}>{selected.hidden?'Show section':'Hide section'}</button><button className="button-secondary editor-remove" disabled={!editable||index===0} onClick={remove}>Remove section</button></div>
        <details className="editor-history"><summary>Version history <span>{page.revisions.length}</span></summary><p>Restoring only changes the draft. Save and publish to apply it.</p>{[...page.revisions].reverse().map(revision=><div className="revision-row" key={revision.id}><strong>Version {revision.id}{page.publishedRevision===revision.id?' · Published':''}</strong><small>{revision.actor} · {timestamp(revision.at)}</small><button className="button-secondary" disabled={!editable} onClick={()=>{changePage(pageId,()=>revision.document);setNotice('Revision restored to draft; save it before publishing. Withdrawn media stays hidden.');}}>Restore revision {revision.id} to draft</button></div>)}</details>
        {!!errors.length&&<div className="editor-validation"><h3>Before publishing</h3><ul>{errors.map(error=><li key={error}>{error}</li>)}</ul></div>}
        <p className="editor-hint editor-session-note">{hostedEditor ? 'Review the preview before publishing. Drafts use approved library photos in place of unverified images.' : 'Session-only prototype. Reload or Reset erases edits. Publishing changes this local preview, not GitHub or the live website.'}</p>
      </aside>
    </div>
    {!hostedEditor && <aside className="editor-utilities" aria-label="Website tools" hidden={!toolsOpen}><div className="editor-tools-heading"><h2>Website tools</h2><button disabled={!editable} className="button-secondary" onClick={()=>setToolsOpen(false)}>Close tools</button></div><SiteSettingsPanel readOnly={!editable}/><BackupTools readOnly={!editable} notice={setNotice}/><AutomationPanel readOnly={!editable} snapshot={()=>({...automationSnapshot(),visibleElements:Array.from(document.querySelector<HTMLIFrameElement>('iframe[title="Website preview"]')?.contentDocument?.querySelectorAll<HTMLElement>('[data-edit-id]')||[]).map(el=>({pageId,sectionId:el.closest('[data-section-id]')?.getAttribute('data-section-id'),elementId:el.dataset.editId,text:el.textContent,href:el.getAttribute('href')}))})} apply={applyAutomation}/></aside>}
  </div>;
}
