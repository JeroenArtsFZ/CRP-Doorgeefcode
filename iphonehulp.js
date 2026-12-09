// iPhone-handleiding: installeren en camera toestaan, met getekende voorbeeldplaatjes.
// Gebruikt in de app (Meer informatie) en op de installatiepagina, zodat er één versie is.
// De plaatjes zijn bewust schetsen en geen screenshots: ze tonen waar je moet tikken, niet hoe
// Safari er precies uitziet. Een nieuwe iOS-versie maakt ze daardoor niet meteen onbruikbaar.
// Alle woorden in de plaatjes komen uit teksten.js.
(function(){
  if(!window.T) return;
  var t=T.t, html=T.html;
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;") }

  var RING="#337d82", GRIJS="#f2f2f7", LIJN="#d1d1d6", BALK="#e5e5ea", TEKST="#1c1c1e", BLAUW="#0a7aff";
  var FONT='font-family="Montserrat,-apple-system,sans-serif"';
  function svg(h, inhoud){
    return '<svg viewBox="0 0 320 '+h+'" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+
      '<rect x="0" y="0" width="320" height="'+h+'" rx="14" fill="'+GRIJS+'"/>'+inhoud+'</svg>';
  }
  function ring(x,y,w,h,r){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="none" stroke="'+RING+'" stroke-width="3"/>' }
  // standaard 14px en donkere tekst, tenzij de aanroep een eigen grootte of kleur meegeeft (geen dubbele attributen)
  function tekst(x,y,s,extra){
    extra=extra||"";
    var stand=(/font-size=/.test(extra)?"":' font-size="14"')+(/(^|\s)fill=/.test(extra)?"":' fill="'+TEKST+'"');
    return '<text x="'+x+'" y="'+y+'" '+FONT+stand+' '+extra+'>'+esc(s)+'</text>';
  }
  function grijzeRij(x,y,w){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="10" rx="5" fill="'+BALK+'"/>' }
  var DEEL='<path d="M0 -7v10M-4 -3l4-4 4 4M-5 0h-2v9h14v-9h-2" fill="none" stroke="'+TEKST+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
  var PLUS='<rect x="-8" y="-8" width="16" height="16" rx="4" fill="none" stroke="'+TEKST+'" stroke-width="1.6"/><path d="M0 -4v8M-4 0h8" stroke="'+TEKST+'" stroke-width="1.6" stroke-linecap="round"/>';
  var TANDWIEL='<circle r="6" fill="none" stroke="'+TEKST+'" stroke-width="1.6"/><circle r="2" fill="'+TEKST+'"/>';
  function adresbalk(markeer){
    var host=location.host||"zd-scanner";
    return '<circle cx="34" cy="48" r="22" fill="#fff"/><path d="M38 40l-8 8 8 8" fill="none" stroke="'+TEKST+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<rect x="64" y="26" width="180" height="44" rx="22" fill="#fff"/>'+
      '<g transform="translate(86 48)"><rect x="-8" y="-7" width="16" height="14" rx="3" fill="none" stroke="'+TEKST+'" stroke-width="1.6"/><path d="M-4 -2h8M-4 2h5" stroke="'+TEKST+'" stroke-width="1.4" stroke-linecap="round"/></g>'+
      tekst(110,53,host.length>16?host.slice(0,15)+"…":host,'font-size="13" fill="#6b6b70"')+
      '<circle cx="276" cy="48" r="22" fill="#fff"/><circle cx="267" cy="48" r="2.2" fill="'+TEKST+'"/><circle cx="276" cy="48" r="2.2" fill="'+TEKST+'"/><circle cx="285" cy="48" r="2.2" fill="'+TEKST+'"/>'+
      (markeer==="meer"?ring(249,21,54,54,27):ring(70,30,32,36,12));
  }

  var PLAATJES={
    meer: function(){ return svg(96, adresbalk("meer")) },
    deel: function(){
      return svg(150,
        '<rect x="96" y="14" width="208" height="122" rx="14" fill="#fff"/>'+
        '<g transform="translate(120 42)">'+DEEL+'</g>'+tekst(140,47,t("illDeel"),'font-weight="600"')+
        '<line x1="96" y1="66" x2="304" y2="66" stroke="'+LIJN+'"/>'+grijzeRij(116,84,120)+
        '<line x1="96" y1="102" x2="304" y2="102" stroke="'+LIJN+'"/>'+grijzeRij(116,114,96)+
        ring(100,20,200,42,10));
    },
    beginscherm: function(){
      return svg(160,
        '<rect x="12" y="14" width="296" height="132" rx="14" fill="#fff"/>'+
        '<circle cx="44" cy="40" r="14" fill="'+BALK+'"/><circle cx="84" cy="40" r="14" fill="'+BALK+'"/><circle cx="124" cy="40" r="14" fill="'+BALK+'"/>'+
        '<line x1="12" y1="66" x2="308" y2="66" stroke="'+LIJN+'"/>'+grijzeRij(30,78,140)+
        '<line x1="12" y1="98" x2="308" y2="98" stroke="'+LIJN+'"/>'+
        '<g transform="translate(286 121)">'+PLUS+'</g>'+tekst(30,126,t("illZetOpBeginscherm"),'font-weight="600"')+
        ring(16,101,288,40,10));
    },
    voegtoe: function(){
      return svg(170,
        tekst(20,36,t("illAnnuleer"),'fill="'+BLAUW+'"')+tekst(300,36,t("illVoegToe"),'fill="'+BLAUW+'" font-weight="700" text-anchor="end"')+
        ring(218,14,92,34,10)+
        '<rect x="12" y="62" width="296" height="96" rx="14" fill="#fff"/>'+
        '<rect x="26" y="74" width="40" height="40" rx="10" fill="#337d82"/><path d="M36 84v20M41 84v20M46 84v20M53 84v20M58 84v20" stroke="#1c2b2c" stroke-width="2.5"/>'+
        tekst(80,99,t("illAppNaam"),'font-weight="600"')+
        '<line x1="26" y1="124" x2="294" y2="124" stroke="'+LIJN+'"/>'+
        tekst(26,146,t("illOpenAlsWebapp"))+
        '<rect x="250" y="131" width="44" height="22" rx="11" fill="#34c759"/><circle cx="283" cy="142" r="9" fill="#fff"/>');
    },
    paginamenu: function(){ return svg(96, adresbalk("pagina")) },
    instellingen: function(){
      return svg(150,
        '<rect x="16" y="14" width="208" height="122" rx="14" fill="#fff"/>'+
        grijzeRij(36,32,110)+'<line x1="16" y1="54" x2="224" y2="54" stroke="'+LIJN+'"/>'+grijzeRij(36,68,90)+
        '<line x1="16" y1="90" x2="224" y2="90" stroke="'+LIJN+'"/>'+
        '<g transform="translate(42 113)">'+TANDWIEL+'</g>'+tekst(60,118,t("illWebsiteInstellingen"),'font-weight="600"')+
        ring(20,94,200,38,10));
    },
    camera: function(){
      return svg(140,
        '<rect x="12" y="14" width="296" height="112" rx="14" fill="#fff"/>'+
        grijzeRij(30,32,120)+'<line x1="12" y1="54" x2="308" y2="54" stroke="'+LIJN+'"/>'+
        tekst(30,80,t("illCamera"),'font-weight="600"')+tekst(290,80,t("illStaToe")+" ›",'fill="#6b6b70" text-anchor="end"')+
        '<line x1="12" y1="98" x2="308" y2="98" stroke="'+LIJN+'"/>'+grijzeRij(30,108,90)+
        ring(16,58,288,36,10));
    }
  };

  var ICOON_DEEL='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-label="'+html("deelknopLabel")+'"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';

  function stap(sleutel, plaatje, vars){
    return '<li>'+html(sleutel, vars)+(plaatje?'<figure>'+PLAATJES[plaatje]()+'</figure>':'')+'</li>';
  }

  // Zet de handleiding in het element `doel`.
  function toon(doel){
    if(!doel) return;
    var adres='<b>'+esc(location.host+location.pathname.replace(/[^/]*$/,""))+'</b>';
    doel.innerHTML=
      '<h3>'+html("iphoneInstalKop")+'</h3>'+
      '<ol>'+
        stap("iphoneInstal1","meer")+
        stap("iphoneInstal2","deel")+
        stap("iphoneInstal3","beginscherm")+
        stap("iphoneInstal4","voegtoe")+
      '</ol>'+
      '<p class="noot">'+html("iphoneInstalOuder",{deelknop:ICOON_DEEL})+'</p>'+
      '<h3>'+html("iphoneCameraKop")+'</h3>'+
      '<p>'+html("iphoneCameraWaarom")+'</p>'+
      '<ol>'+
        stap("iphoneCam1",null,{adres:adres})+
        stap("iphoneCam2","paginamenu")+
        stap("iphoneCam3","instellingen")+
        stap("iphoneCam4","camera")+
        stap("iphoneCam5")+
      '</ol>'+
      '<p class="noot">'+html("iphonePlaatjesNoot")+'</p>';
  }

  window.IphoneHulp={toon:toon};
})();
