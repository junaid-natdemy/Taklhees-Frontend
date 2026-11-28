/* Takhlees Business — Scalable On-Demand LRU Image Cache Service Worker */
const CACHE_NAME = 'takhlees-images-v2';
const MAX_CACHED_IMAGES = 100;

const isCacheableImageRequest = (request, url) => {
  if (request.method !== 'GET') return false;
  if (url.origin !== self.location.origin) return false;
  return (
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/favicon.ico' ||
    url.pathname === '/_next/image'
  );
};

async function trimCacheIfNeeded(cache) {
  try {
    const keys = await cache.keys();
    if (keys.length <= MAX_CACHED_IMAGES) return;
    const overflow = keys.length - MAX_CACHED_IMAGES;
    for (let i = 0; i < overflow; i += 1) {
      await cache.delete(keys[i]);
    }
  } catch {
    // Non-fatal cache housekeeping error
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('takhlees-images-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (!isCacheableImageRequest(request, url)) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);

      const revalidatePromise = fetch(request)
        .then(async (networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            await cache.put(request, networkResponse.clone());
            void trimCacheIfNeeded(cache);
          }
          return networkResponse;
        })
        .catch(() => null);

      if (cached) {
        // Refresh cached asset quietly in background without delaying frame paint
        event.waitUntil(revalidatePromise);
        return cached;
      }

      const fresh = await revalidatePromise;
      if (fresh) return fresh;
      return fetch(request);
    })
  );
});
