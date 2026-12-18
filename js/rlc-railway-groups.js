/* PP32: collapsible railway groups, without changing any existing RLC card action.
   This runs after both project renderers, so the same grouping applies to
   administrators, other users and the isolated read-only Gost32 index. */
(function(){
'use strict';
const previousProject=window.project;
if(typeof previousProject!=='function')return;

const lineKey=value=>String(value??'').trim().toLocaleLowerCase('sr')
 .replace(/\s*[-–—]\s*/g,'–').replace(/\s+/g,' ');
const searchText=value=>String(value??'').toLocaleLowerCase('sr').normalize('NFD')
 .replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj')
 .replace(/\brlc\s*(?=\d)/g,'rlc').replace(/\s+/g,' ').trim();
const expandedByProject=new Map();
function element(tag,className,text){
 const el=document.createElement(tag);
 if(className)el.className=className;
 if(text!=null)el.textContent=text;
 return el;
}
function mount(grid,projectId){
 if(grid.classList.contains('rg-grouped'))return;
 const cards=[...grid.querySelectorAll('[data-r]')];
 // Guard against altering another module that happens to use .rlcgrid.
 if(!cards.length||!cards.every(card=>card.classList.contains('rg-card')))return;
 const stateKey=String(profile?.id??profile?.role??'')+':'+String(projectId);
 if(!expandedByProject.has(stateKey))expandedByProject.set(stateKey,new Set());
 const preferred=expandedByProject.get(stateKey);
 const groupsByKey=new Map();

 // The original renderers already sort the cards numerically by RLC.
 // Group by the database field (normalising casing, spacing and dash variants).
 for(const card of cards){
  const raw=String(card.dataset.line??'').trim();
  const key=lineKey(raw);
  if(!groupsByKey.has(key))groupsByKey.set(key,{key,name:raw||'Pruga nije određena',cards:[]});
  groupsByKey.get(key).cards.push(card);
 }
 const groups=[...groupsByKey.values()];
 // Preserve numerical RLC order; put unassigned crossings last.
 groups.sort((a,b)=>Number(!a.key)-Number(!b.key));

 // Admins already have a search and line filter. Keep them. Guests get the same
 // fast text search, while the railway headings themselves provide the grouping.
 let toolbar=grid.parentElement.querySelector('.rg-toolbar');
 if(!toolbar){
  toolbar=element('div','rg-toolbar rg-group-toolbar');
  const label=element('label','rg-search');
  const icon=element('span','','⌕');icon.setAttribute('aria-hidden','true');
  const input=element('input');input.id='rgSearch';input.type='search';
  input.placeholder='Pretraži RLC, naziv, stacionažu…';
  input.setAttribute('aria-label','Pretraži RLC-ove');
  label.append(icon,input);
  const result=element('span','rg-visible');result.id='rgVisible';
  toolbar.append(label,result);grid.before(toolbar);
 }
 toolbar.classList.add('rg-group-toolbar');
 const search=toolbar.querySelector('#rgSearch'),select=toolbar.querySelector('#rgLine');
 const visible=toolbar.querySelector('#rgVisible');
 if(visible){visible.setAttribute('role','status');visible.setAttribute('aria-live','polite')}

 const hasFilter=()=>Boolean(searchText(search?.value)||(select&&select.value!=='all'));
 grid.classList.add('rg-grouped');
 for(const group of groups){
  const details=element('details','rg-railway-group');
  // Use the same stable railway colour as the geographic map, including
  // its fallback for new or unassigned railways.
  const color=window.PP32GeoMap?.lineColor?.(group.key?group.name:'')||'#53677d';
  details.style.setProperty('--rg-line-color',color);
  const summary=element('summary','rg-railway-summary');
  const track=element('span','rg-railway-symbol');track.setAttribute('aria-hidden','true');
  const name=element('span','rg-railway-name',group.name);
  const count=element('span','rg-railway-count',group.cards.length+' RLC');
  const chevron=element('span','rg-railway-chevron');chevron.setAttribute('aria-hidden','true');
  summary.append(track,name,count,chevron);
  const inner=element('div','rg-railway-cards');
  for(const card of group.cards){
   // Move the actual card node. Its click, keyboard, edit and progress handlers
   // remain exactly as they were (no rebuilding or duplicate destinations).
   // Keep the original edit button and its event listener, but move it
   // beside the code to save a full row in the internal-user cards.
   const edit=card.querySelector('.rg-edit'),head=card.querySelector('.rg-card-top');
   if(edit&&head)head.append(edit);
   inner.append(card);
   card.addEventListener('click',()=>preferred.add(group.key),true);
  }
  details.append(summary,inner);
  grid.append(details);
  group.details=details;group.count=count;
  summary.addEventListener('click',()=>{
   if(!hasFilter()){
    if(details.open)preferred.delete(group.key);
    else preferred.add(group.key);
   }
  });
 }
 const empty=element('div','rg-group-empty','Nema RLC-ova koji odgovaraju pretrazi.');
 empty.setAttribute('role','status');empty.hidden=true;grid.append(empty);

 function draw(){
  const term=searchText(search?.value);
  const selected=select?.value||'all';
  const filtered=hasFilter();
  const words=term.split(' ').filter(Boolean);
  let totalVisible=0;
  for(const group of groups){
   let matched=0;
   const lineMatches=selected==='all'||(selected==='unknown'?!group.key:lineKey(selected)===group.key);
   for(const card of group.cards){
    const haystack=searchText((card.dataset.query||card.textContent)+' '+group.name);
    const show=lineMatches&&words.every(word=>haystack.includes(word));
    card.hidden=!show;
    if(show)matched++;
   }
   totalVisible+=matched;
   group.details.hidden=matched===0;
   group.count.textContent=filtered?matched+' / '+group.cards.length+' RLC':group.cards.length+' RLC';
   group.details.open=filtered?matched>0:preferred.has(group.key);
  }
  empty.hidden=totalVisible!==0;
  if(visible)visible.textContent=totalVisible+' od '+cards.length+' RLC';
 }
 // Replace only the admin's old flat-list filter with the grouped equivalent.
 if(search)search.oninput=draw;
 if(select)select.onchange=draw;
 draw();
}

window.project=async function(id){
 const result=await previousProject.apply(this,arguments);
 if(currentProject?.code!=='pp32'||String(currentProject.id)!==String(id))return result;
 const grid=document.querySelector('.rlcgrid.rg-grid');
 if(grid)mount(grid,id);
 return result;
};
})();
