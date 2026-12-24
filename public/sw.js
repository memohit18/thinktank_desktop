// Online-only service worker: it caches the offline page and its icon, nothing else.
// API responses and signed-in pages are never stored on the device.
// Bump the version when offline.html or the icon changes.
const CACHE = 'veyron-offline-v1';
const OFFLINE_URL = '/offline.html';
const ICON_URL = '/icons/icon-192.png';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(
          [OFFLINE_URL, ICON_URL].map((url) => new Request(url, { cache: 'reload' })),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('veyron-') && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(OFFLINE_URL);
        return cached || Response.error();
      }),
    );
    return;
  }

  if (new URL(request.url).pathname === ICON_URL) {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(ICON_URL);
        return cached || Response.error();
      }),
    );
  }
  // Everything else goes straight to the network, untouched.
});
