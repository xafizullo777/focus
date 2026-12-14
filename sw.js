const CACHE_NAME = 'alya-focus-v1.0';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=1.0',
  './app.js?v=1.0',
  './manifest.json',
  './assets/alya-default.webp',
  './assets/alya-focused.webp',
  './assets/alya-happy.webp',
  './assets/alya-strict.webp',
  './assets/alya-thinking.webp',
  './assets/alya-relaxed.webp',
  './assets/alya-avatar.webp'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const clone = res.clone();
      caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
