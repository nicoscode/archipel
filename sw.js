// Offline-Speicher für die Web-App: erst Netz (damit Updates sofort ankommen), ohne Netz aus dem Speicher.
// VERSION und FILES setzt tools/build-web.js beim Bauen.
const VERSION = '3876b8b2df';
const FILES = ["./","index.html","data.js","themen.js","wesen.js","battle.js","riddles.js","app.js","manifest.webmanifest","assets/ada-besorgt.webp","assets/ada-zufrieden.webp","assets/ada.webp","assets/archiv-fragmente.webp","assets/camp.webp","assets/echos.webp","assets/echos2.webp","assets/echos3.webp","assets/flasche.webp","assets/gegner.webp","assets/gegner2.webp","assets/kampf-quarz.webp","assets/kampf-tinte.webp","assets/kampf-wind.webp","assets/kampf-wurzel.webp","assets/karte.webp","assets/leuchtturm.webp","assets/schwund.webp","assets/wesen1.webp","assets/wesen2.webp","assets/wesen3.webp","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png"];
const CACHE = 'archipel-' + VERSION;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('archipel-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const own = new URL(r.url).origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(new URL(r.url).hostname);
  if (!own && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await Promise.race([fetch(r), new Promise((_, no) => setTimeout(() => no(new Error('langsam')), own ? 4000 : 6000))]);
      if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone());
      return res;
    } catch (err) {
      const hit = await c.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' ? await c.match('index.html') : null);
      if (hit) return hit; throw err;
    }
  })());
});
