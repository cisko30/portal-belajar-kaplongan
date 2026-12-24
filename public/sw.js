/* Service Worker — Portal Belajar PPDM (Pondok Pesantren Darul Ma'arif) */
const CACHE_NAME = 'pb-kaplongan-v27';
const NETWORK_TIMEOUT_MS = 4000;
const SHELL_ASSETS = [
  '/',
  '/portal-belajar.html',
  '/auth.html',
  '/dashboard-murid.html',
  '/dashboard-guru.html',
  '/game-quiz.html',
  '/game-lightbot.html',
  '/game-tantangan-poin.html',
  '/educanvas/index.html',
  '/educanvas/css/tokens.css',
  '/educanvas/css/layout.css',
  '/educanvas/css/components.css',
  '/educanvas/css/print.css',
  '/educanvas/data/sample-lesson.js',
  '/educanvas/js/engine.js',
  '/educanvas/js/renderers.js',
  '/educanvas/js/interactive.js',
  '/educanvas/js/annotation.js',
  '/educanvas/js/editor-modal.js',
  '/educanvas/js/exporter.js',
  '/educanvas/js/host-bridge.js',
  '/tantangan-poin/css/style.css',
  '/tantangan-poin/js/app.js',
  '/tantangan-poin/js/data/kelas-8.js',
  '/tantangan-poin/js/data/kelas-10.js',
  '/tantangan-poin/js/data/kelas-11.js',
  '/tantangan-poin/js/data/kelas-12.js',
  '/tantangan-poin/js/data/penjelasan-8.js',
  '/tantangan-poin/js/data/penjelasan-10.js',
  '/tantangan-poin/js/data/penjelasan-11.js',
  '/tantangan-poin/js/data/penjelasan-12.js',
  '/firebase-client.js',
  '/colab-client.js',
  '/migrate.js',
  '/feature-panels.js',
  '/pwa-register.js',
  '/manifest.json',
  '/icon-192.svg',
  '/icon-512.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS).catch(() => { }))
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
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never cache dynamic API calls, Cloudflare tunnel requests, or config discovery
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/') ||
    url.pathname === '/colab-config.json' ||
    url.pathname === '/firebase-config.json'
  ) {
    return;
  }
  // Ikon & aset statis: cepat dari cache sambil diperbarui di latar
  if (/^\/icon-.*\.svg$/i.test(url.pathname) || url.pathname === '/favicon.ico') {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const fresh = fetch(req).then((res) => {
            if (res && res.status === 200) cache.put(req, res.clone()).catch(() => { });
            return res;
          }).catch(() => cached);
          return cached || fresh;
        })
      )
    );
    return;
  }

  // HTML & JS utama: network-first (selalu up-to-date) dengan batas tunggu 4 detik ke cache saat sinyal lemah
  event.respondWith(
    new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        caches.match(req).then((hit) => {
          if (hit && !settled) {
            settled = true;
            resolve(hit);
          }
        }).catch(() => { });
      }, NETWORK_TIMEOUT_MS);

      fetch(req, { cache: 'no-store' })
        .then((res) => {
          clearTimeout(timer);
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => { });
          }
          if (!settled) {
            settled = true;
            resolve(res);
          }
        })
        .catch(() => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            caches.match(req).then((hit) => resolve(hit || caches.match('/portal-belajar.html')));
          }
        });
    })
  );
});
