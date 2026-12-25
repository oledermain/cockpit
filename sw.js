// Hält nur die Seite selbst für den Start ohne Netz bereit. Anfragen an GitHub laufen daran vorbei.
const LAGER = 'seite-3', SEITE = ['./', 'kurve.css', 'handy.css', 'kurve.js', 'handy.js', 'icon.svg', 'icon.png', 'app.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(SEITE))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== LAGER).map(n => caches.delete(n))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(LAGER).then(c => c.put(e.request, k)) } return r }).catch(() => caches.match(e.request)));
});
