const prefix = 'acroproject-editor-';
const version = prefix + '03d627cef0494f88';
const assets = ["index.html", "app.webmanifest", "ayuda.html", "icon-192.png", "icon-512.png", "maskable.png"];
const root = self.registration.scope;
const urls = new Set(assets.map(path => new URL(path, root).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll([...urls].map(url => new Request(url, {cache:'reload'})))));
});
// Wait for existing windows to close before switching the editor version.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = '';
  const key = url.href === root ? root + 'index.html' : url.href;
  if (!urls.has(key)) return;
  event.respondWith(caches.open(version).then(async cache => (await cache.match(key)) || fetch(req)));
});
