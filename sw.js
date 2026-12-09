/* Lumen — service worker: works offline after the first visit */
const CACHE = 'lumen-v3-1';
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/styles.css',
  './js/core.js', './js/seed.js', './js/ui.js', './js/sound.js', './js/notify.js', './js/sync.js', './js/app.js',
  './js/views/today.js', './js/views/work.js', './js/views/calendar.js', './js/views/groceries.js', './js/views/care.js',
  './js/views/fitness.js', './js/views/notebook.js', './js/views/money.js', './js/views/rules.js', './js/views/goals.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // fonts: cache as they come
  if (url.host.includes('fonts.googleapis.com') || url.host.includes('fonts.gstatic.com')) {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // app files: network first (fresh updates), cache when offline
  e.respondWith(
    fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html')))
  );
});
