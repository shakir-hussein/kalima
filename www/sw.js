// Offline cache for the installable web version (PWA)
const C = 'kalima-shell-v9';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'developer.jpg', 'bytecore.svg', 'bytecore-light.svg',
  'data/manifest.json', 'data/general.json', 'data/tech.json', 'data/conv.json', 'data/grammar.json', 'data/phrasal.json', 'data/business.json', 'data/american.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // network first for data (so updates arrive), cache first for the shell
  if (url.pathname.includes('/data/')) {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
