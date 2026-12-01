// Focused hook/validation tests. This compiles only an in-memory harness, not app/dist.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { build } = createRequire(resolve('prototype/package.json'))('esbuild');
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const harness = `
import React,{useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {useCanvasTransform} from './src/editor/CanvasTransform';
import * as layout from './src/editor/elementLayout';
import {initialEditor,validatePage} from './src/editor/model';
const root=createRoot(document.getElementById('root'));
const original={schema:1,template:'generic',sections:[{id:'hero',slot:'hero',elements:{'field-title':{layout:{desktop:{x:5,y:7}}}}}]};
window.testLayout=layout;window.testModel={initialEditor,validatePage};window.commits=[];
function Harness({options}) {
 const nodes=useRef(new Map());
 const doc=options.document||original;
 const editing={page:'sample',selected:'hero',element:'field-title',inspect:true,breakpoint:'desktop',document:doc,select:()=>{},selectElement:()=>{},transform:(...args)=>window.commits.push(args),...options};
 const controls=useCanvasTransform(editing,nodes.current);
 window.consumeCanvasClick=controls.consumeClick;
 return <>{!doc.sections[0].hidden&&<div ref={node=>node?nodes.current.set('hero',node):nodes.current.delete('hero')}><span id="target" data-edit-id="field-title" data-edit-field="title" style={{fontSize:'32px',display:'block',width:'200px',height:'80px'}} onPointerDown={event=>controls.begin(event,'hero',event.currentTarget,'move')}>A heading</span></div>}{controls.overlay}</>;
}
window.mount=(options={})=>root.render(<Harness options={options}/>);
window.hideDoc=()=>({...original,sections:[{...original.sections[0],hidden:true}]});
window.changedDoc=()=>({...original,sections:[{...original.sections[0],title:'Changed elsewhere'}]});
window.unmount=()=>root.unmount();
`;
const output = await build({ stdin: { contents: harness, resolveDir: resolve('prototype'), loader: 'tsx' }, write: false, bundle: true, platform: 'browser', format: 'iife', logLevel: 'silent', define: { 'process.env.NODE_ENV': '"test"' } });
const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, d = w.document;
Object.defineProperties(w.HTMLElement.prototype, {
  offsetWidth: { configurable: true, get() { return parseFloat(this.style.width) || 200; } },
  offsetHeight: { configurable: true, get() { return parseFloat(this.style.height) || 80; } },
});
w.HTMLElement.prototype.getBoundingClientRect = function () { return { left: 10 + (parseFloat(this.style.getPropertyValue('--element-x')) || 0), top: 20 + (parseFloat(this.style.getPropertyValue('--element-y')) || 0), width: this.offsetWidth, height: this.offsetHeight }; };
w.HTMLElement.prototype.setPointerCapture = function (id) { this.captureId = id; };
w.HTMLElement.prototype.hasPointerCapture = function (id) { return this.captureId === id; };
w.HTMLElement.prototype.releasePointerCapture = function () { this.captureId = undefined; };
w.eval(output.outputFiles[0].text);
const wait = () => new Promise(resolve => setTimeout(resolve, 20));
const failures = [];
async function check(name, run) { try { await run(); console.log(`PASS ${name}`); } catch (error) { failures.push(`${name}: ${error.message}`); console.error(`FAIL ${name}: ${error.message}`); } }
function pointer(target, type, x, y, pointerId = 1) {
  const event = new w.MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y });
  Object.defineProperty(event, 'pointerId', { value: pointerId }); target.dispatchEvent(event);
}
async function mount(options = {}) { w.mount({ inspect: false }); await wait(); w.commits.length = 0; w.mount(options); await wait(); }
const target = () => d.getElementById('target');
const handle = label => d.querySelector(`[aria-label="${label}"]`);
async function begin() { pointer(target(), 'pointerdown', 100, 100); await wait(); pointer(w, 'pointermove', 125, 140); await wait(); }

