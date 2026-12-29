// A service worker: a small helper that lets the diary open with no internet.
// It keeps only the app's own files. Your entries are never stored here.
const CACHE = 'diary-app-1'

const FONTS = [
  'kalam-latin-400',
  'kalam-latin-700',
  'kalam-devanagari-400',
  'kalam-devanagari-700',
  'mukta-latin-400',
  'mukta-latin-600',
  'mukta-devanagari-400',
  'mukta-devanagari-600',
  'rozha-one-latin-400',
  'rozha-one-devanagari-400',
]

// The names of the built files change with every version, so we read them from the page itself.
async function saveApp() {
  const cache = await caches.open(CACHE)
  const html = await (await fetch('/', { cache: 'no-store' })).text()
  const built = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1])
  await cache.addAll([
    '/',
    '/manifest.webmanifest',
    '/icon-192.png',
    '/icon-512.png',
    ...FONTS.map((name) => `/fonts/${name}.woff2`),
    ...built,
  ])
}

self.addEventListener('install', (event) => {
  event.waitUntil(saveApp().then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

// Use the internet when it is there, so you always get the newest version. Otherwise use the saved copy.
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone()
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)))
        }
        return response
      })
      .catch(async () => {
        const saved = await caches.match(request, { ignoreSearch: true })
        if (saved) return saved
        return request.mode === 'navigate' ? caches.match('/') : Response.error()
      }),
  )
})
