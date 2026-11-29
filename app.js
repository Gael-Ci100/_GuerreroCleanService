const DEFAULT_CATALOG=[
{name:'Ropa en general',price:20,unit:'Kg',type:'weight',group:'Servicios por kilo & toallas'},
{name:'Toallas de baño',price:20,unit:'Pieza',type:'piece',group:'Servicios por kilo & toallas'},
{name:'Sábanas individuales',price:45,unit:'Juego',type:'piece',group:'Juegos de sábanas'},
{name:'Sábanas matrimoniales',price:55,unit:'Juego',type:'piece',group:'Juegos de sábanas'},
{name:'Sábanas King/Queen Size',price:65,unit:'Juego',type:'piece',group:'Juegos de sábanas'},
{name:'Edredón individual',price:80,unit:'Pieza',type:'piece',group:'Edredones & cobertores'},
{name:'Edredón matrimonial',price:95,unit:'Pieza',type:'piece',group:'Edredones & cobertores'},
{name:'Edredón King/Queen Size',price:120,unit:'Pieza',type:'piece',group:'Edredones & cobertores'},
{name:'Calzado (tenis)',price:50,unit:'Par',type:'piece',group:'Otros artículos'},
{name:'Frazada pequeña',price:40,unit:'Pieza',type:'piece',group:'Otros artículos'},
{name:'Frazada individual',price:50,unit:'Pieza',type:'piece',group:'Otros artículos'},
{name:'Frazada matrimonial',price:60,unit:'Pieza',type:'piece',group:'Otros artículos'},
{name:'Frazada King Size',price:70,unit:'Pieza',type:'piece',group:'Otros artículos'},
{name:'Almohadas y cojines',price:30,unit:'Pieza',type:'piece',variable:true,group:'Otros artículos'},
{name:'Mantel',price:20,unit:'Pieza',type:'piece',group:'Otros artículos'},
{name:'Cortina',price:30,unit:'Par',type:'piece',group:'Otros artículos'},
{name:'Otro artículo',price:null,unit:'Pieza',type:'piece',custom:true,group:'Otros artículos'}
];
let CATALOG=loadCatalog();
let HISTORY_FILTER='all', HISTORY_PAGE=1;
const HISTORY_PAGE_SIZE=4;
function getGroups(){const base=[...new Set(CATALOG.map(x=>x.group).filter(Boolean))];try{const extra=JSON.parse(localStorage.getItem('gc_catalog_groups_v6')||'[]');return [...new Set([...base,...(Array.isArray(extra)?extra:[])])]}catch{return base}}
function persistGroups(groups){localStorage.setItem('gc_catalog_groups_v6',JSON.stringify([...new Set(groups.filter(Boolean).map(x=>x.trim()).filter(Boolean))]))}
function refreshGroupSelect(){const s=$('newCatGroup');if(!s)return;s.innerHTML=getGroups().map(g=>`<option value="${esc(g)}">${esc(g)}</option>`).join('')}

let items=[],payment='pending',currentFolio=null,currentRecordKey=null,deferredPrompt=null;
const $=id=>document.getElementById(id);const money=n=>'$'+Number(n||0).toFixed(2);
function loadCatalog(){try{const saved=JSON.parse(localStorage.getItem('gc_catalog_v6')||'null');return Array.isArray(saved)&&saved.length?saved:JSON.parse(JSON.stringify(DEFAULT_CATALOG))}catch{return JSON.parse(JSON.stringify(DEFAULT_CATALOG))}}
function persistCatalog(){localStorage.setItem('gc_catalog_v6',JSON.stringify(CATALOG))}
function catalogPrice(x){return x.price===null||x.price===''?'':Number(x.price)}

