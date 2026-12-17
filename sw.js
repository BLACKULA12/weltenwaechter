// World Watcher – Offline-Speicher: Das Spiel läuft nach dem ersten Öffnen auch ohne Internet.
// Bei jedem Update wird CACHE hochgezählt; der Launcher lädt dann alles neu. Spielstände liegen
// im localStorage und werden dabei NIE gelöscht.
const CACHE = 'weltenwaechter-v8';
const FILES = ['./', './index.html', './game.html', './version.json', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png',
  './js/i18n.js', './js/god.js', './js/powers.js', './js/clash.js', './js/world.js', './js/art.js', './js/combat.js', './js/chat.js', './js/events.js', './js/music.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Erst online versuchen (damit Updates ankommen), sonst aus dem Speicher
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
