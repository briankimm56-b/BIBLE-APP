const CACHE_NAME = 'bible-app-v1';
const STATIC_ASSETS = [
  './',
  './index.html',
  './app.js',
  './manifest.json',
  'https://cdn.tailwindcss.com'
];

// 1. Install Event: Pre-cache static shell resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching static assets');
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// 2. Activate Event: Clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 3. Fetch Event: Cache-First for local assets, Network-First with Fallback for API
self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  // Handle Bible API requests dynamic caching
  if (requestUrl.hostname === 'bible-api.com') {
    event.respondWith(
      caches.open('bible-passages-cache').then(async (cache) => {
        try {
          const networkResponse = await fetch(event.request);
          if (networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        } catch (error) {
          // Fallback to cache if network fails (offline reading)
          const cachedResponse = await cache.match(event.request);
          if (cachedResponse) return cachedResponse;
          
          return new Response(
            JSON.stringify({
              verses: [{ verse: '', text: 'You are offline and this chapter has not been cached yet.' }]
            }),
            { headers: { 'Content-Type': 'application/json' } }
          );
        }
      })
    );
    return;
  }

  // Handle static core app assets
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request);
    })
  );
});
