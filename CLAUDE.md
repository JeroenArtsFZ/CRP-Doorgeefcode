# CLAUDE.md – ZD code scanner

Context voor Claude bij het werken aan deze repository. Eigenaar: Jeroen Arts (Fonkelzorg). Communiceer in de taal van zijn bericht (meestal Nederlands). Alle teksten in de app zijn Nederlands.

## Wat dit is

Offline webapp (PWA) voor het lab van Fonkelzorg. Een medewerker scant met de telefoon de ZorgDomein-verwijscode (Code 128) van een computerscherm of papieren formulier. De app toont de code groot, zodat de handscanner bij het apparaat (nu het CRP-apparaat) hem leest. In de app staat bewust "het apparaat", zodat hij ook bij andere apparaten past.

- Naam: "ZD code scanner" (vanaf 1.4.0, daarvoor "CRP code scanner"). De repo en het adres heten bewust nog `CRP-Doorgeefcode`: een nieuwe repo-naam verandert het GitHub Pages-adres, en dan krijgen geïnstalleerde apps geen updates meer. De opslagnamen `crp.*` en de cachenaam in `sw.js` blijven ook.
- App: `https://jeroenartsfz.github.io/CRP-Doorgeefcode/`
- Landingspagina met installatieknop: `.../installeren.html`
- Gehost via GitHub Pages vanaf de branch `main`, map root.
- Huidige versie: **1.6.0, proefversie** (altijd licht, startscherm op één scherm, Meer informatie, iPhone-handleiding). De branch `zd-code-lezen` blijft daarnaast als testversie gepubliceerd op `.../CRP-Doorgeefcode/test/`. Zie `LEESMIJ.md` voor de versiegeschiedenis.
- Publicatie via `.github/workflows/pages.yml`: `main` in de hoofdmap, de testbranch in `/test/`. Vereist Pages-bron "GitHub Actions" en de testbranch als toegestane deployment branch van de environment `github-pages`.

## Bestanden

| Bestand | Inhoud |
|---|---|
| `index.html` | De hele app: opmaak, CSS en JS in één bestand (teksten in `teksten.js`) |
| `teksten.js` | Alle teksten van app en landingspagina, per taal (nu alleen `nl`). Jeroen past hier zelf teksten aan |
| `vertalen.js` | Zet de teksten op de pagina: `data-t`, `data-t-attr`, `data-var-*`, en `T.t()` / `T.html()` in de code |
| `iphonehulp.js` | iPhone-handleiding (installeren en camera toestaan) met getekende plaatjes als inline SVG. Eén versie voor app en installatiepagina; alle woorden, ook in de plaatjes, staan in `teksten.js` |
| `installeren.html` | Landingspagina: uitleg, installatieknop per toestel, QR-code voor desktop |
| `sw.js` | Service worker: één samenhangende opslag per versie. Pagina's (ook `installeren.html`) en scripts komen uit die opslag, pagina's onder hun eigen adres. Een nieuwe versie wordt pas actief als al haar bestanden zijn opgehaald; daarna herlaadt de app zichzelf (`controllerchange`, niet als er een code staat of de camera aan is). `lib/tesseract/` wordt bij het eerste gebruik bewaard. De app-service worker bemoeit zich niet met `/test/` |
| `manifest.webmanifest` | Naam "ZD code scanner", korte naam "ZD scanner" |
| `lib/` | JsBarcode 3.11.6, @zxing/library 0.21.3 (UMD), qrcode-generator 1.4.4. Lokaal meegeleverd, nooit via CDN |
| `lib/tesseract/` | Tesseract.js 7.0.0 en tesseract.js-core 7.0.0 (alleen de LSTM-kernen, met en zonder SIMD) en een uitgekleed Engels fast-model (`eng.traineddata.gz`, 0,37 MB). Herkomst en uitkleden: `lib/tesseract/HERKOMST.md` |
| `testpagina.html` | Fictieve testcodes voor ZD-code lezen. Testgereedschap: teksten staan hier bewust in de pagina zelf, niet in `teksten.js` |
| `tests/` | Regressietests (`regressie.js`, Node + Playwright, versie vast in `package.json`/`package-lock.json`). Draaien bij elke pull request via `.github/workflows/tests.yml`. De Pages-workflow publiceert deze map niet |
| `.github/workflows/pages.yml` | Publicatie op GitHub Pages: app en testversie |
| `fonts/` | Montserrat 400/500/600/700 (woff2, OFL, van @fontsource/montserrat 5.3.0) |
| `icons/` | App-iconen in huisstijl (achtergrond `#337d82`, streepjes `#1c2b2c`) |