const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
function getHistory(){try{return JSON.parse(localStorage.getItem('gc_history_v6')||'[]')}catch{return[]}}
function setHistory(h){localStorage.setItem('gc_history_v6',JSON.stringify(h))}
function nextFolio(){let n=Number(localStorage.getItem('gc_next_folio_v6')||1);localStorage.setItem('gc_next_folio_v6',String(n+1));return '#'+String(n).padStart(5,'0')}
function ensureFolio(){if(!currentFolio)currentFolio=nextFolio();return currentFolio}
function selected(){return CATALOG[Number($('article').value)]||CATALOG[0]}
function qtyText(q,u){const n=Number(q);if(u==='Kg')return `${n} kg`;const map={Pieza:['pza','pzas'],Par:['par','pares'],Juego:['juego','juegos']};const m=map[u]||[u,u];return `${n} ${n===1?m[0]:m[1]}`}
function updateForm(){const x=selected();$('unit').textContent=x.unit;$('price').value=catalogPrice(x);$('qty').value=1;$('qty').step=x.type==='weight'?'0.01':'1';$('qty').min=x.type==='weight'?'0.01':'1';$('customWrap').classList.toggle('hidden',!x.custom);if(x.custom)$('customName').focus();updateLine()}
function updateLine(){const q=Number($('qty').value)||0,p=Number($('price').value)||0;$('lineTotal').textContent=money(q*p)}
function renderItems(){const total=items.reduce((s,x)=>s+x.total,0);$('count').textContent=`${items.length} ${items.length===1?'artículo':'artículos'}`;$('total').textContent=money(total);$('items').innerHTML='';$('empty').classList.toggle('hidden',items.length>0);items.forEach((x,i)=>{const d=document.createElement('div');d.className='item';d.innerHTML=`<div class="item-icon">${x.unit==='Kg'?'◉':x.unit==='Par'?'◌':'▱'}</div><div><div class="item-name">${esc(x.name)}</div><div class="item-meta">${qtyText(x.qty,x.unit)} × ${money(x.price)}/${esc(x.unit)}</div></div><div class="item-price">${money(x.total)}</div><button class="delete" aria-label="Eliminar ${esc(x.name)}">×</button>`;d.querySelector('.delete').onclick=()=>{items.splice(i,1);renderItems();toast('Artículo eliminado')};$('items').appendChild(d)})}
function addItem(){const x=selected(),q=Number($('qty').value),p=$('price').value===''?NaN:Number($('price').value);if(!(q>0)||!Number.isFinite(p)||p<0){toast('Revisa cantidad y precio');return}const name=x.custom?($('customName').value.trim()||'Otro artículo'):x.name;items.push({name,qty:q,unit:x.unit,price:p,total:q*p});renderItems();$('qty').value=1;updateLine();toast('Artículo agregado')}
function clearTicket(){if(items.length&&!confirm('¿Limpiar todos los artículos de este ticket?'))return;items=[];currentFolio=null;currentRecordKey=null;renderItems();toast('Ticket limpio')}
function setPayment(v){payment=v;document.querySelectorAll('.pay').forEach(b=>b.classList.toggle('active',b.dataset.pay===v));$('methodWrap').classList.toggle('hidden',v!=='paid')}
function snapshot(){return {folio:ensureFolio(),client:$('client').value.trim(),clientRef:($('clientRef')?.value||'').trim(),notes:$('notes').value.trim(),items:JSON.parse(JSON.stringify(items)),total:items.reduce((s,x)=>s+x.total,0),payment,method:$('method').value,date:new Date().toISOString()}}
function saveRecord(){if(!items.length){toast('Agrega al menos un artículo');return null}const rec=snapshot();let h=getHistory();const idx=currentRecordKey?h.findIndex(x=>x.key===currentRecordKey):h.findIndex(x=>x.folio===rec.folio);if(idx>=0){rec.key=h[idx].key;h[idx]={...h[idx],...rec};currentRecordKey=rec.key}else{rec.key=crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random());h.unshift(rec);currentRecordKey=rec.key}setHistory(h.slice(0,100));renderHistory();return rec}
function resetToNewTicket(){
 currentRecordKey=null; currentFolio=null; items=[]; payment='pending';
 ['client','clientRef','customName','notes','price'].forEach(id=>{const el=$(id);if(el)el.value=''});
 $('qty').value='1'; $('method').value='Efectivo';
 setPayment('pending'); renderItems(); updateForm();
 $('screenTitle').textContent='Nuevo ticket';
 $('screenSubtitle').textContent='Registra el servicio de tu cliente';
 showView('new');
 window.scrollTo({top:0,behavior:'smooth'});
}

