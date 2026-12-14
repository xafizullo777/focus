const CACHE_NAME = 'focusmate-v1.2';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=1.2',
  './app.js?v=1.2',
  './manifest.json',
  './assets/bg-cyber.webp',
  './assets/bg-lofi.webp',
  './assets/bg-aurora.webp',
  './assets/dragon-companion.webp',
  './assets/dragon-avatar.webp'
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