Er is geen build-stap en er zijn geen dependencies om te installeren.

## Vaste regels (niet wijzigen zonder akkoord van Jeroen)

**Privacy en beveiliging**
- De app slaat geen codes of beelden op en verstuurt zelf niets. Geen analytics, tracking, accounts of scangeschiedenis.
- Geen externe verzoeken: alle scripts, lettertypen en iconen komen uit de repository.
- Lokale opslag alleen voor `crp.torch` (lamp aan/uit) en `crp.cameraId` (gekozen camera). Alleen in de testversie (pad bevat `/test/`) ook `crp.testlog`, en dan alleen met fictieve testcodes (ZD0 + Luhn-controlecijfer); andere codes worden niet vastgelegd.
- Een getoonde code wist zichzelf na `EXPIRE_MIN` = 10 minuten.
- Alleen het gele kader (plus 4% marge) wordt op barcodes geanalyseerd.
- Tekstherkenning (vanaf 1.5.0, tabblad **ZD-code lezen**): alleen de uitsnede van het kader (zonder marge), alleen na een tik op **Lees code**, op de telefoon zelf. Van de tekst wordt alleen een ZD-code gebruikt; de overige tekst en de beelden worden niet bewaard. De herkenner wordt afgesloten als de camera stopt. Tesseract mag niets in de browseropslag zetten (`cacheMethod: "none"`); offline werkt via de service worker. **Bewuste afwijking (keuze Jeroen, 3-12-2026):** 1.5.0 is als proefversie naar `main` gegaan voordat de FG-analyse en voortoets DPIA op de tekstherkenning zijn bijgewerkt, en voordat het meetcriterium (≥95% direct goed bij ~60 pogingen, ook iPhone) is gehaald (eerste meting: 8/9 direct goed, 0 fout bevestigd, één Android). Die aanvulling volgt parallel; daarna kan de proefstatus eraf.
- De camera stopt bij een gevonden code, bij Annuleren en als de app naar de achtergrond gaat.

**Verwijscode**
- Formaat `CODE_FORMAT = /^ZD\d{9}$/`, bijvoorbeeld ZD198632377.
- Een afwijkende code geeft altijd (live scannen, foto en handmatig) de melding "Dit lijkt geen verwijscode" met **Opnieuw** of **Toch gebruiken**.
- Een code wordt pas geaccepteerd na `CONFIRM_READS` = 2 gelijke lezingen. Na Opnieuw wordt dezelfde code 4 seconden genegeerd.
- ZD-code lezen: maximaal `OCR_FRAMES` = 3 beelden, minstens `OCR_AGREE` = 2 gelijke lezingen, daarna altijd de controlestap (uitsnede, aanpasbare code, **Opnieuw** / **Bevestig**). Herstel van bekende verwarringen (Z/2, D/0, gemiste Z) gebeurt in `findCodes`; een herstelde code heeft lagere voorkeur dan een code die al klopte.
- Handmatige invoer (vanaf 1.5.0): ZD staat vast, alleen 9 cijfers; **Toon** werkt pas bij 9 cijfers. Daardoor kan een code die niet met ZD begint handmatig niet meer worden ingevoerd (bewuste keuze van Jeroen, 3-12-2026).

**Proefversie (vanaf 1.5.0)**
- Bij elke start een opstartmelding (`#pilotWarn`): "Let op: proefversie" / "Niet geschikt om extern te delen." met **Begrepen**. Er wordt niets onthouden, dus de melding komt bij elke start terug. Teksten: `proefTitel`, `proefTekst` in `teksten.js`.
- Feedback: regel onderaan het hoofdscherm, "Laat het weten aan Jeroen via Teams" (`feedbackRegel`). De app verstuurt zelf niets.
- Let op: de opstartmelding zegt "niet geschikt om extern te delen", terwijl de VASTE AFSPRAAK in Privacy en veilig delen delen buiten Fonkelzorg toestaat. Bij het opheffen van de proefstatus de melding weghalen; de afspraak is niet gewijzigd.

