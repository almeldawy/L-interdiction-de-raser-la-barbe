/* Service worker — L'interdiction de raser la barbe : lecture hors ligne.
   Tout le livre est téléchargé à la première visite. Ensuite, chaque page s'affiche depuis
   l'appareil et se met à jour en arrière-plan quand il y a du réseau.
   Nouveau fichier dans le site : l'ajouter à FILES et changer VERSION. */
const VERSION = '88424064e7fd';
const PREFIX = 'lihya-livre-';
const CACHE = PREFIX + VERSION;
const FILES = [
 "./",
 "app.js",
 "chapitre-01.html",
 "chapitre-02.html",
 "chapitre-03.html",
 "chapitre-04.html",
 "chapitre-05.html",
 "chapitre-06.html",
 "chapitre-07.html",
 "chapitre-08.html",
 "fonts/amiri-arabic-400-normal.woff2",
 "fonts/amiri-arabic-700-normal.woff2",
 "fonts/amiri-latin-400-normal.woff2",
 "fonts/amiri-latin-700-normal.woff2",
 "fonts/amiri-latin-ext-400-normal.woff2",
 "fonts/amiri-latin-ext-700-normal.woff2",
 "fonts/amiri-quran-arabic-400-normal.woff2",
 "fonts/amiri-quran-latin-400-normal.woff2",
 "fonts/aref-ruqaa-arabic-400-normal.woff2",
 "fonts/aref-ruqaa-arabic-700-normal.woff2",
 "fonts/aref-ruqaa-latin-400-normal.woff2",
 "fonts/aref-ruqaa-latin-700-normal.woff2",
 "fonts/aref-ruqaa-latin-ext-400-normal.woff2",
 "fonts/aref-ruqaa-latin-ext-700-normal.woff2",
 "fonts/eb-garamond-latin-400-italic.woff2",
 "fonts/eb-garamond-latin-400-normal.woff2",
 "fonts/eb-garamond-latin-600-normal.woff2",
 "fonts/eb-garamond-latin-ext-400-italic.woff2",
 "fonts/eb-garamond-latin-ext-400-normal.woff2",
 "fonts/eb-garamond-latin-ext-600-normal.woff2",
 "fonts/fonts.css",
 "icons/apple-touch-icon.png",
 "icons/favicon-32.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-192.png",
 "icons/icon-maskable-512.png",
 "index.html",
 "manifest.webmanifest",
 "pwa.css",
 "pwa.js",
 "style.css"
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    let done = 0;
    const queue = FILES.slice();
    const worker = async () => {
      while (queue.length) {
        const url = queue.shift();
        // un téléchargement interrompu reprend où il en était à la visite suivante
        if (!(await cache.match(url))) {
          const res = await fetch(new Request(url, { cache: 'reload' }));
          if (!res.ok) throw new Error(url + ' : ' + res.status);
          await cache.put(url, res);
        }
        done++;
        const clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
        clients.forEach(c => c.postMessage({ type: 'pwa-progress', done, total: FILES.length }));
      }
    };
    await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // almeldawy.github.io est partagé entre plusieurs sites : ne supprimer que les anciens caches de ce livre
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req.url, { cache: 'no-cache' }).then(async res => {
      if (res.ok && !res.redirected) await cache.put(req.url.split(/[?#]/)[0], res.clone());
      return res;
    }).catch(() => null);
    if (hit) { event.waitUntil(net); return hit; }
    const res = await net;
    if (res) return res;
    if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
    return Response.error();
  })());
});
