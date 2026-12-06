/* ==========================================================================
   AgriMatch NV Demo — Offline-First PWA Service Worker (sw.js)
   Allows users to open and browse AgriMatch NV Demo even when offline!
   ========================================================================== */
const CACHE_NAME = 'agrimatch-nv-demo-v43';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/css/styles.css',
  './assets/css/leaflet.css',
  './assets/js/icons.js',
  './assets/js/i18n.js',
  './assets/js/audio-speech.js',
  './assets/js/demo-pool.js',
  './assets/js/data-store.js',
  './assets/js/firebase-sync.js',
  './assets/js/gis-map.js',
  './assets/js/agribee-ai.js',
  './assets/js/app-main.js',
  './assets/js/leaflet.js',
  './assets/js/chart.min.js',
  './assets/img/agrimatch-logo-3d.png',
  './assets/img/agrimatch-icon-3d.png',
  './assets/img/pwa-icon-192.png',
  './assets/img/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        CORE_ASSETS.map((url) => cache.add(url).catch(() => null))
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Skip live Firebase/Google APIs & dynamic API endpoints so they don't get stale-cached
  if (
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('firebaseio.com') ||
    url.hostname.includes('pollinations.ai') ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  // Only cache same-origin assets (HTML, CSS, JS, images, fonts)
  if (url.origin !== self.location.origin) return;

  // Navigation requests (HTML): Network-First with Cache Fallback (keeps app fresh online & usable offline)
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname === '/' || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
    return;
  }

  // Static JS/CSS/Images: Stale-While-Revalidate (instant load + background refresh + offline support)
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