**Delen**
- Na een tik op Delen verschijnt altijd eerst de privacywaarschuwing "Let op bij delen" met "Wil je doorgaan met delen?" (**Nee** / **Ja, delen**). Alleen bij Ja opent `navigator.share` met de code als tekst. Zonder deelmenu wordt de code naar het klembord gekopieerd.
- De afspraken staan in de uitklapper "Privacy en veilig delen" (vanaf 1.6.0 onder Meer informatie): alleen via Outlook of Teams; buiten Fonkelzorg alleen als het past bij het zorgproces; nooit samen met naam, geboortedatum of BSN; fouten melden bij de praktijkhouder (zonder contactgegevens).

**Hoofdscherm (1.6.0)**
- Volgorde: (opstartmelding proefversie,) header met logo en appnaam, codevak, knop **Code scannen**, uitklapper Handmatige invoer, knop **Meer informatie**. Er is geen statusregel meer onder Code scannen. Uitklappers standaard ingeklapt.
- **Eén scherm (keuze Jeroen, 9-12-2026):** het startscherm past zonder scrollen op één scherm, leeg en met code, in de geïnstalleerde app op telefoons van de laatste 4 jaar. Kleinste maat: iPhone SE (2022), 375×647. Controleer ook 360×740, 390×763 en 430×880. Met Handmatige invoer open en het toetsenbord in beeld hoeft het niet te passen. Daarvoor is de barcode op een scherm lager dan 760px minder hoog (`drawBarcode` in `index.html`); de breedte van de streepjes blijft gelijk.
- **Meer informatie** is een eigen schermvullend scherm met **Terug** (geen venster: volgens de keuzeregel van de styleguide is een venster voor een handeling of bevestiging). Inhoud: Instructie gebruik, Scan tips, iPhone: installeren en camera, Privacy en veilig delen, feedbackregel, versie. Het scherm zet een stap in de geschiedenis, zodat de terugknop van Android het sluit; het scherm volgt die geschiedenis (`popstate`), en zolang het open is staat de pagina eronder op `inert`.
- **Geen verouderde resultaten:** `camPoging` en `fotoPoging` nummeren elke camerastart en foto. Annuleren, een nieuwe code, een nieuwe scan of Wissen maakt een lopende poging ongeldig, zodat een laat resultaat nooit een nieuwere code vervangt. Elke camerastart werkt met een eigen stream, controleert na elke wachtstap (`openStream`, `findTorchCamera`, `video.play`, `setTorch`) of hij nog geldt, en wordt pas daarna de globale `stream`/`track`; een verouderde start stopt alleen zijn eigen stream. Gaat de app tijdens het opstarten naar de achtergrond, dan stopt de camera ook. Delen en kopiëren leggen code en volgnummer (`deelPoging`, `meldingNr`) vast: een late actie kopieert geen nieuwere code, toont geen verouderde melding en sluit geen nieuwere. Terug op Meer informatie doet één `history.back()` tegelijk (`terugBezig`). Streams van een lopende camerastart staan in `lokaleStreams`, zodat Annuleren of de achtergrond ze meteen stopt. Klembordschrijfacties lopen via `schrijfKlembord` in een rij, nooit twee tegelijk; vlak voor het schrijven controleert elke actie opnieuw of hij nog geldt (code niet gewist of vervangen), anders wordt hij overgeslagen.
- **Geen codes in verborgen velden:** bij Wissen, verlopen en een nieuwe code wist `wisTijdelijkeCodes` het meldingveld, de formaatwaarschuwing (als die dicht is), de controlestap en de laatst gelezen code. Sluiten van de melding wist het meldingveld; sluiten van de waarschuwing of de controlestap wist hun code. Zolang de melding het codevak bedekt, is `#result` (Delen, Wissen) `inert`.
- **Geen bevestigingsmeldingen in de layout (keuze Jeroen, 9-12-2026):** een handeling waarvan het resultaat al zichtbaar is, krijgt geen zichtbare melding die de pagina verschuift (zoals "Code gewist." na Wissen; die hoort alleen de schermlezer, via `#srMelding`). Dit volgt de vuistregel van de styleguide van het Gloeicentrum: meld wat de gebruiker niet kan zien. Foutmeldingen blijven zichtbaar.
- **Meldingen over het codevak (keuze Jeroen, 9-12-2026):** fouten, voortgang en aanwijzingen verschijnen als kaart `#melding` over het codevak (zelfde rastercel in `.codearea`), zodat niets verschuift. Functie `melding(soort, sleutel, acties, code)`: soort `fout` (rode rand, `role="alert"`), `bezig` (groene rand, geen knoppen) of `tip` (amber). Een fout of tip krijgt altijd **Sluiten**; bij camera- en fotofouten ook **Gewone foto**. Bij mislukt kopiëren staat de code geselecteerd in de kaart, met de knop **Kopiëren** (nieuwe tik, dus het klembord mag weer). De kaart ligt absoluut over het vak en scrolt zelf, zodat hij het vak ook bij 200% tekst niet oprekt. De kaart verdwijnt bij Sluiten, Escape, een nieuwe scan of een nieuwe code; een getoonde code blijft eronder staan.
- **Altijd licht (vanaf 1.6.0):** `color-scheme: only light` in de meta-tag en de CSS van beide pagina's, zodat een geforceerde donkere modus (zoals Chrome op Android) de app niet donker maakt. De barcode is een afbeelding (canvas → PNG) en geen SVG: afbeeldingen worden in een donkere modus meestal niet omgekleurd. Test met Chromium en `--force-dark-mode --enable-features=WebContentsForceDark`.
- Camerascherm (vanaf 1.5.0): tabbladen **Barcode** (standaard bij elke start) en **ZD-code lezen** bovenaan. In ZD-code lezen staat een vaste gele lijn in het kader en de brede knop **Lees code** direct onder het kader.
- Het codevak is leeg en gevuld even hoog: `.codearea` stapelt het resultaatpaneel (met de klasse `ghost` onzichtbaar gevuld met `ZD000000000`) en het lege vak. Zo blijft de knop op een vaste plek.
- Het lege vak toont een vervaagd **willekeurig** streeppatroon. Dat mag nooit een echte, scanbare barcode worden.

