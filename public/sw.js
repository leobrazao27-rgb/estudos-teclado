// Service worker: deixa o app funcionando offline.
// Páginas: tenta a rede primeiro (pega atualizações); arquivos: usa o cache e atualiza em segundo plano.
const CACHE = 'estudos-teclado-v1'
const BASE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png']

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).catch(() => {}))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => {
          const c = r.clone()
          caches.open(CACHE).then((ca) => ca.put('./index.html', c))
          return r
        })
        .catch(() => caches.match('./index.html')),
    )
    return
  }
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((r) => {
          if (r.ok) {
            const c = r.clone()
            caches.open(CACHE).then((ca) => ca.put(req, c))
          }
          return r
        })
        .catch(() => hit)
      return hit || net
    }),
  )
})
