// Exercise recovery contracts and beginner controls against the actual source modules.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url), { build } = require('esbuild'), { JSDOM } = require('jsdom');
const temporary = mkdtempSync(join(tmpdir(), 'src-editor-recovery-'));
try {
 const outfile = join(temporary, 'recovery.mjs');
 await build({ stdin:{contents:"export * from './src/editor/actions'; export * from './src/demo/state';",resolveDir:resolve('prototype'),loader:'ts'},outfile,bundle:true,platform:'node',format:'esm',logLevel:'silent' });
 const api = await import(pathToFileURL(outfile).href), state=()=>api.getDemoState(), page=id=>state().editor[id], clone=value=>structuredClone(value);
 const initialSite=clone(state().site.published);
 // Reverting to a version saved before picture overrides existed must remove every override.
 const pictures = { 'header-logo': 'upload-' + 'a'.repeat(32), 'work-education': 'shoreline' };
 api.changeSite({ pictures });
 assert.ok(api.saveSite());
 assert.deepEqual(state().site.published, initialSite);
 api.revertSiteDraft('published');
 assert.deepEqual(state().site.draft, initialSite);
 api.travelSite('undo');
 assert.deepEqual(state().site.draft.pictures, pictures);
 api.resetDemoState();
 api.changeSite({brand:'Changed name'}); api.changeSite({navigation:[...state().site.draft.navigation,{label:'Contact',href:'#/contact'}]});
 assert.equal(state().site.past.length,2); api.travelSite('undo'); assert.equal(state().site.draft.navigation.length,initialSite.navigation.length); assert.equal(state().site.draft.brand,'Changed name');
 api.travelSite('redo'); assert.equal(state().site.draft.navigation.length,initialSite.navigation.length+1); assert.deepEqual(state().site.published,initialSite);
 api.saveSite(); api.changeSite({tagline:'Unsaved wording'}); api.revertSiteDraft('saved'); assert.notEqual(state().site.draft.tagline,'Unsaved wording'); api.travelSite('undo'); assert.equal(state().site.draft.tagline,'Unsaved wording');
 api.revertSiteDraft('published'); assert.deepEqual(state().site.draft,initialSite); api.travelSite('undo'); assert.equal(state().site.draft.tagline,'Unsaved wording');
 const backup=api.exportDrafts(); backup.site.brand='Imported name'; const previous=clone(state().site.draft); assert.equal(api.importDrafts(backup).ok,true); api.travelSite('undo'); assert.deepEqual(state().site.draft,previous); api.travelSite('redo'); assert.equal(state().site.draft.brand,'Imported name');
 console.log('PASS website settings undo/redo, saved/public revert, import undo and public draft separation.');
 api.resetDemoState();
 const id=api.createPage('Recovery story','/recovery-story'); assert.ok(id); const originalTitle=page(id).draft.sections[0].title;
 api.changePage(id,d=>({...d,sections:d.sections.map((s,i)=>i?s:{...s,title:'Edited story'})})); api.revertPageDraft(id,'saved'); assert.equal(page(id).draft.sections[0].title,originalTitle); api.travelPage(id,'undo'); assert.equal(page(id).draft.sections[0].title,'Edited story');
 api.savePage(id); api.publishPage(id); assert.equal(api.deletePage(id),false); api.changePage(id,d=>({...d,meta:{...d.meta,archived:true}})); api.savePage(id); api.publishPage(id);
 const revisionCount=page(id).revisions.length; assert.equal(api.deletePage(id),true); assert.equal(page(id),undefined); assert.equal(state().site.deletedPages.length,1);
 const collision=api.createPage('New owner','/recovery-story'); assert.ok(collision); const beforeFailure=state(); assert.equal(api.restoreDeletedPage(id),false); assert.equal(state(),beforeFailure);
 assert.equal(api.restoreDeletedPage(id,'/recovered-story'),true); assert.equal(page(id).draft.meta.archived,false); assert.equal(page(id).publishedRevision,0); assert.equal(page(id).revisions.length,revisionCount); assert.equal(page(id).draft.sections[0].title,'Edited story'); assert.equal(state().site.deletedPages.length,0); api.publishPage(id); assert.equal(page(id).publishedRevision,0,'Restored archived content must be saved before publishing its new draft.');
 assert.equal(api.deletePage(id),true); assert.equal(api.restoreDeletedPage(id),true); assert.equal(api.deletePage(id),true); assert.equal(api.permanentlyDeletePage(id),true); assert.equal(api.restoreDeletedPage(id),false);
 assert.equal(api.deletePage('home'),false); assert.equal(api.permanentlyDeletePage('missing'),false);
 console.log('PASS recoverable deletion, published-page guard, alternate restore address, preserved history, repeated restore/delete and explicit permanent deletion.');
 api.resetDemoState(); const draft=api.createPage('Navigation draft','/navigation-draft');
 api.changeSite({navigation:[...state().site.draft.navigation,{label:'New page',href:'#/navigation-draft'}]}); assert.equal(api.saveSite(),true); assert.equal(api.publishSite(),false); assert.equal(api.siteDestinationErrors(state().site.saved).length,1);
 api.savePage(draft);api.publishPage(draft);assert.equal(api.publishSite(),true);
 api.changePage(draft,d=>({...d,meta:{...d.meta,archived:true}}));api.savePage(draft);api.publishPage(draft);assert.equal(api.siteDestinationErrors(state().site.draft).length,1);
 api.changeSite({navigation:initialSite.navigation,actionHref:'#/no-such-page'});api.saveSite();assert.equal(api.publishSite(),false);
 console.log('PASS navigation may be saved as draft but cannot publish missing, unpublished or archived destinations.');
 const saved=api.exportDrafts(); assert.equal(api.deletePage(draft),true); assert.equal(api.importDrafts(saved).ok,true); assert.equal(state().site.deletedPages.length,0); assert.equal(page(draft).publishedRevision,0);
 api.deletePage(draft);api.updateDemo(s=>({...s,role:'Viewer'}));const viewer=state();api.changeSite({brand:'Forbidden'});api.travelSite('undo');api.revertSiteDraft('published');api.revertPageDraft('home','saved');assert.equal(api.restoreDeletedPage(draft),false);assert.equal(api.permanentlyDeletePage(draft),false);assert.equal(api.createPage('Denied','/denied'),null);assert.equal(api.saveSite(),false);assert.equal(api.publishSite(),false);assert.equal(state(),viewer);
 api.resetDemoState();assert.equal(state().site.deletedPages.length,0);assert.equal(state().site.past.length,0);assert.equal(state().site.future.length,0);
 const availablePages = 40 - Object.keys(state().editor).length;
 for(let i=0;i<availablePages;i++)assert.ok(api.createPage(`Page ${i}`,`/capacity-${i}`));assert.equal(api.createPage('Excess','/excess'),null);
 console.log('PASS import clears matching trash, Viewer guards preserve state, reset clears recovery and active page capacity is bounded.');
 const output = await build({stdin:{contents:`import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {PageTools} from './src/editor/BuilderTools';import {SiteSettingsPanel} from './src/editor/SiteSettingsPanel';import * as api from './src/editor/actions';import * as store from './src/demo/state';window.api={...api,...store};function Test(){const [id,select]=useState('home');return <><PageTools pageId={id} select={select} readOnly={false} notice={message=>document.getElementById('notice').textContent=message}/><SiteSettingsPanel readOnly={false}/></>};createRoot(document.getElementById('root')).render(<Test/>);`,resolveDir:resolve('prototype'),loader:'tsx'},bundle:true,write:false,format:'iife',logLevel:'silent'});
 const dom=new JSDOM('<div id="root"></div><p id="notice"></p>',{runScripts:'outside-only',pretendToBeVisual:true,url:'http://localhost'}),w=dom.window,d=w.document;w.structuredClone=value=>w.JSON.parse(w.JSON.stringify(value));w.eval(output.outputFiles[0].text);
 const settle=()=>new Promise(r=>setTimeout(r,35)),button=name=>[...d.querySelectorAll('button')].find(n=>n.textContent.trim()===name),field=name=>[...d.querySelectorAll('input,select')].find(n=>[...n.labels||[]].some(l=>l.textContent.startsWith(name)));
 const click=async node=>{assert.ok(node);assert.equal(node.disabled,false);node.click();await settle();};
 await settle();
 assert.ok(d.querySelector('.site-settings-panel').open);assert.ok([...d.querySelectorAll('details')].find(n=>n.firstElementChild.textContent==='Main navigation').open);
 field('Also add to navigation draft').click();await click(button('Create page'));let uiId=Object.keys(w.api.getDemoState().editor).find(key=>key.startsWith('page-'));assert.ok(uiId);assert.ok(w.api.getDemoState().site.draft.navigation.some(link=>link.href==='#/our-community'));assert.match(d.querySelector('.editor-validation').textContent,/unpublished/);
 await click(button('Delete page'));await click(button('Confirm delete page'));assert.equal(w.api.getDemoState().editor[uiId],undefined);await click(button('Restore deleted page'));assert.ok(w.api.getDemoState().editor[uiId]);assert.equal(w.api.getDemoState().editor[uiId].publishedRevision,0);
 await click(button('Undo website settings'));assert.equal(w.api.getDemoState().site.draft.navigation.length,initialSite.navigation.length);await click(button('Redo website settings'));assert.equal(w.api.getDemoState().site.draft.navigation.length,initialSite.navigation.length+1);
 dom.window.close();console.log('PASS actual PageTools and navigation UI handlers: create with menu link, delete, restore, undo and redo.');
 await checkSharedDraftWarning();
 console.log('LIMIT: source and simulated DOM checks; responsive rendering and pointer/keyboard behavior require browser review.');
} finally {rmSync(temporary,{recursive:true,force:true});}