**Teksten (vanaf 1.4.0)**
- Elke tekst die de gebruiker ziet of hoort (ook `aria-label`, `placeholder` en meldingen uit de code) staat in `teksten.js`, nooit letterlijk in HTML of JS. Nieuwe teksten krijgen een sleutel in dezelfde groep en stijl.
- Uitzondering: `<title>`, `<meta name="description">`, `apple-mobile-web-app-title` en `manifest.webmanifest` blijven vast in de bestanden, omdat ze zonder JavaScript worden gelezen.
- Alleen `**vet**` als opmaak. HTML-stukjes (zoals het deelicoon) gaan als `{naam}` via de code mee, nooit in de tabel.
- Teksten gemarkeerd "VASTE AFSPRAAK" (privacy, delen) alleen wijzigen na akkoord van Jeroen.
- Jeroen past zelf teksten aan in `teksten.js`. Haal daarom altijd eerst de laatste versie op voordat je begint.
- Na een wijziging: controleer dat elke `data-t`, `data-t-attr` en `t(...)`-sleutel in `teksten.js` bestaat.

## Huisstijl Fonkelzorg

Vanaf 1.5.0 volgen alle schermen (app, camerascherm, vensters, installatiepagina en de testbalk van de testpagina) de huisstijl voor **apps en het Gloeicentrum** (skill `gloeicentrum-huisstijl`, design system van het Gloeicentrum, 13-11-2026). De tokens staan bovenin de CSS van `index.html` en `installeren.html`:
- Kleuren: `--primary-700 #337d82` (hover `--primary-800 #275f63`, licht `--primary-100 #e3f1f2`, kaartrand `--primary-300 #89c8cc`), `--secondary-700 #e4c800` (alleen accent: kader, merkbalk, lamp; nooit voor tekst op wit), `--success-700 #48aa85`, `--danger-*` voor fouten. Tekst `--ink #1c2b2c` op `--bg #eef1f1`; kleine toelichting in `--ink-3` of donkerder (niet `--muted`/`--faint`). Waarschuwingen (formaatcontrole, delen, testbalk) in de amber `--attentie-*`-tokens.
- Lettertype: alleen **Montserrat** 400/500/600/700 (`fonts/`), body `letter-spacing:-0.01em`, antialiased. Paginakop 20px/700, sectiekop 16px/700, blokkop 15px/700. Codes in Montserrat met `tabular-nums`.
- Bovenaan elke pagina de **merkbalk** (4px, gradient `#F2E559 #E4C800 #8DD0E1 #337D82 #48AA85 #A2D0AA`) en een witte header van 64px met het **algemene logo** (beeldmerk + woordmerk), een dunne verticale lijn en daarnaast de appnaam "ZD code scanner" (16px, 600, `--ink-2`), zoals in het Gloeicentrum. In de app is die appnaam de `h1`; een aparte paginatitel onder de header is er niet meer. Nooit de naam Fonkelzorg zonder beeldmerk.
- Kaarten: wit, rand 1px `--primary-300`, radius 11px, `--shadow-card`. Vensters: radius 16px, `--shadow-pop`. Invoervelden: rand 1,5px `--line`, radius 8px, focus rand `--primary-500` + ring `--focus-ring`.
- Knoppen: radius 7px, gewicht 600, primair `--primary-700` (hover `--primary-800`), secundair rand en tekst `--primary-700` (hover `--primary-100`). Links zonder onderstreping.
- Spacing in stappen van 4, 8, 12, 16, 24, 32px. Breekpunt installatiepagina 900px.

