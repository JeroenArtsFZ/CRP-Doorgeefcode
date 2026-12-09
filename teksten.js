// Teksten van de ZD code scanner (app en installatiepagina).
//
// Zo pas je een tekst aan:
// - Verander alleen de tekst tussen de aanhalingstekens. Laat de sleutel links van de dubbele punt staan.
// - Elke regel eindigt met een komma. Een vergeten aanhalingsteken of komma laat de app niet starten.
// - Een aanhalingsteken in de tekst zelf schrijf je als \"
// - **tekst** wordt vetgedrukt. Andere opmaak of HTML werkt hier niet.
// - {min}, {tijd}, {versie}, {deelknop} en dergelijke vult de app zelf in. Laat ze staan.
// - Na een wijziging: verhoog VERSION in sw.js, anders zien telefoons de nieuwe tekst niet.
//
// Niet in deze tabel, omdat ze ook zonder de app gelezen worden (link-voorbeelden, beginscherm):
// de paginatitels en beschrijving in de <head> van index.html en installeren.html, en manifest.webmanifest.
//
// Een nieuwe taal voeg je toe als extra blok naast nl, bijvoorbeeld en: { ... }.
// De app kiest de taal van de telefoon. Ontbreekt een tekst in die taal, dan toont hij de Nederlandse.

