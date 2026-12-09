// Regressietests voor gelijktijdige en vertraagde acties (herreview PR #6).
// Draaien vanuit de hoofdmap van de repo:  node tests/regressie.js
// Vereist Node en Playwright met Chromium. Start zelf een lokale webserver; verstuurt niets naar buiten.
// Camera, deelmenu en klembord zijn nagebootst met kunstmatig vertraagde promises.
const http=require("http"), fs=require("fs"), path=require("path");
const {chromium}=require("playwright");
const ROOT=path.join(__dirname,"..");
const TYPES={".html":"text/html",".js":"text/javascript",".webmanifest":"application/manifest+json",".woff2":"font/woff2",".png":"image/png",".svg":"image/svg+xml",".gz":"application/gzip",".wasm":"application/wasm"};

// Nabootsing in de pagina: streams uit een canvas, vertragingen per aanroep in __cfg.
function nabootsing(){
  if(location.protocol!=="http:") return;
  const wacht=ms=>new Promise(r=>setTimeout(r,ms||0));
  window.__streams=[];
  window.__cfg={gum:[], enum:[], play:[], torch:[], torchFout:[], share:[], clip:[], exec:[], devices:1, torchCap:false};
  const volgende=(lijst,stand)=>lijst.length?lijst.shift():stand;
  function maakStream(){
    const c=document.createElement("canvas"); c.width=64; c.height=64; c.getContext("2d").fillRect(0,0,8,8);
    const s=c.captureStream(5), t=s.getVideoTracks()[0];
    t.getCapabilities=()=>__cfg.torchCap?{torch:true}:{};
    t.getSettings=()=>({deviceId:"cam"+__streams.length, facingMode:"environment"});
    t.applyConstraints=async c=>{ if(!(c.advanced&&"torch" in c.advanced[0])&&!("torch" in c)) return;
      const fout=volgende(__cfg.torchFout,false); await wacht(volgende(__cfg.torch,0)); if(fout) throw new Error("geen lamp") };
    __streams.push(s); return s;
  }
  navigator.mediaDevices.getUserMedia=async()=>{ const g=volgende(__cfg.gum,{ms:0}); await wacht(g.ms);
    if(g.fout) throw Object.assign(new Error("x"),{name:g.fout}); return maakStream() };
  navigator.mediaDevices.enumerateDevices=async()=>{ await wacht(volgende(__cfg.enum,0));
    return Array.from({length:__cfg.devices},(_,i)=>({kind:"videoinput",deviceId:"cam"+i,label:"back "+i})) };
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=async function(){ await wacht(volgende(__cfg.play,0)); try{ await play.call(this) }catch(e){} };
  window.__kopie=[];
  Object.defineProperty(navigator,"share",{configurable:true,value:async()=>{ const g=volgende(__cfg.share,{ms:0,fout:"NotAllowedError"});
    await wacht(g.ms); if(g.fout) throw Object.assign(new Error("x"),{name:g.fout}) }});
  window.__klembord={bezig:0, max:0, gestart:[]};
  Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async t=>{ const g=volgende(__cfg.clip,{ms:0});
    __klembord.bezig++; __klembord.max=Math.max(__klembord.max,__klembord.bezig); __klembord.gestart.push(t);
    try{ await wacht(g.ms); if(g.fout) throw new Error("nee"); __kopie.push(t) } finally { __klembord.bezig-- } }}});
  window.__exec=[];
  document.execCommand=c=>{ const ok=volgende(__cfg.exec,false); __exec.push(ok); if(ok) __kopie.push(document.getElementById("meldingCode").value); return ok };
  let zicht="visible";
  Object.defineProperty(document,"visibilityState",{configurable:true,get:()=>zicht});
  window.__achtergrond=()=>{ zicht="hidden"; document.dispatchEvent(new Event("visibilitychange")) };
}

