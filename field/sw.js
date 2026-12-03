
const CACHE = 'src-field-shell-v2-' + "field/assets/figtree-regular-Db5c5Xdg.woff2|field/assets/figtree-semibold-CPSoL1uy.woff2|field/assets/index-D70QzH79.css|field/assets/index-w6ZMYpBk.js|field/icon.svg|field/index.html|field/manifest.webmanifest";
const URLS = ["../field/assets/figtree-regular-Db5c5Xdg.woff2","../field/assets/figtree-semibold-CPSoL1uy.woff2","../field/assets/index-D70QzH79.css","../field/assets/index-w6ZMYpBk.js","../field/icon.svg","../field/index.html","../field/manifest.webmanifest"].map(path => new URL(path, self.registration.scope).href);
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