function loadRecord(key){const rec=getHistory().find(x=>x.key===key);if(!rec)return;currentRecordKey=key;currentFolio=rec.folio;items=JSON.parse(JSON.stringify(rec.items||[]));$('client').value=rec.client||'';$('clientRef').value=rec.clientRef||'';$('notes').value=rec.notes||'';$('method').value=rec.method||'Efectivo';setPayment(rec.payment||'pending');renderItems();showView('new');$('screenTitle').textContent='Actualizar ticket';$('screenSubtitle').textContent=`Editando ${rec.folio} · los cambios conservan el mismo folio`;window.scrollTo({top:0,behavior:'smooth'});toast(`${rec.folio} cargado para editar`)}
function renderHistory(){
  const h=getHistory(); const q=($('historySearch')?.value||'').toLowerCase().trim();
  const filtered=h.filter(x=>{const text=(x.folio+' '+(x.client||'')+' '+(x.clientRef||'')).toLowerCase(); const status=HISTORY_FILTER==='all'||x.payment===HISTORY_FILTER; return status&&text.includes(q)});
  const pages=Math.max(1,Math.ceil(filtered.length/HISTORY_PAGE_SIZE)); HISTORY_PAGE=Math.min(HISTORY_PAGE,pages);
  const start=(HISTORY_PAGE-1)*HISTORY_PAGE_SIZE; const list=filtered.slice(start,start+HISTORY_PAGE_SIZE);
  $('historyList').innerHTML=list.map(x=>`<div class="history-card"><div class="history-top"><div><div class="folio">${esc(x.folio)}</div><div class="history-client">${esc(x.client||'Cliente sin nombre')}${x.clientRef?` <span class="history-ref">· ${esc(x.clientRef)}</span>`:''}</div><div class="history-date">${new Date(x.date).toLocaleString('es-MX')}</div></div><div class="history-total">${money(x.total)}</div></div><div class="history-bottom"><span class="status-pill ${x.payment==='paid'?'paid':'pending'}">${x.payment==='paid'?'PAGADO · '+esc(x.method||''):'PENDIENTE DE PAGO'}</span><button class="edit-btn" data-edit="${esc(x.key)}">Editar ticket</button></div></div>`).join('');
  $('historyEmpty').classList.toggle('hidden',list.length>0); const pag=$('historyPagination'); if(pag){pag.innerHTML=pages>1?`<button ${HISTORY_PAGE===1?'disabled':''} data-page="prev">‹</button><span>Página ${HISTORY_PAGE} de ${pages}</span><button ${HISTORY_PAGE===pages?'disabled':''} data-page="next">›</button>`:'';pag.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{HISTORY_PAGE+=b.dataset.page==='next'?1:-1;renderHistory()})}
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>loadRecord(b.dataset.edit));
  document.querySelectorAll('.history-filter').forEach(b=>b.classList.toggle('active',b.dataset.filter===HISTORY_FILTER));
}

