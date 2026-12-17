const VERSION = "20da14aa6c1e51d22670a702f2d853e2608e7207463f29bda9d27eff37071d0d";
const DATEIEN = {
  "icon-192.png?v=7ca73b3bc5fb": "sha256-fKc7O8X7E3f4R36xphKTqQCv6D1JkIbIdet6C4YT7eI=",
  "icon-512.png?v=d1b52c5362fd": "sha256-0bUsU2L9aEYYdoeOGTHfZb/P3+Z8PyEVWc9WFqTPfuA=",
  "index.html": "sha256-Hbb3J3zCzNwvzx3PQ9yAcb7ci2u3abTwiE7AMXw0Ajo=",
  "manifest.webmanifest": "sha256-Wfs6aeChpOKqIWUxUGxhRtqe2ivhzWlrBupfHw/id+Q="
};

// pwa-erstellen.mjs ergänzt VERSION und DATEIEN beim Erstellen des Pakets.
const basis = self.registration.scope;
const praefix = 'meine-aufgaben:' + JSON.stringify(basis) + ':';
const cacheName = praefix + VERSION;
const startseite = new URL('index.html', basis).href;

self.addEventListener('install', event => {
  const anfragen = Object.entries(DATEIEN).map(([pfad, integrity]) =>
    new Request(new URL(pfad, basis), { cache: 'reload', integrity }));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(anfragen)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(praefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const anfrage = event.request;
  if (anfrage.method !== 'GET') return;
  const url = new URL(anfrage.url);
  if (!url.href.startsWith(basis)) return;
  const pfad = url.pathname.slice(new URL(basis).pathname.length);
  const start = anfrage.mode === 'navigate' && (pfad === '' || pfad === 'index.html');
  if (!start && !Object.hasOwn(DATEIEN, pfad + url.search)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(start ? startseite : url.href) ?? fetch(anfrage);
  })());
});
