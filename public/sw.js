self.addEventListener("install", (event) =>
  event.waitUntil(self.skipWaiting()),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    url.origin !== location.origin ||
    !url.pathname.startsWith("/assets/") ||
    e.request.method !== "GET"
  )
    return;
  e.respondWith(
    caches.open("demo-static-v1").then(async (cache) => {
      const hit = await cache.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok && ["style", "script"].includes(e.request.destination))
        await cache.put(e.request, r.clone());
      return r;
    }),
  );
});
