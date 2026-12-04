/* EA Connection Hub service worker.
   Cache only the public application shell and same-origin static assets.
   Never cache authenticated API responses, Firebase traffic, POST requests or private account pages. */
const CACHE_NAME = "ea-hub-shell-v2";
const APP_SHELL = ["/", "/index.html", "/manifest.webmanifest", "/assets/app-icon.svg", "/assets/app-icon-192.png", "/assets/app-icon-512.png"];
const PRIVATE_PATHS = new Set([
  "/auth.html", "/account.html", "/opportunity-submit.html",
  "/opportunity-review.html", "/opportunity-publish.html",
  "/application-tracker.html", "/opportunity-passport.html"
]);

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/__/") || url.pathname.startsWith("/api/")) return;
  if (PRIVATE_PATHS.has(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        return cached || caches.match("/index.html");
      })
    );
    return;
  }

  if (url.pathname.startsWith("/assets/") || url.pathname.endsWith(".css") ||
      url.pathname.endsWith(".js") || url.pathname === "/manifest.webmanifest") {
    event.respondWith(
      caches.match(request).then(cached => {
        const network = fetch(request).then(response => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        });
        return cached || network;
      })
    );
  }
});