try {
  await check('layout inheritance preserves both axes and rejects invalid property/value payloads', async () => {
    const api = w.testLayout;
    const inherited = api.effectiveLayout({ desktop: { x: 10, y: 20, width: 150 }, tablet: { x: 30 }, mobile: { width: 100 } }, 'mobile');
    assert.equal(inherited.x, 30); assert.equal(inherited.y, 20); assert.equal(inherited.width, 100);
    for (const invalid of [null, [], { mobile: { width: 0 } }, { desktop: { x: Infinity } }, { mobile: { opacity: 2 } }, { watch: {} }, { desktop: { html: 'bad' } }, { desktop: { constructor: 2 } }]) assert.equal(api.validElementLayouts(invalid), false);
    const page = w.testModel.initialEditor().home.draft;
    page.sections[0].elements = w.JSON.parse('{"field-title":{"layout":{"mobile":{"width":320,"fontSize":38,"x":12,"y":8}}}}');
    assert.equal(w.testModel.validatePage(page).length, 0);
    page.sections[0].elements['field-title'].layout.mobile.width = NaN;
    assert.ok(w.testModel.validatePage(page).length > 0);
    const css = api.elementRules('.sample', { desktop: { x: 10, y: 20 }, mobile: { x: 30 } });
    assert.ok(css.includes('--element-y:20px')); assert.ok(css.includes('@media(max-width:600px)'));
    assert.ok(!css.includes('transform:'), 'Do not replace animation transform');
  });
  await check('layer declarations preserve existing absolute positioning and use integer z-index', async () => {
    assert.equal(w.testLayout.elementDeclarations({ layer: 3 }).position, undefined);
    assert.equal(w.testLayout.validElementLayouts({ desktop: { layer: 1.5 } }), false);
  });
  await check('pointer movement is transient and pointer-up commits one bounded change', async () => {
    await mount(); const before = target().getAttribute('style'); await begin();
    assert.equal(w.commits.length, 0); assert.equal(target().style.getPropertyValue('--element-x'), '30px');
    pointer(w, 'pointerup', 125, 140); await wait();
    assert.equal(w.commits.length, 1); assert.equal(w.commits[0][0], 'hero'); assert.equal(w.commits[0][1], 'field-title');
    assert.equal(w.commits[0][2].x, 30); assert.equal(w.commits[0][2].y, 47); assert.equal(target().getAttribute('style'), before);
    assert.equal(w.consumeCanvasClick(), true); assert.equal(w.consumeCanvasClick(), false);
    pointer(w, 'pointerup', 125, 140); assert.equal(w.commits.length, 1);
  });
  await check('no-motion clicks create no history entries', async () => {
    await mount(); pointer(target(), 'pointerdown', 100, 100); pointer(w, 'pointermove', 101, 100); pointer(w, 'pointerup', 101, 100); await wait(); assert.equal(w.commits.length, 0); assert.equal(w.consumeCanvasClick(), false);
  });
  await check('a different pointer cannot finish or cancel the active gesture', async () => {
    await mount(); await begin(); pointer(w, 'pointerup', 125, 140, 2); await wait(); assert.equal(w.commits.length, 0);
    pointer(w, 'pointercancel', 125, 140, 2); pointer(w, 'pointermove', 130, 145); pointer(w, 'pointerup', 130, 145); await wait();
    assert.equal(w.commits.length, 1); assert.equal(w.commits[0][2].x, 35);
  });
  for (const event of ['escape', 'pointercancel', 'blur', 'resize']) await check(`${event} cancels transient style without a commit`, async () => {
    await mount(); const before = target().getAttribute('style'); await begin();
    if (event === 'escape') w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    else if (event === 'pointercancel') pointer(w, event, 125, 140);
    else w.dispatchEvent(new w.Event(event));
    pointer(w, 'pointerup', 125, 140); await wait(); assert.equal(w.commits.length, 0); assert.equal(target().getAttribute('style'), before);
  });
  for (const [name, options] of [['preview mode', { inspect: false }], ['breakpoint switch', { breakpoint: 'mobile' }]]) await check(`${name} cancels an in-flight gesture`, async () => {
    await mount(); const before = target().getAttribute('style'); await begin(); w.mount(options); await wait(); pointer(w, 'pointerup', 125, 140); await wait();
    assert.equal(w.commits.length, 0); assert.equal(target().getAttribute('style'), before);
  });
  await check('concurrent document change cancels gesture before stale content can commit', async () => {
    await mount(); await begin(); w.mount({ document: w.changedDoc() }); await wait(); pointer(w, 'pointerup', 125, 140); await wait(); assert.equal(w.commits.length, 0);
  });
  await check('hidden selected content removes its overlay and cancels the gesture', async () => {
    await mount(); await begin(); w.mount({ document: w.hideDoc() }); await wait();
    assert.ok(target() === null, 'Hidden content is removed'); assert.ok(d.querySelector('.canvas-transform') === null, 'Hidden content has no overlay');
    pointer(w, 'pointerup', 125, 140); await wait(); assert.equal(w.commits.length, 0);
  });
  await check('resize and keyboard nudge commit geometry with the original document reference', async () => {
    await mount(); pointer(handle('Resize selected element se'), 'pointerdown', 100, 100); pointer(w, 'pointermove', 150, 120); pointer(w, 'pointerup', 150, 120); await wait();
    assert.equal(w.commits.length, 1); assert.equal(w.commits[0][2].width, 250); assert.equal(w.commits[0][2].height, 100); assert.equal(w.commits[0][2].fontSize, 40); assert.ok(w.commits[0][3].sections);
    handle('Move selected element').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true })); await wait(); assert.equal(w.commits[1][2].x, 15);
  });
  await check('unmount restores the target and removes active window listeners', async () => {
    await mount(); const node = target(), before = node.getAttribute('style'); await begin(); w.unmount(); await wait(); pointer(w, 'pointerup', 125, 140);
    assert.equal(w.commits.length, 0); assert.equal(node.getAttribute('style'), before);
  });
} finally { w.close(); }
console.log('LIMIT: deterministic simulated geometry/pointer events test lifecycle and data contracts; real iframe zoom, touch capture, rotated bounds and visual proportions require browser checks.');
assert.equal(failures.length, 0, failures.join('\n'));
