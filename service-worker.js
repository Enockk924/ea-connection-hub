/* EA Connection Hub service worker.
   Cache public pages for a useful offline shell.
   Never cache authenticated API responses, Firebase traffic, POST requests or private account pages. */
const CACHE_NAME = "ea-hub-shell-v10";
const APP_SHELL = [
  "/",
  "/index.html",
  "/about.html",
  "/browse.html",
  "/sources.html",
  "/opportunity-intelligence.html",
  "/radar.html",
  "/mobility-guide.html",
  "/mobility.html",
  "/auto-marketplace.html",
  "/brand-on-wheels.html",
  "/safety-centre.html",
  "/contact.html",
  "/privacy.html",
  "/terms.html",
  "/manifest.webmanifest",
  "/assets/app-icon.svg",
  "/assets/app-icon-192.png",
  "/assets/app-icon-512.png"
];
const PRIVATE_PATHS = new Set([
  "/auth.html",
  "/account.html",
  "/opportunity-submit.html",
  "/opportunity-review.html",
  "/opportunity-publish.html",
  "/application-tracker.html",
  "/opportunity-passport.html",
  "/organisation-apply.html",
  "/employer-dashboard.html",
  "/my-applications.html",
  "/employer-interests.html",
  "/report.html",
  "/moderation-reports.html"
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
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith("ea-hub-shell-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/my-applications.html", self.location.origin).href;
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(windowClients => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && "focus" in client) {
          client.navigate(target);
          return client.focus();
        }
      }
      return clients.openWindow(target);
    })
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

  if (url.pathname.startsWith("/assets/") ||
      url.pathname.endsWith(".css") ||
      url.pathname.endsWith(".js") ||
      url.pathname === "/manifest.webmanifest") {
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
