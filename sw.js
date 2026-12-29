const CACHE = "juzoor-v96";
const FILES = ["./", "manifest.json", "ailatna-192.png", "ailatna-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("juzoor-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).search) return e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })));
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === "navigate" ? caches.match("./") : Response.error()))));
});
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json(); } catch {}
  const l = d.l || "ar";
  e.waitUntil(self.registration.showNotification(String(d.t || "Ailatna"), {
    body: String(d.b || ""), icon: "ailatna-192.png", badge: "ailatna-192.png",
    tag: String(d.k || "new"), renotify: true, lang: l, dir: l === "ar" ? "rtl" : "ltr"
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const n = String(e.notification.tag || "").replace(/[^a-z]/g, "").slice(0, 10);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(L => {
    const c = L.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.postMessage({ n }); return c.focus(); }
    return self.clients.openWindow("./?n=" + n);
  }));
});
