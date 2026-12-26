'use strict';
// OmniPDR servis çalışanı. Sayfa önce ağdan istenir (yeni sürüm hemen gelsin); ağ yoksa ya da 5 saniyede yanıt gelmezse önbellekteki açılır.
const ONBELLEK = 'omnipdr-ce388302e9a4';
const KABUK = ['./', 'manifest.webmanifest', 'ios.webmanifest', 'ikon-192.png', 'ikon-512.png', 'ikon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(KABUK)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(a => Promise.all(a.filter(k => k.startsWith('omnipdr-') && k !== ONBELLEK).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return; // GitHub istekleri doğrudan ağa gider
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.open(ONBELLEK).then(async c => {
      const eski = await c.match('./');
      const yeni = fetch(e.request).then(r => { if (r.ok) c.put('./', r.clone()); return r; });
      if (!eski) return yeni;
      yeni.catch(() => {});
      return Promise.race([yeni, new Promise(coz => setTimeout(() => coz(eski), 5000))]).catch(() => eski);
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
self.addEventListener('push', e => {
  let v = {};
  try { v = e.data.json(); } catch { v = { govde: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(v.baslik || 'OmniPDR', {
    body: v.govde || 'Bugünkü programına bir göz at.', icon: 'ikon-192.png', badge: 'ikon-192.png', tag: 'omnipdr-hatirlatma', renotify: true, lang: 'tr',
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./');
  }));
});
