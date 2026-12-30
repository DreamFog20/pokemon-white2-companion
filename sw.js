// ============================================================================
// Unova Tactical Dex — Offline-First PWA Service Worker (v3.0)
// Precaches the complete app shell + caches PokéAPI sprites & Google Fonts
// on first visit so the app works seamlessly offline on mobile & desktop!
// ============================================================================

const APP_CACHE = 'unova-dex-app-v3.1';
const MEDIA_CACHE = 'unova-dex-media-v3.1';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './assets/unova-dex.png',
  './assets/unova-dex-192.png',
  './assets/unova-dex-512.png',
  './assets/unova-dex-maskable-512.png',
  './assets/unova-dex.ico',
  './js/icons.js',
  './js/data-types.js',
  './js/data-pokedex-649.js',
  './js/data-pokemon.js',
  './js/data-bosses.js',
  './js/data-world.js',
  './js/data-abilities.js',
  './js/data-evolutions.js',
  './js/state.js',
  './js/data-gen5-tables.js',
  './js/data-learnsets.js',
  './js/data-moves-dex.js',
  './js/move-advisor.js',
  './js/sav-parser.js',
  './js/app.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== APP_CACHE && k !== MEDIA_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // 0. Never cache local DSi Sync Bridge API calls
  if (url.pathname.startsWith('/api/')) return;

  // 1. Same-origin app shell: network-first with instant cache fallback so updates arrive promptly
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(APP_CACHE).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  // 2. External PokéAPI sprites & Google Fonts: cache-first for true offline sprite rendering!
  const isMedia = url.hostname.includes('raw.githubusercontent.com')
    || url.hostname.includes('fonts.googleapis.com')
    || url.hostname.includes('fonts.gstatic.com');

  if (isMedia) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(cache =>
        cache.match(req).then(cached => {
          if (cached) return cached;
          return fetch(req).then(res => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              cache.put(req, res.clone());
            }
            return res;
          }).catch(() => cached || Response.error());
        })
      )
    );
  }
});