(async()=>{
  const wacht=ms=>new Promise(r=>setTimeout(r,ms));
  // De server kan een "versie" in pagina's, teksten.js en sw.js zetten (voor de updatetests),
  // en serveert dezelfde bestanden ook onder /test/ (de testversie, met eigen versie "T").
  // serverFout: bestanden die nu een serverfout geven; serverVertraging: bestanden die zoveel ms later komen.
  let versie="A", serverFout=new Set(), serverVertraging={};
  const server=http.createServer(async(req,res)=>{
    let rel=decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/,""), v=versie;
    if(rel.startsWith("test/")){ rel=rel.slice(5); v="T" }
    if(!rel||rel.endsWith("/")) rel+="index.html";
    if(serverVertraging[rel]) await wacht(serverVertraging[rel]);
    if(serverFout.has(rel)){ res.writeHead(500); return res.end() }
    const f=path.join(ROOT,rel);
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){ res.writeHead(404); return res.end() }
    const type=TYPES[path.extname(f)]||"application/octet-stream";
    res.setHeader("Cache-Control","no-store");
    if(/\.html$/.test(f)){ res.writeHead(200,{"Content-Type":type}); return res.end(fs.readFileSync(f,"utf8").replace("<head>",`<head><meta name="testversie" content="${v}">`)) }
    if(rel==="teksten.js"){ res.writeHead(200,{"Content-Type":type}); return res.end(fs.readFileSync(f,"utf8")+`\n;window.__jsVersie="${v}";`) }
    if(rel==="sw.js"){ res.writeHead(200,{"Content-Type":type}); return res.end(fs.readFileSync(f,"utf8").replace(/"v(\d+)"/,`"v$1-${v}"`)) }
    res.writeHead(200,{"Content-Type":type}); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const BASIS=`http://127.0.0.1:${server.address().port}/`, URL_APP=BASIS+"index.html";
  const browser=await chromium.launch();
  let fouten=0, geslaagd=0;
  const ok=(naam,voorwaarde,extra)=>{ if(voorwaarde) geslaagd++; else fouten++; console.log((voorwaarde?"OK   ":"FOUT ")+naam+(extra?"  ("+extra+")":"")) };

  async function pagina(cfg, opslag){
    versie="A"; serverFout=new Set(); serverVertraging={};
    const ctx=await browser.newContext({viewport:{width:390,height:844}, serviceWorkers:"block"});
    const p=await ctx.newPage(); p.__fouten=[]; p.on("pageerror",e=>p.__fouten.push(e.message));
    await p.addInitScript(nabootsing);
    if(opslag) await p.addInitScript(o=>{ if(location.protocol!=="http:") return; for(const k in o) localStorage.setItem(k,o[k]) }, opslag);
    await p.goto("about:blank"); await p.goto(URL_APP); await p.click("#pilotOk");
    if(cfg) await p.evaluate(c=>Object.assign(__cfg,c), cfg);
    return p;
  }
  const camStatus=p=>p.evaluate(()=>({
    live:__streams.map(s=>s.getVideoTracks()[0].readyState==="live"),
    video:__streams.indexOf(document.getElementById("video").srcObject),
    scanner:!document.getElementById("scanner").hidden,
    melding:document.getElementById("melding").hidden?"":document.getElementById("meldingTekst").textContent }));
  const toonCode=async(p,cijfers)=>{ await p.evaluate(()=>document.querySelector(".sections details").open=true);
    await p.fill("#manualInput",cijfers); await p.click("#manualBtn") };
  const melding=p=>p.evaluate(()=>document.getElementById("melding").hidden?"":document.getElementById("meldingTekst").textContent);
  const sluit=async p=>{ ok(" …zonder JavaScript-fouten",!p.__fouten.length,p.__fouten.join("; ")); await p.context().close() };

  // ---------- 1. camera ----------
  { // 1a getUserMedia van een geannuleerde start komt pas na de nieuwe start
    const p=await pagina({gum:[{ms:800},{ms:50}]});
    await p.click("#scanBtn"); await wacht(100); await p.click("#cancelScan"); await p.click("#scanBtn"); await wacht(1100);
    const s=await camStatus(p);
    // streams staan in de volgorde waarin ze klaar zijn: de late (geannuleerde) als laatste
    ok("1a late camera van geannuleerde start wordt gestopt, nieuwe blijft aan", s.live.length===2&&s.live[0]&&!s.live[1]&&s.video===0&&s.scanner, JSON.stringify(s));
    await sluit(p);
  }
  { // 1b fout van geannuleerde start komt na de nieuwe start
    const p=await pagina({gum:[{ms:600,fout:"NotAllowedError"},{ms:50}]});
    await p.click("#scanBtn"); await wacht(100); await p.click("#cancelScan"); await p.click("#scanBtn"); await wacht(900);
    const s=await camStatus(p);
    ok("1b late camerafout raakt de nieuwe start niet", s.scanner&&!s.melding&&s.live[0]&&s.video===0, JSON.stringify(s));
    await sluit(p);
  }
  { // 1c annuleren terwijl een camera met lamp wordt gezocht (enumerateDevices vertraagd)
    const p=await pagina({enum:[700,0], devices:3});
    await p.click("#scanBtn"); await wacht(150); await p.click("#cancelScan"); await p.click("#scanBtn"); await wacht(1200);
    const s=await camStatus(p);
    const levend=s.live.map((l,i)=>l?i:-1).filter(i=>i>=0);
    ok("1c lampzoektocht van geannuleerde start stopt alleen eigen streams", levend.length===1&&s.video===levend[0]&&s.scanner&&!s.melding, JSON.stringify(s));
    await sluit(p);
  }
  { // 1d video.play vertraagd, intussen annuleren en opnieuw starten
    const p=await pagina({play:[700,0]});
    await p.click("#scanBtn"); await wacht(150); await p.click("#cancelScan"); await p.click("#scanBtn"); await wacht(1000);
    const s=await camStatus(p);
    ok("1d late video.play van geannuleerde start verandert niets", s.live.length===2&&!s.live[0]&&s.live[1]&&s.video===1&&s.scanner, JSON.stringify(s));
    await sluit(p);
  }
  { // 1e lamp aanzetten vertraagd; bij de nieuwe start weigert de lamp (beide manieren), de oude mag de knop niet op aan zetten
    const p=await pagina({torchCap:true, torch:[700,0], torchFout:[false,true,true]},{"crp.torch":"1"});
    await p.click("#scanBtn"); await wacht(150); await p.click("#cancelScan"); await p.click("#scanBtn"); await wacht(1100);
    const s=await camStatus(p), aan=await p.getAttribute("#torchBtn","aria-pressed");
    ok("1e late setTorch van geannuleerde start zet de lampknop niet aan", aan!=="true"&&!s.live[0]&&s.live[1]&&s.video===1, "aria-pressed="+aan+" "+JSON.stringify(s));
    await sluit(p);
  }
  { // 1f app naar de achtergrond terwijl de camera nog opstart
    const p=await pagina({gum:[{ms:600}]});
    await p.click("#scanBtn"); await wacht(100); await p.evaluate(()=>__achtergrond()); await wacht(900);
    const s=await camStatus(p);
    ok("1f achtergrond tijdens opstarten: camera vrijgegeven, scherm dicht", !s.scanner&&s.live.every(l=>!l)&&!s.melding, JSON.stringify(s));
    await sluit(p);
  }

  // ---------- 2. delen en kopiëren ----------
  { // 2a deelmenu faalt laat, intussen een nieuwe code: niets kopiëren, geen melding
    const p=await pagina({share:[{ms:600,fout:"NotAllowedError"}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await toonCode(p,"111111118"); await wacht(800);
    const k=await p.evaluate(()=>__kopie), m=await melding(p);
    ok("2a late deelfout na nieuwe code: geen kopie, geen melding", !k.length&&!m, JSON.stringify(k)+" "+m);
    await sluit(p);
  }
  { // 2b klembord faalt laat, intussen een nieuwe code
    const p=await pagina({clip:[{ms:600,fout:true}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await toonCode(p,"111111118"); await wacht(800);
    ok("2b late klembordfout na nieuwe code: geen verouderde melding", !(await melding(p)) && (await p.textContent("#shareLabel"))!=="Gekopieerd");
    await sluit(p);
  }
  { // 2c klembord lukt laat, intussen gewist: knop zegt niet Gekopieerd
    const p=await pagina({clip:[{ms:600}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await p.click("#clearBtn"); await toonCode(p,"111111118"); await wacht(800);
    ok("2c laat gelukte kopie meldt geen Gekopieerd bij een nieuwere code", (await p.textContent("#shareLabel"))!=="Gekopieerd");
    await sluit(p);
  }
  { // 2d klembord faalt laat, intussen een nieuwere melding (camerafout): die blijft staan
    const p=await pagina({clip:[{ms:600,fout:true}], gum:[{ms:0,fout:"NotAllowedError"}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await p.click("#scanBtn"); await wacht(100); const voor=await melding(p); await wacht(800);
    ok("2d late klembordfout vervangt een nieuwere melding niet", voor&&(await melding(p))===voor, voor);
    await sluit(p);
  }
  { // 2e knop Kopiëren lukt laat, intussen een nieuwere melding: die wordt niet gesloten
    const p=await pagina({clip:[{ms:0,fout:true},{ms:600}], gum:[{ms:0,fout:"NotAllowedError"}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await p.click('#meldingActies button:has-text("Kopiëren")'); await wacht(50);
    await p.click("#scanBtn"); await wacht(100); const voor=await melding(p); await wacht(800);
    ok("2e late kopie via Kopiëren sluit een nieuwere melding niet", voor&&(await melding(p))===voor, voor);
    await sluit(p);
  }
  { // 2f knop Kopiëren lukt laat, intussen een nieuwe code: knop zegt niet Gekopieerd
    const p=await pagina({clip:[{ms:0,fout:true},{ms:600}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await p.click('#meldingActies button:has-text("Kopiëren")'); await wacht(50);
    await toonCode(p,"111111118"); await wacht(800);
    ok("2f late kopie via Kopiëren meldt geen Gekopieerd bij een nieuwere code", (await p.textContent("#shareLabel"))!=="Gekopieerd");
    await sluit(p);
  }
  { // 2g normaal pad blijft werken
    const p=await pagina({clip:[{ms:0,fout:true},{ms:100}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await p.click('#meldingActies button:has-text("Kopiëren")'); await wacht(300);
    ok("2g Kopiëren zonder tussenkomst: gekopieerd en melding dicht", !(await melding(p))&&(await p.textContent("#shareLabel"))==="Gekopieerd"&&(await p.evaluate(()=>__kopie))[0]==="ZD198632377");
    await sluit(p);
  }

  // ---------- 3. navigatie ----------
  { const p=await pagina();
    await p.click("#meerInfoBtn");
    await p.evaluate(()=>{ const b=document.getElementById("meerInfoTerug"); b.click(); b.click(); b.click() });
    await wacht(500);
    const open=await p.evaluate(()=>!document.getElementById("meerInfo").hidden);
    ok("3a drie keer snel Terug: één stap terug, app blijft open", p.url()===URL_APP&&!open, p.url());
    await p.click("#meerInfoBtn"); await p.click("#meerInfoTerug"); await wacht(200);
    ok("3b daarna werken openen en Terug nog", p.url()===URL_APP&&!(await p.evaluate(()=>!document.getElementById("meerInfo").hidden)));
    await sluit(p);
  }


  // ---------- 4. codes volledig wissen ----------
  // alle ZD-codes in de pagina: tekst, attributen en waarden van invoervelden (de lege opvulling ZD000000000 telt niet)
  const codesInPagina=p=>p.evaluate(()=>{ const t=document.documentElement.outerHTML+" "+[...document.querySelectorAll("input")].map(i=>i.value).join(" ");
    return [...new Set((t.match(/ZD\d{9}/g)||[]).filter(c=>c!=="ZD000000000"))] });
  const fotoVan=async(p,tekst)=>{ const b64=await p.evaluate(t=>{ const c=document.createElement("canvas");
      JsBarcode(c,t,{format:"CODE128",displayValue:false,margin:40,width:4,height:160,background:"#fff",lineColor:"#000"}); return c.toDataURL("image/png").split(",")[1] },tekst);
    await p.setInputFiles("#photo",{name:"foto.png",mimeType:"image/png",buffer:Buffer.from(b64,"base64")}) };
  { const p=await pagina({clip:[{ms:0,fout:true},{ms:0,fout:true},{ms:0,fout:true}]});
    const basis=await codesInPagina(p);   // vaste voorbeeldteksten in de pagina, als die er zijn
    const extra=async()=>(await codesInPagina(p)).filter(c=>!basis.includes(c));
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    ok("4a melding bij mislukt kopiëren bevat de code", (await p.inputValue("#meldingCode"))==="ZD198632377");
    await p.click('#meldingActies button:has-text("Sluiten")');
    ok("4b na Sluiten staat de code niet meer in het meldingveld", (await p.inputValue("#meldingCode"))==="");
    await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await toonCode(p,"111111118");
    ok("4c nieuwe code: oude code nergens meer in de pagina", JSON.stringify(await extra())==='["ZD111111118"]', JSON.stringify(await extra()));
    await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100); await p.click('#meldingActies button:has-text("Sluiten")');
    await p.click("#clearBtn"); await wacht(100);
    ok("4d na Wissen: geen code meer in de pagina", !(await extra()).length, JSON.stringify(await extra()));
    await fotoVan(p,"AB1234567");
    await p.waitForSelector("#warn:not([hidden])",{timeout:15000});
    ok("4e waarschuwing toont de afwijkende code", (await p.textContent("#warnCode"))==="AB1234567");
    await p.click("#warnRetry"); await wacht(100);
    ok("4f na Opnieuw: afwijkende code weg uit het venster", (await p.textContent("#warnCode"))===""&&!(await p.evaluate(()=>document.documentElement.outerHTML.includes("AB1234567"))));
    await fotoVan(p,"AB7654321"); await p.waitForSelector("#warn:not([hidden])",{timeout:15000});
    await p.click("#warnUse"); await wacht(100);
    ok("4g na Toch gebruiken: code getoond, venster leeg", (await p.textContent("#codeText"))==="AB7654321"&&(await p.textContent("#warnCode"))==="");
    await sluit(p);
  }
  { // 4h verlopen na 10 minuten, met een open melding met code
    const ctx=await browser.newContext({viewport:{width:390,height:844}, serviceWorkers:"block"}); const p=await ctx.newPage(); p.__fouten=[];
    p.on("pageerror",e=>p.__fouten.push(e.message));
    await p.addInitScript(nabootsing); await p.clock.install(); versie="A"; await p.goto(URL_APP); await p.click("#pilotOk");
    await p.evaluate(()=>{ __cfg.clip=[{ms:0,fout:true}] });
    const basis=await codesInPagina(p);
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await p.clock.runFor(200);
    const voor=await p.inputValue("#meldingCode");
    await p.clock.runFor(10*60000+1000);
    const rest=(await codesInPagina(p)).filter(c=>!basis.includes(c));
    ok("4h na 10 minuten: code, melding en meldingveld leeg", voor==="ZD198632377"&&!rest.length&&(await p.evaluate(()=>document.getElementById("melding").hidden)), JSON.stringify(rest));
    await sluit(p);
  }

  // ---------- 5. lokale camerastreams meteen vrijgeven ----------
  { const p=await pagina({enum:[800], devices:3});
    await p.click("#scanBtn"); await wacht(150);
    const voor=(await camStatus(p)).live; await p.click("#cancelScan"); await wacht(20);
    const na=(await camStatus(p)).live;
    ok("5a Annuleren tijdens de lampzoektocht: lokale stream meteen gestopt", voor[0]===true&&na.every(l=>!l), JSON.stringify({voor,na}));
    await wacht(900); ok(" …en daarna niets meer aan", (await camStatus(p)).live.every(l=>!l));
    await sluit(p);
  }
  { const p=await pagina({enum:[800], devices:3});
    await p.click("#scanBtn"); await wacht(150); await p.evaluate(()=>__achtergrond()); await wacht(20);
    const s=await camStatus(p);
    ok("5b achtergrond tijdens de lampzoektocht: lokale stream meteen gestopt", s.live.length>0&&s.live.every(l=>!l)&&!s.scanner, JSON.stringify(s));
    await sluit(p);
  }

  // ---------- 6. klembord: nooit twee schrijfacties tegelijk ----------
  { const p=await pagina({share:[{ms:0,fout:"NotAllowedError"},{ms:0,fout:"NotAllowedError"}], clip:[{ms:600},{ms:0}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await toonCode(p,"111111118"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(900);
    const k=await p.evaluate(()=>({kopie:__kopie, max:__klembord.max}));
    ok("6a twee keer delen kort na elkaar: na elkaar geschreven, nieuwste code als laatste", k.max===1&&k.kopie.join()==="ZD198632377,ZD111111118"&&(await p.textContent("#shareLabel"))==="Gekopieerd", JSON.stringify(k));
    await sluit(p);
  }
  { const p=await pagina({clip:[{ms:0,fout:true},{ms:600},{ms:0}], exec:[false,true]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    const knop='#meldingActies button:has-text("Kopiëren")';
    await p.click(knop); await wacht(100); await p.click(knop); await wacht(900);
    const k=await p.evaluate(()=>({exec:__exec, max:__klembord.max, kopie:__kopie}));
    ok("6b twee keer snel Kopiëren: tweede wacht op de eerste, geen directe kopie ertussen", k.max===1&&k.exec.length===1&&!(await melding(p)), JSON.stringify(k));
    await sluit(p);
  }

  { // 6c tweede deelactie wacht in de rij; de code wordt gewist voordat hij aan de beurt is
    const p=await pagina({share:[{ms:0,fout:"NotAllowedError"},{ms:0,fout:"NotAllowedError"}], clip:[{ms:600},{ms:0}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(50);
    await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    await p.click("#clearBtn"); await wacht(900);
    const k=await p.evaluate(()=>({gestart:__klembord.gestart, max:__klembord.max}));
    ok("6c gewist terwijl een kopie in de rij wacht: die kopie wordt overgeslagen", k.gestart.length===1&&k.max===1&&!(await melding(p))&&(await p.textContent("#shareLabel"))!=="Gekopieerd", JSON.stringify(k));
    await sluit(p);
  }
  { // 6d tweede Kopiëren wacht in de rij; de code wordt vervangen voordat hij aan de beurt is
    const p=await pagina({clip:[{ms:0,fout:true},{ms:600},{ms:0}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    const knop='#meldingActies button:has-text("Kopiëren")';
    await p.click(knop); await wacht(50); await p.click(knop); await wacht(100);
    await toonCode(p,"111111118"); await wacht(900);
    const k=await p.evaluate(()=>({gestart:__klembord.gestart, max:__klembord.max, kopie:__kopie}));
    ok("6d code vervangen terwijl een Kopiëren in de rij wacht: die kopie wordt overgeslagen", k.gestart.length===2&&k.max===1&&!k.kopie.includes("ZD111111118")&&(await p.textContent("#shareLabel"))!=="Gekopieerd", JSON.stringify(k));
    await sluit(p);
  }

  // ---------- 7. knoppen onder de melding ----------
  { const p=await pagina({clip:[{ms:0,fout:true}]});
    await toonCode(p,"198632377"); await p.click("#shareBtn"); await p.click("#shareYes"); await wacht(100);
    const open=await p.evaluate(()=>({inert:document.getElementById("result").inert, scan:document.getElementById("scanBtn").closest("[inert]")===null,
      invoer:document.getElementById("manualInput").closest("[inert]")===null}));
    await p.click('#meldingActies button:has-text("Sluiten")');
    const dicht=await p.evaluate(()=>document.getElementById("result").inert);
    ok("7 melding over het vak: Delen/Wissen inert, Code scannen en Handmatige invoer bruikbaar; daarna weer bruikbaar", open.inert&&open.scan&&open.invoer&&!dicht, JSON.stringify({open,dicht}));
    await sluit(p);
  }

  // ---------- 8. service worker ----------
  async function swPagina(){
    const ctx=await browser.newContext({viewport:{width:390,height:844}}); const p=await ctx.newPage(); p.__fouten=[];
    p.on("pageerror",e=>p.__fouten.push(e.message));
    return p;
  }
  const gestuurd=async p=>{ await p.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller,null,{timeout:15000}) };
  const versies=p=>p.evaluate(()=>({html:(document.querySelector('meta[name=testversie]')||{}).content, js:window.__jsVersie, app:!!document.getElementById("scanBtn")}));
  { versie="A"; const p=await swPagina();
    await p.goto(URL_APP); await gestuurd(p); await wacht(500);
    await p.goto(BASIS+"installeren.html"); await wacht(300);
    await p.context().setOffline(true);
    await p.goto(URL_APP); const a=await versies(p);
    await p.goto(BASIS); const b=await versies(p);
    await p.goto(BASIS+"installeren.html"); const c=await versies(p);
    ok("8a offline na de installatiepagina: index.html en de map openen de app", a.app&&b.app, JSON.stringify({a,b}));
    ok("8b offline: installeren.html onder zijn eigen adres bewaard", !c.app&&c.html==="A", JSON.stringify(c));
    await p.context().setOffline(false); await sluit(p);
  }
  // Elke geladen pagina noteert haar eigen versie en die van teksten.js, om menging te betrappen.
  async function volgVersies(p){ const lijst=[]; await p.exposeFunction("__meld",v=>lijst.push(v));
    await p.addInitScript(()=>addEventListener("load",()=>__meld({html:(document.querySelector('meta[name=testversie]')||{}).content, js:window.__jsVersie, pad:location.pathname}))); return lijst }
  const gemengd=lijst=>lijst.filter(v=>v.html!==v.js);
  const wachtOp=(p,v,ms)=>p.waitForFunction(v=>window.__jsVersie===v&&document.querySelector('meta[name=testversie]').content===v,v,{timeout:ms||15000}).catch(()=>{});
  { versie="A"; const p=await swPagina(); const gezien=await volgVersies(p);
    await p.goto(URL_APP); await gestuurd(p); await wacht(500);
    versie="B";   // nieuwe versie op de server: pagina, script en service worker
    await p.reload(); await wachtOp(p,"B");
    const a=await versies(p);
    ok("8c update: de app herlaadt zichzelf naar de nieuwe versie, nooit gemengd", a.html==="B"&&a.js==="B"&&!gemengd(gezien).length, JSON.stringify(gezien));
    await p.context().setOffline(true);
    await p.reload(); const b=await versies(p);
    ok("8d na de update offline: pagina en script van dezelfde versie", b.html==="B"&&b.js==="B"&&b.app, JSON.stringify(b));
    const caches=await p.evaluate(()=>caches.keys());
    ok("8e oude opslag van de app opgeruimd", caches.length===1&&/v\d+-B$/.test(caches[0]), JSON.stringify(caches));
    await p.context().setOffline(false); await sluit(p);
  }
  { // 8h nieuwe HTML staat klaar, maar het bijbehorende script faalt: de app blijft op de oude versie
    versie="A"; const p=await swPagina(); const gezien=await volgVersies(p);
    await p.goto(URL_APP); await gestuurd(p); await wacht(500);
    versie="B"; serverFout=new Set(["teksten.js"]);
    await p.reload(); await wacht(2500); await p.reload(); await wacht(500);
    const a=await versies(p), c1=await p.evaluate(()=>caches.keys());
    ok("8h script van de nieuwe versie faalt: app blijft samenhangend op de oude versie", a.html==="A"&&a.js==="A"&&!gemengd(gezien).length&&c1.length===1&&/v\d+-A$/.test(c1[0]), JSON.stringify({a,c1}));
    await p.context().setOffline(true); await p.reload(); const b=await versies(p);
    ok(" …en werkt offline nog met de oude versie", b.html==="A"&&b.js==="A"&&b.app, JSON.stringify(b));
    await p.context().setOffline(false);
    serverFout=new Set();   // de server is weer in orde: nu wel bijwerken
    await p.reload(); await wachtOp(p,"B");
    const d=await versies(p);
    ok(" …en werkt bij zodra alle bestanden wel lukken", d.html==="B"&&d.js==="B"&&!gemengd(gezien).length, JSON.stringify(gezien.slice(-3)));
    await sluit(p);
  }
  { // 8i nieuwe HTML staat klaar, maar het bijbehorende script is traag: geen menging tijdens het wachten
    versie="A"; const p=await swPagina(); const gezien=await volgVersies(p);
    await p.goto(URL_APP); await gestuurd(p); await wacht(500);
    versie="B"; serverVertraging={"teksten.js":4000};
    await p.reload(); await wacht(1000); await p.reload(); await wacht(300);
    const a=await versies(p);
    await wachtOp(p,"B",20000);
    const b=await versies(p);
    ok("8i script van de nieuwe versie is traag: eerst samenhangend oud, daarna samenhangend nieuw", a.html==="A"&&a.js==="A"&&b.html==="B"&&b.js==="B"&&!gemengd(gezien).length, JSON.stringify(gezien));
    serverVertraging={}; await sluit(p);
  }
  { versie="A"; const p=await swPagina();
    await p.goto(URL_APP); await gestuurd(p); await wacht(500);
    await p.goto(BASIS+"test/index.html"); await wacht(1500);
    const sleutels=await p.evaluate(async()=>{ const o={}; for(const k of await caches.keys()) o[k]=(await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname); return o });
    const appCache=Object.keys(sleutels).find(k=>!k.includes("-test-"));
    ok("8f app-opslag bevat niets uit /test/", appCache&&!sleutels[appCache].some(x=>x.startsWith("/test/")), JSON.stringify(sleutels));
    await p.context().setOffline(true);
    await p.goto(URL_APP); const a=await versies(p);
    ok("8g offline na de testversie: de app blijft de app (niet de testversie)", a.app&&a.html==="A", JSON.stringify(a));
    await p.context().setOffline(false); await sluit(p);
  }

  console.log(`\n${geslaagd} geslaagd, ${fouten} fout`);
  await browser.close(); server.close(); process.exit(fouten?1:0);
})();
