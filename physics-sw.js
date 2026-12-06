/* ThiNhanh Physics: retired offline worker.
   The offline panel was removed; unregister this worker and clear its old cache. */
"use strict";
self.addEventListener("install", event => {
 event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => {
 event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys
   .filter(key => key === "thinnhanh-physics-offline-five-v1" || key.startsWith("thinnhanh-physics-offline-"))
   .map(key => caches.delete(key)));
  await self.registration.unregister();
  await self.clients.claim();
 })());
});
