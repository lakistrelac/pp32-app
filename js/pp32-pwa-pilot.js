/* PP32 PWA pilot. Installation UI only for the existing active admin.
   This is a rollout flag, not a replacement for the app's authentication. */
(function(){
'use strict';
let deferredPrompt=null, registrationStarted=false, installedInTab=false;
const eligible=()=>!!(typeof isSuperAdmin==='function' && isSuperAdmin() && session?.user?.id);
const standalone=()=>!!(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
const manifestId='pp32PilotManifest';
function addManifest(){
 if(document.getElementById(manifestId))return;
 const link=document.createElement('link');
 link.id=manifestId;link.rel='manifest';link.href='manifest.webmanifest?v=20261218-pwa1';
 document.head.appendChild(link);
}
function removeManifest(){
 document.getElementById(manifestId)?.remove();
 deferredPrompt=null;
}
function registerWorker(){
 if(registrationStarted || !window.isSecureContext || !('serviceWorker' in navigator))return;
 registrationStarted=true;
 // Only navigations to index are intercepted; documents, messages and API calls are never cached.
 navigator.serviceWorker.register('./pp32-pwa-sw.js',{scope:'./',updateViaCache:'none'})
 .catch(()=>{registrationStarted=false;});
}
function closeHelp(){
 const dialog=document.getElementById('pp32InstallHelp');
 if(dialog){
  if(typeof dialog.close==='function'&&dialog.open)dialog.close();
  dialog.remove();
 }
}
function help(){
 if(!eligible())return;
 closeHelp();
 const ios=/iPad|iPhone|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const android=/Android/i.test(navigator.userAgent);
 const steps=ios
  ? '<ol><li>Otvori PP32 u Safari-ju.</li><li>Dodirni Deli (Share).</li><li>Izaberi „Dodaj na početni ekran“ (Add to Home Screen). Ako postoji, uključi „Open as Web App“.</li><li>Dodirni „Dodaj“ i otvori PP32 preko nove ikonice.</li></ol>'
  : android
   ? '<ol><li>Otvori PP32 u Google Chrome-u.</li><li>U meniju sa tri tačke izaberi „Instaliraj aplikaciju“ ili „Dodaj na početni ekran“.</li><li>Potvrdi instalaciju i pokreni PP32 sa početnog ekrana.</li></ol>'
   : '<p>Na telefonu otvori isti sajt i prijavi se na administratorski nalog.</p><p><b>Android:</b> Chrome → meni ⋮ → Instaliraj aplikaciju / Dodaj na početni ekran.</p><p><b>iPhone:</b> Safari → Deli → Dodaj na početni ekran → Open as Web App (ako je ponuđeno).</p>';
 const dialog=document.createElement('dialog');
 dialog.id='pp32InstallHelp';dialog.className='pp32-pwa-dialog';dialog.setAttribute('aria-labelledby','pp32InstallTitle');
 dialog.innerHTML='<div class="pp32-pwa-dialog-head"><img src="assets/azd-pwa-192.png" width="46" height="46" alt="AŽD"><div><h2 id="pp32InstallTitle">PP32 na telefonu</h2><p>Probna verzija za administratora</p></div></div>'+steps+'<p class="pp32-pwa-note">Prijavljuješ se postojećim nalogom. Možda će biti potrebna ponovna prijava. Za dokumentaciju je neophodna internet veza.</p><button type="button" class="btn sec" id="pp32InstallClose">U redu</button>';
 document.body.appendChild(dialog);
 dialog.querySelector('#pp32InstallClose').onclick=closeHelp;
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 if(typeof dialog.showModal==='function')dialog.showModal();
 else dialog.setAttribute('open','');
}
async function install(){
 if(!eligible() || standalone())return;
 if(!deferredPrompt){help();return}
 const event=deferredPrompt;deferredPrompt=null;
 try{
  // prompt() is called directly from the user's click.
  await event.prompt();
  const choice=await event.userChoice;
  if(choice?.outcome==='accepted'){installedInTab=true;sync();}
 }catch(_err){if(eligible()&&!standalone())help();}
}
function sync(){
 const admin=eligible();
 if(!admin){
  removeManifest();closeHelp();
  document.getElementById('pp32InstallApp')?.remove();
  document.documentElement.removeAttribute('data-pp32-pwa-pilot');
  return;
 }
 addManifest();registerWorker();
 const running=standalone();
 document.documentElement.toggleAttribute('data-pp32-pwa-pilot',running);
 const actions=document.querySelector('.home-admin-actions, .adminbar .btnrow');
 if(!actions || running || installedInTab){
  document.getElementById('pp32InstallApp')?.remove();return;
 }
 if(document.getElementById('pp32InstallApp'))return;
 const btn=document.createElement('button');
 btn.id='pp32InstallApp';btn.type='button';btn.className='btn sec small pp32-pwa-install';
 btn.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7m-3-3 3 3 3-3m-4 5.5h2"/></svg><span>Instaliraj PP32</span>';
 btn.title='Probna instalacija aplikacije na telefon';btn.onclick=install;
 actions.appendChild(btn);
}
window.addEventListener('beforeinstallprompt',event=>{
 if(!eligible())return;
 event.preventDefault();deferredPrompt=event;sync();
});
window.addEventListener('appinstalled',()=>{installedInTab=true;deferredPrompt=null;closeHelp();sync()});
const mode=window.matchMedia('(display-mode: standalone)');
if(mode.addEventListener)mode.addEventListener('change',sync);
const oldShell=window.shell;
window.shell=function(...args){const result=oldShell.apply(this,args);sync();return result};
const oldAuth=window.auth;
window.auth=function(...args){const result=oldAuth.apply(this,args);sync();return result};
sync();
})();
