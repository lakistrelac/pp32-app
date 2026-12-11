/* PP32 – educational crossing simulator; self-contained, no network calls. */
(function install(){
'use strict';
const previousHome=window.home;
const template=()=>`<div class="wrap pp-simulator-page"><button class="back" id="pps-back" type="button">← Početna</button><h1>Simulator putnog prelaza</h1><div id="pps">
<style>
#pps{font-family:system-ui,sans-serif;color:#e5eaf2;background:#101722;border:1px solid #334155;border-radius:15px;padding:13px;box-sizing:border-box;font-size:13px;max-width:900px;margin:0 auto}#pps *{box-sizing:border-box}#pps .head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}#pps h2{font-size:17px;margin:0;color:#f8fafc}#pps .muted{color:#9aa9bc;font-size:11px}#pps .status{font-size:10px;font-weight:800;letter-spacing:.6px;border:1px solid #365e53;background:#18362d;color:#7ee2b2;border-radius:6px;padding:7px 9px;text-align:center}#pps .scene{background:#19232e;border:1px solid #334155;border-radius:10px;overflow:hidden;margin-bottom:10px}#pps svg{width:100%;display:block}#pps .section{font-size:10px;color:#a8b5c6;letter-spacing:1.2px;text-transform:uppercase;font-weight:700;padding:9px 10px 0}#pps .stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:10px 0}#pps .stat{background:#1b2635;border:1px solid #334155;border-radius:8px;padding:9px;min-width:0}#pps .stat strong{display:block;font-size:clamp(13px,3vw,19px);color:#f8fafc;font-variant-numeric:tabular-nums;margin-top:4px;white-space:nowrap}#pps .stat small{font-size:10px;color:#aebbd0}#pps .formgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}#pps label{display:block;color:#b6c4d5;font-size:11px;margin-bottom:5px}#pps input[type=number],#pps select{width:100%;height:34px;background:#111a27;color:#f1f5f9;border:1px solid #42516a;border-radius:6px;padding:5px 8px;font-size:13px}#pps input:disabled,#pps select:disabled{opacity:.55}#pps input[type=range]{width:100%;accent-color:#60a5fa;margin:8px 0}#pps .control{background:#1b2635;border:1px solid #334155;border-radius:9px;padding:11px;margin-bottom:10px}#pps .buttons{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:7px;margin:12px 0}#pps button{border:1px solid #42516a;background:#27354a;color:#fff;font:600 12px system-ui;padding:11px 3px;border-radius:8px;cursor:pointer}#pps button.primary{background:#2563eb;border-color:#3b82f6}#pps button:disabled{opacity:.4;cursor:default}#pps .log{max-height:150px;overflow-y:auto;font:11px ui-monospace,monospace;background:#0b121c;padding:9px;border:1px solid #334155;border-radius:8px;line-height:1.7}#pps .log div{border-bottom:1px solid #1f2c3b;padding:2px 0}#pps .bar{height:5px;background:#334155;border-radius:5px;overflow:hidden;margin-top:7px}#pps .bar i{display:block;width:0%;height:100%;background:#fbbf24}#pps .legend{display:flex;flex-wrap:wrap;gap:10px;padding:7px 10px 10px;color:#aebdd0;font-size:10px}#pps .dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:3px}#pps .warning{background:#401e24;color:#fecaca;border:1px solid #ad4855;border-radius:7px;padding:9px;margin:7px 0;display:none}#pps details{margin:12px 0}#pps summary{cursor:pointer;color:#c9d6e8;font-weight:650;margin-bottom:10px}#pps .direction{font-size:12px;color:#93c5fd}
</style>
<div class="head"><div><h2>SS · Putni prelaz</h2><div class="muted">Dinamička simulacija · realno vreme 1:1</div></div><div class="status" id="pp-status">STANJE REDOVNO</div></div>
<div class="scene"><div class="section">Linijski prikaz pruge</div>
<svg viewBox="0 0 600 146" aria-label="Linijski prikaz pruge">
<defs><pattern id="pp-sleep" width="13" height="20" patternUnits="userSpaceOnUse"><rect x="2" y="0" width="4" height="20" rx="1" fill="#5c626a"/></pattern></defs>
<rect x="284" y="9" width="32" height="105" rx="2" fill="#39414c"/><path d="M300 9 V114" stroke="#ddd8af" stroke-dasharray="6 7" stroke-width="1.4"/><rect x="22" y="61" width="556" height="22" fill="url(#pp-sleep)"/><path d="M22 64 H578 M22 80 H578" stroke="#aab7c2" stroke-width="3"/><text x="300" y="18" fill="#f1f5f9" font-size="12" font-weight="bold" text-anchor="middle">PP</text><g id="pp-points"></g><g id="pp-overtrain"></g><text id="pp-overdist" x="300" y="137" text-anchor="middle" font-size="11" fill="#a8bad1">Voz spreman za polazak</text></svg>
<div class="legend"><span><i class="dot" style="background:#38bdf8"></i>Uključna tačka</span><span><i class="dot" style="background:#c084fc"></i>Isključna tačka</span><span><i class="dot" style="background:#60a5fa"></i>Voz</span></div></div>
<div class="scene"><div class="section">Detaljni prikaz putnog prelaza</div>
<svg viewBox="0 0 600 300" aria-label="Putni prelaz iz ptičje perspektive"><defs>
<pattern id="pp-sleep2" width="17" height="37" patternUnits="userSpaceOnUse"><rect x="2" y="0" width="5" height="37" rx="1" fill="#77716a"/></pattern><pattern id="pp-grass" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M8 14 l3 -4 M28 33 l4 -6" stroke="#45624a" opacity=".45"/></pattern><pattern id="pp-arm" width="18" height="8" patternUnits="userSpaceOnUse"><rect width="18" height="8" fill="#f5f5f5"/><rect width="9" height="8" fill="#ef4444"/></pattern></defs>
<rect width="600" height="300" fill="#263d32"/><rect width="600" height="300" fill="url(#pp-grass)"/><rect x="247" y="0" width="106" height="300" fill="#6b7280"/><rect x="254" y="0" width="92" height="300" fill="#303843"/><path d="M300 0 V116 M300 184 V300" stroke="#e3deba" stroke-width="2" stroke-dasharray="14 12"/><path d="M255 0 V300 M345 0 V300" stroke="#d8dee5" opacity=".6"/><rect x="0" y="121" width="600" height="58" fill="#55534d"/><rect x="0" y="132" width="600" height="37" fill="url(#pp-sleep2)"/><rect x="254" y="121" width="92" height="58" fill="#50565c"/><path d="M0 138 H600 M0 162 H600" stroke="#d3dce5" stroke-width="4"/>
<g stroke="#c084fc" stroke-width="2" stroke-dasharray="4 5"><path id="pp-exl" d="M274 112 V187"/><path id="pp-exr" d="M326 112 V187"/></g><g fill="#e0c5ff" font-size="10" text-anchor="middle"><text id="pp-xl" x="274" y="199">IT L</text><text id="pp-xr" x="326" y="199">IT D</text></g>
<g transform="translate(178 95)"><rect x="-15" y="-40" width="30" height="62" rx="8" fill="#080d13" stroke="#526172" stroke-width="1.5"/><circle id="pp-o1" cy="-24" r="9" fill="#f59e0b"/><circle id="pp-r1" cy="6" r="9" fill="#411f24"/><path d="M0 22 V30" stroke="#9da9b5" stroke-width="4"/><text y="-47" text-anchor="middle" font-size="11" fill="#d5dce7">S1</text></g>
<g transform="translate(422 205)"><rect x="-15" y="-22" width="30" height="62" rx="8" fill="#080d13" stroke="#526172" stroke-width="1.5"/><circle id="pp-o2" cy="-6" r="9" fill="#f59e0b"/><circle id="pp-r2" cy="24" r="9" fill="#411f24"/><path d="M0 -22 V-30" stroke="#9da9b5" stroke-width="4"/><text y="54" text-anchor="middle" font-size="11" fill="#d5dce7">S2</text></g>
<path d="M255 97 H298 M302 203 H345" stroke="#fff" stroke-width="3"/><g id="pp-detailtrain"></g><g id="pp-gate1" transform="translate(253 103) rotate(-90)"><rect x="0" y="-4" width="47" height="8" rx="2" fill="url(#pp-arm)" stroke="#222" stroke-width=".7"/></g><g id="pp-gate2" transform="translate(347 197) rotate(90)"><rect x="-47" y="-4" width="47" height="8" rx="2" fill="url(#pp-arm)" stroke="#222" stroke-width=".7"/></g><circle cx="253" cy="103" r="9" fill="#b8c0c9" stroke="#1b2029" stroke-width="2"/><circle cx="347" cy="197" r="9" fill="#b8c0c9" stroke="#1b2029" stroke-width="2"/>
<text x="10" y="17" font-size="10" fill="#b8ccbf">PRUGA · LEVO</text><text x="590" y="17" text-anchor="end" font-size="10" fill="#b8ccbf">DESNO · PRUGA</text><rect x="12" y="253" width="180" height="34" rx="6" fill="#14231d" opacity=".9"/><circle id="pp-bell" cx="26" cy="270" r="5" fill="#64748b"/><text id="pp-belltext" x="39" y="274" font-size="11" fill="#e5e7eb">Zvono: isključeno</text><text id="pp-gatetext" x="588" y="286" text-anchor="end" fill="#d5e2d8" font-size="10">Polubranici: podignuti</text></svg></div>
<div class="stats"><div class="stat"><small>Vreme simulacije</small><strong id="pp-time">00:00.0</strong></div><div class="stat"><small>Udaljenost čela</small><strong id="pp-distance">1.050 m</strong></div><div class="stat"><small>Brzina voza</small><strong id="pp-speedview">100 km/h</strong></div></div>
<div class="control"><div style="display:flex;justify-content:space-between;gap:6px"><strong id="pp-stage">Čeka se polazak</strong><span class="muted" id="pp-stageleft">—</span></div><div class="bar"><i id="pp-progress"></i></div></div><div class="warning" id="pp-warning" role="status">UPOZORENJE: Voz je stigao do prelaza pre potpunog spuštanja polubranika!</div><div class="warning" id="pp-reservewarning" role="status" style="background:#3b2e17;color:#fde68a;border-color:#a16207">Rezervno vreme nije ostvareno.</div>
<div class="control"><div style="display:flex;justify-content:space-between;align-items:center"><strong>Brzina voza</strong><span class="direction" id="pp-kmh">100 km/h</span></div><input id="pp-speed" aria-label="Brzina voza" type="range" min="10" max="200" step="5" value="100"><div style="display:flex;justify-content:space-between" class="muted"><span>10 km/h</span><span>200 km/h</span></div></div>
<div class="formgrid"><div><label for="pp-dir">Smer vožnje</label><select id="pp-dir"><option value="1">Levo → desno</option><option value="-1">Desno → levo</option></select></div><div><label for="pp-len">Dužina voza (m)</label><input id="pp-len" type="number" min="5" max="500" value="80"></div><div><label for="pp-inl">Uključna tačka levo (m)</label><input id="pp-inl" type="number" min="20" max="10000" step="50" value="1000"></div><div><label for="pp-inr">Uključna tačka desno (m)</label><input id="pp-inr" type="number" min="20" max="10000" step="50" value="1000"></div><div><label for="pp-outl">Isključna tačka levo (m)</label><input id="pp-outl" type="number" min="5" max="500" value="10"></div><div><label for="pp-outr">Isključna tačka desno (m)</label><input id="pp-outr" type="number" min="5" max="500" value="10"></div></div>
<details><summary>Vremena rada uređaja</summary><div class="formgrid"><div><label for="pp-pre">Predzvonjenje (s)</label><input id="pp-pre" type="number" min="1" max="90" value="15"></div><div><label for="pp-down">Spuštanje (s)</label><input id="pp-down" type="number" min="1" max="90" value="12"></div><div><label for="pp-reserve">Rezervno vreme (s)</label><input id="pp-reserve" type="number" min="0" max="90" value="5"></div><div><label for="pp-up">Podizanje (s)</label><input id="pp-up" type="number" min="1" max="90" value="8"></div></div></details>
<div class="control"><div class="muted">Vreme vožnje od uključne tačke do PP</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:5px"><strong id="pp-eta" style="font-size:21px">36,0 s</strong><span id="pp-margin" style="font-size:11px;color:#86efac;text-align:right">Višak iznad rezerve: 4,0 s</span></div><div class="muted" id="pp-required" style="margin-top:6px">Potrebno: 15 + 12 + 5 = 32 s</div><div class="muted" id="pp-actual" style="margin-top:5px">Ostvarena rezerva: —</div></div>
<div class="buttons"><button type="button" class="primary" id="pp-start">▶ Pokreni voz</button><button type="button" id="pp-pause" disabled>Ⅱ Pauza</button><button type="button" id="pp-reset">↺ Resetuj</button></div><div style="display:flex;justify-content:space-between;margin:13px 0 6px"><strong>Dnevnik događaja</strong><span class="muted">Hronologija rada PP</span></div><div class="log" id="pp-log"></div><p class="muted" style="margin:12px 0 0">Edukativni model. Grafički detalj nije u razmeri; nije namenjen za projektovanje, verifikaciju ili upravljanje stvarnim SS uređajima.</p></div></div>`;
function mount(root){
const $=s=>root.querySelector('#pp-'+s);
const configIds=['dir','len','inl','inr','outl','outr','pre','down','reserve','up'];
const num=(s,min,max,def)=>{let v=Number($(s).value);return $(s).value!==''&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):def};
function config(){return {dir:Number($('dir').value),len:num('len',5,500,80),inl:num('inl',20,10000,1000),inr:num('inr',20,10000,1000),outl:num('outl',5,500,10),outr:num('outr',5,500,10),pre:num('pre',1,90,15),down:num('down',1,90,12),reserve:num('reserve',0,90,5),up:num('up',1,90,8)}}
let c=config(),p=0,t=0,phase='idle',pt=0,active=false,paused=false,late=false,passed=false,release=false,finished=false,last=0,raf=0,closedAt=null,actualReserve=null;
const fmt=(v,n=0)=>v.toLocaleString('sr-RS',{minimumFractionDigits:n,maximumFractionDigits:n});
const clock=v=>{let k=Math.floor(v*10+0.0001);return String(Math.floor(k/600)).padStart(2,'0')+':'+String(Math.floor(k/10)%60).padStart(2,'0')+'.'+k%10};
const speed=()=>Number($('speed').value);
const approach=()=>c.dir===1?c.inl:c.inr;
const departure=()=>c.dir===1?c.outr:c.outl;
function log(s,color='#b7c9df'){let d=document.createElement('div');d.style.color=color;d.textContent='['+clock(t)+'] '+s;$('log').append(d);$('log').scrollTop=$('log').scrollHeight}
function lock(v){configIds.forEach(k=>$(k).disabled=v)}
function reset(){cancelAnimationFrame(raf);active=false;paused=false;finished=false;late=false;passed=false;release=false;closedAt=null;actualReserve=null;c=config();p=-approach()-50;t=0;pt=0;phase='idle';last=0;lock(false);$('start').disabled=false;$('pause').disabled=true;$('pause').textContent='Ⅱ Pauza';$('log').innerHTML='';log('Sistem spreman.','#86efac');render()}
function change(next,msg,color,at=t){phase=next;pt=at;if(msg)log(msg,color)}
function step(dt){
t+=dt;p+=speed()/3.6*dt;
if(phase==='idle'&&p>=-approach())change('bell','Aktivirana uključna tačka '+(c.dir===1?'LEVO':'DESNO')+'. Predzvonjenje.','#38bdf8',t-(p+approach())/(speed()/3.6));
if(phase==='bell'&&t-pt>=c.pre)change('lower','Počelo spuštanje polubranika.','#fbbf24',pt+c.pre);
if(phase==='lower'&&t-pt>=c.down){closedAt=pt+c.down;change('closed','Donji položaj potvrđen. Crvena svetla.','#fca5a5',closedAt)}
if(!passed&&p>=0){passed=true;const arrival=t-p/(speed()/3.6);const plannedClose=closedAt??(phase==='lower'?pt+c.down:phase==='bell'?pt+c.pre+c.down:null);actualReserve=plannedClose===null?null:arrival-plannedClose;if(actualReserve===null||actualReserve<-1e-6){late=true;log('UPOZORENJE: Voz stiže pre završetka spuštanja PP!','#f87171')}else if(actualReserve+1e-6<c.reserve){log('UPOZORENJE: Ostvarena rezerva '+fmt(actualReserve,1)+' s, manje od '+fmt(c.reserve,1)+' s.','#fbbf24')}else{log('Ostvarena rezerva '+fmt(Math.max(0,actualReserve),1)+' s.','#86efac')}log('Čelo voza stiglo do referentne tačke PP (0 m).','#93c5fd')}
if(!release&&p-c.len>=departure()){release=true;log('Kraj voza prošao isključnu tačku.','#c084fc')}
if(release&&phase==='closed')change('raise','Počelo podizanje polubranika.','#86efac');
if(phase==='raise'&&t-pt>=c.up)change('clear','Polubranici podignuti. Stanje redovno.','#86efac');
if(phase==='clear'&&p-c.len>=departure()+60){active=false;finished=true;lock(false);$('pause').disabled=true;$('start').disabled=false;log('Prolazak voza završen.','#86efac')}
}
function loop(now){if(!root.isConnected||!active||paused)return;if(!last)last=now;let dt=(now-last)/1000;last=now;while(dt>0&&active){let d=Math.min(dt,.04);step(d);dt-=d}render();if(active)raf=requestAnimationFrame(loop)}
function trainSvg(head,tail,y,h,dir){let x=Math.min(head,tail),w=Math.max(2,Math.abs(head-tail));if(x>610||x+w<-10)return '';let cab=Math.min(w*.45,17),cx=dir===1?x+w-cab:x;return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#2563a9" stroke="#a4d0fa" stroke-width="1"/><rect x="${cx}" y="${y+3}" width="${cab}" height="${h-6}" rx="2" fill="#a9d7fa"/><path d="M${x+2} ${y+h/2} H${x+w-2}" stroke="#d6ebff" opacity=".3" stroke-width="1"/>`}
function render(){
const v=speed();$('kmh').textContent=v+' km/h';$('speedview').innerHTML=v+' <span style="font-size:10px">km/h</span>';
const eta=approach()/(v/3.6),required=c.pre+c.down+c.reserve,margin=eta-required;
$('eta').textContent=fmt(eta,1)+' s';$('margin').textContent=(margin>=-1e-6?'Višak iznad rezerve: ':'Nedostaje do potrebnog vremena: ')+fmt(Math.abs(margin),1)+' s';$('margin').style.color=margin>=-1e-6?'#86efac':'#fca5a5';$('required').textContent='Potrebno: '+c.pre+' + '+c.down+' + '+c.reserve+' = '+required+' s (predzvonjenje + spuštanje + rezerva)';$('actual').textContent='Ostvarena rezerva pri dolasku na PP: '+(actualReserve===null?'—':actualReserve< -1e-6?'nije ostvarena (spuštanje nije završeno)':fmt(Math.max(0,actualReserve),1)+' s');const insufficient=passed&&!late&&actualReserve!==null&&actualReserve+1e-6<c.reserve;$('reservewarning').style.display=insufficient?'block':'none';if(insufficient)$('reservewarning').textContent='UPOZORENJE: Motke su spuštene, ali rezerva je '+fmt(actualReserve,1)+' s umesto potrebnih '+fmt(c.reserve,1)+' s.';
$('time').textContent=clock(t);$('distance').textContent=fmt(Math.abs(p))+' m';
let q=phase==='closed'?1:phase==='lower'?Math.min(1,(t-pt)/c.down):phase==='raise'?Math.max(0,1-(t-pt)/c.up):0;
$('gate1').setAttribute('transform',`translate(253 103) rotate(${-90*(1-q)})`);$('gate2').setAttribute('transform',`translate(347 197) rotate(${90*(1-q)})`);
const red=phase==='closed',ring=phase==='bell'||phase==='lower';
for(let i of [1,2]){$('o'+i).setAttribute('fill',red?'#573e1e':'#f59e0b');$('r'+i).setAttribute('fill',red?'#ff353f':'#411f24');$('o'+i).style.filter=red?'none':'drop-shadow(0 0 5px #f59e0b)';$('r'+i).style.filter=red?'drop-shadow(0 0 5px #f43f5e)':'none'}
$('bell').setAttribute('fill',ring?(Math.floor(t*3)%2?'#fde047':'#b45309'):'#64748b');$('belltext').textContent='Zvono: '+(ring?'UKLJUČENO':'isključeno');
$('gatetext').textContent='Polubranici: '+(q>=1?'spušteni':q<=0?'podignuti':Math.round(q*100)+'% spušteni');
let titles={idle:'Stanje redovno',bell:'Predzvonjenje',lower:'Spuštanje',closed:'Prelaz zatvoren',raise:'Podizanje',clear:'Stanje redovno'};
let status=$('status');status.textContent=titles[phase].toUpperCase();status.style.color=red?'#fca5a5':ring||phase==='raise'?'#fde68a':'#86efac';status.style.background=red?'#411d25':ring||phase==='raise'?'#3b2e17':'#18362d';
let stages={idle:active?'Voz prilazi uključnom mestu':'Čeka se polazak',bell:'Predzvonjenje',lower:'Spuštanje polubranika',closed:'Čeka se oslobađanje prelaza',raise:'Podizanje polubranika',clear:'Prelaz otvoren'};
$('stage').textContent=finished?'Simulacija završena':stages[phase];
let duration=phase==='bell'?c.pre:phase==='lower'?c.down:phase==='raise'?c.up:0;
$('stageleft').textContent=duration?fmt(Math.max(0,duration-(t-pt)),1)+' s':phase==='closed'?'ZATVORENO':'—';
$('progress').style.width=(duration?Math.min(100,100*(t-pt)/duration):phase==='closed'?100:0)+'%';
$('warning').style.display=late?'block':'none';
let scale=260/Math.max(c.inl+200,c.inr+200,c.len+Math.max(c.outl,c.outr)+100),map=x=>300+x*scale;
let pts=[[-c.inl,'U L','#38bdf8',0],[c.inr,'U D','#38bdf8',0],[-c.outl,'I L','#c084fc',1],[c.outr,'I D','#c084fc',1]];
$('points').innerHTML=pts.map(([pos,l,col,exit])=>{let x=map(pos),tx=exit?(pos<0?262:338):x,y=exit?98:35;return `<path d="M${x} 57 V86" stroke="${col}" stroke-width="2"/><circle cx="${x}" cy="72" r="${exit?3:5}" fill="${col}"/><path d="M${x} ${exit?86:57} L${tx} ${exit?91:45}" fill="none" stroke="${col}" opacity=".7"/><text x="${tx}" y="${y}" font-size="10" fill="${col}" text-anchor="middle">${l} · ${fmt(Math.abs(pos))} m</text>`}).join('');
let head=p*c.dir,tail=(p-c.len)*c.dir;
$('overtrain').innerHTML=trainSvg(map(head),map(tail),65,14,c.dir);
$('overdist').textContent=finished?'Voz prošao putni prelaz':(p<0?'Do prelaza: ':'Posle prelaza: ')+fmt(Math.abs(p))+' m · '+(c.dir===1?'→':'←');
const zoom=2.6,detail=x=>300+x*zoom;
$('detailtrain').innerHTML=trainSvg(detail(head),detail(tail),133,35,c.dir);
let exl=Math.max(5,detail(-c.outl)),exr=Math.min(595,detail(c.outr));$('exl').setAttribute('d',`M${exl} 112 V187`);$('exr').setAttribute('d',`M${exr} 112 V187`);$('xl').setAttribute('x',Math.max(25,exl));$('xr').setAttribute('x',Math.min(575,exr));$('xl').textContent='I L '+fmt(c.outl)+' m';$('xr').textContent='I D '+fmt(c.outr)+' m';
}
$('start').onclick=()=>{reset();active=true;lock(true);$('start').disabled=true;$('pause').disabled=false;log('Voz pokrenut: '+speed()+' km/h.','#93c5fd');raf=requestAnimationFrame(loop)};
$('pause').onclick=()=>{if(!active)return;paused=!paused;if(paused){cancelAnimationFrame(raf);$('pause').textContent='▶ Nastavi';log('Simulacija pauzirana.')}else{last=0;$('pause').textContent='Ⅱ Pauza';log('Simulacija nastavljena.');raf=requestAnimationFrame(loop)}};
$('reset').onclick=reset;
$('speed').oninput=render;$('speed').onchange=()=>{if(active)log('Brzina promenjena: '+speed()+' km/h.','#93c5fd')};
configIds.forEach(id=>$(id).addEventListener('change',()=>{if(!active){if(id!=='dir'){$(id).value=num(id,Number($(id).min),Number($(id).max),c[id])}reset()}}));
reset();
}
function open(){
if(!profile?.active)return;
currentProject=null;currentRlc=null;
window.shell(template());
const root=document.getElementById('pps');
if(!root)return;
document.getElementById('pps-back').onclick=()=>window.home();
mount(root);
}
window.PP32Simulator={open};
window.home=async function(...args){
const result=await previousHome.apply(this,args);
if(!profile?.active||document.getElementById('pps-home-card'))return result;
const home=document.querySelector('.gph-home,.home-page');
if(!home)return result;
const card=document.createElement('section');
card.id='pps-home-card';
card.style.cssText='display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin:18px 0;padding:20px;border:1px solid #42516a;border-radius:14px;background:#192534;color:#e5eaf2;';
card.innerHTML='<div style="flex:1;min-width:200px"><div style="color:#93c5fd;font-size:11px;font-weight:800;letter-spacing:1px">SS / INTERAKTIVNI ALAT</div><h2 style="margin:6px 0;color:#f1f5f9;font-size:21px">Simulator putnog prelaza</h2><p style="margin:0;color:#b6c4d5;font-size:13px">Voz u realnom vremenu, uključne i isključne tačke, polubranici i svetlosni signali.</p></div><button type="button" class="btn" style="background:#2563eb;border:1px solid #3b82f6;color:#fff;border-radius:8px;padding:12px 16px;font-weight:700">Otvori simulator →</button>';
card.querySelector('button').onclick=open;
const hero=home.querySelector('.gph-hero,.home-masthead');
if(hero)hero.after(card);else home.append(card);
return result;
};
})();
