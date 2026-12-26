// Default cache name; overwritten by GitHub Actions workflow at build time
// to match the commit-count version (healthtrack-v56, v57, …).
const CACHE = 'healthtrack-v0';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './apple-touch-icon.png',
  './favicon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Vite hashed assets & static icons: truly immutable (filename contains hash)
  // Cache-First is safe because deploys produce NEW filenames, never overwrite old ones
  const isImmutableAsset =
    url.pathname.includes('/assets/') ||
    /\.(png|jpg|jpeg|svg|webp|woff2?|ico)$/i.test(url.pathname);

  if (isImmutableAsset) {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request).then((res) => {
            if (res.ok) {
              const clone = res.clone();
              caches.open(CACHE).then((cache) => cache.put(event.request, clone));
            }
            return res;
          })
      )
    );
    return;
  }

  // HTML / manifest: Network-First — always fetch the latest from server.
  // Falls back to cache only when offline. This ensures new deploys show up
  // immediately instead of being stuck on a previously cached version.
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
