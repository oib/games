self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open('victorytimer-v1').then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/style.css',
        '/app.js',
        '/timer.js',
        '/button.js',
        '/chart.js',
        '/message.js',
        '/manifest.webmanifest',
        '/favicon.ico',
        '/favicon.png',
        '/icon-192.png',
        '/icon-512.png'
      ]);
    })
  );
});

// Update service worker to handle external links
self.addEventListener('fetch', (e) => {
  // Only cache same-origin requests
  if (e.request.url.startsWith(self.location.origin)) {
    e.respondWith(
      caches.match(e.request).then((resp) => resp || fetch(e.request))
    );
  } else {
    // For external links, just fetch them
    e.respondWith(fetch(e.request));
  }
});

