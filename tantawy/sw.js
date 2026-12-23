/* Service worker: بيخلي الموقع قابل للتثبيت كتطبيق، وبيخزّن هيكل الصفحة
   عشان التطبيق يفتح بسرعة. الصوت مش بيتخزن (بيتشغل من archive.org).
   الملفات اللي بتتغير (الصفحة، app.js، data.json، meta.json) بتتجاب من الشبكة الأول. */
var CACHE = 'tantawy-shell-v2';
var SHELL = ['./', './index.html', './app.js', './data.json', './meta.json', './sw.js',
  './manifest.webmanifest', './photo.jpg', './fonts/rubik-f2.woff2', './fonts/rubik-f3.woff2',
  './favicon-32.png', './favicon-16.png', './icon-192.png', './icon-512.png',
  './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function networkFirst(req) {
  return fetch(req).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copy); });
    return res;
  }).catch(function () {
    return caches.match(req).then(function (r) { return r || caches.match('./index.html'); });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;   /* الصوت وغيره من archive.org يعدي عادي */
  var path = url.pathname;
  if (req.mode === 'navigate' || /\/$|index\.html$/.test(path) || /\.(js|json|webmanifest)$/.test(path)) {
    e.respondWith(networkFirst(req));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    });
  }));
});
