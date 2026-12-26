/* PP32 private, one-way administrator notifications.
   Access is enforced by Supabase RLS, not by the visibility of these controls. */
(function(){
'use strict';
const END='/rest/v1/pp32_internal_messages';
const PAGE=80;
const q=v=>encodeURIComponent(String(v));
const e=v=>esc(v??'');
const uid=()=>profile?.active&&session?.user?.id?String(session.user.id):null;
const admin=()=>!!uid()&&isSuperAdmin();
const roles={admin:'Administrator',leader:'Lider',member:'Korisnik',viewer:'Pregled',guest_pp32:'Gost · PP32',member_pp32:'Member32PP'};
const roleName=r=>roles[r]||r||'Korisnik';
const name=p=>p?.full_name?.trim()||p?.email||'Korisnik';
const time=v=>v?new Date(v).toLocaleString('sr-Latn-RS',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
const selectionLabel=n=>n===1?'1 korisnik':n+' korisnika';
const fields='id,batch_id,sender_id,recipient_id,subject,body,created_at,read_at';
const nextId=()=>crypto.randomUUID();
const normalize=s=>String(s??'').toLocaleLowerCase('sr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj');

let badgeCache={owner:null,count:null,at:0},inflight=null;
function paintBell(){
 const btn=document.getElementById('pmBell'),owner=uid();
 if(!btn||!owner)return;
 const n=badgeCache.owner===owner?badgeCache.count:null;
 const badge=btn.querySelector('.pm-bell-count');
 badge.hidden=!n;
 badge.textContent=n>99?'99+':String(n||'');
 btn.setAttribute('aria-label',n?'Poruke · '+(n>99?'99+':n)+' nepročitanih':'Poruke');
 btn.title=n?'Nepročitane poruke':'Poruke';
}
async function refreshUnread(force=false){
 const owner=uid();
 if(!owner)return;
 if(!force&&badgeCache.owner===owner&&Date.now()-badgeCache.at<15000){paintBell();return}
 if(inflight?.owner===owner){if(!force)return inflight.promise;await inflight.promise;if(uid()!==owner)return}
 const request=api(END+'?recipient_id=eq.'+q(owner)+'&read_at=is.null&select=id&limit=100')
  .then(rows=>{if(uid()===owner){badgeCache={owner,count:Array.isArray(rows)?rows.length:0,at:Date.now()};paintBell()}})
  .catch(()=>{if(uid()===owner){badgeCache={owner,count:null,at:Date.now()};paintBell()}});
 inflight={owner,promise:request};
 try{await request}finally{if(inflight?.promise===request)inflight=null}
}
function mountBell(){
 const owner=uid(),top=document.querySelector('.top .topright');
 if(!owner||!top||document.getElementById('pmBell'))return;
 const btn=document.createElement('button');btn.type='button';btn.id='pmBell';btn.className='pm-bell';
 btn.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg><span class="pm-bell-label">Poruke</span><span class="pm-bell-count" hidden></span>';
 btn.onclick=()=>openCenter();
 top.insertBefore(btn,top.querySelector('.role')||top.querySelector('#out'));
 paintBell();refreshUnread();
}
const oldShell=window.shell;
window.shell=function(...args){const result=oldShell.apply(this,args);mountBell();return result};
window.setInterval(()=>{if(!document.hidden&&uid())refreshUnread(true)},45000);
window.addEventListener('focus',()=>{if(uid())refreshUnread(true)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&uid())refreshUnread(true)});

const pending='<div class="pm-state" role="status">Učitavanje poruka…</div>';
function failure(err){return '<div class="pm-state pm-error" role="alert">Nije moguće učitati podatke. '+e(err?.message||'Pokušaj ponovo.')+'</div>';}
function openCenter(initial){
 const owner=uid();if(!owner)return;
 const canSend=admin();
 let tab=canSend?(initial||'compose'):'inbox',version=0;
 shell('<main class="wrap pm-center" id="pmCenter">'+
  '<button class="back" type="button" id="pmHome">← Početna</button>'+
  '<div class="pm-header"><div><h1>Poruke</h1><p class="sub">'+(canSend?'Pošalji interno obaveštenje odabranim korisnicima.':'Interna obaveštenja administratora.')+'</p></div></div>'+
  (canSend?'<nav class="pm-tabs" aria-label="Poruke"><button type="button" data-pm-tab="compose">Nova poruka</button><button type="button" data-pm-tab="sent">Poslate</button><button type="button" data-pm-tab="inbox">Primljene</button></nav>':'')+
  '<section id="pmContent" class="pm-content" aria-live="polite"></section></main>');
 const root=document.getElementById('pmCenter'),content=root.querySelector('#pmContent');
 root.querySelector('#pmHome').onclick=()=>window.home();
 const alive=v=>root.isConnected&&uid()===owner&&v===version;
 function switchTab(t){
  if(!canSend&&t!=='inbox')return;
  tab=t;const token=++version;
  root.querySelectorAll('[data-pm-tab]').forEach(btn=>{
   const active=btn.dataset.pmTab===tab;btn.classList.toggle('is-active',active);
   btn.setAttribute('aria-current',active?'page':'false');
  });
  content.innerHTML=pending;
  const valid=()=>alive(token);
  const render=tab==='compose'?compose(content,owner,valid):tab==='sent'?history(content,owner,valid):inbox(content,owner,valid);
  Promise.resolve(render).catch(err=>{if(valid())content.innerHTML=failure(err)});
 }
 root.querySelectorAll('[data-pm-tab]').forEach(btn=>btn.onclick=()=>switchTab(btn.dataset.pmTab));
 switchTab(tab);refreshUnread(true);
}

async function compose(content,owner,valid){
 if(!admin())throw Error('Slanje je dozvoljeno samo administratoru.');
 const users=await api('/rest/v1/profiles?select=id,full_name,email,role&active=eq.true&id=neq.'+q(owner)+'&limit=1000');
 if(!valid())return;
 const recipients=(users||[]).sort((a,b)=>name(a).localeCompare(name(b),'sr'));
 const selected=new Set();
 let attempt=null,sending=false;
 content.innerHTML='<form class="pm-compose pm-panel" id="pmCompose">'+
  '<div class="pm-compose-main"><label class="pm-field"><span>Naslov poruke</span><input id="pmSubject" required maxlength="120" placeholder="npr. Nova projektna dokumentacija"></label>'+
  '<label class="pm-field"><span>Poruka</span><textarea id="pmBody" required maxlength="4000" rows="8" placeholder="Napiši obaveštenje…"></textarea></label>'+
  '<p class="pm-note">Poruku će videti samo označeni korisnici. Odgovaranje nije omogućeno.</p></div>'+
  '<div class="pm-recipient-panel"><div class="pm-recipient-title"><h2>Primaoci</h2><span id="pmSelected">0 izabranih</span></div>'+
  '<input id="pmUserSearch" type="search" placeholder="Pretraži ime, email ili ulogu" aria-label="Pretraži korisnike">'+
  '<div class="pm-selection-actions"><button type="button" id="pmAll">Izaberi sve aktivne</button><button type="button" id="pmClear">Poništi izbor</button></div>'+
  '<div id="pmRecipients" class="pm-recipient-list"></div></div>'+
  '<div class="pm-compose-actions"><p id="pmSendStatus" role="status" aria-live="polite"></p><button class="pm-primary" type="submit" id="pmSend" disabled>Pošalji poruku</button></div></form>';
 const root=content.querySelector('#pmCompose'),list=root.querySelector('#pmRecipients'),search=root.querySelector('#pmUserSearch'),
  subject=root.querySelector('#pmSubject'),body=root.querySelector('#pmBody'),send=root.querySelector('#pmSend'),status=root.querySelector('#pmSendStatus');
 function update(){
  root.querySelector('#pmSelected').textContent=selected.size+' izabranih';
  send.disabled=sending||selected.size===0;
  send.textContent=sending?'Slanje…':selected.size?'Pošalji · '+selectionLabel(selected.size):'Pošalji poruku';
 }
 function draw(){
  const term=normalize(search.value.trim());
  const matches=recipients.filter(p=>!term||normalize([name(p),p.email,roleName(p.role)].join(' ')).includes(term));
  list.innerHTML=matches.length?matches.map((p,i)=>'<label class="pm-recipient"><input type="checkbox" data-pm-user="'+e(p.id)+'" '+(selected.has(p.id)?'checked':'')+'><span><b>'+e(name(p))+'</b><small>'+e([p.email&&p.email!==name(p)?p.email:'',roleName(p.role)].filter(Boolean).join(' · '))+'</small></span></label>').join(''):'<div class="pm-state">Nema korisnika koji odgovaraju pretrazi.</div>';
  list.querySelectorAll('[data-pm-user]').forEach(input=>input.onchange=()=>{
   if(input.checked)selected.add(input.dataset.pmUser);else selected.delete(input.dataset.pmUser);
   update();
  });update();
 }
 search.oninput=draw;
 root.querySelector('#pmAll').onclick=()=>{recipients.forEach(p=>selected.add(p.id));draw()};
 root.querySelector('#pmClear').onclick=()=>{selected.clear();draw()};
 draw();
 async function sentAlready(batch,count){
  try{const rows=await api(END+'?sender_id=eq.'+q(owner)+'&batch_id=eq.'+q(batch)+'&select=id&limit=1000');return rows?.length===count}catch(_){return false}
 }
 root.onsubmit=async ev=>{
  ev.preventDefault();
  if(sending||!admin()||!valid())return;
  const title=subject.value.trim(),message=body.value.trim(),ids=[...selected].sort();
  if(!title||!message||!ids.length){status.textContent='Unesi naslov, tekst poruke i bar jednog primaoca.';return}
  if(!window.confirm('Poslati poruku za '+selectionLabel(ids.length)+'?'))return;
  const fingerprint=JSON.stringify([title,message,ids]);
  if(attempt?.fingerprint!==fingerprint)attempt={fingerprint,batch:nextId()};
  const batch=attempt.batch;
  sending=true;update();status.className='';status.textContent='Slanje…';
  let delivered=false;
  try{
   await api(END,{method:'POST',headers:{Prefer:'return=minimal,missing=default'},body:JSON.stringify(ids.map(recipient_id=>({batch_id:batch,recipient_id,subject:title,body:message})))});
   delivered=true;
  }catch(err){
   delivered=await sentAlready(batch,ids.length);
   if(!delivered&&valid()){status.className='pm-error-text';status.textContent='Slanje nije potvrđeno. '+(err?.message||'Pokušaj ponovo sa istom porukom.')}
  }finally{
   sending=false;
   if(valid()){
    if(delivered){
     attempt=null;subject.value='';body.value='';selected.clear();draw();
     status.className='pm-success-text';status.textContent='Poruka je poslata za '+selectionLabel(ids.length)+'. Status čitanja je u kartici Poslate.';
    }
    update();
   }
  }
 };
}
function listFrame(content,heading){
 content.innerHTML='<div class="pm-list-head"><h2>'+e(heading)+'</h2><button type="button" class="pm-secondary" id="pmReload">Osveži</button></div>'+
  '<div class="pm-list" id="pmRows"></div><div class="pm-more-wrap"><button class="pm-secondary" type="button" id="pmMore" hidden>Učitaj starije</button></div>';
 return {root:content.querySelector('#pmRows'),more:content.querySelector('#pmMore'),reload:content.querySelector('#pmReload')};
}
async function inbox(content,owner,valid){
 const ui=listFrame(content,'Primljene poruke');let rows=[],offset=0,busy=false,hasMore=true;
 function render(){
  ui.root.innerHTML=rows.length?rows.map(r=>'<details class="pm-message '+(!r.read_at?'pm-unread':'')+'" data-pm-message="'+e(r.id)+'">'+
   '<summary><div><span class="pm-message-subject">'+e(r.subject)+'</span><small>Administrator · '+e(time(r.created_at))+'</small></div><span data-pm-state class="pm-read-state">'+(r.read_at?'Pročitano':'Novo')+'</span></summary>'+
   '<div class="pm-message-body">'+e(r.body)+'<p class="pm-read-error" role="status" hidden></p></div></details>').join(''):
   '<div class="pm-state">Trenutno nema poruka.</div>';
  ui.root.querySelectorAll('[data-pm-message]').forEach(details=>{
   const row=rows.find(r=>r.id===details.dataset.pmMessage);
   let reading=false;
   details.addEventListener('toggle',async()=>{
    if(!details.open||row.read_at||reading||!valid())return;
    reading=true;const error=details.querySelector('.pm-read-error');error.hidden=true;
    try{
     const saved=await api(END+'?id=eq.'+q(row.id)+'&recipient_id=eq.'+q(owner)+'&read_at=is.null&select=id,read_at',{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({read_at:new Date().toISOString()})});
     const result=saved?.[0]||(await api(END+'?id=eq.'+q(row.id)+'&recipient_id=eq.'+q(owner)+'&select=id,read_at&limit=1'))?.[0];
     if(!result?.read_at)throw Error('Čitanje nije potvrđeno.');
     row.read_at=result.read_at;
     if(valid()&&details.isConnected){details.classList.remove('pm-unread');details.querySelector('[data-pm-state]').textContent='Pročitano'}
     refreshUnread(true);
    }catch(err){if(valid()&&details.isConnected){error.hidden=false;error.textContent='Status čitanja nije sačuvan. Zatvori i otvori poruku ponovo.'}}
    finally{reading=false}
   });
  });
 }
 async function load(reset=false){
  if(busy||!valid())return;busy=true;ui.reload.disabled=true;ui.more.disabled=true;
  if(reset){rows=[];offset=0;hasMore=true;ui.root.innerHTML=pending}
  try{
   const page=await api(END+'?recipient_id=eq.'+q(owner)+'&select='+fields+'&order=created_at.desc,id.desc&limit='+PAGE+'&offset='+offset);
   if(!valid())return;
   rows.push(...(page||[]).filter(x=>!rows.some(r=>r.id===x.id)));
   offset+=(page||[]).length;hasMore=(page||[]).length===PAGE;
   render();ui.more.hidden=!hasMore;refreshUnread(true);
  }catch(err){if(valid())ui.root.innerHTML=failure(err)}
  finally{busy=false;if(valid()){ui.reload.disabled=false;ui.more.disabled=false}}
 }
 ui.reload.onclick=()=>load(true);ui.more.onclick=()=>load(false);
 await load(true);
}
async function history(content,owner,valid){
 if(!admin())throw Error('Poslate poruke su dostupne samo administratoru.');
 const people=await api('/rest/v1/profiles?select=id,full_name,email,role&limit=1000');
 if(!valid())return;
 const byId=new Map((people||[]).map(p=>[p.id,p]));
 const ui=listFrame(content,'Poslate poruke');let rows=[],offset=0,busy=false;
 function render(){
  const groups=new Map();
  for(const r of rows){if(!groups.has(r.batch_id))groups.set(r.batch_id,[]);groups.get(r.batch_id).push(r)}
  ui.root.innerHTML=groups.size?[...groups.values()].map(group=>{
   const first=group[0],read=group.filter(r=>r.read_at).length;
   return '<details class="pm-message"><summary><div><span class="pm-message-subject">'+e(first.subject)+'</span><small>'+e(time(first.created_at))+'</small></div>'+
    '<span class="pm-read-state">'+read+' / '+group.length+' pročitano</span></summary>'+
    '<div class="pm-message-body">'+e(first.body)+'</div><div class="pm-history-recipients"><h3>Primaoci</h3>'+
    group.map(r=>'<div class="pm-history-row"><span><b>'+e(name(byId.get(r.recipient_id)))+'</b><small>'+e(byId.get(r.recipient_id)?.email||'')+'</small></span><span class="pm-history-status '+(r.read_at?'pm-done':'')+'">'+(r.read_at?'Pročitano · '+e(time(r.read_at)):'Nije pročitano')+'</span></div>').join('')+'</div></details>';
  }).join(''):'<div class="pm-state">Još nema poslatih poruka.</div>';
 }
 async function load(reset=false){
  if(busy||!valid())return;busy=true;ui.reload.disabled=true;ui.more.disabled=true;
  if(reset){rows=[];offset=0;ui.root.innerHTML=pending}
  try{
   const page=await api(END+'?sender_id=eq.'+q(owner)+'&select='+fields+'&order=created_at.desc,id.desc&limit='+PAGE+'&offset='+offset);
   if(!valid())return;
   const delivered=page||[];
   // If pagination ends mid-batch, fetch its remaining receipts so that
   // the read/recipient count never represents only part of a sent message.
   const tail=delivered.length===PAGE?delivered[delivered.length-1]:null;
   const remainder=tail?await api(END+'?sender_id=eq.'+q(owner)+'&batch_id=eq.'+q(tail.batch_id)+'&select='+fields+'&limit=1000'):[];
   if(!valid())return;
   for(const item of [...delivered,...(remainder||[])])if(!rows.some(r=>r.id===item.id))rows.push(item);
   offset+=delivered.length;ui.more.hidden=delivered.length<PAGE;render();
  }catch(err){if(valid())ui.root.innerHTML=failure(err)}
  finally{busy=false;if(valid()){ui.reload.disabled=false;ui.more.disabled=false}}
 }
 ui.reload.onclick=()=>load(true);ui.more.onclick=()=>load(false);
 await load(true);
}
window.PP32Messages={open:openCenter};
})();
