const CACHE_NAME = 'umrah-companion-v18-__BUILD_REVISION__';
const PHOTO_CACHE_NAME = 'umrah-photos-v1';
const PRECACHE_URLS = [
  '/',
  // Cloudflare canonicalizes *.html with a redirect. Cache the final URLs so
  // redirected Responses are never returned for service-worker navigations.
  '/supervisor',
  '/manifest.json',
  '/theme-init.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  // Self-hosted Cairo font subsets (no CDN dependency)
  '/fonts/cairo/cairo-arabic.woff2',
  '/fonts/cairo/cairo-latin-ext.woff2',
  '/fonts/cairo/cairo-latin.woff2',
  // Offline audio feedback & dhikr clips
  '/audio/lap-chime.wav',
  '/audio/talbiyah.mp3',
  '/audio/rukn-yamani.mp3',
  '/audio/safa-marwah.mp3',
  // Photos are cached on demand; they never block installation of the app shell.
  /* __VITE_BUILD_ASSETS__ */
];

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'OFFLINE_STATUS' || !event.ports[0]) return;
  event.waitUntil(caches.open(CACHE_NAME).then(async (cache) => {
    const matches = await Promise.all(PRECACHE_URLS.map((url) => cache.match(url)));
    const cached = matches.filter(Boolean).length;
    event.ports[0].postMessage({ ready: cached === PRECACHE_URLS.length, cached, required: PRECACHE_URLS.length });
  }));
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    // A failed required download must fail installation, preserving the previous release.
    caches.open(CACHE_NAME).then((cache) => cache.addAll(
      PRECACHE_URLS.map((url) => new Request(url, { cache: 'reload' }))
    ))
  );
  // Let updates wait for open tabs to close, avoiding mixed HTML/chunk versions.
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const oldKeys = keys.filter((key) => key.startsWith('umrah-companion-') && key !== CACHE_NAME);
    for (const key of oldKeys) {
      const oldCache = await caches.open(key);
      // Migrate photos saved by earlier releases before removing their app shells.
      // If storage fails, retain that cache and its photos for a later attempt.
      try {
        const photos = await caches.open(PHOTO_CACHE_NAME);
        for (const request of await oldCache.keys()) {
          const url = new URL(request.url);
          if (url.origin !== self.location.origin || !url.pathname.startsWith('/images/')) continue;
          if (await photos.match(request)) continue;
          const response = await oldCache.match(request);
          if (response?.ok && response.headers.get('content-type')?.startsWith('image/')) {
            await photos.put(request, response);
          }
        }
        await caches.delete(key);
      } catch {
        // Keep the previous photo copies if quota or storage permissions fail.
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Serve each release's HTML with its matching precached bundles. Never cache
  // navigation URLs containing profile information or bearer badge tokens.
  if (event.request.mode === 'navigate') {
    const shell = url.pathname === '/supervisor' || url.pathname === '/supervisor.html'
      ? '/supervisor' : '/';
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) =>
        (await cache.match(shell)) || fetch(event.request))
    );
    return;
  }

  // Never intercept API calls (/api/sync, /api/sos, /api/badge) or Vite dev modules
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/@') ||
      url.pathname.startsWith('/src/') ||
      url.pathname.startsWith('/node_modules/'))
  ) {
    return;
  }

  // Immutable hashed production bundles (/assets/*), fonts, audio, and local images (/images/*): cache-first
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/assets/') ||
      url.pathname.startsWith('/images/') ||
      url.pathname.startsWith('/fonts/') ||
      url.pathname.startsWith('/audio/'))
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            const cacheName = url.pathname.startsWith('/images/') ? PHOTO_CACHE_NAME : CACHE_NAME;
            event.waitUntil(caches.open(cacheName).then((cache) => cache.put(event.request, copy)).catch(() => {}));
          }
          return response;
        });
      })
    );
    return;
  }

  // Other same-origin static files (e.g. manifest.json): network-first with cache fallback
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {}));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }
});
