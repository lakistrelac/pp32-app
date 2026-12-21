/* PP32 bulk documentation import – administrator only, using existing REST/RLS.
   Do not delete the old storage object until the new reference has been committed. */
(function(){
'use strict';
const BOOKS=['Sveska 0','Sveska 5','Sveska 8'], MAX=25*1024*1024;
const FIELDS='id,rlc_id,category,file_name,storage_path,version,is_current,uploaded_at';
const STORE='/storage/v1/object/pp32-documents/';
const q=x=>encodeURIComponent(String(x)), e=x=>esc(x??'');
const admin=()=>!!(session?.user?.id&&isSuperAdmin());
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const nameKey=s=>norm(s).replace(/\.PDF$/,'').replace(/[^A-Z0-9]+/g,' ').trim();
const ownPrefix=(id,book)=>'documents/'+id+'/'+book.toLowerCase().replace(' ','-')+'/';
const storageUrl=path=>STORE+String(path).split('/').map(q).join('/');
const fileOk=f=>!!f&&/\.pdf$/i.test(f.name)&&(!f.type||f.type==='application/pdf'||f.type==='application/octet-stream')&&f.size>0&&f.size<=MAX;
const compare=(a,b)=>String(a.code).localeCompare(String(b.code),'sr',{numeric:true});
const idOf=r=>String(r?.id||'');
function guess(name,rlcs,docs){
 const n=norm(name).replace(/\.PDF$/,'');
 const codes=[...new Set(Array.from(n.matchAll(/(?:^|[^A-Z0-9])RLC[\s_-]*0*(\d+)(?![A-Z0-9])/g),m=>'RLC'+Number(m[1])))];
 const numbers=[];
 const leading=n.match(/^\s*([058])(?=$|[\s_.-])/);
 if(leading)numbers.push(leading[1]);
 for(const m of n.matchAll(/(?:^|[^A-Z0-9])SVESKA[\s_-]*(\d+)(?![A-Z0-9])/g))numbers.push(String(Number(m[1])));
 if(/GLAVNA[\s_-]+SVESKA/.test(n))numbers.push('0');
 const books=[...new Set(numbers)];
 let rlc=codes.length===1?rlcs.find(r=>norm(r.code).replace(/\s+/g,'')===codes[0]):null;
 let book=books.length===1?'Sveska '+books[0]:'';
 // Exact filename already in the database can disambiguate missing labels, never conflicting labels.
 const exact=docs.filter(d=>nameKey(d.file_name)===nameKey(name)&&(!rlc||String(d.rlc_id)===String(rlc.id))&&(!book||d.category===book));
 if(exact.length===1&&codes.length<=1&&books.length<=1){
  if(!codes.length&&!rlc)rlc=rlcs.find(r=>String(r.id)===String(exact[0].rlc_id));
  if(!books.length&&!book)book=exact[0].category;
 }
 return {rlcId:rlc?idOf(rlc):'',book:BOOKS.includes(book)?book:''};
}
function candidates(row,docs){
 return docs.filter(d=>String(d.rlc_id)===row.rlcId&&d.category===row.book);
}
function defaultAction(row,docs){
 if(!row.rlcId||!row.book)return '';
 const old=candidates(row,docs);
 const exact=old.filter(d=>nameKey(d.file_name)===nameKey(row.file.name));
 if(exact.length===1)return String(exact[0].id);
 if(old.length===1)return String(old[0].id);
 return old.length===0?'add':'';
}
function makeRow(file,rlcs,docs){
 const row={file,...guess(file.name,rlcs,docs),action:'',status:''};
 row.action=defaultAction(row,docs);
 if(!fileOk(file))row.action='skip';
 return row;
}
function appendRows(rows,files,rlcs,docs){
 // Keep previous File objects and any manually edited destination/action.
 for(const file of Array.from(files||[]))rows.push(makeRow(file,rlcs,docs));
 return rows;
}
function rowProblem(row,rows,docs){
 if(row.action==='skip')return '';
 if(!fileOk(row.file))return 'PDF nije ispravan ili je veći od 25 MB.';
 if(!row.rlcId||!BOOKS.includes(row.book))return 'Izaberi RLC i svesku.';
 if(!row.action)return 'Izaberi dokument za zamenu ili dodavanje.';
 if(row.action!=='add'&&!candidates(row,docs).some(d=>String(d.id)===row.action))return 'Izaberi postojeći dokument.';
 if(row.action==='add'&&candidates(row,docs).some(d=>nameKey(d.file_name)===nameKey(row.file.name)))return 'Isto ime već postoji. Izaberi zamenu.';
 if(rows.some(x=>x!==row&&x.action!=='skip'&&x.rlcId===row.rlcId&&x.book===row.book&&
  ((row.action!=='add'&&row.action===x.action)||nameKey(x.file.name)===nameKey(row.file.name))))return 'Sukob: više fajlova za isti dokument.';
 return '';
}
async function loadDocs(rlcs){
 const set=rlcs.map(r=>q(r.id)).join(',');
 if(!set)return [];
 const out=[];
 for(let offset=0;;offset+=500){
  const page=await api('/rest/v1/documents?rlc_id=in.('+set+')&select='+FIELDS+'&order=id.asc&limit=500&offset='+offset);
  if(!Array.isArray(page))throw Error('Evidencija dokumenata nije učitana.');
  out.push(...page.filter(d=>BOOKS.includes(d.category)));
  if(page.length<500)break;
 }
 return out;
}
async function currentDocs(id,book){
 const rows=await api('/rest/v1/documents?rlc_id=eq.'+q(id)+'&category=eq.'+q(book)+'&select='+FIELDS+'&order=id.asc&limit=1000');
 if(!Array.isArray(rows)||rows.length===1000)throw Error('Nije moguće proveriti stanje sveske.');
 return rows;
}
function sameOld(a,b){
 return a&&b&&String(a.id)===String(b.id)&&a.storage_path===b.storage_path&&a.file_name===b.file_name&&Number(a.version||1)===Number(b.version||1)&&a.is_current===b.is_current;
}
async function cleanupOld(old,rlcId,book,guard){
 if(!old?.storage_path||!String(old.storage_path).startsWith(ownPrefix(rlcId,book)))return 'Stari fajl nije obrisan zbog nepoznate putanje.';
 // Leave any object still referenced elsewhere alone.
 const p=q(old.storage_path);
 for(const url of ['/rest/v1/documents?storage_path=eq.'+p+'&select=id&limit=1',
  '/rest/v1/project_documents?storage_path=eq.'+p+'&select=id&limit=1',
  '/rest/v1/rlcs?line_storage_path=eq.'+p+'&select=id&limit=1',
  '/rest/v1/projects?line_storage_path=eq.'+p+'&select=id&limit=1']){
  const refs=await api(url);
  if(!Array.isArray(refs)||refs.length)return 'Stari fajl nije obrisan jer je i dalje povezan sa evidencijom.';
 }
 guard();
 await api(storageUrl(old.storage_path),{method:'DELETE'});
 return '';
}
async function processRow(row,rlc,docs,guard){
 guard();
 if(!fileOk(row.file)||!BOOKS.includes(row.book)||idOf(rlc)!==row.rlcId)throw Error('Nevažeći izbor dokumenta.');
 // A renamed non-PDF must not replace a valid existing document.
 const bytes=new Uint8Array(await row.file.slice(0,1024).arrayBuffer());
 if(!new TextDecoder().decode(bytes).includes('%PDF-'))throw Error('Fajl nema PDF zaglavlje.');
 const chosen=row.action==='add'?null:docs.find(d=>String(d.id)===row.action&&String(d.rlc_id)===row.rlcId&&d.category===row.book);
 if(row.action!=='add'&&!chosen)throw Error('Stari dokument nije pronađen.');
 const fresh=await currentDocs(rlc.id,row.book);
 if(chosen&&!sameOld(fresh.find(d=>String(d.id)===String(chosen.id)),chosen))throw Error('Stari dokument je promenjen od pregleda. Učitaj novi pregled.');
 if(!chosen&&fresh.some(d=>nameKey(d.file_name)===nameKey(row.file.name)))throw Error('Dokument istog imena već postoji. Učitaj novi pregled.');
 const safe=String(row.file.name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]/g,'_').slice(-90)||'dokument.pdf';
 const path=ownPrefix(rlc.id,row.book)+Date.now()+'_'+crypto.randomUUID()+'_'+safe;
 // Prepare a new, unique storage object first; no overwritten bytes or stale PDF URL.
 guard();
 await api(storageUrl(path),{method:'POST',headers:{'Content-Type':'application/pdf','x-upsert':'false'},body:row.file});
 guard();
 const data={file_name:row.file.name,storage_path:path,version:chosen?Number(chosen.version||1)+1:1,is_current:true,uploaded_by:session.user.id,uploaded_at:new Date().toISOString()};
 let response;
 try{
  if(chosen){
   const filter='?id=eq.'+q(chosen.id)+'&rlc_id=eq.'+q(rlc.id)+'&category=eq.'+q(row.book)+'&storage_path=eq.'+q(chosen.storage_path)+'&version=eq.'+q(chosen.version)+'&file_name=eq.'+q(chosen.file_name)+'&is_current=eq.'+q(chosen.is_current);
   response=await api('/rest/v1/documents'+filter,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(data)});
  }else response=await api('/rest/v1/documents',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({...data,rlc_id:rlc.id,category:row.book})});
 }catch(err){
  // Network failure might occur AFTER commit; never delete either PDF based on an uncertain response.
  const confirmed=await currentDocs(rlc.id,row.book).catch(()=>[]);
  response=confirmed.filter(d=>d.storage_path===path&&(!chosen||String(d.id)===String(chosen.id)));
  if(response.length!==1)throw Error('Upis nije potvrđen; stari PDF nije brisan. Proveri svesku pre ponovnog pokušaja. '+(err.message||''));
 }
 // A zero-row PATCH can occur when another tab changes the old document.
 const rowMatches=d=>d?.storage_path===path&&String(d.rlc_id)===row.rlcId&&d.category===row.book&&(!chosen||String(d.id)===String(chosen.id));
 if(!Array.isArray(response)||response.length!==1||!rowMatches(response[0])){
  const confirmed=await currentDocs(rlc.id,row.book).catch(()=>[]);
  if(confirmed.filter(rowMatches).length!==1)throw Error('Zamena nije potvrđena; stari PDF nije brisan. Proveri svesku.');
 }
 let warning='';
 if(chosen){
  try{warning=await cleanupOld(chosen,rlc.id,row.book,guard)}catch(err){warning='Novi PDF je sačuvan, ali čišćenje starog fajla nije potvrđeno: '+(err.message||String(err))}
 }
 return {type:chosen?'replaced':'added',warning};
}
function opts(items,selected){
 return items.map(([v,label])=>'<option value="'+e(v)+'"'+(String(selected)===String(v)?' selected':'')+'>'+e(label)+'</option>').join('');
}
async function open(projectId){
 if(!admin()||currentProject?.code!=='pp32'||String(currentProject.id)!==String(projectId))return;
 const owner=String(session.user.id);
 shell('<main class="wrap bd-wrap" id="bdRoot"><button class="back" type="button" id="bdBack">← PP32</button><header class="bd-hero"><div><h1>Masovno ažuriranje dokumentacije</h1><p>Učitaj PDF-ove za sve prelaze, proveri raspored i potvrdi zamene.</p></div></header><section class="bd-panel" id="bdBody" aria-live="polite">Učitavanje evidencije…</section></main>');
 const root=document.getElementById('bdRoot'),body=root.querySelector('#bdBody');
 let busy=false,done=false,rows=[],rlcs=[],docs=[];
 const alive=()=>root.isConnected&&admin()&&String(session.user.id)===owner&&currentProject?.code==='pp32'&&String(currentProject.id)===String(projectId);
 const guard=()=>{if(!alive())throw Error('Administratorska sesija ili projekat više nisu aktivni.');};
 root.querySelector('#bdBack').onclick=()=>{if(busy)return alert('Sačekaj završetak uvoza.');window.project(projectId)};
 try{
  rlcs=(await api('/rest/v1/rlcs?project_id=eq.'+q(projectId)+'&select=id,code,design_name&limit=1000')).sort(compare);
  docs=await loadDocs(rlcs);guard();
 }catch(err){if(alive())body.textContent='Greška pri učitavanju: '+err.message;return}
 body.innerHTML='<div id="bdDrop" class="bd-drop"><div class="bd-drop-icon" aria-hidden="true">↑</div><b>Izaberi ili prevuci PDF dokumente</b><small>Dodaj PDF-ove u više navrata; prethodni ostaju na listi. Do 25 MB po PDF-u.</small><label class="btn bd-choose">Izaberi PDF-ove<input type="file" id="bdFiles" multiple accept=".pdf,application/pdf"></label></div><div class="bd-preview" id="bdPreview"></div><div class="bd-progress" id="bdProgress" role="status"></div>';
 const input=root.querySelector('#bdFiles'),drop=root.querySelector('#bdDrop'),preview=root.querySelector('#bdPreview'),progress=root.querySelector('#bdProgress');
 const setFiles=files=>{
  if(busy||done||!alive()||!files.length)return;
  appendRows(rows,files,rlcs,docs);draw();
  progress.textContent='Na listi je '+rows.length+' PDF-ova. Možeš dodati još.';
 };
 input.onchange=()=>{setFiles(input.files);input.value=''};
 drop.ondragover=ev=>{ev.preventDefault();if(!busy&&!done)drop.classList.add('bd-drag')};
 drop.ondragleave=()=>drop.classList.remove('bd-drag');
 drop.ondrop=ev=>{ev.preventDefault();drop.classList.remove('bd-drag');setFiles(ev.dataTransfer.files)};
 function draw(){
  if(!alive())return;
  if(!rows.length){preview.innerHTML='';return}
  const problems=rows.map(r=>rowProblem(r,rows,docs));
  const ready=rows.filter((r,i)=>r.action!=='skip'&&!problems[i]).length;
  const replaces=rows.filter((r,i)=>r.action!=='skip'&&r.action!=='add'&&!problems[i]).length;
  const issues=problems.filter(Boolean).length;
  const skipped=rows.filter(r=>r.action==='skip').length;
  const disabled=busy||done?' disabled':'';
  preview.innerHTML='<div class="bd-summary"><div><b>'+rows.length+'</b><span>PDF-ova</span></div><div><b>'+replaces+'</b><span>Za zamenu</span></div><div><b>'+(ready-replaces)+'</b><span>Novih</span></div><div><b>'+issues+'</b><span>Za proveru</span></div></div>'+
   '<div class="bd-list">'+rows.map((r,i)=>{
    const old=candidates(r,docs),problem=problems[i],invalid=!fileOk(r.file);
    const options=[['','Izaberi postupak'],['add','Dodaj kao novi'],...old.map(d=>[String(d.id),'Zameni: '+d.file_name]),['skip','Preskoči']];
    return '<article class="bd-row'+(problem?' bd-problem':'')+'"><div class="bd-file"><span class="bd-pdf">PDF</span><div><b title="'+e(r.file.name)+'">'+e(r.file.name)+'</b><small>'+e((r.file.size/1024/1024).toFixed(2))+' MB</small></div></div>'+
     '<label>RLC<select data-bd-rlc="'+i+'"'+disabled+(invalid?' disabled':'')+'>'+opts([['','Izaberi RLC'],...rlcs.map(x=>[idOf(x),x.code+(x.design_name?' · '+x.design_name:'')])],r.rlcId)+'</select></label>'+
     '<label>Sveska<select data-bd-book="'+i+'"'+disabled+(invalid?' disabled':'')+'>'+opts([['','Izaberi svesku'],...BOOKS.map(x=>[x,x])],r.book)+'</select></label>'+
     '<label>Postupak<select data-bd-action="'+i+'"'+disabled+(invalid?' disabled':'')+'>'+opts(options,r.action)+'</select></label>'+
     '<div class="bd-row-state" role="status">'+e(r.status|| (invalid?'Preskočeno · PDF do 25 MB':problem|| (r.action==='skip'?'Preskočeno':r.action==='add'?'Novi dokument':'Zamena postojećeg PDF-a')))+(busy||done?'':' <button type="button" class="btn sec small" data-bd-remove="'+i+'">Ukloni iz liste</button>')+'</div></article>';
   }).join('')+'</div><div class="bd-footer"><small>'+ (skipped?skipped+' preskočeno. ':'')+'Stari PDF se briše tek kada je novi dokument povezan i upis potvrđen.</small>'+
   (done?'<button class="btn" type="button" id="bdAgain">Novi uvoz</button>':'<button class="btn sec" type="button" id="bdClear"'+(busy?' disabled':'')+'>Očisti listu</button><button class="btn" type="button" id="bdRun"'+(busy||issues||!ready?' disabled':'')+'>Potvrdi '+ready+' dokumenata</button>')+'</div>';
  if(done){preview.querySelector('#bdAgain').onclick=()=>open(projectId);return}
  if(busy)return;
  preview.querySelectorAll('[data-bd-rlc]').forEach(n=>n.onchange=()=>{let r=rows[+n.dataset.bdRlc];r.rlcId=n.value;r.action=defaultAction(r,docs);draw()});
  preview.querySelectorAll('[data-bd-book]').forEach(n=>n.onchange=()=>{let r=rows[+n.dataset.bdBook];r.book=n.value;r.action=defaultAction(r,docs);draw()});
  preview.querySelectorAll('[data-bd-action]').forEach(n=>n.onchange=()=>{rows[+n.dataset.bdAction].action=n.value;draw()});
  preview.querySelectorAll('[data-bd-remove]').forEach(n=>n.onclick=()=>{rows.splice(+n.dataset.bdRemove,1);draw();progress.textContent=rows.length?'Na listi je '+rows.length+' PDF-ova.':'Lista je prazna.'});
  preview.querySelector('#bdClear').onclick=()=>{if(confirm('Ukloniti sve izabrane fajlove sa liste za uvoz? Dokumentacija na sajtu neće biti promenjena.')){rows=[];draw();progress.textContent='Lista je prazna.'}};
  preview.querySelector('#bdRun').onclick=run;
 }
 async function run(){
  if(busy||done||!alive()||rows.some(r=>rowProblem(r,rows,docs)))return;
  const work=rows.filter(r=>r.action!=='skip');if(!work.length)return;
  const replace=work.filter(r=>r.action!=='add').length;
  if(!confirm('Potvrdi uvoz '+work.length+' PDF-ova. '+replace+' postojećih dokumenata će biti zamenjeno. Stari PDF-ovi se brišu tek posle potvrđenog upisa novih. Nastaviti?'))return;
  busy=true;input.disabled=true;draw();
  let added=0,replaced=0,failed=0,warnings=0;
  const before=ev=>{ev.preventDefault();ev.returnValue='';};
  window.addEventListener('beforeunload',before);
  try{
   for(let i=0;i<work.length;i++){
    const r=work[i];if(!alive())break;
    progress.textContent='Obrada '+(i+1)+' / '+work.length+' · '+r.file.name;
    r.status='Otpremanje…';draw();
    try{
     const result=await processRow(r,rlcs.find(x=>idOf(x)===r.rlcId),docs,guard);
     if(result.type==='replaced')replaced++;else added++;
     if(result.warning)warnings++;
     r.status=result.warning?'Sačuvano uz napomenu: '+result.warning:result.type==='replaced'?'✓ Zamenjen i stari PDF uklonjen':'✓ Dodat';
    }catch(err){failed++;r.status='Greška: '+(err?.message||String(err))}
    draw();
   }
  }finally{
   window.removeEventListener('beforeunload',before);busy=false;done=true;
   if(alive()){
    progress.textContent='Završeno: '+replaced+' zamenjeno, '+added+' dodato, '+failed+' grešaka'+(warnings?', '+warnings+' napomena o čišćenju':'')+'.';
    draw();
   }
  }
 }
}
const previous=window.project;
window.project=async function(id){
 const result=await previous.apply(this,arguments);
 if(!admin()||currentProject?.code!=='pp32'||String(currentProject.id)!==String(id))return result;
 const grid=document.querySelector('.rlcgrid');if(!grid||document.getElementById('bdLaunch'))return result;
 const section=document.createElement('section');section.className='bd-launch';section.id='bdLaunch';
 section.innerHTML='<div><b>Masovno ažuriranje dokumentacije</b><small>Rasporedi PDF-ove u sveske svih RLC-ova i zameni prethodne verzije.</small></div><button type="button" class="btn" id="bdOpen">Uvezi PDF-ove</button>';
 const anchor=document.querySelector('.pp32-pdf-batch')||grid;
 anchor.parentElement.insertBefore(section,anchor);section.querySelector('#bdOpen').onclick=()=>open(id);
 return result;
};
})();