function renderCatalog(){
  let last='';
  $('catalogList').innerHTML=CATALOG.map((x,i)=>{const g=x.group!==last?`<div class="catalog-group">${esc(x.group)}</div>`:'';last=x.group;return `${g}<div class="catalog-item" data-cat="${i}"><div class="catalog-fields"><input class="cat-name" data-cat="${i}" value="${esc(x.name)}" aria-label="Nombre del artículo"><select class="cat-unit" data-cat="${i}">${['Kg','Pieza','Par','Juego'].map(u=>`<option ${u===x.unit?'selected':''}>${u}</option>`).join('')}</select><div class="cat-price-wrap"><span>$</span><input class="cat-price" data-cat="${i}" type="number" min="0" step="0.01" value="${x.price??''}" placeholder="Precio"></div><select class="cat-group" data-cat="${i}">${getGroups().map(g=>`<option ${g===x.group?'selected':''}>${esc(g)}</option>`).join('')}</select><button class="cat-save" data-cat="${i}">Guardar</button></div></div>`}).join('');
  refreshGroupSelect();
  document.querySelectorAll('.cat-save').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.cat),row=b.closest('.catalog-item'),name=row.querySelector('.cat-name').value.trim(),unit=row.querySelector('.cat-unit').value,raw=row.querySelector('.cat-price').value,group=row.querySelector('.cat-group').value;if(!name){toast('Escribe el nombre del artículo');return}CATALOG[i]={...CATALOG[i],name,unit,price:raw===''?null:Number(raw),group};persistCatalog();refreshArticleOptions();updateForm();renderCatalog();toast('Catálogo actualizado')});
}
function addCatalogItem(){const name=$('newCatName').value.trim(),unit=$('newCatUnit').value,raw=$('newCatPrice').value,group=$('newCatGroup').value;if(!name){toast('Escribe el nombre del artículo');return}if(raw===''){toast('Captura el precio del artículo');return}CATALOG.push({name,unit,type:unit==='Kg'?'weight':'piece',price:Number(raw),group});persistCatalog();refreshArticleOptions();renderCatalog();$('newCatName').value='';$('newCatPrice').value='';toast('Artículo agregado al catálogo')}

