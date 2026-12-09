# ZD code scanner, offline app (PWA) – versie 1.6.0 (proefversie)

Deze map is een complete webapp. Hij wordt één keer via een https-adres op de telefoon geïnstalleerd. Daarna werkt hij zonder internet.

Alles gebeurt op de telefoon zelf: barcode scannen binnen het gele kader, lezen en groot tonen. Het camerabeeld wordt nergens opgeslagen. Er gaan geen gegevens naar de server waar de bestanden staan. Op de telefoon bewaart de app alleen zichzelf en twee instellingen: of de lamp aan stond en welke camera wordt gebruikt. Delen gebeurt alleen als de gebruiker daar zelf voor kiest.

## Inhoud

| Bestand | Functie |
|---|---|
| `index.html` | De app |
| `installeren.html` | Landingspagina met uitleg en installatieknop. Deel deze link met collega's |
| `manifest.webmanifest` | Naam, icoon en weergave als app |
| `sw.js` | Zorgt dat de app offline werkt |
| `teksten.js` | Alle teksten van de app en de landingspagina. Hier pas je teksten aan |
| `iphonehulp.js` | iPhone-handleiding met getekende plaatjes, in de app en op de landingspagina. De woorden staan in `teksten.js` |
| `vertalen.js` | Zet de teksten uit `teksten.js` op de pagina. Niet aanpassen |
| `lib/` | Scanbibliotheken (JsBarcode, ZXing), QR-generator en tekstherkenning (`lib/tesseract/`), lokaal meegeleverd |
| `testpagina.html` | Fictieve ZD-codes om ZD-code lezen te testen (alleen voor testen) |
| `tests/` | Regressietests (`regressie.js`, Playwright): vertraagde en overlappende acties (camera, delen en kopiëren, Terug), codes volledig wissen, offline werken en updates. Versie vastgelegd in `tests/package.json` en `package-lock.json`. Draaien automatisch bij elke pull request (`.github/workflows/tests.yml`). Wordt niet gepubliceerd |
| `fonts/` | Huisstijllettertype Montserrat |
| `icons/` | App-iconen |
| `CLAUDE.md` | Context en afspraken voor Claude bij verder werken in Claude Code |

## Stap 1: de map online zetten (eenmalig)

Kies één van deze opties en overleg met ICT welke past binnen jullie beleid. Het adres moet met **https** beginnen.

**A. Intranet of interne webserver (voorkeur)**
Zet de inhoud van de map in een eigen map op de webserver, bijvoorbeeld `https://intranet.fonkelzorg.nl/crp/`. Je hoeft niets in te stellen.

**B. GitHub Pages (gratis)**
1. Maak een account op github.com en een nieuwe repository, bijvoorbeeld `crp-doorgeefcode`.
2. Kies *Add file → Upload files* en sleep de **inhoud** van deze map erin (dus `index.html` moet bovenin staan).
3. Ga naar *Settings → Pages*, kies bij *Branch* `main` en klik op *Save*.
4. Na een minuut staat de app op `https://<gebruikersnaam>.github.io/crp-doorgeefcode/`.

**C. Netlify (gratis)**
Maak een account op netlify.com, kies *Add new site → Deploy manually* en sleep deze map in het venster. Je krijgt dan meteen een https-adres.

## Stap 2: installeren op de telefoon

Open het adres één keer met internet.

- **iPhone:** open het in **Safari**, tik op de deelknop en kies **Zet op beginscherm**.
- **Android:** open het in **Chrome**, tik op het menu met de drie puntjes en kies **App installeren** of **Toevoegen aan startscherm**.

Open de app daarna één keer vanaf het beginscherm. Vanaf dat moment werkt hij ook in vliegtuigmodus.

## Een nieuwe versie uitbrengen

1. Pas de bestanden aan.
2. Verhoog in `sw.js` het versienummer, bijvoorbeeld `crp-doorgeefcode-v1` naar `crp-doorgeefcode-v2`.
3. Zet de bestanden opnieuw online.

