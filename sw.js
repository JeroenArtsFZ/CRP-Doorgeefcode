// Bewaart alle app-bestanden op de telefoon, zodat de app zonder internet werkt.
// Verhoog VERSION bij elke wijziging, dan halen telefoons de nieuwe versie op.
// De testversie (submap /test/) heeft een eigen cachenaam, zodat app en testversie elkaars opslag niet wissen.
const IS_TEST = /\/test\/$/.test(new URL(self.registration.scope).pathname);
const PREFIX = IS_TEST ? "crp-doorgeefcode-test-" : "crp-doorgeefcode-";
const VERSION = PREFIX + "v12";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "teksten.js", "vertalen.js", "iphonehulp.js",
  "lib/JsBarcode.all.min.js", "lib/zxing.min.js",
  "fonts/montserrat-latin-400-normal.woff2", "fonts/montserrat-latin-500-normal.woff2", "fonts/montserrat-latin-600-normal.woff2", "fonts/montserrat-latin-700-normal.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"
];
// Tekstherkenning (ZD-code lezen): niet vooraf ophalen, maar bij het eerste gebruik bewaren.
// Zo laadt de app niet trager voor wie alleen barcodes scant, en werkt ZD-code lezen daarna offline.
const LAZY_DIR = "lib/tesseract/";
const NETWORK_TIMEOUT_MS = 3000;   // bij trage of geen verbinding na 3 s de bewaarde versie tonen

self.addEventListener("install", e => {
  // cache: "reload" haalt de bestanden echt van de server, niet uit de browsercache,
  // zodat er nooit een oude index.html in de nieuwe versie belandt.
  e.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(k => k !== VERSION && k.startsWith(PREFIX) && (IS_TEST || !k.startsWith("crp-doorgeefcode-test-")))
        .map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(request) {
  return new Promise(resolve => {
    let done = false;
    const fallback = () => caches.match(request, { ignoreSearch: true })
      .then(hit => hit || caches.match("index.html"));
    const timer = setTimeout(() => { if (!done) { done = true; fallback().then(resolve); } }, NETWORK_TIMEOUT_MS);
    fetch(request, { cache: "no-cache" }).then(res => {
      if (done) return;
      done = true; clearTimeout(timer);
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put("index.html", copy));
        resolve(res);
      } else {
        fallback().then(hit => resolve(hit || res));
      }
    }).catch(() => {
      if (done) return;
      done = true; clearTimeout(timer);
      fallback().then(resolve);
    });
  });
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // De app-pagina zelf: eerst online proberen (altijd de nieuwste versie), offline uit de opslag.
  if (e.request.mode === "navigate") { e.respondWith(networkFirst(e.request)); return; }
  // Tekstherkenning: uit de opslag, anders van het netwerk halen en bewaren voor offline gebruik.
  const url = new URL(e.request.url);
  if (url.origin === location.origin && url.pathname.startsWith(new URL(LAZY_DIR, self.registration.scope).pathname)) {
    e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit ||
      fetch(e.request).then(res => { if (res && res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // Overige bestanden (scripts, lettertypen, iconen): uit de opslag, anders van het netwerk.
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