function refreshArticleOptions(){
 const sel=$('article'), old=Number(sel.value)||0;
 sel.innerHTML='';
 CATALOG.forEach((x,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${x.name} — ${x.price===null||x.price===''?'$':money(x.price)}/${x.unit}`;sel.appendChild(o)});
 sel.value=String(Math.min(old,CATALOG.length-1));
}

function dateParts(){const d=new Date();return {date:d.toLocaleDateString('es-MX',{day:'2-digit',month:'short',year:'numeric'}),time:d.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}}
function ticketHTML(){const s=snapshot(),d=dateParts();const rows=s.items.map(x=>`<div class="trow"><div><strong>${esc(x.name)}</strong></div><div class="qty">${qtyText(x.qty,x.unit)}</div><div class="amount">${money(x.total)}</div></div>`).join('');return `<div class="ticket"><div class="ticket-top"><div class="ticket-brand"><strong>Guerrero</strong>Clean</div><div class="ticket-laundry">L A V A N D E R Í A</div><div class="ticket-title">TICKET DE SERVICIO</div><div class="ticket-sub">Lavado · Secado · Doblado</div><div class="ticket-meta"><div class="meta"><small>FOLIO</small><b>${esc(s.folio)}</b></div><div class="meta"><small>FECHA</small><b>${esc(d.date)}<br>${esc(d.time)}</b></div></div></div><div class="client-ticket"><small>CLIENTE</small><div class="client-line"><strong>${esc(s.client||'Cliente sin nombre')}</strong>${s.clientRef?`<span>${esc(s.clientRef)}</span>`:''}</div></div><div class="ticket-body"><div class="thead"><div>Servicio / Artículo</div><div style="text-align:center">Cantidad</div><div style="text-align:right">Importe</div></div>${rows}<div class="ticket-total"><b>TOTAL:</b><strong>${money(s.total)}</strong></div><div class="delivery">Entrega estimada: 24 – 48 hrs</div><div class="notes-ticket"><strong>Observaciones:</strong> ${esc(s.notes||'Sin observaciones')}</div><div class="status-ticket ${s.payment==='paid'?'paid':'pending'}">${s.payment==='paid'?`PAGADO · ${esc(s.method)}`:'PENDIENTE DE PAGO'}</div></div><div class="ticket-foot">¡Gracias por tu confianza!<small>GuerreroClean · Lavado · Secado · Doblado</small></div></div>`}
function openTicket(){if(!items.length){toast('Agrega al menos un artículo');return}ensureFolio();$('ticket').innerHTML=ticketHTML();$('modal').classList.remove('hidden');$('modal').setAttribute('aria-hidden','false')}
function closeModal(){$('modal').classList.add('hidden');$('modal').setAttribute('aria-hidden','true')}
async function makeImageBlob(){
  const node=$('ticket')?.querySelector('.ticket');
  if(!node) throw new Error('ticket-view-missing');
  const rect=node.getBoundingClientRect(); const w=Math.max(1,Math.round(rect.width)),h=Math.max(1,Math.round(rect.height));
  const clone=node.cloneNode(true); clone.style.margin='0'; clone.style.width=`${w}px`; clone.style.maxWidth='none';
  const css=[...document.styleSheets].flatMap(ss=>{try{return [...ss.cssRules].map(r=>r.cssText)}catch{return[]}}).join('\n');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="margin:0;background:#fff;width:${w}px;min-height:${h}px"><style>${css}</style>${clone.outerHTML}</div></foreignObject></svg>`;
  try{
    const blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'}); const url=URL.createObjectURL(blob); const img=new Image();
    await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url});
    const scale=2,c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;const ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);URL.revokeObjectURL(url);
    return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('canvas-toBlob')),'image/png'));
  }catch(e){
    console.warn('Visual ticket capture fallback',e); return makeLegacyImageBlob();
  }
}
async function makeLegacyImageBlob(){
  const s=snapshot(),d=dateParts(),scale=2,width=900,pad=46,rowH=64,headerH=310,footerH=120,rows=s.items.length,height=headerH+110+rows*rowH+250+footerH;
  const c=document.createElement('canvas');c.width=width*scale;c.height=height*scale;const ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);ctx.fillStyle='#063d73';ctx.fillRect(0,0,width,headerH);ctx.fillStyle='#fff';ctx.font='900 40px Arial';ctx.fillText('Guerrero',pad,62);ctx.font='400 40px Arial';ctx.fillText('Clean',pad+202,62);ctx.font='800 16px Arial';ctx.fillText('L A V A N D E R Í A',pad,92);ctx.font='16px Arial';ctx.fillText('Lavado · Secado · Doblado',pad,124);ctx.font='900 24px Arial';ctx.fillText('TICKET DE SERVICIO',pad,175);ctx.font='800 16px Arial';ctx.fillText('FOLIO',width-260,175);ctx.font='900 28px Arial';ctx.fillText(s.folio,width-260,210);ctx.font='800 16px Arial';ctx.fillText('FECHA',width-260,242);ctx.font='16px Arial';ctx.fillText(d.date+' '+d.time,width-260,268);let y=headerH+48;ctx.fillStyle='#123653';ctx.font='800 16px Arial';ctx.fillText('CLIENTE',pad,y);ctx.font='700 22px Arial';ctx.fillText(s.client||'Cliente sin nombre',pad,y+32);if(s.clientRef){ctx.font='600 18px Arial';ctx.fillStyle='#64808d';ctx.fillText(s.clientRef,width-pad-220,y+32)}y+=90;ctx.fillStyle='#edf8fc';ctx.fillRect(pad,y,width-pad*2,52);ctx.fillStyle='#123653';ctx.font='800 16px Arial';ctx.fillText('Servicio / Artículo',pad+16,y+32);ctx.fillText('Cantidad',width-350,y+32);ctx.fillText('Importe',width-150,y+32);y+=52;s.items.forEach(x=>{ctx.fillStyle='#fff';ctx.fillRect(pad,y,width-pad*2,rowH);ctx.fillStyle='#123653';ctx.font='700 18px Arial';ctx.fillText(String(x.name).slice(0,34),pad+16,y+40);ctx.font='16px Arial';ctx.fillText(qtyText(x.qty,x.unit),width-350,y+40);ctx.textAlign='right';ctx.font='800 18px Arial';ctx.fillText(money(x.total),width-16,y+40);ctx.textAlign='left';ctx.strokeStyle='#d9e8ef';ctx.beginPath();ctx.moveTo(pad,y+rowH);ctx.lineTo(width-pad,y+rowH);ctx.stroke();y+=rowH});y+=26;ctx.fillStyle='#063d73';ctx.font='900 28px Arial';ctx.textAlign='right';ctx.fillText('TOTAL: '+money(s.total),width-pad,y);ctx.textAlign='left';y+=58;ctx.fillStyle='#64808d';ctx.font='16px Arial';ctx.fillText('Entrega estimada: 24 – 48 hrs',pad,y);y+=40;ctx.fillText('Observaciones: '+String(s.notes||'Sin observaciones').slice(0,75),pad,y);y+=42;ctx.fillStyle=s.payment==='paid'?'#18784f':'#8c5c00';ctx.font='900 17px Arial';ctx.fillText(s.payment==='paid'?`PAGADO · ${s.method}`:'PENDIENTE DE PAGO',pad,y);y=height-footerH+42;ctx.fillStyle='#063d73';ctx.font='800 18px Arial';ctx.textAlign='center';ctx.fillText('¡Gracias por tu confianza!',width/2,y);ctx.font='14px Arial';ctx.fillText('GuerreroClean · Lavado · Secado · Doblado',width/2,y+28);ctx.textAlign='left';return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('canvas-toBlob')),'image/png'));
}

