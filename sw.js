// Hält nur die Seite selbst für den Start ohne Netz bereit. Anfragen an GitHub laufen daran vorbei.
const LAGER = 'seite-25', SEITE = ['./', 'kurve.css', 'handy.css', 'kurve.js', 'bild.js', 'anfrage.js', 'landkarte.js', 'reihen.js', 'methodik.js', 'handy.js', 'icon.svg', 'icon.png', 'logo-180.png', 'logo-192.png', 'logo-512.png', 'logo-voll.png', 'app.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(SEITE))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== LAGER).map(n => caches.delete(n))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(LAGER).then(c => c.put(e.request, k)) } return r }).catch(() => caches.match(e.request)));
});
// Mitteilungen: Der Inhalt kommt verschlüsselt an und wird erst hier auf dem Handy lesbar
self.addEventListener('push', e => { let d = {}; try { d = e.data.json() } catch { } e.waitUntil(self.registration.showNotification(d.t || 'Investment', { body: d.b || '', icon: 'logo-192.png', badge: 'logo-192.png', tag: d.t, data: 1 })) });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { if (!l[0]) return clients.openWindow('./#top'); l[0].postMessage('top'); return l[0].focus() })) });