/** A staff screen can contain more than one independent dirty form. */
async function checkSharedDraftWarning() {
  const contents = `
    import React from 'react';
    import { createRoot } from 'react-dom/client';
    import { flushSync } from 'react-dom';
    import { useDraftWarning, confirmDraftSignOut } from './src/editor/useDraftWarning';
    function Forms({ first, second }) {
      useDraftWarning(first, 'Discard first form?');
      useDraftWarning(second, 'Discard second form?');
      return <a href="#/admin/home">Home</a>;
    }
    const root = createRoot(document.getElementById('root'));
    window.renderForms = (first, second) => flushSync(() => root.render(<Forms first={first} second={second}/>));
    window.signOut = confirmDraftSignOut;`;
  const result = await build({
    stdin: { contents, resolveDir: resolve('prototype'), loader: 'tsx' },
    bundle: true, write: false, format: 'iife', logLevel: 'silent',
  });
  const { window } = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/#/admin/settings', runScripts: 'outside-only',
  });
  try {
    const prompts = [];
    window.confirm = message => { prompts.push(message); return false; };
    window.eval(result.outputFiles[0].text);
    window.renderForms(true, true);
    window.document.querySelector('a').click();
    assert.equal(prompts.length, 1);
    assert.match(prompts[0], /all unsaved changes/);
    assert.equal(window.signOut(), false);
    assert.equal(prompts.length, 2);

    window.renderForms(false, true);
    window.document.querySelector('a').click();
    assert.deepEqual(prompts.slice(2), ['Discard second form?']);
    window.renderForms(false, false);
    assert.equal(window.signOut(), true);
    assert.equal(prompts.length, 3);
    console.log('PASS one prompt for multiple unsaved forms, independent cleanup and clean sign-out.');
  } finally {
    window.close();
  }
}
