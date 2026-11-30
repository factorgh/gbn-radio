/* GBN Radio service worker — light offline shell; never touch live audio */
const CACHE = "gbn-shell-v2";
const PRECACHE = ["/offline.html", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isStreamOrAudio(url) {
  return (
    url.pathname.includes("/stream") ||
    url.pathname.startsWith("/recordings/") ||
    url.pathname.startsWith("/api/recordings/") ||
    url.hostname.includes("icecast") ||
    url.pathname.endsWith(".mp3") ||
    url.pathname.endsWith(".aac") ||
    url.pathname.endsWith(".ogg")
  );
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (isStreamOrAudio(url)) return;
  if (url.pathname.startsWith("/api/")) return;

  // Never cache Next.js build assets — stale chunks after deploy cause infinite loading
  if (url.pathname.startsWith("/_next/")) return;

  // HTML — network only, offline fallback
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(
      fetch(req).catch(async () => (await caches.match("/offline.html")) || Response.error()),
    );
    return;
  }

  // Icons / offline shell — cache first
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    }),
  );
});
