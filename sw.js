const CACHE = 'focusmate-v15';
const STATIC_ASSETS = [
  './manifest.json',
  './icon.svg',
  './assets/bg-cyber.webp',
  './assets/bg-lofi.webp',
  './assets/bg-aurora.webp',
  './assets/dragon-companion.webp',
  './assets/dragon-avatar.webp'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(STATIC_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || e.request.url.includes('generativelanguage.googleapis.com')) return;
  const url = new URL(e.request.url);
  const isCodeOrPage = e.request.mode === 'navigate' || /\.(html|css|js)$/i.test(url.pathname) || url.pathname === '/';

  // Network-First for HTML/CSS/JS so `bash update.sh` always reflects immediately!
  if (isCodeOrPage) {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  // Cache-First for heavy images/icons
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request))
  );
});
