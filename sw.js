const CACHE_NAME = 'umroh-pocket-v1.3.1';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './js/app.js',
  './js/store.js',
  './js/haptics.js',
  './js/ui.js',
  './js/data/prayers.js',
  './js/data/checklist.js',
  './js/data/phrases.js',
  './js/views/home.js',
  './js/views/counter.js',
  './js/views/prayers.js',
  './js/views/places.js',
  './js/views/guide.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            return caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(req, copy))
              .then(() => res);
          }
          return res;
        })
        .catch(() => null);

      if (cached) {
        // Keep SW alive while refreshing cache in background
        event.waitUntil(networkFetch);
        return cached;
      }

      return networkFetch.then((res) => {
        if (res) return res;
        if (req.mode === 'navigate') {
          return caches.match('./index.html', { ignoreSearch: true });
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
