/* Monetag (2026-12-24): push-notification ads. This block must stay at
   the top of the root /sw.js so Monetag verification finds it. Wrapped
   in try/catch so a Monetag outage can never break the PWA below. */
self.options = {
    "domain": "3nbf4.com",
    "zoneId": 12558142
}
self.lary = ""
try {
  importScripts('https://3nbf4.com/act/files/service-worker.min.js?r=sw')
} catch (e) { /* Monetag unreachable: PWA keeps working */ }

/* DARK WORLD service worker (2026-12-24): PWA install + offline shell.
   Network-first for pages (fresh content/ads), cache-first for static
   assets. Cross-origin (ads, YouTube, APIs) is never cached. */
const CACHE = 'darkworld-v2'
const SHELL = ['/', '/logo.jpg', '/icon-192.png', '/icon-512.png', '/manifest.webmanifest']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put('/', copy))
          return res
        })
        .catch(() => caches.match('/')),
    )
    return
  }
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok && /\.(js|css|png|jpg|svg|woff2?)$/.test(url.pathname)) {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put(e.request, copy))
      }
      return res
    })),
  )
})
