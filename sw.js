// FácilTrazo — service worker: deja la aplicación disponible sin internet.
// Estrategia: intenta la red primero (para recibir actualizaciones) y, si no hay
// conexión, sirve la última copia guardada. La versión se cambia en cada publicación.
const VERSION = 'ft-202612112130-rev38b';
const FILES = ['./', './index.html', './manifest.webmanifest',
  './icono-ft-192.png', './icono-ft-512.png', './icono-ft-maskable-192.png', './icono-ft-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // 'no-cache': pregunta siempre al servidor si hay versión nueva (evita la copia
  // de hasta 10 min que guarda el navegador y que dejaba ver la versión anterior).
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      const copy = r.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