Vanaf versie 1.1.1 haalt de app bij elke start met internet de nieuwste versie op en ververst hij zichzelf. Dat gebeurt nooit terwijl er een code op het scherm staat of de camera aan is. GitHub Pages heeft na het uploaden een paar minuten nodig voordat de nieuwe versie overal zichtbaar is.

## Testversie (/test/)

De branch `zd-code-lezen` wordt automatisch gepubliceerd op `https://jeroenartsfz.github.io/CRP-Doorgeefcode/test/`. De echte app (branch `main`) blijft op het gewone adres. Dit regelt `.github/workflows/pages.yml`.

Eenmalig nodig in GitHub (Settings van de repository):
1. **Pages** → Source: **GitHub Actions**.
2. **Environments** → `github-pages` → Deployment branches: voeg `zd-code-lezen` toe.

Zo test je:
1. Open op de computer `.../test/testpagina.html`. Die toont fictieve testcodes (ZD0 + 8 cijfers, het laatste is een controlecijfer). Met de spatiebalk krijg je een nieuwe code; de lettergrootte is instelbaar.
2. Open op de telefoon `.../test/` (eventueel installeren; dat wordt een aparte app naast de echte). Bovenaan staat een gele testbalk.
3. Lees de codes met **ZD-code lezen** en bevestig ze, net als in het echte gebruik. Pas een fout gelezen teken aan voordat je bevestigt.
4. De testbalk telt mee: pogingen, percentage direct goed, fout bevestigd en niet gelezen. Met **Log exporteren (CSV)** deel of download je het log.

Het testlog bestaat alleen in de testversie (`crp.testlog` op de telefoon) en bewaart alleen fictieve testcodes; van andere codes wordt niets vastgelegd. Doel: minstens 95% direct goed en 0 keer fout bevestigd.

## Teksten aanpassen

Alle teksten staan in `teksten.js`, gegroepeerd per scherm. Elke regel is een sleutel met een tekst, bijvoorbeeld `knopWissen: "Klaar, wissen",`.

- Pas alleen de tekst tussen de aanhalingstekens aan. De sleutel links laat je staan.
- `**tekst**` wordt vetgedrukt. Laat `{min}`, `{tijd}`, `{versie}` en `{deelknop}` staan, die vult de app zelf in.
- Een vergeten aanhalingsteken of komma laat de app niet starten. Hij toont dan een melding in plaats van een leeg scherm.
- Teksten met "VASTE AFSPRAAK" (privacy en delen) wijzig je alleen na akkoord.
- Verhoog daarna `VERSION` in `sw.js`, net als bij elke andere wijziging.
- Niet in `teksten.js`: de paginatitels en beschrijving in de `<head>` van beide pagina's en `manifest.webmanifest`. Die worden gelezen zonder dat de app draait, bijvoorbeeld voor een linkvoorbeeld in Teams of de naam op het beginscherm.

**Andere taal.** Voeg in `teksten.js` naast `nl: { ... }` een blok toe, bijvoorbeeld `en: { ... }`, met dezelfde sleutels. De app kiest de taal van de telefoon. Ontbreekt een tekst in die taal, dan toont hij de Nederlandse.

## Goed om te weten

