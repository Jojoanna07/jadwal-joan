// Service Worker Jadwal Joan v4
// - Network-first untuk file aplikasi (update langsung sampai ke HP), cache sebagai cadangan offline.
// - Menerima Web Push dari server (/api/cron) → notifikasi tetap muncul walau aplikasi ditutup.
// - Tombol "✅ Aku sudah bangun" di notifikasi bangun.
const CACHE_NAME = 'joan-schedule-v4.4';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './js/engine.js',
  './js/app.js',
  './js/features.js',
  './js/delight.js',
  './js/planner.js',
  './theme.css',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/badge-96.png',
  'https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE).catch((err) => console.warn('Cache addAll warning:', err)))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/')) return; // API selalu langsung ke server

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && (url.origin === self.location.origin || url.hostname === 'www.gstatic.com')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});

// --- WEB PUSH ---
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: 'Jadwal Joan', body: event.data ? event.data.text() : '' };
  }
  const isWake = Boolean(data.wakeGroup);
  const options = {
    body: data.body || '',
    icon: './icons/icon-192.png',
    badge: './icons/badge-96.png',
    tag: data.tag || 'joan-push',
    renotify: true,
    requireInteraction: isWake || Boolean(data.critical),
    vibrate: isWake ? [600, 200, 600, 200, 600, 200, 600] : [200, 100, 200],
    data: { url: isWake ? `./?wake=${data.wakeGroup}` : './', wakeGroup: data.wakeGroup || null },
    actions: isWake ? [{ action: 'awake', title: '✅ Aku sudah bangun' }] : []
  };
  event.waitUntil(self.registration.showNotification(data.title || 'Jadwal Joan', options));
});

// Klik notifikasi: buka/fokuskan aplikasi. Untuk notifikasi bangun, aplikasi akan
// menampilkan tantangan kecil dulu (biar nggak asal pencet sambil merem).
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          if ('navigate' in client && target !== './') client.navigate(target);
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(target);
    })
  );
});
