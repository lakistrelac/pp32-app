/* PP32 – Windows simulator download; separate from existing tools. */
(function(){
'use strict';
const previousHome=window.home;
const filename='klc3_v3.90FT.exe';
window.home=async function(...args){
 const result=await previousHome.apply(this,args);
 if(!profile?.active||document.getElementById('pp32-klc-download'))return result;
 const home=document.querySelector('.gph-home,.home-page');
 if(!home)return result;
 const card=document.createElement('section');
 card.id='pp32-klc-download';
 card.style.cssText='display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin:18px 0;padding:20px;border:1px solid #42516a;border-radius:14px;background:#192534;color:#e5eaf2;';
 card.innerHTML='<div style="flex:1;min-width:200px"><div style="color:#93c5fd;font-size:11px;font-weight:800;letter-spacing:1px">SS / WINDOWS PROGRAM</div><h2 style="margin:6px 0;color:#f1f5f9;font-size:21px">Simulator putnog prelaza</h2><p style="margin:0;color:#b6c4d5;font-size:13px">KLC3 v3.90FT · Windows aplikacija · lokalno pokretanje</p><p id="pp32-klc-status" style="margin:6px 0 0;color:#b6c4d5;font-size:12px" role="status">Provera dostupnosti fajla…</p></div><a class="btn" style="display:none;background:#2563eb;border:1px solid #3b82f6;color:#fff;border-radius:8px;padding:12px 16px;font-weight:700;text-decoration:none">Preuzmi simulator ↓</a>';
 const hero=home.querySelector('.gph-hero,.home-masthead');
 if(hero)hero.after(card);else home.append(card);
 const status=card.querySelector('#pp32-klc-status');
 const link=card.querySelector('a');
 const url=new URL(filename,document.baseURI);
 try{
  const res=await fetch(url,{method:'HEAD',cache:'no-store'});
  const type=res.headers.get('content-type')||'';
  const size=res.headers.get('content-length');
  if(!res.ok||type.includes('text/html')||(size&&Number(size)!==2345984))throw Error('File unavailable');
  link.href=url.href;link.download=filename;link.style.display='inline-block';
  status.textContent='Preuzmi program i pokreni ga na Windows računaru. Koristi samo ako veruješ izvoru fajla.';
 }catch(e){status.textContent='Program još nije postavljen za preuzimanje.'}
 return result;
};
})();