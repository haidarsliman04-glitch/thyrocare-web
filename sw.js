const CACHE_NAME = 'thyrocare-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192%20(1).png',
  './icon-512%20(1).png'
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
  const req = event.request;
  const url = new URL(req.url);

  // لا نتدخل بطلبات Firebase أو أي موقع خارجي أو غير GET
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // الشبكة أولاً، والكاش عند انقطاع الإنترنت
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((res) => res || caches.match('./index.html')))
  );
});
