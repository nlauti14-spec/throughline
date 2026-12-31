// Through Line offline support.
// Every file the app needs is saved on the device the first time it opens online,
// so after that it works with no connection at all.
//
// WHEN YOU CHANGE ANY FILE: bump VERSION below (v1 -> v2 ...). That is how phones
// learn there is an update. They download it in the background and use it the
// next time the app is opened.
const VERSION = "v3";
const CACHE = "throughline-" + VERSION;

const FILES = [
  "./",
  "index.html",
  "ideas.js",
  "manifest.webmanifest",
  "fonts/fonts.css",
  "fonts/fraunces.woff2",
  "fonts/inter.woff2",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("throughline-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Serve from the device first; fall back to the network for anything not saved.
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).catch(() =>
        req.mode === "navigate" ? caches.match("index.html") : Response.error()
      );
    })
  );
});