- Op een iPhone kan iOS bij elke start van de app opnieuw om cameratoestemming vragen. Dat is een beperking van Apple. De oplossing (camera één keer toestaan in Safari) staat met plaatjes onder **Meer informatie** › **iPhone: installeren en camera**.
- Start de camera niet, dan toont de app een melding over het codevak met de knop **Gewone foto** als reserve.
- **Proefversie (vanaf 1.5.0):** bij elke start toont de app de melding "Let op: proefversie" met **Begrepen**. Onderaan staat waar feedback naartoe kan (Jeroen, via Teams).
- **ZD-code lezen:** tabblad in het camerascherm. Zet de ZD-code op de gele lijn en tik op **Lees code**. De app neemt maximaal 3 beelden en accepteert een code pas als 2 lezingen gelijk zijn. Daarna volgt altijd de controlestap (uitsnede en gelezen code naast elkaar, aanpassen kan, dan **Bevestig**). Alleen het kader wordt gelezen; van de tekst wordt alleen de ZD-code bewaard, beelden en overige tekst verdwijnen meteen. De tekstherkenning (ongeveer 1,5 MB gecomprimeerd) laadt pas bij het eerste gebruik van het tabblad en werkt daarna offline.
- **Handmatige invoer:** ZD staat vast, je typt alleen de 9 cijfers. Een geplakte complete code (ook met punt) wordt opgeschoond.
- **Lamp:** de lampknop verschijnt alleen op toestellen die het ondersteunen (Android met Chrome, iPhone vanaf ongeveer iOS 17.5). De keuze wordt onthouden.
- **Belichting:** waar het toestel het ondersteunt, meet de camera licht en scherpte op het gele kader.
- **Formaatcontrole:** een verwijscode is `ZD` gevolgd door 9 cijfers. Bij een afwijkende code toont de app "Dit lijkt geen verwijscode" met de keuze **Opnieuw** of **Toch gebruiken**. Het formaat staat in `CODE_FORMAT` in `index.html`.
- **Delen:** na een tik op Delen toont de app eerst een privacywaarschuwing met de vraag "Wil je doorgaan met delen?". Alleen bij **Ja, delen** opent het deelmenu met de code als tekst. Zonder deelmenu kopieert hij de code naar het klembord.
- **Meer informatie:** knop op het startscherm. Opent een eigen scherm met Instructie gebruik, Scan tips, iPhone: installeren en camera, Privacy en veilig delen, de feedbackregel en de versie. Zo past het startscherm op één scherm.
- **Altijd licht:** de app doet niet mee met een donkere modus, zodat de barcode zwart op wit blijft.
- **Privacy en veilig delen:** uitklapper onder Meer informatie met de afspraken: alleen Outlook of Teams, nooit samen met naam, geboortedatum of BSN, fouten melden bij de praktijkhouder.
- De code wordt na 10 minuten automatisch gewist. Dat stel je in bij `EXPIRE_MIN` in `index.html`.
- Leg het gebruik vast in het kwaliteitssysteem van het lab, net als bij andere werkwijzen rond monsteridentificatie.
- De bibliotheken JsBarcode, ZXing en de QR-generator vallen onder open-sourcelicenties (MIT), Tesseract.js en het taalmodel onder Apache-2.0, de lettertypen onder de SIL Open Font License. De licentieteksten staan in `lib/` en `fonts/`.

## Bijwerken van 1.0 naar 1.1 op GitHub

1. Pak de zip uit.
2. Kies in de repository **Add file → Upload files** en sleep opnieuw de hele inhoud van de map erin. Bestaande bestanden worden overschreven en de nieuwe map `fonts` wordt toegevoegd.
3. Klik op **Commit changes**. Na een paar minuten staat de nieuwe versie online.
4. Open de app op de telefoon met internet, sluit hem en open hem opnieuw. Onderaan staat dan "Versie 1.1".
5. De naam onder het icoon ("ZD scanner") en het nieuwe icoon verschijnen op een iPhone pas als je de app verwijdert en opnieuw op het beginscherm zet.

## Eenmalig: van 1.0 of 1.1 naar 1.1.1

Oudere versies hielden de bewaarde app vast. Na het uploaden van 1.1.1: sluit de app helemaal (veeg hem weg uit het overzicht van geopende apps) en open hem opnieuw met internet, eventueel twee keer. Staat er daarna nog steeds een oude versie, verwijder de app dan van het beginscherm en zet hem opnieuw neer.

## Landingspagina

Deel met collega's het adres van `installeren.html`, bijvoorbeeld `https://jeroenartsfz.github.io/CRP-Doorgeefcode/installeren.html`. De pagina legt uit wat de app doet en heeft een installatieknop:

