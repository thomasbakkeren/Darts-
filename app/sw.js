// Gemaakt door scripts/build-web.js. Bewaart de hele app op het toestel, zodat hij zonder internet start.
const PREFIX = 'darts-app-';
const CACHE = PREFIX + "0d6539ef6abf";
const FILES = [
  "_expo/static/js/web/index-ae8fdd972d8aa39ea8ec04facb209128.js",
  "app-icon.png",
  "assets/assets/board.55924b49e3586ff44259052f1f0eee26.png",
  "assets/assets/dart.fbe9566114de0de904f48c9ba7d0892c.png",
  "assets/assets/shine.86d347dd26753c75597e207b3a009281.png",
  "assets/assets/splash-icon.e83c8fc2d019f85732ae6ac1aac72f8f.png",
  "favicon.ico",
  "./",
  "manifest.json"
];

self.addEventListener('install', (event) => {
  // 'reload' slaat de gewone browsercache over, zodat er nooit oude en nieuwe bestanden door elkaar staan.
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(requests))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const key = request.mode === 'navigate' ? './' : request;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(key))
      .then((hit) => hit || fetch(request)),
  );
});
