// public/sw.js
const CACHE_NAME = 'sgk-static-v1';
const CORE_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/logo.webp',
  '/logo.png',
  '/logo-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Only cache same-origin assets (skip Nominatim, Google Translate, etc.)
  if (url.origin !== self.location.origin) return;

  // 1. Page navigations: Network-first, fall back to cached SPA shell offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // 2. Static JS/CSS chunks, search-index.json & icons: Stale-While-Revalidate
  const isCacheableAsset =
    url.pathname.startsWith('/assets/') ||
    url.pathname === '/search-index.json' ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.webmanifest');

  if (isCacheableAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          const networkFetch = fetch(request)
            .then((res) => {
              if (res && res.status === 200) {
                cache.put(request, res.clone());
              }
              return res;
            })
            .catch(() => cached);

          return cached || networkFetch;
        })
      )
    );
  }
});