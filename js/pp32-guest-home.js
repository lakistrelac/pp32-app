/* Gost32 uses its own homepage; all other roles keep the original. */
(function(){
'use strict';
const previousHome=window.home,previousGuide=window.guideHome;
const isGuest=()=>profile?.active===true&&profile.role==='guest_pp32';
const e=s=>esc(s==null?'':String(s));
const scene=`<div class="gph-scene-heading"><span>PUTNI PRELAZ</span><span>SIMBOLIČAN PRIKAZ</span></div>
<svg class="gph-svg" viewBox="0 0 720 340" role="img" aria-label="Šematski prikaz putnog prelaza odozgo, sa prolaskom voza, polubranicima i crvenim putnim signalima. Animacija je ilustrativna, nije prikaz stanja konkretnog prelaza." xmlns="http://www.w3.org/2000/svg">
 <defs>
  <pattern id="gph-gravel" width="25" height="19" patternUnits="userSpaceOnUse">
   <rect width="25" height="19" fill="#626a6d"/>
   <path d="M2 6l3-2 4 3-3 2zM16 14l3-3 4 1-1 3zM19 3l3 1-1 3-3-1zM7 16l3-2 2 3-4 1z" fill="#7c8386" opacity=".5"/>
  </pattern>
  <pattern id="gph-sleepers" width="28" height="70" patternUnits="userSpaceOnUse">
   <rect x="9" y="3" width="9" height="64" rx="1.5" fill="#adb2b0" stroke="#454d50" stroke-width=".7"/>
   <path d="M9 17h9M9 53h9" stroke="#555f61" stroke-width="2"/>
  </pattern>
  <g id="gph-crossbuck">
   <path d="M-9-9L9 9M9-9L-9 9" stroke="#4a5357" stroke-width="10"/>
   <path d="M-9-9L9 9M9-9L-9 9" stroke="#f7f7f4" stroke-width="7"/>
   <path d="M-9-9l3 3M6 6l3 3M9-9l-3 3M-6 6l-3 3" stroke="#c94c48" stroke-width="7"/>
  </g>
 </defs>
 <!-- Neutral overhead plan. Both railway and road share the same projection. -->
 <rect width="720" height="340" fill="#45554e"/>
 <path d="M0 16H278M442 16H720M0 324H278M442 324H720" stroke="#6d7c72" stroke-opacity=".52" stroke-width="1"/>
 <rect x="275" y="0" width="170" height="340" fill="#8b918f"/>
 <rect x="284" y="0" width="152" height="340" fill="#4d565b"/>
 <path d="M290 0V119M290 221V340M430 0V119M430 221V340" stroke="#d8dcdb" stroke-width="2.5"/>
 <path d="M360 0V119M360 221V340" stroke="#edeeeb" stroke-width="2.5" stroke-dasharray="13 12"/>
 <!-- Stop lines: one for each incoming lane, opposite approaches. -->
 <path d="M291 70H358M362 270H429" stroke="#edecea" stroke-width="4"/>
 <!-- Single-track railway; crossing deck replaces sleepers/ballast only within the road. -->
 <rect x="0" y="125" width="720" height="90" fill="#51595b"/>
 <rect x="0" y="131" width="720" height="78" fill="url(#gph-gravel)"/>
 <rect x="0" y="135" width="720" height="70" fill="url(#gph-sleepers)"/>
 <rect x="275" y="125" width="170" height="90" fill="#3b4246" stroke="#a1a7a5" stroke-width="1.5"/>
 <path d="M275 148H445M275 192H445" stroke="#7d8687" stroke-width="1.5"/>
 <path d="M303 125V215M331 125V215M360 125V215M389 125V215M417 125V215" stroke="#596165" stroke-width=".75" opacity=".8"/>
 <path d="M0 149H720M0 191H720" stroke="#242c31" stroke-width="7"/>
 <path d="M0 149H720M0 191H720" stroke="#c4ced1" stroke-width="3"/>
 <path d="M0 147.5H720M0 189.5H720" stroke="#eef3f2" stroke-width=".75" opacity=".8"/>
 <!-- Small equipment hut and service access, shown without decorative landscape. -->
 <path d="M112 117V75H275" fill="none" stroke="#8a918e" stroke-width="12" opacity=".65"/>
 <rect x="67" y="44" width="116" height="70" rx="2" fill="#8c938e"/>
 <rect x="74" y="50" width="102" height="58" fill="#283638" opacity=".45"/>
 <rect x="70" y="46" width="102" height="58" rx="1" fill="#d3d9d5" stroke="#575f60" stroke-width="1.2"/>
 <path d="M70 75H172M78 49V101M164 49V101" stroke="#a4adab" stroke-width="1.2"/>
 <rect x="137" y="79" width="18" height="23" fill="#87938e" stroke="#53615f"/>
 <path d="M73 48H169V74H73Z" fill="#b3bdb9"/>
 <text x="118" y="90" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#53615f">RLC</text>
 <!-- Equipment cabinets adjacent to the opposite approach. -->
 <g fill="#b2b9b7" stroke="#41494b" stroke-width="1.2">
  <rect x="488" y="250" width="27" height="35" rx="2"/>
  <rect x="520" y="256" width="22" height="29" rx="2"/>
  <path d="M491 257H512M523 262H539" stroke="#6c7878"/>
 </g>
 <!-- Vehicle silhouette: two connected coaches, viewed from directly above. -->
 <g class="gph-train">
  <rect x="1" y="149" width="178" height="42" rx="7" fill="#171f23" opacity=".55" transform="translate(2 2)"/>
  <rect x="184" y="149" width="192" height="42" rx="10" fill="#171f23" opacity=".55" transform="translate(2 2)"/>
  <rect x="4" y="151" width="174" height="38" rx="5" fill="#c8d1d4" stroke="#354951" stroke-width="1.3"/>
  <path d="M9 155H173M9 185H173" stroke="#315f77" stroke-width="4"/>
  <path d="M18 163H158M18 177H158" stroke="#a2b2b7" stroke-width="1.1"/>
  <g stroke="#75878d" fill="#b0bdc1" stroke-width=".8"><rect x="38" y="164" width="24" height="12" rx="2"/><rect x="120" y="164" width="24" height="12" rx="2"/></g>
  <rect x="178" y="163" width="10" height="14" rx="2" fill="#3b4548"/>
  <path d="M193 151H351Q367 151 375 163L378 170 375 177Q367 189 351 189H193Q188 189 188 184V156Q188 151 193 151Z" fill="#c8d1d4" stroke="#354951" stroke-width="1.3"/>
  <path d="M194 155H348Q363 155 369 164M194 185H348Q363 185 369 176" stroke="#315f77" stroke-width="4" fill="none"/>
  <path d="M349 156Q365 159 373 170Q365 181 349 184L353 177V163Z" fill="#204456" stroke="#172e3c" stroke-width="1"/>
  <path d="M205 163H340M205 177H340" stroke="#a2b2b7" stroke-width="1.1"/>
  <g stroke="#75878d" fill="#b0bdc1" stroke-width=".8"><rect x="218" y="164" width="25" height="12" rx="2"/><rect x="286" y="164" width="25" height="12" rx="2"/></g>
  <path d="M375 166l2 2M375 174l2-2" stroke="#fff4c3" stroke-linecap="round" stroke-width="2.5"/>
 </g>
 <!-- Opposite half-barriers block the approaching lanes, not the exit lanes. -->
 <rect x="264" y="96" width="16" height="29" rx="1.5" fill="#bdc3bf"/>
 <rect x="440" y="215" width="16" height="29" rx="1.5" fill="#bdc3bf"/>
 <use href="#gph-crossbuck" transform="translate(263 68) scale(.67)"/>
 <use href="#gph-crossbuck" transform="translate(457 272) scale(.67)"/>
 <g transform="translate(263 85)">
  <rect x="-15" y="-6.5" width="30" height="13" rx="5" fill="#262d30" stroke="#bbc6c3" stroke-width="1"/>
  <circle cx="-7" cy="0" r="4.8" fill="#673737"/><circle cx="7" cy="0" r="4.8" fill="#673737"/>
  <g class="gph-signal-live"><circle class="gph-red-a" cx="-7" cy="0" r="4.8" fill="#ff5048"/><circle class="gph-red-b" cx="7" cy="0" r="4.8" fill="#ff5048"/></g>
 </g>
 <g transform="translate(457 255)">
  <rect x="-15" y="-6.5" width="30" height="13" rx="5" fill="#262d30" stroke="#bbc6c3" stroke-width="1"/>
  <circle cx="-7" cy="0" r="4.8" fill="#673737"/><circle cx="7" cy="0" r="4.8" fill="#673737"/>
  <g class="gph-signal-live"><circle class="gph-red-a" cx="-7" cy="0" r="4.8" fill="#ff5048"/><circle class="gph-red-b" cx="7" cy="0" r="4.8" fill="#ff5048"/></g>
 </g>
 <g class="gph-boom gph-left-boom">
  <rect x="281" y="83" width="79" height="7" rx="1.5" fill="#f6f6f2" stroke="#7a7776" stroke-width=".6"/>
  <path d="M288 83v7M306 83v7M324 83v7M342 83v7M355 83v7" stroke="#c83f3e" stroke-width="8"/>
 </g>
 <g class="gph-boom gph-right-boom">
  <rect x="360" y="250" width="79" height="7" rx="1.5" fill="#f6f6f2" stroke="#7a7776" stroke-width=".6"/>
  <path d="M365 250v7M383 250v7M401 250v7M419 250v7M434 250v7" stroke="#c83f3e" stroke-width="8"/>
 </g>
 <g fill="#d9dcda" stroke="#343f41" stroke-width="1.6"><circle cx="281" cy="86.5" r="6.5"/><circle cx="439" cy="253.5" r="6.5"/></g>
 <g fill="#727e7e"><circle cx="281" cy="86.5" r="2.3"/><circle cx="439" cy="253.5" r="2.3"/></g>
</svg>
<div class="gph-scene-footer"><span>ILUSTRATIVNI CIKLUS</span><span>PP32</span></div>`;
async function guestHome(){
 const projects=await api('/rest/v1/projects?code=eq.pp32&select=id,code,name,description&limit=1');
 const p=projects?.[0];
 if(!p)throw Error('Projekat PP32 nije dostupan.');
 currentProject=null;currentRlc=null;
 const out='<main class="wrap home-page gph-home">'+
 '<section class="gph-hero"><div class="gph-hero-copy">'+
 '<div class="gph-eyebrow"><i></i> SIGNALNO-SIGURNOSNI SISTEMI / PP32</div>'+
 '<h1>32 putna prelaza.</h1>'+
 '<p>Lokacije prelaza, projektne sveske i proračuni uključnih tačaka — pristup dokumentaciji za svaki RLC.</p>'+
 '<div class="gph-hero-actions"><button type="button" id="gphGoProject" class="gph-primary">Otvori putne prelaze <b>↗</b></button>'+
 '<button type="button" id="gphGoMap" class="gph-secondary">Pogledaj mapu</button></div>'+
 '<div class="gph-hero-tags"><span>32 PUTNA PRELAZA</span><span>PROJEKTNA DOKUMENTACIJA</span></div></div>'+
 '<div class="gph-visual">'+scene+'</div></section>'+
 '<section class="gf-feedback gf-home-feedback" aria-label="Primedbe i komentari">'+
  '<span class="gf-symbol" aria-hidden="true">✎</span>'+
  '<div class="gf-copy"><span class="gf-eyebrow">DIREKTNA KOMUNIKACIJA</span>'+
   '<h2>Primedbe i komentari</h2>'+
   '<p>Imaš komentar, predlog ili tehničko zapažanje za PP32? Pošalji poruku i prati njen status.</p></div>'+
  '<button type="button" class="gf-action" id="gfHomeRemarks">Napiši primedbu ili komentar <b aria-hidden="true">↗</b></button>'+
 '</section>'+
 '<section class="gph-workspace">'+
 '<div class="gph-map-card"><div class="gph-section-header"><div><span>TERENSKI PREGLED / LOKACIJE</span>'+
 '<h2>Mapa putnih prelaza</h2><p>Pregled lokacija i izbor odgovarajućeg prelaza.</p></div>'+
 '<button type="button" class="gph-map-open" id="gphFullMap">Cela mapa ↗</button></div>'+
 '<div id="gphMap" class="gph-map"><div class="ppmap-fallback">Učitavanje mape…</div></div>'+
 '<div class="gph-map-details"><strong id="gphMapCount">Učitavanje lokacija…</strong>'+
 '<div id="gphQuick" class="gph-map-quick"></div></div>'+
 '<div id="gphRailLegend" class="ppmap-rail-legend ppmap-rail-legend-guest"></div></div>'+
 '<article class="gph-project-card"><div class="gph-project-top"><span>PP32 / JEDAN PROJEKAT</span><span>PROJEKAT</span></div>'+
 '<div class="gph-project-emblem">32<span>PP</span></div>'+
 '<h2>'+e(p.name)+'</h2>'+
 '<p>Dokumentacija i proračun uključnih tačaka za svaki pojedinačni putni prelaz.</p>'+
 '<div class="gph-project-services"><span>▤ Sveska 0, 5 i 8</span><span>∑ Proračun svakog RLC-a</span>'+
 '<span>⌖ Prikaz putnih prelaza</span></div>'+
 '<button type="button" class="gph-project-button" id="gphProject">Otvori 32 putna prelaza <b>↗</b></button></article>'+
 '</section></main>';
 shell(out);
 const project=()=>window.project(p.id);
 document.getElementById('gphGoProject').onclick=project;
 document.getElementById('gphProject').onclick=project;
 document.getElementById('gfHomeRemarks').onclick=()=>{
  if(!window.PP32Remarks?.open)return alert('Primedbe i komentari trenutno nisu dostupni. Osveži stranicu.');
  window.PP32Remarks.open(p.id);
 };
 const map=()=>window.PP32GeoMap?.open();
 document.getElementById('gphGoMap').onclick=map;
 document.getElementById('gphFullMap').onclick=map;
 try{
  await window.PP32GeoMap.mountGuestPreview(
   document.getElementById('gphMap'),
   document.getElementById('gphQuick'),
   document.getElementById('gphMapCount'),
   document.getElementById('gphRailLegend'));
 }catch(err){
  const el=document.getElementById('gphMap');
  if(el)el.innerHTML='<div class="ppmap-fallback">Mapa trenutno nije dostupna. '+e(err?.message||String(err))+'</div>';
 }
}
window.home=async function(){
 if(!isGuest())return previousHome();
 return guestHome();
};
if(typeof previousGuide==='function'){
 window.guideHome=function(...args){
  if(isGuest())return window.home();
  return previousGuide.apply(this,args);
 };
}
})();
