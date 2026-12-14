const CACHE = 'focusmate-v13';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=1.3',
  './app.js?v=1.3',
  './manifest.json',
  './icon.svg',
  './assets/bg-cyber.webp',
  './assets/bg-lofi.webp',
  './assets/bg-aurora.webp',
  './assets/dragon-companion.webp',
  './assets/dragon-avatar.webp'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || e.request.url.includes('generativelanguage.googleapis.com')) return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
