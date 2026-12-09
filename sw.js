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
// Eigen bestanden die per versie veranderen: net als de pagina eerst online ophalen, zodat een nieuwe pagina
// nooit met een oud script draait. Offline komen pagina en scripts samen uit dezelfde opslag.
const APP_FILES = ["teksten.js", "vertalen.js", "iphonehulp.js", "manifest.webmanifest"];
const SCOPE = new URL(self.registration.scope).pathname;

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

// Opslagsleutel: het adres zonder ?zoekdeel. Elke pagina onder zijn eigen adres, zodat bijvoorbeeld
// installeren.html nooit de opgeslagen app-pagina (index.html) vervangt.
function sleutel(request) { const u = new URL(request.url); u.search = ""; u.hash = ""; return u.href; }
function isAppPagina(url) { return url.pathname === SCOPE || url.pathname === SCOPE + "index.html"; }

function networkFirst(request, isNavigatie) {
  return new Promise(resolve => {
    let done = false;
    const url = new URL(request.url);
    // offline: eerst dit adres; een onbekende pagina valt terug op de app, zoals voorheen
    const fallback = () => caches.open(VERSION).then(c => c.match(sleutel(request), { ignoreSearch: true })
      .then(hit => hit || (isNavigatie ? c.match("index.html").then(h => h || c.match("./")) : undefined)));
    const timer = setTimeout(() => { if (!done) { done = true; fallback().then(resolve); } }, NETWORK_TIMEOUT_MS);
    fetch(request, { cache: "no-cache" }).then(res => {
      if (done) return;
      done = true; clearTimeout(timer);
      if (res && res.ok && res.type === "basic") {
        const copy = res.clone();
        caches.open(VERSION).then(c => {
          c.put(sleutel(request), copy.clone());
          // de app zelf heeft twee adressen (map en index.html): beide bijwerken
          if (isNavigatie && isAppPagina(url)) c.put(new URL(url.pathname === SCOPE ? "index.html" : "./", self.registration.scope).href, copy);
        });
        resolve(res);
      } else {
        fallback().then(hit => resolve(hit || res));
      }
    }).catch(() => {
      if (done) return;
      done = true; clearTimeout(timer);
      fallback().then(hit => resolve(hit || Response.error()));
    });
  });
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Scheiding app en testversie: de app bemoeit zich niet met de submap /test/ (die heeft een eigen service worker).
  if (!IS_TEST && url.pathname.startsWith(SCOPE + "test/")) return;
  // Pagina's: eerst online proberen (altijd de nieuwste versie), offline uit de opslag.
  if (e.request.mode === "navigate") { e.respondWith(networkFirst(e.request, true)); return; }
  // Scripts en manifest van de app: zelfde aanpak als de pagina, zodat ze bij elkaar passen.
  if (APP_FILES.some(f => url.pathname === SCOPE + f)) { e.respondWith(networkFirst(e.request, false)); return; }
  // Tekstherkenning: uit de opslag, anders van het netwerk halen en bewaren voor offline gebruik.
  if (url.origin === location.origin && url.pathname.startsWith(new URL(LAZY_DIR, self.registration.scope).pathname)) {
    e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit ||
      fetch(e.request).then(res => { if (res && res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // Overige bestanden (scripts, lettertypen, iconen): uit de opslag, anders van het netwerk.
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
