const SHELL = "epicycles-shell-19af1526255f";
const LASTS = /\/(fonts|open\/pdf)\//;
self.addEventListener("install", (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(["open/", "./", "app.webmanifest", "icon-192.png"])).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("epicycles-shell-") && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /(\.pack|\/version\.json)$/.test(u.pathname)) return;
  const put = async (r) => {
    if (r.ok) (await caches.open(SHELL)).put(e.request, r.clone());
    return r;
  };
  if (LASTS.test(u.pathname)) e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then(put)));
  else e.respondWith(fetch(e.request).then(put).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" ? caches.match("open/") : Response.error())));
});
