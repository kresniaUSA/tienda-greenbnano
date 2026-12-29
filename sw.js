/* GreenBnano store service worker.
 * - Static shell + product media: cache-first (versioned cache).
 * - Pages: network-first, falling back to the cached shell offline.
 * - /api/* and /webhook/*: never cached.
 * - Web Push: shows the notification the server sent and opens the
 *   store when tapped. On iPhone this only exists when the store is
 *   installed on the home screen (iOS 16.4+) — Apple's rule. */
const CACHE = 'gbn-tienda-v12';
const SHELL = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/search.js',
  '/products.js',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/assets/logo.jpg',
  '/assets/fonts/inter-latin-wght-normal.woff2',
  '/assets/fonts/inter-latin-wght-italic.woff2',
  '/assets/fonts/playfair-latin-wght-normal.woff2',
  '/assets/circle_logo.jpg',
  '/assets/trilogia_hero.jpg',
  '/assets/trilogia_card.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/webhook/')) return;
  if (url.origin !== self.location.origin) return; // Stripe.js, fonts: straight to network

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((hit) => {
      const network = fetch(event.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});

self.addEventListener('push', (event) => {
  let data = { title: 'GreenBnano', body: '', url: '/' };
  try { if (event.data) data = { ...data, ...event.data.json() }; } catch { /* keep defaults */ }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      data: { url: data.url || '/' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) { client.navigate(target); return client.focus(); }
      }
      return self.clients.openWindow(target);
    })
  );
});