async function saveImage(){try{ensureFolio();if(!items.length){toast('Agrega al menos un artículo');return}const rec=saveRecord();$('ticket').innerHTML=ticketHTML();const b=await makeImageBlob();const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download=`GuerreroClean_${ensureFolio().replace('#','')}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast(`${ensureFolio()} guardado correctamente`);closeModal();resetToNewTicket()}catch(e){console.error(e);toast('No se pudo crear la imagen en este navegador')}}
async function share(){try{ensureFolio();if(!items.length){toast('Agrega al menos un artículo');return}saveRecord();$('ticket').innerHTML=ticketHTML();const b=await makeImageBlob();const f=new File([b],`GuerreroClean_${ensureFolio().replace('#','')}.png`,{type:'image/png'});if(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({title:`Ticket ${ensureFolio()} · GuerreroClean`,text:`Ticket de servicio ${ensureFolio()} de GuerreroClean`,files:[f]});toast('Ticket compartido');return}if(navigator.share){await navigator.share({title:`Ticket ${ensureFolio()} · GuerreroClean`,text:`Ticket de servicio ${ensureFolio()} de GuerreroClean`});toast('Abriendo opciones de compartir');return}const text=encodeURIComponent(`Ticket ${ensureFolio()} · GuerreroClean. La imagen se guardó en el teléfono para adjuntarla en WhatsApp.`);window.location.href=`https://wa.me/?text=${text}`}catch(e){console.error(e);toast('El navegador no permite compartir la imagen directamente. Usa Guardar imagen y adjúntala en WhatsApp.')}}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(window.__toast);window.__toast=setTimeout(()=>t.classList.remove('show'),2500)}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active-view'));$('view-'+name).classList.add('active-view');document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===name));if(name==='history')renderHistory();if(name==='catalog')renderCatalog()}
function installPrompt(){
 if(deferredPrompt){
   try{
     deferredPrompt.prompt();
     deferredPrompt.userChoice.then(choice=>{
       if(choice && choice.outcome==='accepted') toast('Instalación iniciada');
       else if(choice && choice.outcome==='dismissed') toast('Instalación cancelada');
     }).catch(()=>toast('No se pudo iniciar la instalación'));
   }catch(e){console.error(e);toast('No se pudo iniciar la instalación')}
   return;
 }
 if(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches){
   toast('La aplicación ya está instalada');
   return;
 }
 toast('La instalación no está disponible todavía. En Chrome, abre ⋮ y elige “Instalar aplicación” o “Agregar a pantalla de inicio”.');
}
function init(){const sel=$('article');refreshArticleOptions();sel.addEventListener('change',updateForm);$('qty').addEventListener('input',updateLine);$('price').addEventListener('input',updateLine);$('addBtn').addEventListener('click',addItem);$('clearBtn').addEventListener('click',clearTicket);$('generateBtn').addEventListener('click',openTicket);$('close').addEventListener('click',closeModal);$('saveImg').addEventListener('click',saveImage);$('shareBtn').addEventListener('click',share);
$('historySearch').addEventListener('input',renderHistory);
const refInput=$('clientRef'), refBox=$('refSuggestions');
if(refInput){
 refInput.addEventListener('input',()=>{
   const q=refInput.value.trim().toLowerCase();
   const refs=[...new Set(getHistory().map(x=>x.clientRef).filter(Boolean))].filter(x=>!q||x.toLowerCase().includes(q)).slice(0,6);
   refBox.innerHTML=refs.map(x=>`<button type="button" class="suggestion">${esc(x)}</button>`).join('');
   refBox.classList.toggle('hidden',refs.length===0);
   refBox.querySelectorAll('.suggestion').forEach(b=>b.onclick=()=>{refInput.value=b.textContent;refBox.classList.add('hidden')});
 });
 refInput.addEventListener('blur',()=>setTimeout(()=>refBox.classList.add('hidden'),150));
}
$('installBtn').addEventListener('click',installPrompt);$('menuInstall').addEventListener('click',installPrompt);$('menuBtn').addEventListener('click',()=>$('menuPanel').classList.toggle('hidden'));$('menuClose').addEventListener('click',()=>$('menuPanel').classList.add('hidden'));$('catalogAddSection').addEventListener('click',()=>{const name=prompt('Nombre de la nueva sección:');if(!name)return;const clean=name.trim();if(!clean)return;const groups=getGroups();if(groups.some(g=>g.toLowerCase()===clean.toLowerCase())){toast('Esa sección ya existe');return}persistGroups([...groups,clean]);refreshGroupSelect();renderCatalog();toast(`Sección “${clean}” creada`)});
$('menuClearHistory').addEventListener('click',()=>{if(confirm('¿Borrar todo el historial guardado en este dispositivo?')){localStorage.removeItem('gc_history_v6');renderHistory();toast('Historial eliminado')}});document.querySelectorAll('.history-filter').forEach(b=>b.addEventListener('click',()=>{HISTORY_FILTER=b.dataset.filter;HISTORY_PAGE=1;renderHistory()}));$('catalogAddItem').addEventListener('click',addCatalogItem);document.querySelectorAll('.pay').forEach(b=>b.addEventListener('click',()=>setPayment(b.dataset.pay)));document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));updateForm();renderItems();renderHistory();renderCatalog();if('serviceWorker' in navigator)navigator.serviceWorker.register('./service-worker.js').catch(console.error);window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();
 deferredPrompt=e;
 $('installBtn').hidden=false;
});
window.addEventListener('appinstalled',()=>{
 deferredPrompt=null;
 $('installBtn').hidden=true;
 toast('GuerreroClean quedó instalada');
});
window.addEventListener('online',()=>{$('offlineBar').classList.add('hidden');toast('Conexión restablecida')});window.addEventListener('offline',()=>{$('offlineBar').classList.remove('hidden');toast('Sin conexión · datos locales disponibles')});if(!navigator.onLine)$('offlineBar').classList.remove('hidden')}
window.addEventListener('DOMContentLoaded',init);
