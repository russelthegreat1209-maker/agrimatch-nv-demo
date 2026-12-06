/* ==========================================================================
   AgriMatch NV Demo — Offline-First PWA Service Worker (sw.js)
   - HTML / JS / CSS: Network-First with Cache Fallback (always fresh online, works offline!)
   - Images / Icons / Fonts: Cache-First with Background Refresh (fast load + offline!)
   ========================================================================== */
const CACHE_NAME = 'agrimatch-nv-demo-v51';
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
  if (
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('firebaseio.com') ||
    url.hostname.includes('pollinations.ai') ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  if (url.origin !== self.location.origin) return;

  const isCodeOrDoc =
    req.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.json');

  // HTML, JS, CSS, JSON: Network-First with Offline Cache Fallback
  if (isCodeOrDoc) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            const cleanUrl = url.origin + url.pathname;
            caches.open(CACHE_NAME).then((c) => {
              c.put(req, copy.clone());
              if (cleanUrl !== req.url) c.put(cleanUrl, copy);
            });
          }
          return res;
        })
        .catch(() =>
          caches.match(req)
            .then((m) => m || caches.match(url.origin + url.pathname))
            .then((m) => m || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
        )
    );
    return;
  }

  // Images / Icons / Media: Cache-First with Network Fallback
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic' && !url.pathname.endsWith('.mp4')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