**Bewuste afwijking (keuze Jeroen, 3-12-2026):** de stijlgids heeft geen regels voor mobiele UI. Daarom houden we grote duimknoppen: 64px hoog voor **Code scannen** en **Lees code**, 52px voor de overige knoppen in app en vensters, 56/48px op de installatiepagina, met grotere tekst (1–1,1rem) in plaats van 40px en 13,5px. Kleuren, radius, gewicht en hover volgen wel de stijlgids.

Het nagebootste verwijsscherm op `testpagina.html` gebruikt bewust een systeemlettertype (het lijkt op het echte scherm); alleen de testbalk volgt de huisstijl.

## Nieuwe versie uitbrengen

Bij elke wijziging die op de telefoons moet landen:
1. Verhoog `VERSION` in `sw.js` (nu `v12`; de cachenaam is `crp-doorgeefcode-v12`, in de testversie `crp-doorgeefcode-test-v12`). Zonder deze stap halen telefoons de update niet betrouwbaar op.
2. Pas het versienummer aan in `data-var-versie` van `.version` in `index.html` en van de footer in `installeren.html`.
3. Voeg een regel toe aan de versietabel in `LEESMIJ.md`.
4. Nieuwe bestanden die de app of de installatiepagina nodig heeft, zet je in `FILES` in `sw.js`: alleen wat daar staat, komt in de opslag van de versie. Uitzondering: `lib/tesseract/` wordt niet vooraf opgehaald maar bij het eerste gebruik bewaard (`LAZY_DIR`). Zonder hogere `VERSION` krijgen telefoons de nieuwe pagina niet: de app laadt altijd uit de opslag van de actieve versie.

## Werkwijze met Jeroen

- Werk op een aparte branch en open een pull request. Push nooit direct naar `main`: Jeroen reviewt en merget zelf. Dit is ook het afgesproken wijzigingsbeheer (NEN 7510).
- Vraagt Jeroen eerst iets of zegt hij "nog niet programmeren", beantwoord dan alleen de vraag.
- Bij UI-wijzigingen eerst een mockup laten zien, bijvoorbeeld als screenshots van een testkopie.
- Vat voor het bouwen de afspraken samen en wacht op akkoord.
- Wees eerlijk over wat wel en niet getest is.

## Scannen: Android en iPhone

