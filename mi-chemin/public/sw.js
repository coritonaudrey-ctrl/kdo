/* Changez VERSION à chaque mise à jour pour rafraîchir les appareils. */
const VERSION = "mi-chemin-v3";
const SHELL = [
  "./", "./manifest.webmanifest", "./css/app.css", "./fonts/bricolage.woff2", "./fonts/instrument.woff2", "./fonts/shrikhand.woff2",
  "./icons/icon.svg", "./icons/icon-192.png",
  ...["app", "store", "crypto", "time", "ui", "content", "vendor/preact-htm"].map((f) => `./js/${f}.js`),
  ...["home", "jour", "chat", "question", "ensemble", "agenda", "nous", "humeur", "reglages", "arrivee", "call"].map((f) => `./js/views/${f}.js`),
];
self.addEventListener("install", (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("mi-chemin-") && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));

/* Réseau d'abord pour être à jour, cache quand il n'y a pas de réseau. */
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? (e.request.mode === "navigate" ? caches.match("./") : Response.error())));
});

/* Le serveur ne connaît pas le contenu : l'alerte est volontairement neutre. */
self.addEventListener("push", (e) => e.waitUntil(self.registration.showNotification("Mi-chemin", {
  body: "Du nouveau de ton amour", icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "nouveau", renotify: true,
})));
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => cs[0]?.focus() ?? self.clients.openWindow("./#/")));
});
