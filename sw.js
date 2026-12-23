/* محاسبتي — instant open from cache, new build fetched in the background and used on the next open */
var CACHE = 'muhasaba-v45';
var ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function isDoc(req, url) {
  return req.mode === 'navigate' || /\.html$/.test(url.pathname) || url.pathname.slice(-1) === '/';
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // app shell: answer from the cache immediately, refresh the cache in the background
  if (isDoc(req, url)) {
    e.respondWith(
      caches.open(CACHE).then(function (c) {
        return c.match('./index.html').then(function (hit) {
          var net = fetch(req, { cache: 'no-store' }).then(function (res) {
            if (res && res.ok) c.put('./index.html', res.clone());
            return res;
          }).catch(function () { return null; });
          if (hit) { e.waitUntil(net); return hit; }
          return net.then(function (res) { return res || new Response('offline', { status: 503, headers: { 'Content-Type': 'text/plain' } }); });
        });
      })
    );
    return;
  }

  // everything else: cache first, refresh in the background
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});

