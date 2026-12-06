const VERSION = "378e14c13bbca109621a617d6e618a62bd9203d773fdb83e2c100ba479b57c3f";
const DATEIEN = {
  "index.html": "sha256-/8/teDGeEQYGXZA1EVDG4A4GUXbyS2m7/JrwjbqFWU4=",
  "manifest.webmanifest": "sha256-sdLUov/tuY71jVLNWY39iisWZ1vGZHeEX7VbADQfZEU=",
  "icon-192.png": "sha256-E2CaIHVUMdg1SvpCHf1iUcOudh90ulFUFDGHANxt5E8=",
  "icon-512.png": "sha256-tmqG3SdCPKLNXnCqmRgrGA0Tk60TlSLrOm7/LJJjPZk="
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
  url.search = '';
  if (!url.href.startsWith(basis)) return;
  const pfad = url.href.slice(basis.length);
  const start = anfrage.mode === 'navigate' && (pfad === '' || pfad === 'index.html');
  if (!start && !Object.hasOwn(DATEIEN, pfad)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(start ? startseite : url.href) ?? fetch(anfrage);
  })());
});
