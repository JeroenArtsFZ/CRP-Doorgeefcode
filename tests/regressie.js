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
  window.__cfg={gum:[], enum:[], play:[], torch:[], torchFout:[], share:[], clip:[], devices:1, torchCap:false};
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
  Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async t=>{ const g=volgende(__cfg.clip,{ms:0});
    await wacht(g.ms); if(g.fout) throw new Error("nee"); __kopie.push(t) }}});
  document.execCommand=()=>false;
  let zicht="visible";
  Object.defineProperty(document,"visibilityState",{configurable:true,get:()=>zicht});
  window.__achtergrond=()=>{ zicht="hidden"; document.dispatchEvent(new Event("visibilitychange")) };
}

(async()=>{
  const server=http.createServer((req,res)=>{
    const f=path.join(ROOT,decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/,"")||"index.html");
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){ res.writeHead(404); return res.end() }
    res.writeHead(200,{"Content-Type":TYPES[path.extname(f)]||"application/octet-stream"}); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const URL_APP=`http://127.0.0.1:${server.address().port}/index.html`;
  const browser=await chromium.launch();
  let fouten=0, geslaagd=0;
  const ok=(naam,voorwaarde,extra)=>{ if(voorwaarde) geslaagd++; else fouten++; console.log((voorwaarde?"OK   ":"FOUT ")+naam+(extra?"  ("+extra+")":"")) };

  async function pagina(cfg, opslag){
    const ctx=await browser.newContext({viewport:{width:390,height:844}, serviceWorkers:"block"});
    const p=await ctx.newPage(); p.__fouten=[]; p.on("pageerror",e=>p.__fouten.push(e.message));
    await p.addInitScript(nabootsing);
    if(opslag) await p.addInitScript(o=>{ if(location.protocol!=="http:") return; for(const k in o) localStorage.setItem(k,o[k]) }, opslag);
    await p.goto("about:blank"); await p.goto(URL_APP); await p.click("#pilotOk");
    if(cfg) await p.evaluate(c=>Object.assign(__cfg,c), cfg);
    return p;
  }
  const wacht=ms=>new Promise(r=>setTimeout(r,ms));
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

  console.log(`\n${geslaagd} geslaagd, ${fouten} fout`);
  await browser.close(); server.close(); process.exit(fouten?1:0);
})();
