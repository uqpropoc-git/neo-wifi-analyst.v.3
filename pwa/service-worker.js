const CACHE="neo-wifi-v1";
const ASSETS=["../index.html","../css/app.css","../js/app.js","../js/api.js","../js/scanner.js","../js/storage.js","../js/wifi-analyzer.js","./manifest.json"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).catch(()=>caches.match("../index.html")))));