window.TEKSTEN = {
  nl: {

    /* ================= App (index.html) ================= */

    // ---------- Hoofdscherm ----------
    titel:            "ZD code scanner",
    houdOnderScanner: "Houd dit scherm onder de scanner",
    barcodeLabel:     "Barcode",                       // voorgelezen door de schermlezer
    gelezenOm:        "Gelezen om {tijd}",
    wordtGewist:      "Wordt over {min} min gewist",
    knopDelen:        "Delen",
    knopGekopieerd:   "Gekopieerd",
    knopWissen:       "Wissen",
    leegVakLabel:     "Nog geen code gescand",         // voorgelezen door de schermlezer
    knopScannen:      "Code scannen",
    versieRegel:      "Versie {versie} · werkt offline",
    feedbackRegel:    "Feedback of een probleem? Laat het weten aan Jeroen via Teams.",
    knopMeerInfo:     "Meer informatie",

    // ---------- Scherm Meer informatie (uitleg, tips, iPhone, privacy, versie) ----------
    meerInfoTitel:    "Meer informatie",
    knopTerug:        "Terug",

    // ---------- Opstartmelding (proefversie) ----------
    proefTitel:       "Let op: proefversie",
    proefTekst:       "Niet geschikt om extern te delen.",

    // ---------- Uitklapper Handmatige invoer ----------
    handmatigTitel:   "Handmatige invoer",
    handmatigVeld:    "9 cijfers",                    // grijze voorbeeldtekst in het veld, achter de vaste letters ZD
    handmatigVeldLabel: "Verwijscode: de 9 cijfers na ZD",   // voorgelezen door de schermlezer
    handmatigHint:    "Typ de 9 cijfers na ZD.",
    handmatigNogEen:  "Nog 1 cijfer.",
    handmatigNogMeer: "Nog {n} cijfers.",
    knopToon:         "Toon",

    // ---------- Uitklapper Instructie gebruik ----------
    instructieTitel:  "Instructie gebruik",
    instructie1:      "Maak een verwijzing aan in Zorgdomein. Open het patiëntbericht om de barcode zichtbaar te maken.",
    instructie2:      "Tik op **Code scannen** en houd de barcode in het gele kader. De app herkent hem vanzelf.",
    instructie3:      "Houd het telefoonscherm onder de scanner van het lab apparaat.",
    instructie4:      "Controleer of de code en het juiste monster bij dezelfde patiënt horen.",
    instructie5:      "Tik op **Wissen**. Na 10 minuten wist de code zichzelf.",
    instructie6:      "Geen barcode in beeld? Kies in het camerascherm **ZD-code lezen**, zet de ZD-code op de gele lijn en tik op **Lees code**. Controleer de gelezen code en tik op **Bevestig**.",

    // ---------- Uitklapper Scan tips ----------
    tipsTitel:        "Scan tips",
    tip1:             "Zoom de ZorgDomein-pagina in (Ctrl +) zodat de barcode groot op het scherm staat. Zet de helderheid van het computerscherm desnoods hoog.",
    tip2:             "Houd de barcode helemaal binnen het gele kader, recht en iets schuin tegen weerspiegeling.",
    tip3:             "Weinig licht bij een papieren formulier? Zet de lamp aan met de lampknop.",
    tip4:             "Zet de helderheid van het telefoonscherm hoog, als het lab apparaat moeite heeft om het af te lezen.",
    tip5:             "ZD-code lezen: houd de telefoon dichtbij en recht voor het scherm, zodat de code groot en scherp in beeld is.",
    tipIphoneCamera:  "Vraagt je iPhone bij elke scan om de camera? Zie **iPhone: installeren en camera** hieronder.",   // alleen zichtbaar op een iPhone

    // ---------- Uitklapper Privacy en veilig delen ----------
    // VASTE AFSPRAAK: alleen wijzigen na akkoord (NEN 7510 / FG)
    privacyTitel:     "Privacy en veilig delen",
    privacy1:         "De app slaat geen patiëntgegevens op. De gegevens verlaten de app of de telefoon niet.",
    privacy2:         "Een verwijscode is een gepseudonimiseerd persoonsgegeven. Ga er zorgvuldig mee om.",
    privacy3:         "**Deel alleen via Outlook of Teams.** Niet via WhatsApp, sms, privémail of andere apps.",
    privacy4:         "Delen buiten Fonkelzorg mag (bijvoorbeeld met een andere zorgverlener of de patiënt), als het past bij het zorgproces en jij het veilig acht.",
    privacy5:         "**Deel de code nooit in combinatie met andere persoonsgegevens, zoals de naam, geboortedatum of BSN.**",
    privacy6:         "Wis de code na gebruik en houd je telefoon tussendoor vergrendeld.",
    privacy7:         "Per ongeluk verkeerd gedeeld? Meld het direct bij de praktijkhouder.",

    // ---------- Scanscherm (camera) ----------
    scannerLabel:     "Code scannen",               // voorgelezen door de schermlezer
    scanKader:        "Plaats de barcode in het gele kader",
    scanKaderUitleg:  "De code wordt automatisch herkend",
    lampAan:          "Lamp aanzetten",                // voorgelezen door de schermlezer
    lampUit:          "Lamp uitzetten",                // voorgelezen door de schermlezer
    knopAnnuleren:    "Annuleren",
    knopCameraWerktNiet: "Scanner werkt niet? Maak een gewone foto",
    tabsLabel:        "Manier van scannen",            // voorgelezen door de schermlezer
    tabBarcode:       "Barcode",
    tabZdCode:        "ZD-code lezen",
    scanZdTitel:      "Zet de ZD-code op de gele lijn",
    scanZdUitleg:     "Houd de telefoon dichtbij en recht voor het scherm",
    knopLeesCode:     "Lees code",
    knopLeesCodeLaden: "Tekstherkenning laden…",
    knopLeesCodeBezig: "Bezig met lezen…",
    knopTypCode:      "Werkt het niet? Typ de code bij Handmatige invoer",
    meldingOcrGeenCode: "Geen ZD-code gevonden. Zet de code op de gele lijn, houd de telefoon stil en probeer opnieuw.",
    meldingOcrOneens: "De code is niet zeker genoeg gelezen. Houd de telefoon stil en dichterbij, en probeer opnieuw.",
    meldingOcrLaadtNiet: "De tekstherkenning kon niet starten. Gebruik het tabblad Barcode of handmatige invoer.",

    // ---------- Controlestap na ZD-code lezen ----------
    controleTitel:    "Klopt deze code?",
    controleUitleg:   "Vergelijk de gelezen code met het scherm of formulier.",
    controleFoto:     "Jouw foto",
    controleFotoLabel: "Uitsnede van de foto",        // voorgelezen door de schermlezer
    controleCode:     "Gelezen code",
    controleAanpassen: "Klopt een teken niet? Tik in het veld en pas het aan.",
    knopBevestig:     "Bevestig",

    // ---------- Alleen in de testversie (/test/) ----------
    testTitel:        "Testversie.",
    testUitleg:       "Gebruik alleen fictieve testcodes van de",
    testLinkTestpagina: "testpagina",
    testStand:        "Testlog: {n} pogingen · {pct}% direct goed · {fout}× fout bevestigd · {niet}× niet gelezen",
    testKnopExport:   "Log exporteren (CSV)",
    testKnopWis:      "Log wissen",
    testWisVraag:     "Het testlog wissen?",
    testGeenTestcode: "(geen testcode)",

    // ---------- Waarschuwing bij delen ----------
    // VASTE AFSPRAAK: alleen wijzigen na akkoord (NEN 7510 / FG)
    delenTitel:       "Let op!",
    delenTekst:       "Deel de verwijscode alleen via **Outlook** of **Teams**, en nooit samen met naam, geboortedatum of BSN.",
    delenMeerInfo:    "Lees meer onder **Meer informatie** › **Privacy en veilig delen**.",
    delenVraag:       "Wil je doorgaan met delen?",
    knopNee:          "Nee",
    knopJaDelen:      "Ja",

    // ---------- Waarschuwing afwijkende code ----------
    warnTitel:        "Dit lijkt geen verwijscode",
    warnUitleg:       "Een ZD code bestaat uit ZD gevolgd door 9 cijfers. Gelezen is:",
    warnLeeg:         "(leeg)",
    warnControle:     "Controleer of je de juiste barcode hebt gescand.",
    knopOpnieuw:      "Opnieuw",
    knopTochGebruiken: "Toch gebruiken",

    // ---------- Meldingen over het codevak ----------
    meldingVulCodeIn:     "Vul eerst een code in.",
    meldingGewist:        "Code gewist.",                  // alleen voor de schermlezer, niet zichtbaar
    meldingNietTonen:     "Deze code kan niet als Code 128 worden getoond. Controleer de invoer.",
    meldingKopierenMislukt: "Kopiëren lukte niet automatisch. Tik op **Kopiëren**, of houd de code ingedrukt en kies Kopieer.",
    meldingCameraGeenToestemming: "De app mag de camera niet gebruiken. Geef toestemming in de instellingen, of gebruik handmatige invoer.",
    meldingCameraStartNiet: "De camera kon niet starten. Probeer het opnieuw of gebruik handmatige invoer.",
    knopFoto:             "Gewone foto",
    knopSluiten:          "Sluiten",
    knopKopieren:         "Kopiëren",
    meldingBarcodeLezen:  "Barcode lezen…",
    meldingGeenBarcode:   "Geen barcode gevonden. Zoom de pagina op de computer verder in en maak de foto recht van voren.",
    meldingNieuweFoto:    "Maak een nieuwe foto of scan opnieuw.",


    /* ================= Installatiepagina (installeren.html) ================= */

    // ---------- Bovenste deel ----------
    instKicker:       "Innoveren aan de achterkant",
    instKop:          "Breng een Zorgdomein code gemakkelijk over naar het lab apparaat, zonder overtypen",
    instIntro:        "Scan de code op het computerscherm met je telefoon. De app onthoudt de barcode, tot je hem onder de scanner van het lab apparaat houdt.",
    knopInstalleren:  "App installeren",
    instHint:         "Gratis, zonder app store. Werkt daarna zonder internet.",
    instHintEenTik:   "Eén tik, zonder app store. Werkt daarna zonder internet.",   // als de browser een installatieknop aanbiedt
    instHintComputer: "Bedoeld voor je telefoon. Scan hieronder de QR-code om deze pagina op je telefoon te openen.",
    instStaatErAl:    "De app staat al op je telefoon.",
    instAlInGebruik:  "Je gebruikt de app al vanaf je telefoon.",
    instGelukt:       "Gelukt. De app staat nu op je telefoon als ZD scanner.",
    knopOpenInBrowser: "App openen in de browser",
    knopOpen:         "App openen",

    // ---------- Voorbeeldtelefoon (gebruikt ook titel, knopScannen en houdOnderScanner) ----------
    voorbeeldCode:    "ZD123456789",
    voorbeeldKnopWissen: "Wissen",
    voorbeeldOnderschrift: "Voorbeeldweergave",

    // ---------- Zo werkt het ----------
    zoWerktHet:       "Zo werkt het",
    stap1Titel:       "Maak een verwijzing",
    stap1Tekst:       "Open het patiëntbericht om de barcode zichtbaar te maken.",
    stap2Titel:       "Scan met je telefoon",
    stap2Tekst:       "Tik op **Code scannen** en houd de barcode in het gele kader. De app herkent hem vanzelf.",
    stap3Titel:       "Houd hem onder de scanner",
    stap3Tekst:       "Loop naar het lab apparaat en houd het telefoonscherm onder de scanner.",

    // ---------- Veilig en eenvoudig ----------
    veiligTitel:      "Veilig en lokaal",
    feit1Titel:       "De app slaat geen patiëntgegevens op",
    feit1Tekst:       "Scannen en analyseren gebeuren op de telefoon zelf. Gegevens worden alleen verstuurd als je daar zelf voor kiest.",
    feit2Titel:       "Alleen binnen het kader",
    feit2Tekst:       "De app analyseert alleen het beeld binnen het gele kader. Bij ZD-code lezen gebruikt hij alleen de ZD-code; andere tekst wordt niet bewaard.",
    feit3Titel:       "Code wist zichzelf",
    feit3Tekst:       "Na 10 minuten verdwijnt de code automatisch, er wordt geen geschiedenis bijgehouden.",
    feit4Titel:       "Werkt zonder internet",
    feit4Tekst:       "Na de installatie is een internetverbinding niet meer nodig.",

    // ---------- Installeren op je toestel ----------
    toestelTitel:     "Installeren op je toestel",
    jouwToestel:      "Jouw toestel",
    deelknopLabel:    "deelknop",                      // voorgelezen door de schermlezer bij het deelicoon
    iphoneTitel:      "iPhone",
    iphone1:          "Open deze pagina in **Safari**.",
    iphone2:          "Tik op **•••** naast de adresbalk en dan op **Deel**. Op een oudere iPhone tik je meteen op de deelknop {deelknop}.",
    iphone3:          "Kies **Zet op beginscherm** en tik op **Voeg toe**. Plaatjes van elke stap staan hieronder.",
    androidTitel:     "Android",
    android1:         "Open deze pagina in **Chrome**.",
    android2:         "Tik op **App installeren** bovenaan deze pagina.",
    android3:         "Lukt dat niet: tik op het menu **⋮** en kies **App installeren** of **Toevoegen aan startscherm**.",
    computerTitel:    "Vanaf de computer?",
    computerTekst:    "Scan deze QR-code met de camera van je telefoon.",
    qrLabel:          "QR-code naar deze pagina",      // voorgelezen door de schermlezer
    voetVersie:       "ZD code scanner · versie {versie}",

    // ---------- Venster na een tik op App installeren ----------
    hulpTitel:        "Zet de app op je telefoon",
    knopBegrepen:     "Begrepen",
    // geopend in een andere app, zoals mail of Teams
    hulpInApp1:       "Deze pagina is geopend in een andere app, bijvoorbeeld je mail. Daar kun je niet installeren.",
    hulpInApp2Iphone: "Tik op het menu en kies **Open in Safari**.",
    hulpInApp2Android: "Tik op het menu **⋮** en kies **Openen in Chrome**.",
    hulpInApp3:       "Tik daar opnieuw op **App installeren**.",
    // iPhone met Safari
    hulpIphone1:      "Tik op **•••** naast de adresbalk en dan op **Deel**. Op een oudere iPhone tik je meteen op de deelknop {deelknop}.",
    hulpIphone2:      "Scroll naar beneden en kies **Zet op beginscherm**.",
    hulpIphone3:      "Tik rechtsboven op **Voeg toe**. De app staat nu als **ZD scanner** op je beginscherm.",
    // iPhone met een andere browser (Chrome, Firefox, Edge)
    hulpIphoneAnders1: "Open deze pagina in **Safari**. Dat gaat het makkelijkst.",
    hulpIphoneAnders2: "Tik daar op **•••** naast de adresbalk en dan op **Deel**.",
    hulpIphoneAnders3: "Kies **Zet op beginscherm** en tik op **Voeg toe**.",
    hulpIphoneCamera: "Zet daarna de camera één keer op **Sta toe**, zie **iPhone: installeren en camera** op deze pagina.",   // laatste stap, iPhone met Safari en met een andere browser
    hulpIphoneNotitie: "Apple staat geen installatieknop op websites toe. Daarom gaat het op een iPhone via het deelmenu. Het duurt maar een paar seconden.",
    // Android
    hulpAndroid1:     "Tik rechtsboven op het menu **⋮** van de browser.",
    hulpAndroid2:     "Kies **App installeren** of **Toevoegen aan startscherm**.",
    hulpAndroid3:     "Bevestig met **Installeren**.",
    hulpAndroidNotitie: "Staat de app al op je telefoon? Dan biedt de browser installeren niet nog een keer aan. Open hem dan via je startscherm.",
    // computer
    hulpComputer1:    "Richt de camera van je telefoon op de QR-code onderaan deze pagina.",
    hulpComputer2:    "Tik op de link die verschijnt.",
    hulpComputer3:    "Tik op je telefoon op **App installeren**.",


    /* ================= iPhone-handleiding (iphonehulp.js, in de app en op de installatiepagina) ================= */
    iphoneHulpTitel:  "iPhone: installeren en camera",
    iphoneInstalKop:  "App op je beginscherm zetten",
    iphoneInstal1:    "Open de app in **Safari**. Tik rechts naast de adresbalk op **•••**.",
    iphoneInstal2:    "Tik op **Deel**.",
    iphoneInstal3:    "Scroll naar beneden en tik op **Zet op beginscherm**.",
    iphoneInstal4:    "Laat **Open als webapp** aan staan en tik op **Voeg toe**. De app staat nu als **ZD scanner** op je beginscherm.",
    iphoneInstalOuder: "Zie je geen **•••**, maar wel de deelknop {deelknop} onderin? Tik daarop en ga verder bij stap 3.",
    iphoneCameraKop:  "Camera één keer toestaan",
    iphoneCameraWaarom: "Anders vraagt je iPhone bij elke scan opnieuw om de camera.",
    iphoneCam1:       "Open **Safari** (niet de app) en ga naar {adres}.",
    iphoneCam2:       "Tik links in de adresbalk op het menu-icoon. Op een oudere iPhone staat daar **aA**.",
    iphoneCam3:       "Tik op **Website-instellingen**.",
    iphoneCam4:       "Zet **Camera** op **Sta toe**.",
    iphoneCam5:       "Open de app opnieuw vanaf je beginscherm. Hij vraagt nu niet meer bij elke scan om de camera.",
    iphonePlaatjesNoot: "De plaatjes zijn voorbeelden. Op jouw iPhone kan het er iets anders uitzien, afhankelijk van de iOS-versie.",
    // woorden in de plaatjes: zoals ze op een Nederlandstalige iPhone staan
    illDeel:          "Deel",
    illZetOpBeginscherm: "Zet op beginscherm",
    illAnnuleer:      "Annuleer",
    illVoegToe:       "Voeg toe",
    illAppNaam:       "ZD scanner",
    illOpenAlsWebapp: "Open als webapp",
    illWebsiteInstellingen: "Website-instellingen",
    illCamera:        "Camera",
    illStaToe:        "Sta toe",
  },
};
