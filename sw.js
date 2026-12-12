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
  // Leave media and byte-range requests to the browser.
  if (request.headers.has('Range') || ['audio', 'video'].includes(request.destination) || url.pathname.startsWith('/radio-media/')) return;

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
    if (response.status === 200 && response.type === 'basic') {
      try {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      } catch (error) {
        // A cache failure must not prevent delivery of the network response.
      }
    }
    return response;
  });
  event.waitUntil(refresh.then(() => undefined, () => undefined));
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(request);
    return cached || refresh;
  }).catch(() => refresh));
});
