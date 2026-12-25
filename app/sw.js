// Gemaakt door scripts/build-web.js. Bewaart de hele app op het toestel, zodat hij zonder internet start.
const PREFIX = 'darts-app-';
const CACHE = PREFIX + "f3fd0042458c";
const FILES = [
  "180.mp3",
  "_expo/static/js/web/index-79a03999f6ed921a243cf9eaf215622b.js",
  "app-icon.png",
  "assets/assets/board.0b21538e84e335e08035fd64a7b0967b.png",
  "assets/assets/dart-shadow.d3cb40c1c9c0a4eaa90da8db833c69ec.png",
  "assets/assets/shine.975158caaecc0d58200c9bfaf8694632.png",
  "assets/assets/steel-dart.04307f6457ffb24c119f6e67ad427388.png",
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
