// Bump this on every deploy that changes any cached asset — it's the only
// thing that needs to change to push an update to installed/offline devices.
const CACHE_VERSION = 'v4';
const CACHE_NAME = `playtime-${CACHE_VERSION}`;

const PRECACHE_URLS = [
  './',
  './index.html',
  './css/style.css',
  './manifest.json',
  './js/main.js',
  './js/core/audio.js',
  './js/core/confetti.js',
  './js/core/input.js',
  './js/core/settings.js',
  './js/games/bubble-pop.js',
  './js/games/sound-piano.js',
  './js/games/feed-the-monster.js',
  './js/games/find-hidden-animal.js',
  './js/games/sticker-scene.js',
  './js/games/build-a-friend.js',
  './js/games/coloring-book.js',
  './js/games/puppy-home.js',
  './js/games/legacy-arcade.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => cached);
    }),
  );
});
