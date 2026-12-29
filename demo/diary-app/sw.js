// Lets the diary open with no internet. Holds only the app's own files, never your entries.
const C = 'diary-v2';
const FILES = ['./', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  ...['kalam-latin-400','kalam-latin-700','kalam-devanagari-400','kalam-devanagari-700','mukta-latin-400','mukta-latin-600','mukta-devanagari-400','mukta-devanagari-600','rozha-one-latin-400','rozha-one-devanagari-400'].map(f => 'fonts/' + f + '.woff2')];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x.startsWith('diary-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
