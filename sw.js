// Bewaart alle app-bestanden op de telefoon, zodat de app zonder internet werkt.
// Verhoog VERSION bij elke wijziging, dan halen telefoons de nieuwe versie op.
// Eén samenhangende opslag per versie: pagina's en scripts komen altijd uit dezelfde opslag. Een nieuwe versie
// wordt pas actief als ál haar bestanden zijn opgehaald; mislukt er één, dan blijft de vorige versie in gebruik.
// Daarna herlaadt de app zichzelf (index.html, controllerchange), zodat hij nooit twee versies combineert.
// De testversie (submap /test/) heeft een eigen cachenaam, zodat app en testversie elkaars opslag niet wissen.
const IS_TEST = /\/test\/$/.test(new URL(self.registration.scope).pathname);
const PREFIX = IS_TEST ? "crp-doorgeefcode-test-" : "crp-doorgeefcode-";
const VERSION = PREFIX + "v12";
const FILES = [
  "./", "index.html", "installeren.html", "manifest.webmanifest", "teksten.js", "vertalen.js", "iphonehulp.js",
  "lib/JsBarcode.all.min.js", "lib/zxing.min.js", "lib/qrcode.js",
  "fonts/montserrat-latin-400-normal.woff2", "fonts/montserrat-latin-500-normal.woff2", "fonts/montserrat-latin-600-normal.woff2", "fonts/montserrat-latin-700-normal.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"
];
// Tekstherkenning (ZD-code lezen): niet vooraf ophalen, maar bij het eerste gebruik bewaren.
// Zo laadt de app niet trager voor wie alleen barcodes scant, en werkt ZD-code lezen daarna offline.
const LAZY_DIR = "lib/tesseract/";
const SCOPE = new URL(self.registration.scope).pathname;

self.addEventListener("install", e => {
  // cache: "reload" haalt de bestanden echt van de server, niet uit de browsercache,
  // zodat er nooit een oude index.html in de nieuwe versie belandt.
  // Eerst álle bestanden ophalen, pas daarna de opslag vullen: mislukt er één, dan faalt de installatie,
  // blijft er geen halve opslag achter en blijft de vorige versie actief (de browser probeert het later opnieuw).
  e.waitUntil(
    Promise.all(FILES.map(f => fetch(new Request(f, { cache: "reload" })).then(res => {
      if (!res.ok) throw new Error(f + ": " + res.status);
      // inhoud meteen helemaal inlezen, zodat de verbindingen vrijkomen voor de andere bestanden
      return res.blob().then(inhoud => [f, new Response(inhoud, { status: res.status, statusText: res.statusText, headers: res.headers })]);
    })))
      .then(lijst => caches.open(VERSION).then(c => Promise.all(lijst.map(([f, res]) => c.put(f, res)))))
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

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Scheiding app en testversie: de app bemoeit zich niet met de submap /test/ (die heeft een eigen service worker).
  if (!IS_TEST && url.pathname.startsWith(SCOPE + "test/")) return;
  // Pagina's: uit de opslag van deze versie, onder hun eigen adres. Een pagina die niet bij de app hoort
  // (bijvoorbeeld de testpagina) komt van het netwerk en wordt niet bewaard; offline valt die terug op de app.
  if (e.request.mode === "navigate") {
    e.respondWith(caches.open(VERSION).then(c => c.match(sleutel(e.request)).then(hit => hit ||
      fetch(e.request).catch(() => c.match("index.html")))));
    return;
  }
  // Tekstherkenning: uit de opslag, anders van het netwerk halen en bewaren voor offline gebruik.
  if (url.origin === location.origin && url.pathname.startsWith(new URL(LAZY_DIR, self.registration.scope).pathname)) {
    e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit ||
      fetch(e.request).then(res => { if (res && res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // Overige bestanden (scripts, lettertypen, iconen): uit de opslag van deze versie, anders van het netwerk.
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
