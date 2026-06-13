// Service Worker for 青岛 5 日慢游
const CACHE_NAME = 'qingdao-trip-v1';
const ASSETS = [
  '/qingdao-trip/',
  '/qingdao-trip/index.html',
  '/qingdao-trip/manifest.json',
  'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css',
  'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Don't cache map tiles (they come from external CDN and change frequently)
  if (event.request.url.includes('basemaps.cartocdn.com') ||
      event.request.url.includes('tile.openstreetmap.org')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((response) => {
        // Cache successful HTML/JS/CSS responses
        if (response.ok && (
          event.request.destination === 'script' ||
          event.request.destination === 'style' ||
          event.request.destination === 'document'
        )) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
