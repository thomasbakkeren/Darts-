// Gemaakt door scripts/build-web.js. Bewaart de hele app op het toestel, zodat hij zonder internet start.
const PREFIX = 'darts-app-';
const CACHE = PREFIX + "2b4816a52a04";
const FILES = [
  "_expo/static/js/web/index-c3ed76af98923b3a588c8e7a4409b46f.js",
  "app-icon.png",
  "assets/assets/board.0b21538e84e335e08035fd64a7b0967b.png",
  "assets/assets/dart-shadow.e0393ae8eb93e0920aec12dcc9e53fac.png",
  "assets/assets/dart.fbe9566114de0de904f48c9ba7d0892c.png",
  "assets/assets/shine.975158caaecc0d58200c9bfaf8694632.png",
  "assets/assets/splash-icon.e83c8fc2d019f85732ae6ac1aac72f8f.png",
  "assets/assets/steel-dart.66dc70c6d9422044e3bd276c89595f18.png",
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
