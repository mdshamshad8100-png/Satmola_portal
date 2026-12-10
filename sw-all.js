// Service worker for Satmola All: makes the app installable and keeps its pages available offline.
// Only same-origin GET requests are handled. Data calls (Apps Script) always go straight to the network.
// Pages load from the network when it answers within 3 seconds (so updates show at once); on a slow or missing
// connection the last saved copy opens instantly instead of making the person wait.
var CACHE = "satmola-all-v4";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("satmola-all-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(new Promise(function (resolve) {
    var done = false;
    var timer = setTimeout(function () {
      caches.match(r).then(function (c) { if (c && !done) { done = true; resolve(c); } });
    }, 3000);
    fetch(r).then(function (res) {
      clearTimeout(timer);
      if (res && res.ok) { var c = res.clone(); caches.open(CACHE).then(function (ch) { ch.put(r, c); }); }
      if (!done) { done = true; resolve(res); }
    }).catch(function () {
      clearTimeout(timer);
      caches.match(r).then(function (c) { if (!done) { done = true; resolve(c || Response.error()); } });
    });
  }));
});
