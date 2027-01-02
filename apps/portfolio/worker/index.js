const requiresNetwork = require("./requires-network");
const runtimeCaches = require("next-pwa/cache").map(
  (rule) => rule.options.cacheName
);

self.addEventListener("activate", (event) => {
  event.waitUntil(clearRevocableEntries());
});

async function clearRevocableEntries() {
  for (const name of await caches.keys()) {
    if (!runtimeCaches.includes(name)) continue;

    const cache = await caches.open(name);
    for (const request of await cache.keys()) {
      const url = new URL(request.url);
      if (
        requiresNetwork({
          url,
          sameOrigin: url.origin === self.location.origin,
        })
      ) {
        await cache.delete(request, { ignoreVary: true });
      }
    }
  }
}
