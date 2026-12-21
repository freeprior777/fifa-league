const CACHE = 'fifa-league-v8';
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './club.css',
  './server/domain.js',
  './club.js',
  './app.js',
  './manifest.json',
  './firebase-config.js',
  './icons/player.svg',
  './icons/maskable-512.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.svg',
];
const CDN = ['fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('fifa-league-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  const req = e.request,
    u = new URL(req.url);
  if (req.method !== 'GET' || (!CDN.includes(u.hostname) && u.origin !== location.origin)) return;
  const catalog = u.pathname.endsWith('/data/cards.json');
  const cached = caches
    .open(CACHE)
    .then((cache) => cache.match(req, { ignoreSearch: u.origin === location.origin }));
  const refresh = async () => {
    const r = await fetch(req);
    if (r.ok && (!catalog || r.headers.get('content-type')?.includes('json'))) {
      const copy = r.clone();
      await caches
        .open(CACHE)
        .then((c) => c.put(req, copy))
        .catch(() => {});
    }
    return r;
  };
  if (catalog) {
    const job = refresh();
    e.waitUntil(job.catch(() => {}));
    e.respondWith(cached.then((r) => r || job));
  } else if (CDN.includes(u.hostname)) e.respondWith(cached.then((r) => r || refresh()));
  else
    e.respondWith(
      refresh().catch(
        async () =>
          (await cached) || (req.mode === 'navigate' ? await caches.match('./') : null) || Response.error(),
      ),
    );
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow('./#club/avisos'));
});
