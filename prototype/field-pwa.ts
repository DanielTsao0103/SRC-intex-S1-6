import type { Plugin } from 'vite';

/** Precache only the field entry's dependency graph, never public photos/editor/API data. */
export function fieldPwa(): Plugin {
  return {
    name: 'field-offline-shell',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const entry = Object.values(bundle).find(item => item.type === 'chunk' && item.isEntry && item.facadeModuleId?.endsWith('/field/index.html'));
      if (!entry || entry.type !== 'chunk') throw new Error('Missing lightweight field entry');
      const files = new Set(['field/index.html', 'field/manifest.webmanifest', 'field/icon.svg']);
      const visit = (name: string) => {
        if (files.has(name)) return;
        files.add(name);
        const chunk = bundle[name];
        if (chunk?.type !== 'chunk') return;
        chunk.imports.forEach(visit);
        const metadata = (chunk as typeof chunk & { viteMetadata?: { importedCss: Set<string>; importedAssets?: Set<string> } }).viteMetadata;
        metadata?.importedCss.forEach(file => files.add(file));
        metadata?.importedAssets?.forEach(file => files.add(file));
      };
      visit(entry.fileName);
      const precache = [...files].sort().map(file => '../' + file);
      // Entry filenames are content-hashed; include dependency filenames for CSS/shared changes.
      const version = [...files].sort().join('|');
      this.emitFile({ type: 'asset', fileName: 'field/sw.js', source: `
const CACHE = 'src-field-shell-v2-' + ${JSON.stringify(version)};
const URLS = ${JSON.stringify(precache)}.map(path => new URL(path, self.registration.scope).href);
const HOME = new URL('index.html', self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(URLS)));
});
// Do not force an update into open work. A waiting worker activates after old tabs close.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('src-field-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isHome = event.request.mode === 'navigate' && (url.pathname === new URL(self.registration.scope).pathname || url.href.split(/[?#]/)[0] === HOME);
  if (!isHome && !URLS.includes(url.href)) return;
  // Only allowlisted static shell URLs reach here. Preview servers may vary by Origin;
  // the immutable public shell has the same content for module and precache requests.
  event.respondWith(caches.open(CACHE).then(cache => cache.match(isHome ? HOME : event.request, { ignoreVary: true })).then(response => response || fetch(event.request)));
});
` });
    },
  };
}