- **Android (Chrome, Edge, Samsung Internet):** de knop opent direct het installatievenster van de browser.
- **iPhone:** Apple staat geen installatieknop toe. De knop toont daarom de drie stappen via het deelmenu.
- **Computer:** de pagina toont een QR-code waarmee je hem op je telefoon opent.

## Versies

| Versie | Wijzigingen |
|---|---|
| 1.0 | Eerste offline versie |
| 1.1 | Huisstijl Fonkelzorg, live scannen binnen een kader |
| 1.1.1 | Updates komen betrouwbaar binnen; landingspagina |
| 1.2 | Lampknop, belichting op het kader, deelknop, controle op het formaat van de verwijscode |
| 1.3 | Uitklapper Privacy en veilig delen, privacywaarschuwing bij elke keer delen |
| 1.3.1 | Rustiger hoofdscherm: knop Code scannen onder het codevak op een vaste plek, vervaagde voorbeeldbarcode als leeg vak, uitleg naar uitklapper Instructie gebruik, uitklappers hernoemd |
| 1.4.0 | Nieuwe naam ZD code scanner en "het apparaat" in plaats van "het CRP-apparaat". Beter scannen op iPhone. Alle teksten staan in `teksten.js`, voorbereid op meer talen |
| 1.4.1 | iPhone: instructie "camera één keer toestaan" op de installatiepagina en als laatste stap in het installatievenster, plus een tip onder Scan tips (alleen op iPhone) |
| 1.5.0 (proefversie) | Camerascherm met tabbladen **Barcode** en **ZD-code lezen**: de ZD-code als tekst lezen (Tesseract.js, op de telefoon), met verplichte controlestap. Handmatige invoer met vaste ZD en alleen 9 cijfers. Alle schermen en de installatiepagina in de huisstijl voor apps (Gloeicentrum): merkbalk, header met logo, alleen Montserrat; grote duimknoppen als bewuste afwijking. Testpagina met fictieve codes en testlog (alleen in /test/) |
| 1.6.0 (proefversie) | App blijft altijd licht, ook bij een geforceerde donkere modus; de barcode is een afbeelding, zwart op wit. Startscherm past op één scherm (geïnstalleerde app, telefoons van de laatste 4 jaar): uitleg, tips, privacy, feedback en versie staan in het nieuwe scherm **Meer informatie**, en op lage telefoons is de barcode minder hoog. iPhone-handleiding met getekende plaatjes (installeren via iOS 26 en ouder, camera één keer toestaan), in de app en op de installatiepagina. Geen zichtbare melding meer na Wissen. Fouten, voortgang en aanwijzingen verschijnen als kaart over het codevak, met **Gewone foto** en **Sluiten**, zodat de knoppen niet verschuiven. Mislukt kopiëren krijgt een knop **Kopiëren**. Een foto die nog gelezen wordt vervangt nooit een nieuwere code, en een geannuleerde of naar de achtergrond gestuurde camerastart stopt alleen de eigen camera en geeft geen melding. Een late deel- of kopieeractie kopieert geen nieuwere code en vervangt of sluit geen nieuwere melding; snel vaker op **Terug** tikken gaat één stap terug (n.a.v. reviews). Codes verdwijnen bij Wissen, verlopen en een nieuwe code ook uit meldingen, de formaatwaarschuwing en de controlestap. Kopiëren schrijft nooit twee keer tegelijk naar het klembord. Zolang een melding het codevak bedekt, zijn Delen en Wissen niet bereikbaar. Service worker: één samenhangende opslag per versie, die pas actief wordt als alle bestanden binnen zijn (nooit pagina en script van verschillende versies), elke pagina onder zijn eigen adres (de installatiepagina overschrijft de app niet meer), en de app laat de testversie met rust. Een kopie die in de rij wacht, wordt overgeslagen als de code intussen is gewist of vervangen. Getekende plaatjes van de iPhone-handleiding tonen de juiste kleuren. Regressietests in `tests/`, automatisch bij elke pull request. Voorbeeldknop op de installatiepagina heet **Wissen** |
