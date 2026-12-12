const CACHE = 'hlr-app-v3';
const APP_SHELL = [
  '/app/',
  '/radio/',
  '/tracks/',
  '/start/',
  '/press/',
  '/merch/',
  '/licensing/',
  '/legend-lab/',
  '/styles.css',
  '/site.js',
  '/radio/station.js',
  '/radio/catalog.json',
  '/radio/config.json',
  '/app/app.js',
  '/HLR%20Logo.png',
  '/hlr-app.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/app/')))
    );
    return;
  }

  // Serve cached assets immediately, but revalidate on each request.
  const refresh = fetch(request, { cache: 'no-cache' }).then(async (response) => {
    if (response.ok && response.type === 'basic') {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  });
  event.waitUntil(refresh.then(() => undefined, () => undefined));
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(request);
    return cached || refresh;
  }));
});
