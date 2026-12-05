const CACHE_NAME = "ed-bim-studio-v20261205-finitions";

const APP_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./redesign.css?v=20261205-2",
  "./redesign.css?v=20261205-1",
  "./script.js",
  "./site.webmanifest",
  "./manifest.json",
  "./pwa.js",
  "./Actifs/icons/icon-192.png",
  "./Actifs/icons/icon-512.png",
  "./Actifs/icons/apple-touch-icon.png",
  "./Actifs/icons/favicon-32.png",
  "./Actifs/icons/favicon-16.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./", copy));
          return response;
        })
        .catch(() => caches.match("./"))
    );
    return;
  }

  event.respondWith(
    caches.match(request)
      .then((cached) => {
        const networked = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networked;
      })
  );
});