- Android (Chrome) heeft de ingebouwde `BarcodeDetector`. Safari op iPhone heeft die niet, en daar leest alleen ZXing (JavaScript).
- Vanaf 1.4.0 krijgt ZXing de uitsnede zonder 2× vergroten en probeert hij eerst `GlobalHistogramBinarizer`, daarna `HybridBinarizer`. In een simulatie las dit 11 van 20 lastige situaties, tegen 7 met de oude aanpak. De ingebouwde herkenning (Android) houdt de 2× vergroting.
- Cameratoestemming: iOS vraagt bij elke scan opnieuw, omdat de app de camera na elke scan stopt (privacyregel) en iOS de toestemming niet vasthoudt. Oplossing (1.4.1, door Jeroen getest): in Safari via aA → Website-instellingen → Camera → Sta toe. Vanaf 1.6.0 staat de instructie met getekende plaatjes in `iphonehulp.js`: in de app onder Meer informatie en op de installatiepagina (`#iphone-camera`). Op iPhone toont Scan tips een verwijzing ernaar. De stappen volgen iOS 26 (**•••** → **Deel** → **Zet op beginscherm**, **Open als webapp** aan), met een uitweg voor de deelknop op oudere iOS-versies. De Nederlandse woorden in Safari zijn nog niet op een echte iPhone met iOS 26 gecontroleerd. Na de verhuizing naar `Fonkelzorg/zd-scanner` verdwijnt `installeren.html` (plan bij Gloeicentrum-issue #489); de handleiding in de app blijft. De camera langer laten doorlopen is bewust níet gekozen.
- Onscherpte en te kleine streepjes in beeld zijn de grootste oorzaak van niet lezen. Geen lezer lost dat op.
- Mogelijke vervolgstap als iPhones slecht blijven lezen (nog niet gekozen door Jeroen): een iOS-testbranch met diagnose (camerresolutie, pogingen per seconde) en eventueel zxing-wasm (zxing-cpp, MIT, ongeveer 1 MB, lokaal meeleveren). In de simulatie was zxing-wasm 5 tot 10 keer sneller per poging, maar niet vaker succesvol.

## Testen

Draai na een wijziging aan camera, delen, meldingen, Meer informatie of `sw.js` de regressietests: `node tests/regressie.js`, of `cd tests && npm ci && npx playwright install chromium && npm test` (start zelf een lokale server, nagebootste camera, deelmenu en klembord met vertraagde promises).

Gebruik Playwright met Chromium:
- **Nagebootste camera:** start met `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream --use-file-for-fake-video-capture=<bestand>.y4m` en een telefoon-viewport van 390x844.
- **Testbeelden:** maak een y4m van 720x1280 met ffmpeg. Gebruik een lichte achtergrond (ongeveer RGB 232,234,236). Een donkere achtergrond rond de barcode laat de quiet zone wegvallen en dan faalt het lezen. Zet de barcode met een gehele schaal op de plek van het kader (midden, ongeveer 42% van de hoogte).
- **Zelf te controleren:** formaatcontrole, waarschuwing, delen (zonder `navigator.share` valt het terug op het klembord) en dat de knop op 360, 390 en 430 px breed niet verschuift.
- **Lamp:** te simuleren door `MediaStreamTrack.prototype.getCapabilities` en `applyConstraints` te overschrijven.
- **ZD-code lezen:** testbeelden van 720x1280 met de code als tekst op ongeveer 42% van de hoogte, ruim binnen het kader (begin van de tekst niet tegen de linkerrand: een half afgesneden Z wordt gemist). Open de app via een pad met `/test/` om het testlog te controleren; `window.__ocrTekst` bevat daar de ruwe herkende tekst.
- **Niet te testen in de testbrowser:** de echte lamp en belichting, en de installatieknop op Android. Dat test Jeroen op echte toestellen.

## Technische aandachtspunten volgende versie (review PR #6, niet blokkerend)

- Service worker: `skipWaiting()` en `clients.claim()` koppelen een nieuwe service worker ook aan een app die nog open is (de app herlaadt dan niet als er een code staat of de camera aan is). Overweeg de activatie uit te stellen tot de app niet bezig is, bijvoorbeeld met een bericht van de pagina aan de wachtende service worker.
- Klembord: een wachtende kopieeractie vanuit de melding (`kopieerOpnieuw`) controleert de code en `meldingNr`, maar niet of de melding nog zichtbaar is. Overweeg die controle toe te voegen.

## Openstaand (intern bij Fonkelzorg, niet zelf oppakken zonder vraag)

Broncodebeheer naar een Fonkelzorg-account met tweestapsverificatie, keuze voor de hosting (intranet of GitHub Pages), Content Security Policy, telefoonbeleid, werkinstructie en validatie (ISO 15189), en documentatie (verwerkingsregister, voortoets DPIA, NEN 7510-risicoanalyse, IVDR-kwalificatie). De FG-analyse staat als Claude Docs-document "CRP code scanner – privacy- en beveiligingsanalyse".

Bewust niet gebouwd: piep en flits op de iPhone, camerazoom, barcode op volledig scherm, melding bij een nieuwe versie. Een scangeschiedenis komt er nooit, vanwege de privacy.
