import type { Plugin } from 'vite';
import {build} from 'esbuild';
import { releasePage } from '../deploy/beanstalk/release-page.mjs';

/** Keep each field entry independent of the instance that answers the next request. */
export function fieldPwa(): Plugin {
  return {
    name: 'field-offline-shell',
    apply: 'build',
    enforce: 'post',
    async generateBundle(_options, bundle) {
      const page = bundle['field/index.html'];
      if (page?.type !== 'asset' || typeof page.source !== 'string') throw Error('Missing field HTML');

      // Vite resolves the second entry from its parent. Normalize only the two
      // generated tags before using the same single-chunk checks as the website.
      const template = page.source.replaceAll('../field/assets/', './assets/');
      const html = releasePage(template, file => {
        const asset = bundle['field/assets/' + file];
        if (asset?.type === 'chunk') return asset.code;
        if (asset?.type === 'asset' && typeof asset.source === 'string') return asset.source;
        throw Error('Missing field dependency ' + file);
      });
      // Keep the original hashed JS and CSS for tabs that fetched old HTML during rotation.
      page.source = html;
      const fonts = Object.keys(bundle).filter(file => file.startsWith('field/assets/') && file.endsWith('.woff2'));
      const precache = ['field/manifest.webmanifest', 'field/icon.svg', 'field/icon-192.png', 'field/icon-512.png', ...fonts].sort().map(file => '../' + file);
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(html));
      const integrity = 'sha256-' + btoa(String.fromCharCode(...new Uint8Array(digest)));
      const runner=await build({entryPoints:['src/field/complete/queue.ts'],bundle:true,platform:'browser',format:'iife',globalName:'FieldDelivery',write:false,minify:true,target:'es2022',logLevel:'silent'});
      this.emitFile({ type: 'asset', fileName: 'field/sw.js', source: `
${runner.outputFiles[0].text}
self.addEventListener('sync',event=>{if(event.tag==='src-field-delivery-v2')event.waitUntil(FieldDelivery.runQueue(true));});
const INTEGRITY = ${JSON.stringify(integrity)};
const CACHE = 'src-field-shell-v3-' + INTEGRITY;
const ASSETS = ${JSON.stringify(precache)}.map(path => new URL(path, self.registration.scope).href);
const HOME = new URL('index.html', self.registration.scope).href;

// A rolling update can route this request to an older instance. Keep the
// active worker and its cache until the matching document is available.
async function install() {
  let page;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      page = await fetch(HOME, { cache: 'reload', integrity: INTEGRITY });
      if (!page.ok) throw Error('Field entry unavailable');
      break;
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise(resolve => setTimeout(resolve, 300 * attempt));
    }
  }
  const cache = await caches.open(CACHE);
  await cache.addAll(ASSETS);
  await cache.put(HOME, page);
  // Install the complete verified shell even when a legacy tab stays open.
  await self.skipWaiting();
}
self.addEventListener('install', event => event.waitUntil(install()));
// Claim future navigations without navigating any open tab or touching IndexedDB.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('src-field-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isHome = event.request.mode === 'navigate' && (url.pathname === new URL(self.registration.scope).pathname || url.href.split(/[?#]/)[0] === HOME);
  if (!isHome && !ASSETS.includes(url.href)) return;
  // The shell is public and can be served with different content encodings.
  event.respondWith(caches.open(CACHE).then(cache => cache.match(isHome ? HOME : event.request, { ignoreVary: true })).then(response => response || fetch(event.request)));
});
` });
    },
  };
}
