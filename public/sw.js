const CACHE_NAME = 'atlas-app-v1'
const APP_SHELL = self.registration.scope

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME)
    const response = await fetch(APP_SHELL)
    if (!response.ok) throw new Error(`Failed to cache Atlas app shell: ${response.status}`)

    await cache.put(APP_SHELL, response.clone())
    const html = await response.text()
    const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)]
      .map(([, path]) => new URL(path, APP_SHELL).href)
    await cache.addAll([
      ...assets,
      new URL('manifest.webmanifest', APP_SHELL).href,
      new URL('atlas-icon.svg', APP_SHELL).href,
      new URL('app-icon-192.png', APP_SHELL).href,
      new URL('app-icon-512.png', APP_SHELL).href,
      new URL('apple-touch-icon.png', APP_SHELL).href,
    ])
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys()
    await Promise.all(cacheNames
      .filter((name) => name.startsWith('atlas-app-') && name !== CACHE_NAME)
      .map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(async (response) => {
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME)
        await cache.put(APP_SHELL, response.clone())
      }
      return response
    }).catch(async () => (await caches.match(APP_SHELL)) ?? Response.error()))
    return
  }

  event.respondWith(caches.match(request).then((cached) => cached ?? fetch(request).then(async (response) => {
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME)
      await cache.put(request, response.clone())
    }
    return response
  })))
})
