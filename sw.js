// Offline support. The game files are saved on first visit; the two pixel fonts (from a CDN) are saved the first time they load.
const VERSION = 'moody-demo-7236c37d', FONTS = 'moody-fonts';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if(r.method !== 'GET') return;
  const u = new URL(r.url);
  if(u.origin === location.origin){   // the game itself: open instantly from the saved copy, refresh it quietly in the background
    e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
      const net = fetch(r).then(res => { if(res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); } return res; }).catch(() => hit);
      return hit || net; }));
  } else if(u.hostname === 'cdn.jsdelivr.net'){   // fonts: keep a copy the first time, then use it
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if(res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }))));
  }
});
