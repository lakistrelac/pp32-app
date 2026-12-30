/* Short, muted brand sequences. Never require playback to continue. */
window.AzdMotion=(()=>{
 const root=new window.URL('../assets/',document.currentScript.src);
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const url=variant=>new window.URL('azd-'+variant+'.mp4',root).href;
 let timer;
 function video(doc,variant){
  const v=doc.createElement('video');
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.disablePictureInPicture=true;
  v.setAttribute('aria-hidden','true');v.setAttribute('playsinline','');
  v.src=url(variant);
  return v;
 }
 function play(v,fail){
  try{v.play()?.catch(fail)}catch{fail()}
 }
 function badge(login){
  clearInterval(timer);
  const img=document.querySelector(login?'.pp32-login-icon':'.pp32-brand-icon');
  if(!img||reduced())return;
  const box=document.createElement(login?'div':'button');
  if(!login){box.type='button';box.setAttribute('aria-label','Pokreni animaciju AŽD')}
  box.className='azd-motion '+(login?'azd-login':'azd-head');
  img.replaceWith(box);box.append(img);
  const v=video(document,'white');
  v.preload=login?'auto':'none';box.append(v);
  v.onplaying=()=>{v.style.visibility='visible'};
  const fallback=()=>{v.style.visibility='hidden'};
  v.onerror=fallback;
  function start(){
   if(!box.isConnected||document.hidden||reduced()||(!v.paused&&!v.ended))return;
   v.currentTime=0;v.playbackRate=login?1:2;
   play(v,fallback);
  }
  if(login){
   start();
   timer=setInterval(()=>{if(!box.isConnected)clearInterval(timer);else start()},15000);
  }else{
   box.onpointerenter=e=>{if(e.pointerType==='mouse')start()};
   box.onclick=start;
  }
 }
 function intro(){
  if(reduced())return;
  const el=document.createElement('dialog');
  if(!el.showModal)return;
  el.className='azd-intro';el.setAttribute('aria-label','AŽD – Saobraćajni sistemi');
  const v=video(document,'dark'),skip=document.createElement('button');
  skip.textContent='Preskoči';skip.type='button';
  el.append(v,skip);document.body.append(el);
  let timeout;
  function finish(){
   clearTimeout(timeout);v.pause();if(el.open)el.close();el.remove();
  }
  skip.onclick=finish;el.oncancel=finish;v.onerror=finish;v.onended=finish;
  el.showModal();v.playbackRate=2;
  timeout=setTimeout(finish,2500);
  play(v,finish);
 }
 function loading(tab,title){
  if(!tab)return;
  try{
   const doc=tab.document;
   doc.title=title||'PP32';
   doc.body.style.cssText='margin:0;min-height:100vh;background:#040d19;color:#e0edf6;display:flex;flex-direction:column;align-items:center;justify-content:center;font:16px system-ui';
   const label=doc.createElement('p');label.textContent='Učitavanje dokumentacije…';label.setAttribute('role','status');
   doc.body.replaceChildren(label);
   if(reduced())return;
   const v=video(doc,'dark');v.loop=false;v.style.cssText='width:min(62vw,320px,55vh);height:auto';
   doc.body.prepend(v);
   // Wait for the actual last frame. Blocked or stalled playback must not block the PDF.
   return new Promise(resolve=>{
    const clock=tab.setTimeout(finish,7000);
    function finish(){
     tab.clearTimeout(clock);
     v.onended=v.onerror=null;
     resolve();
    }
    v.onended=finish;
    v.onerror=finish;
    v.defaultPlaybackRate=v.playbackRate=2;
    play(v,finish);
   }).catch(()=>{});
  }catch{}
 }
 async function openFile(path,sign){
  const tab=window.open('about:blank','_blank');
  const cycle=loading(tab,'PP32 · Dokumentacija');
  try{
   const [link]=await Promise.all([sign(path),cycle]);
   if(tab){tab.opener=null;tab.location.replace(link)}else window.location.assign(link);
  }catch(e){if(tab)tab.close();throw e}
 }
 return {badge(login){try{badge(login)}catch{}},intro(){try{intro()}catch{document.querySelector('.azd-intro')?.remove()}},loading,openFile};
})();