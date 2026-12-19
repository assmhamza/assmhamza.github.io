/* sw.js — service worker for notifications only.
   Deliberately does NOT cache or intercept any request: the page must always
   come from the network, so this worker can never serve a stale copy of the app. */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { try { d = { body: e.data.text() }; } catch (y) { d = {}; } }
  var title = String(d.title || 'منصة البرمجة').slice(0, 90);
  var body = String(d.body || '').slice(0, 180);
  var url = d.url || '/';
  e.waitUntil(self.registration.showNotification(title, {
    body: body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'platform',
    renotify: true,
    data: { url: url }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i];
      if (c.url.indexOf(self.location.origin) === 0) {
        try { if (c.navigate) { c.navigate(url); } } catch (x) {}
        return c.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  }));
});

/* f149: مستمع fetch فاضي (من غير respondWith) عشان المتصفح يعتبر المنصة قابلة
   للتثبيت. مش بيعترض أي طلب ومش بيعمل كاش: الصفحة دايمًا بتيجي من الشبكة. */
self.addEventListener('fetch', function (e) { /* network only — no caching, no interception */ });
