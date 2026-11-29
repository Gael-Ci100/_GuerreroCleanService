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

let items=[],payment='pending',currentFolio=null,currentRecordKey=null,deferredPrompt=null;
let historyPage=1; const HISTORY_PAGE_SIZE=4;
const $=id=>document.getElementById(id);const money=n=>'$'+Number(n||0).toFixed(2);
function loadCatalog(){try{const saved=JSON.parse(localStorage.getItem('gc_catalog_v6')||'null');return Array.isArray(saved)&&saved.length?saved:JSON.parse(JSON.stringify(DEFAULT_CATALOG))}catch{return JSON.parse(JSON.stringify(DEFAULT_CATALOG))}}
function persistCatalog(){localStorage.setItem('gc_catalog_v6',JSON.stringify(CATALOG))}
function catalogPrice(x){return x.price===null||x.price===''?'':Number(x.price)}

const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
function getHistory(){try{return JSON.parse(localStorage.getItem('gc_history_v6')||'[]')}catch{return[]}}
function getRefs(){try{return JSON.parse(localStorage.getItem('gc_refs_v6')||'[]')}catch{return[]}}
function saveRef(v){v=(v||'').trim();if(!v)return;let a=getRefs();if(!a.some(x=>x.toLowerCase()===v.toLowerCase())){a.unshift(v);localStorage.setItem('gc_refs_v6',JSON.stringify(a.slice(0,100)))}}
function refSuggestions(){const r=($('reference')?.value||'').trim().toLowerCase();const box=$('referenceSuggestions');if(!box)return;const vals=getRefs().filter(x=>!r||x.toLowerCase().includes(r)).slice(0,6);box.innerHTML=vals.map(x=>`<button type="button" class="ref-suggestion" data-ref="${esc(x)}">${esc(x)}</button>`).join('');box.classList.toggle('hidden',!vals.length);box.querySelectorAll('.ref-suggestion').forEach(b=>b.onclick=()=>{$('reference').value=b.dataset.ref;box.classList.add('hidden')})}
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
function snapshot(){return {folio:ensureFolio(),client:$('client').value.trim(),reference:$('reference').value.trim(),notes:$('notes').value.trim(),items:JSON.parse(JSON.stringify(items)),total:items.reduce((s,x)=>s+x.total,0),payment,method:$('method').value,date:new Date().toISOString()}}
function saveRecord(){if(!items.length){toast('Agrega al menos un artículo');return null}const rec=snapshot();saveRef(rec.reference);let h=getHistory();const idx=currentRecordKey?h.findIndex(x=>x.key===currentRecordKey):h.findIndex(x=>x.folio===rec.folio);if(idx>=0){rec.key=h[idx].key;h[idx]={...h[idx],...rec};currentRecordKey=rec.key}else{rec.key=crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random());h.unshift(rec);currentRecordKey=rec.key}setHistory(h.slice(0,100));renderHistory();return rec}
function loadRecord(key){const rec=getHistory().find(x=>x.key===key);if(!rec)return;currentRecordKey=key;currentFolio=rec.folio;items=JSON.parse(JSON.stringify(rec.items||[]));$('client').value=rec.client||'';$('reference').value=rec.reference||'';$('notes').value=rec.notes||'';$('method').value=rec.method||'Efectivo';setPayment(rec.payment||'pending');renderItems();showView('new');$('screenTitle').textContent='Actualizar ticket';$('screenSubtitle').textContent=`Editando ${rec.folio} · los cambios conservan el mismo folio`;window.scrollTo({top:0,behavior:'smooth'});toast(`${rec.folio} cargado para editar`)}
function renderHistory(){
 const h=getHistory(),q=($('historySearch')?.value||'').toLowerCase().trim(), filter=$('historyFilter')?.value||'all';
 const list=h.filter(x=>(!q||(x.folio+' '+(x.client||'')+' '+(x.reference||'')).toLowerCase().includes(q))&&
   (filter==='all'||(filter==='paid'?x.payment==='paid':x.payment!=='paid')));
 const pages=Math.max(1,Math.ceil(list.length/HISTORY_PAGE_SIZE)); historyPage=Math.min(Math.max(1,historyPage),pages);
 const slice=list.slice((historyPage-1)*HISTORY_PAGE_SIZE,historyPage*HISTORY_PAGE_SIZE);
 $('historyList').innerHTML=slice.map(x=>`<div class="history-card"><div class="history-top"><div><div class="folio">${esc(x.folio)}</div><div class="history-client">${esc(x.client||'Cliente sin nombre')}${x.reference?` <span class="history-ref">· ${esc(x.reference)}</span>`:''}</div><div class="history-date">${new Date(x.date).toLocaleString('es-MX')}</div></div><div class="history-total">${money(x.total)}</div></div><div class="history-bottom"><span class="status-pill ${x.payment==='paid'?'paid':'pending'}">${x.payment==='paid'?'PAGADO · '+esc(x.method||''):'PENDIENTE DE PAGO'}</span><button class="edit-btn" data-edit="${esc(x.key)}">Editar ticket</button></div></div>`).join('');
 $('historyEmpty').classList.toggle('hidden',list.length>0);
 const pag=$('historyPagination'); if(pag){pag.innerHTML=pages>1?`<button class="page-btn" data-page="${historyPage-1}" ${historyPage===1?'disabled':''}>Anterior</button><span>Página ${historyPage} de ${pages}</span><button class="page-btn" data-page="${historyPage+1}" ${historyPage===pages?'disabled':''}>Siguiente</button>`:'';pag.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{historyPage=Number(b.dataset.page);renderHistory()})}
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>loadRecord(b.dataset.edit));
}
function renderCatalog(){
 let last='';
 $('catalogList').innerHTML=CATALOG.map((x,i)=>{
   const g=x.group!==last?`<div class="catalog-group">${esc(x.group)}</div>`:'';
   last=x.group;
   return `${g}<div class="catalog-item" data-cat="${i}">
    <div class="catalog-fields">
      <input class="cat-name" data-cat="${i}" value="${esc(x.name)}" aria-label="Nombre">
      <select class="cat-unit" data-cat="${i}">${['Kg','Pieza','Par','Juego'].map(u=>`<option ${u===x.unit?'selected':''}>${u}</option>`).join('')}</select>
      <div class="cat-price-wrap"><span>$</span><input class="cat-price" data-cat="${i}" type="number" min="0" step="0.01" value="${x.price??''}" placeholder="Precio"></div>
      <select class="cat-group" data-cat="${i}">${['Servicios por kilo & toallas','Juegos de sábanas','Edredones & cobertores','Otros artículos'].map(g=>`<option ${g===x.group?'selected':''}>${g}</option>`).join('')}</select>
      <div class="cat-actions"><button class="cat-save" data-cat="${i}">Guardar</button><button class="cat-delete" data-cat="${i}">Eliminar</button></div>
    </div>
   </div>`;
 }).join('');
 document.querySelectorAll('.cat-save').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.cat),r=b.closest('.catalog-item');const name=r.querySelector('.cat-name').value.trim(),price=r.querySelector('.cat-price').value; if(!name){toast('Escribe el nombre');return} CATALOG[i]={...CATALOG[i],name,unit:r.querySelector('.cat-unit').value,price:price===''?null:Number(price),group:r.querySelector('.cat-group').value};persistCatalog();refreshArticleOptions();renderCatalog();toast('Artículo actualizado')});
 document.querySelectorAll('.cat-delete').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.cat);if(confirm(`¿Eliminar "${CATALOG[i].name}" del catálogo?`)){CATALOG.splice(i,1);persistCatalog();refreshArticleOptions();renderCatalog();toast('Artículo eliminado del catálogo')}});
}
function refreshArticleOptions(){
 const sel=$('article'), old=Number(sel.value)||0; sel.innerHTML='';
 CATALOG.forEach((x,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${x.name} — ${x.price===null||x.price===''?'$':money(x.price)}/${x.unit}`;sel.appendChild(o)});
 const other=CATALOG.findIndex(x=>x.custom); if(other<0){const o=document.createElement('option');o.value='custom';o.textContent='Otro artículo — precio personalizado';sel.appendChild(o)}
 sel.value=CATALOG.length?String(Math.min(old,CATALOG.length-1)):'custom';
}
function selected(){
 const v=$('article').value;
 if(v==='custom')return {name:'Otro artículo',price:null,unit:'Pieza',type:'piece',custom:true};
 return CATALOG[Number(v)]||CATALOG[0];
}
function addCatalogItem(){const n=$('newCatName').value.trim(),u=$('newCatUnit').value,p=$('newCatPrice').value,g=$('newCatGroup').value;if(!n||p===''){toast('Completa nombre y precio');return}CATALOG.push({name:n,price:Number(p),unit:u,type:u==='Kg'?'weight':'piece',group:g});persistCatalog();refreshArticleOptions();renderCatalog();$('catalogForm').classList.add('hidden');$('newCatName').value='';$('newCatPrice').value='';toast('Artículo agregado al catálogo')}
function dateParts(){const d=new Date();return {date:d.toLocaleDateString('es-MX',{day:'2-digit',month:'short',year:'numeric'}),time:d.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}}
function ticketHTML(){const s=snapshot(),d=dateParts();const rows=s.items.map(x=>`<div class="trow"><div><strong>${esc(x.name)}</strong></div><div class="qty">${qtyText(x.qty,x.unit)}</div><div class="amount">${money(x.total)}</div></div>`).join('');return `<div class="ticket"><div class="ticket-top"><div class="ticket-brand"><strong>Guerrero</strong>Clean</div><div class="ticket-laundry">L A V A N D E R Í A</div><div class="ticket-title">TICKET DE SERVICIO</div><div class="ticket-sub">Lavado · Secado · Doblado</div><div class="ticket-meta"><div class="meta"><small>FOLIO</small><b>${esc(s.folio)}</b></div><div class="meta"><small>FECHA</small><b>${esc(d.date)}<br>${esc(d.time)}</b></div></div></div><div class="client-ticket"><small>CLIENTE</small><div class="client-row"><strong>${esc(s.client||'Cliente sin nombre')}</strong>${s.reference?`<span>${esc(s.reference)}</span>`:''}</div></div><div class="ticket-body"><div class="thead"><div>Servicio / Artículo</div><div style="text-align:center">Cantidad</div><div style="text-align:right">Importe</div></div>${rows}<div class="ticket-total"><b>TOTAL:</b><strong>${money(s.total)}</strong></div><div class="delivery">Entrega estimada: 24 – 48 hrs</div><div class="notes-ticket"><strong>Observaciones:</strong> ${esc(s.notes||'Sin observaciones')}</div><div class="status-ticket ${s.payment==='paid'?'paid':'pending'}">${s.payment==='paid'?`PAGADO · ${esc(s.method)}`:'PENDIENTE DE PAGO'}</div></div><div class="ticket-foot">¡Gracias por tu confianza!<small>GuerreroClean · Lavado · Secado · Doblado</small></div></div>`}
function openTicket(){if(!items.length){toast('Agrega al menos un artículo');return}ensureFolio();$('ticket').innerHTML=ticketHTML();$('modal').classList.remove('hidden');$('modal').setAttribute('aria-hidden','false')}
function closeModal(){$('modal').classList.add('hidden');$('modal').setAttribute('aria-hidden','true');if(currentRecordKey){currentRecordKey=null;currentFolio=null;$('screenTitle').textContent='Nuevo ticket';$('screenSubtitle').textContent='Registra el servicio de tu cliente'}}
async function makeImageBlob(){
 const s=snapshot(), d=dateParts();
 const scale=2, width=900, pad=46, rowH=64, headerH=310, footerH=120;
 const rows=s.items.length, height=headerH+110+rows*rowH+250+footerH;
 const c=document.createElement('canvas'); c.width=width*scale; c.height=height*scale;
 const ctx=c.getContext('2d'); ctx.scale(scale,scale);
 ctx.fillStyle='#fff'; ctx.fillRect(0,0,width,height);
 ctx.fillStyle='#063d73'; ctx.fillRect(0,0,width,headerH);
 ctx.fillStyle='#fff'; ctx.font='900 40px Arial'; ctx.fillText('Guerrero',pad,62);
 ctx.font='400 40px Arial'; ctx.fillText('Clean',pad+202,62);
 ctx.font='800 16px Arial'; ctx.fillText('L A V A N D E R Í A',pad,92);
 ctx.font='16px Arial'; ctx.fillText('Lavado · Secado · Doblado',pad,124);
 ctx.font='900 24px Arial'; ctx.fillText('TICKET DE SERVICIO',pad,175);
 ctx.font='800 16px Arial'; ctx.fillText('FOLIO',width-260,175); ctx.font='900 28px Arial'; ctx.fillText(s.folio,width-260,210);
 ctx.font='800 16px Arial'; ctx.fillText('FECHA',width-260,242); ctx.font='16px Arial'; ctx.fillText(d.date+' '+d.time,width-260,268);
 let y=headerH+48; ctx.fillStyle='#123653'; ctx.font='800 16px Arial'; ctx.fillText('CLIENTE',pad,y); ctx.font='700 22px Arial'; ctx.fillText(s.client||'Cliente sin nombre',pad,y+32);
 y+=90; ctx.fillStyle='#edf8fc'; ctx.fillRect(pad,y,width-pad*2,52); ctx.fillStyle='#123653'; ctx.font='800 16px Arial';
 ctx.fillText('Servicio / Artículo',pad+16,y+32); ctx.fillText('Cantidad',width-350,y+32); ctx.fillText('Importe',width-150,y+32);
 y+=52; ctx.font='18px Arial';
 s.items.forEach(x=>{ctx.fillStyle='#fff';ctx.fillRect(pad,y,width-pad*2,rowH);ctx.fillStyle='#123653';ctx.font='700 18px Arial';ctx.fillText(String(x.name).slice(0,34),pad+16,y+40);ctx.font='16px Arial';ctx.fillText(qtyText(x.qty,x.unit),width-350,y+40);ctx.textAlign='right';ctx.font='800 18px Arial';ctx.fillText(money(x.total),width-16,y+40);ctx.textAlign='left';ctx.strokeStyle='#d9e8ef';ctx.beginPath();ctx.moveTo(pad,y+rowH);ctx.lineTo(width-pad,y+rowH);ctx.stroke();y+=rowH});
 y+=26; ctx.fillStyle='#063d73';ctx.font='900 28px Arial';ctx.textAlign='right';ctx.fillText('TOTAL: '+money(s.total),width-pad,y);ctx.textAlign='left';
 y+=58; ctx.fillStyle='#64808d';ctx.font='16px Arial';ctx.fillText('Entrega estimada: 24 – 48 hrs',pad,y);
 y+=40; ctx.fillText('Observaciones: '+String(s.notes||'Sin observaciones').slice(0,75),pad,y);
 y+=42; ctx.fillStyle=s.payment==='paid'?'#18784f':'#8c5c00';ctx.font='900 17px Arial';ctx.fillText(s.payment==='paid'?`PAGADO · ${s.method}`:'PENDIENTE DE PAGO',pad,y);
 y=height-footerH+42;ctx.fillStyle='#063d73';ctx.font='800 18px Arial';ctx.textAlign='center';ctx.fillText('¡Gracias por tu confianza!',width/2,y);ctx.font='14px Arial';ctx.fillText('GuerreroClean · Lavado · Secado · Doblado',width/2,y+28);ctx.textAlign='left';
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('canvas-toBlob')), 'image/png'));
}
async function saveImage(){try{ensureFolio();if(!items.length){toast('Agrega al menos un artículo');return}const rec=saveRecord();$('ticket').innerHTML=ticketHTML();const b=await makeImageBlob();const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download=`GuerreroClean_${ensureFolio().replace('#','')}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast(`${ensureFolio()} guardado correctamente`)}catch(e){console.error(e);toast('No se pudo crear la imagen en este navegador')}}
async function share(){try{ensureFolio();if(!items.length){toast('Agrega al menos un artículo');return}saveRecord();$('ticket').innerHTML=ticketHTML();const b=await makeImageBlob();const f=new File([b],`GuerreroClean_${ensureFolio().replace('#','')}.png`,{type:'image/png'});if(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({title:`Ticket ${ensureFolio()} · GuerreroClean`,text:`Ticket de servicio ${ensureFolio()} de GuerreroClean`,files:[f]});toast('Ticket compartido');return}if(navigator.share){await navigator.share({title:`Ticket ${ensureFolio()} · GuerreroClean`,text:`Ticket de servicio ${ensureFolio()} de GuerreroClean`});toast('Abriendo opciones de compartir');return}const text=encodeURIComponent(`Ticket ${ensureFolio()} · GuerreroClean. La imagen se guardó en el teléfono para adjuntarla en WhatsApp.`);window.location.href=`https://wa.me/?text=${text}`}catch(e){console.error(e);toast('El navegador no permite compartir la imagen directamente. Usa Guardar imagen y adjúntala en WhatsApp.')}}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(window.__toast);window.__toast=setTimeout(()=>t.classList.remove('show'),2500)}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active-view'));$('view-'+name).classList.add('active-view');document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===name));if(name==='history')renderHistory();if(name==='catalog')renderCatalog()}
function installPrompt(){if(deferredPrompt){deferredPrompt.prompt();deferredPrompt.userChoice.finally(()=>{deferredPrompt=null;$('installBtn').hidden=true;})}else toast('La instalación se realiza desde el menú ⋮ del navegador: “Instalar aplicación” o “Agregar a pantalla de inicio”.')}
function init(){const sel=$('article');refreshArticleOptions();sel.addEventListener('change',updateForm);$('reference').addEventListener('input',refSuggestions);$('reference').addEventListener('focus',refSuggestions);document.addEventListener('click',e=>{if(!e.target.closest('.reference-wrap'))$('referenceSuggestions')?.classList.add('hidden')});$('historyFilter').addEventListener('change',()=>{historyPage=1;renderHistory()});$('qty').addEventListener('input',updateLine);$('price').addEventListener('input',updateLine);$('addBtn').addEventListener('click',addItem);$('addCatalogBtn').addEventListener('click',()=>$('catalogForm').classList.toggle('hidden'));$('saveCatalogBtn').addEventListener('click',addCatalogItem);$('clearBtn').addEventListener('click',clearTicket);$('generateBtn').addEventListener('click',openTicket);$('close').addEventListener('click',closeModal);$('saveImg').addEventListener('click',saveImage);$('shareBtn').addEventListener('click',share);$('historySearch').addEventListener('input',renderHistory);$('installBtn').addEventListener('click',installPrompt);$('menuInstall').addEventListener('click',installPrompt);$('menuBtn').addEventListener('click',()=>$('menuPanel').classList.toggle('hidden'));$('menuClose').addEventListener('click',()=>$('menuPanel').classList.add('hidden'));$('menuClearHistory').addEventListener('click',()=>{if(confirm('¿Borrar todo el historial guardado en este dispositivo?')){localStorage.removeItem('gc_history_v6');historyPage=1;renderHistory();toast('Historial eliminado')}});document.querySelectorAll('.pay').forEach(b=>b.addEventListener('click',()=>setPayment(b.dataset.pay)));document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));updateForm();renderItems();renderHistory();renderCatalog();if('serviceWorker' in navigator)navigator.serviceWorker.register('./service-worker.js').catch(console.error);window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').hidden=false;});window.addEventListener('online',()=>{$('offlineBar').classList.add('hidden');toast('Conexión restablecida')});window.addEventListener('offline',()=>{$('offlineBar').classList.remove('hidden');toast('Sin conexión · datos locales disponibles')});if(!navigator.onLine)$('offlineBar').classList.remove('hidden')}
window.addEventListener('DOMContentLoaded',init);
