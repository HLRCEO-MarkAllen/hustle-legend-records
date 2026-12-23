const CACHE = 'hlr-app-v4';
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
  '/manifest.webmanifest'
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

  // Keep album previews out of the installed app cache. Audio may make
  // Range requests; replying with a cached full file or cached 404 can break playback.
  if (url.pathname.startsWith('/assets/hlr-lyric-home/') && url.pathname.endsWith('.mp3')) return;

  if (request.mode === 'navigate') {
    const home = url.pathname === '/' || url.pathname === '/index.html';
    event.respondWith(
      home ? fetch(request, {cache: 'reload'})
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/app/'))) :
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
