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

let items=[],payment='pending',currentFolio=null,currentRecordKey=null,deferredPrompt=null,sharedTicketPendingReset=false,editBaseline=null,modalMode=null;
const $=id=>document.getElementById(id);const money=n=>'$'+Number(n||0).toFixed(2);
function loadCatalog(){try{const saved=JSON.parse(localStorage.getItem('gc_catalog_v6')||'null');return Array.isArray(saved)&&saved.length?saved:JSON.parse(JSON.stringify(DEFAULT_CATALOG))}catch{return JSON.parse(JSON.stringify(DEFAULT_CATALOG))}}
function persistCatalog(){localStorage.setItem('gc_catalog_v6',JSON.stringify(CATALOG))}
function catalogPrice(x){return x.price===null||x.price===''?'':Number(x.price)}

const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
function getHistory(){try{return JSON.parse(localStorage.getItem('gc_history_v6')||'[]')}catch{return[]}}
function setHistory(h){localStorage.setItem('gc_history_v6',JSON.stringify(h))}
function getAudit(){try{return JSON.parse(localStorage.getItem('gc_audit_v800')||'[]')}catch{return[]}}
function addAudit(rec,action,detail=''){const a=getAudit();a.unshift({at:new Date().toISOString(),folio:rec.folio,action,detail});localStorage.setItem('gc_audit_v800',JSON.stringify(a.slice(0,5000)))}
function moneyWhole(n){return '$'+Math.round(Number(n)||0).toLocaleString('es-MX')}
function ticketTotal(list){return list.reduce((sum,it)=>sum+(Number(it.total)||0),0)}
function nextFolio(){let n=Number(localStorage.getItem('gc_next_folio_v6')||1);localStorage.setItem('gc_next_folio_v6',String(n+1));return '#'+String(n).padStart(5,'0')}
function ensureFolio(){if(!currentFolio)currentFolio=nextFolio();return currentFolio}
function selected(){return CATALOG[Number($('article').value)]||CATALOG[0]}
function qtyText(q,u){const n=Number(q);if(u==='Kg')return `${n} kg`;const map={Pieza:['pza','pzas'],Par:['par','pares'],Juego:['juego','juegos']};const m=map[u]||[u,u];return `${n} ${n===1?m[0]:m[1]}`}
function updateForm(){const x=selected();$('unit').textContent=x.unit;$('price').value=catalogPrice(x);$('qty').value=1;$('qty').step=x.type==='weight'?'0.01':'1';$('qty').min=x.type==='weight'?'0.01':'1';$('customWrap').classList.toggle('hidden',!x.custom);if(x.custom)$('customName').focus();updateLine()}
function updateLine(){const q=Number($('qty').value)||0,p=Number($('price').value)||0;const x=selected();$('lineTotal').textContent=x.type==='weight'?moneyWhole(Math.round(q*p)):money(q*p)}
function renderItems(){const total=items.reduce((s,x)=>s+x.total,0);$('count').textContent=`${items.length} ${items.length===1?'artículo':'artículos'}`;$('total').textContent=moneyWhole(total);$('items').innerHTML='';$('empty').classList.toggle('hidden',items.length>0);items.forEach((x,i)=>{const d=document.createElement('div');d.className='item';d.innerHTML=`<div class="item-icon">${x.unit==='Kg'?'◉':x.unit==='Par'?'◌':'▱'}</div><div><div class="item-name">${esc(x.name)}</div><div class="item-meta">${qtyText(x.qty,x.unit)} × ${money(x.price)}/${esc(x.unit)}</div></div><div class="item-price">${x.unit==='Kg'?moneyWhole(x.total):money(x.total)}</div><button class="delete" aria-label="Eliminar ${esc(x.name)}">×</button>`;d.querySelector('.delete').onclick=()=>{items.splice(i,1);renderItems();markEditDirty();toast('Artículo eliminado')};$('items').appendChild(d)})}
function addItem(){const x=selected(),q=Number($('qty').value),p=$('price').value===''?NaN:Number($('price').value);if(!(q>0)||!Number.isFinite(p)||p<0){toast('Revisa cantidad y precio');return}const name=x.custom?($('customName').value.trim()||'Otro artículo'):x.name;items.push({name,qty:q,unit:x.unit,price:p,total:x.type==='weight'?Math.round(q*p):q*p});renderItems();markEditDirty();$('qty').value=1;updateLine();toast('Artículo agregado')}
function clearTicket(){if(items.length&&!confirm('¿Limpiar todos los artículos de este ticket?'))return;items=[];currentFolio=null;currentRecordKey=null;editBaseline=null;renderItems();toast('Ticket limpio')}
function setPayment(v){payment=v;document.querySelectorAll('.pay').forEach(b=>b.classList.toggle('active',b.dataset.pay===v));$('methodWrap').classList.toggle('hidden',v!=='paid');markEditDirty()}
function snapshot(){const original=currentRecordKey?getHistory().find(x=>x.key===currentRecordKey):null;return {folio:ensureFolio(),kgRate:Number(original?.kgRate)||getKgRateForDate(new Date()),statsKgMode:original?.statsKgMode||'ticket-total-v2',client:$('client').value.trim(),clientRef:($('clientRef')?.value||'').trim(),notes:$('notes').value.trim(),items:JSON.parse(JSON.stringify(items)),total:ticketTotal(items),payment,method:$('method').value,date:original?.date||new Date().toISOString()}}
function saveRecord(){if(!items.length){toast('Agrega al menos un artículo');return null}const rec=snapshot();let h=getHistory();const idx=currentRecordKey?h.findIndex(x=>x.key===currentRecordKey):h.findIndex(x=>x.folio===rec.folio);if(idx>=0){const old=h[idx];rec.key=old.key;rec.date=old.date;rec.kgRate=old.kgRate||rec.kgRate;rec.statsKgMode=old.statsKgMode||rec.statsKgMode;rec.createdAt=old.createdAt||old.date;h[idx]={...old,...rec,date:old.date};if(old.payment!==rec.payment)addAudit(h[idx],'Pago actualizado',`${old.payment||'pendiente'} → ${rec.payment}${rec.payment==='paid'?' · '+(rec.method||''):''}`);else addAudit(h[idx],'Información actualizada','Se editaron los datos del ticket')}else{rec.key=crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random());rec.createdAt=rec.date;rec.statsKgMode='ticket-total-v2';h.unshift(rec);addAudit(rec,'Ticket creado','Registro inicial')}setHistory(h.slice(0,100));currentRecordKey=rec.key;renderHistory();return rec}
function resetToNewTicket(){
 currentRecordKey=null; currentFolio=null; items=[]; payment='pending';
 ['client','clientRef','customName','notes','price'].forEach(id=>{const el=$(id);if(el)el.value=''});
 $('qty').value='1'; $('method').value='Efectivo';
 setPayment('pending'); renderItems(); updateForm();
 $('screenTitle').textContent='Nuevo ticket';
 $('screenSubtitle').textContent='Registra el servicio de tu cliente';
 $('editSaveBtn')?.classList.add('hidden');
 modalMode=null; sharedTicketPendingReset=false;
 showView('new');
 window.scrollTo({top:0,behavior:'smooth'});
}

function editState(){return JSON.stringify({client:$('client').value.trim(),clientRef:$('clientRef').value.trim(),notes:$('notes').value.trim(),method:$('method').value,payment,items})}
function markEditDirty(){const b=$('editSaveBtn');if(!b||!currentRecordKey||!editBaseline)return;const dirty=editState()!==editBaseline;b.disabled=!dirty;b.classList.toggle('is-dirty',dirty);b.setAttribute('aria-label',dirty?'Guardar modificaciones':'Sin modificaciones pendientes')}
function saveEditedRecord(){
 if(!currentRecordKey||!items.length)return;
 if(!editBaseline||editState()===editBaseline){toast('No hay modificaciones pendientes');return}
 const rec=saveRecord();if(!rec)return;
 // Finalizar la edición y liberar el formulario para el siguiente ticket.
 $('modal').classList.add('hidden');$('modal').setAttribute('aria-hidden','true');modalMode=null;
 editBaseline=null;resetToNewTicket();showView('new');
 toast(`${rec.folio} actualizado correctamente. Listo para un nuevo ticket.`);
}

function loadRecord(key){const rec=getHistory().find(x=>x.key===key);if(!rec)return;currentRecordKey=key;currentFolio=rec.folio;items=JSON.parse(JSON.stringify(rec.items||[]));$('client').value=rec.client||'';$('clientRef').value=rec.clientRef||'';$('notes').value=rec.notes||'';$('method').value=rec.method||'Efectivo';setPayment(rec.payment||'pending');renderItems();showView('new');editBaseline=editState();$('screenTitle').textContent='Actualizar ticket';$('screenSubtitle').textContent=`Editando ${rec.folio} · los cambios conservan el mismo folio`;window.scrollTo({top:0,behavior:'smooth'});toast(`${rec.folio} cargado para editar`)}

function viewSavedTicket(key){const r=getHistory().find(x=>x.key===key);if(!r)return;modalMode='readonly';const date=new Date(r.date);const rows=(r.items||[]).map(it=>`<div class="trow"><div class="service-cell"><strong>${esc(it.name)}</strong></div><div class="qty">${qtyText(it.qty,it.unit)}</div><div class="amount">${it.unit==='Kg'?moneyWhole(it.total):money(it.total)}</div></div>`).join('');$('ticket').innerHTML=`<div class="ticket"><div class="ticket-top"><div class="ticket-brand"><strong>Guerrero</strong>Clean</div><div class="ticket-laundry">L A V A N D E R Í A</div><div class="ticket-title">TICKET DE SERVICIO · CONSULTA</div><div class="ticket-sub">Lavado · Secado · Doblado</div><div class="ticket-meta"><div class="meta"><small>FOLIO</small><b>${esc(r.folio)}</b></div><div class="meta"><small>FECHA ORIGINAL</small><b>${date.toLocaleDateString('es-MX')}</b></div></div></div><div class="client-ticket"><div class="client-block"><small>CLIENTE</small><strong>${esc(r.client||'Cliente sin nombre')}</strong></div>${r.clientRef?`<div class="reference-block"><small>REFERENCIA</small><strong>${esc(r.clientRef)}</strong></div>`:''}</div><div class="ticket-body"><div class="thead"><div>Servicio / Artículo</div><div style="text-align:center">Cantidad</div><div style="text-align:right">Importe</div></div>${rows}<div class="ticket-total"><b>TOTAL:</b><strong>${moneyWhole(r.total)}</strong></div><div class="notes-ticket"><strong>Observaciones:</strong> ${esc(r.notes||'Sin observaciones')}</div><div class="status-ticket ${r.payment==='paid'?'paid':'pending'}">${r.payment==='paid'?'PAGADO · '+esc(r.method||''):'PENDIENTE DE PAGO'}</div></div><div class="ticket-foot">¡Gracias por tu confianza!<small>Vista de solo lectura · No modifica el registro</small></div></div><div class="readonly-actions"><button type="button" id="closeReadonly" class="secondary-btn">Cerrar consulta</button></div>`;$('modal').classList.remove('hidden');$('modal').setAttribute('aria-hidden','false');$('closeReadonly').onclick=closeModal}

function renderAudit(){const a=getAudit();const el=$('auditList');if(!el)return;el.innerHTML=a.slice(0,100).map(x=>`<div class="audit-row"><div><strong>${esc(x.folio)}</strong><span>${esc(x.action)}${x.detail?' · '+esc(x.detail):''}</span></div><time>${new Date(x.at).toLocaleString('es-MX')}</time></div>`).join('')||'<p class="muted-note">Aún no hay movimientos registrados desde la versión 8.0.0.</p>'}
function setHistoryPanel(panel){const tickets=panel==='tickets';$('ticketsPanel').classList.toggle('hidden',!tickets);$('auditPanel').classList.toggle('hidden',tickets);$('showTicketsTab').classList.toggle('active',tickets);$('showAuditTab').classList.toggle('active',!tickets);if(!tickets)renderAudit()}
function renderHistory(){
  const h=getHistory(); const q=($('historySearch')?.value||'').toLowerCase().trim();
  const filtered=h.filter(x=>{const text=(x.folio+' '+(x.client||'')+' '+(x.clientRef||'')).toLowerCase(); const status=HISTORY_FILTER==='all'||x.payment===HISTORY_FILTER; return status&&text.includes(q)});
  const pages=Math.max(1,Math.ceil(filtered.length/HISTORY_PAGE_SIZE)); HISTORY_PAGE=Math.min(HISTORY_PAGE,pages);
  const start=(HISTORY_PAGE-1)*HISTORY_PAGE_SIZE; const list=filtered.slice(start,start+HISTORY_PAGE_SIZE);
  $('historyList').innerHTML=list.map(x=>`<div class="history-card"><div class="history-top"><div><div class="folio">${esc(x.folio)}</div><div class="history-client">${esc(x.client||'Cliente sin nombre')}${x.clientRef?` <span class="history-ref">· ${esc(x.clientRef)}</span>`:''}</div><div class="history-date">${new Date(x.date).toLocaleString('es-MX')}</div></div><div class="history-total">${moneyWhole(x.total)}</div></div><div class="history-bottom"><span class="status-pill ${x.payment==='paid'?'paid':'pending'}">${x.payment==='paid'?'PAGADO · '+esc(x.method||''):'PENDIENTE DE PAGO'}</span><div class="history-actions"><button class="view-btn" data-view-ticket="${esc(x.key)}" aria-label="Ver ticket" title="Ver ticket">◉ Ver</button><button class="edit-btn" data-edit="${esc(x.key)}">Editar ticket</button></div></div></div>`).join('');
  $('historyEmpty').classList.toggle('hidden',list.length>0);renderAudit(); const pag=$('historyPagination'); if(pag){pag.innerHTML=pages>1?`<button class="page-arrow" aria-label="Página anterior" ${HISTORY_PAGE===1?'disabled':''} data-page="prev">‹</button><span class="page-status"><small>PÁGINA</small><strong>${HISTORY_PAGE}</strong><i>de ${pages}</i></span><button class="page-arrow" aria-label="Página siguiente" ${HISTORY_PAGE===pages?'disabled':''} data-page="next">›</button>`:'';pag.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{HISTORY_PAGE+=b.dataset.page==='next'?1:-1;renderHistory()})}
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>loadRecord(b.dataset.edit));document.querySelectorAll('[data-view-ticket]').forEach(b=>b.onclick=()=>viewSavedTicket(b.dataset.viewTicket));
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

function dateParts(value=new Date()){const d=value instanceof Date?value:new Date(value);return {date:d.toLocaleDateString('es-MX',{timeZone:'America/Mexico_City',day:'2-digit',month:'short',year:'numeric'}).replace(/\./g,'')}}
function ticketHTML(){const s=snapshot(),d=dateParts(s.date);const rows=s.items.map(x=>`<div class="trow"><div class="service-cell"><strong>${esc(x.name)}</strong></div><div class="qty">${qtyText(x.qty,x.unit)}</div><div class="amount">${x.unit==='Kg'?moneyWhole(x.total):money(x.total)}</div></div>`).join('');return `<div class="ticket"><div class="ticket-top"><div class="ticket-brand"><strong>Guerrero</strong>Clean</div><div class="ticket-laundry">L A V A N D E R Í A</div><div class="ticket-title">TICKET DE SERVICIO</div><div class="ticket-sub">Lavado · Secado · Doblado</div><div class="ticket-meta"><div class="meta"><small>FOLIO</small><b>${esc(s.folio)}</b></div><div class="meta"><small>FECHA</small><b>${esc(d.date)}</b></div></div></div><div class="client-ticket"><div class="client-block"><small>CLIENTE</small><strong>${esc(s.client||'Cliente sin nombre')}</strong></div>${s.clientRef?`<div class="reference-block"><small>REFERENCIA</small><strong>${esc(s.clientRef)}</strong></div>`:''}</div><div class="ticket-body"><div class="thead"><div>Servicio / Artículo</div><div style="text-align:center">Cantidad</div><div style="text-align:right">Importe</div></div>${rows}<div class="ticket-total"><b>TOTAL:</b><strong>${moneyWhole(s.total)}</strong></div><div class="delivery">Entrega estimada: 24 – 48 hrs</div><div class="notes-ticket"><strong>Observaciones:</strong> <span>${esc(s.notes||'Sin observaciones')}</span></div><div class="status-ticket ${s.payment==='paid'?'paid':'pending'}">${s.payment==='paid'?`PAGADO · ${esc(s.method)}`:'PENDIENTE DE PAGO'}</div></div><div class="ticket-foot">¡Gracias por tu confianza!<small>GuerreroClean · Lavado · Secado · Doblado</small></div></div>`}
function openTicket(){if(!items.length){toast('Agrega al menos un artículo');return}ensureFolio();modalMode=currentRecordKey?'edit-preview':'new-preview';$('ticket').innerHTML=ticketHTML();const editing=!!currentRecordKey;$('editSaveBtn').classList.toggle('hidden',!editing);$('editSaveBtn').disabled=true;$('editSaveBtn').classList.remove('is-dirty');$('modal').classList.remove('hidden');$('modal').setAttribute('aria-hidden','false');markEditDirty()}
function closeModal(){
 $('modal').classList.add('hidden');$('modal').setAttribute('aria-hidden','true');
 const closedMode=modalMode; modalMode=null;
 if(sharedTicketPendingReset){sharedTicketPendingReset=false;resetToNewTicket();toast('Listo para crear un nuevo ticket');return}
 if(closedMode==='readonly'){showView('history');return}
 if(closedMode==='new-preview'){showView('new');return}
 if(closedMode==='edit-preview'){showView('new');return}
}
function navigateToView(name){
 if(name==='new'){
   const hasDraft=!!(currentRecordKey||items.length||$('client').value.trim()||$('clientRef').value.trim()||$('notes').value.trim());
   if(hasDraft&&!confirm('¿Deseas salir de este ticket y comenzar uno nuevo? Los cambios no guardados se perderán.'))return;
   resetToNewTicket(); return;
 }
 if(!$('modal').classList.contains('hidden'))closeModal();
 showView(name);
}
async function makeImageBlob(){
  const node=$('ticket')?.querySelector('.ticket');
  if(!node) throw new Error('ticket-view-missing');
  const s=snapshot();
  await (document.fonts?.ready||Promise.resolve());
  const w=Math.max(320,Math.round(node.getBoundingClientRect().width||node.clientWidth||560));
  const pad=Math.round(w*.055), bodyW=w-pad*2, scale=2;
  const headerH=Math.round(w*.64), clientH=72, tableHead=46, footerH=96;
  const ctxMeasure=document.createElement('canvas').getContext('2d');
  const fontSize=Math.max(11,w*.017);
  ctxMeasure.font=`700 ${fontSize}px Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
  const serviceMax=bodyW*.48;
  const wrap=(text,maxWidth,font,weight='400')=>{
    ctxMeasure.font=`${weight} ${font}px Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
    const words=String(text??'').split(/\s+/);const lines=[];let line='';
    for(const word of words){const test=line?`${line} ${word}`:word;if(ctxMeasure.measureText(test).width<=maxWidth||!line){line=test}else{lines.push(line);line=word}}
    if(line)lines.push(line);return lines.length?lines:[''];
  };
  const rowHeights=s.items.map(it=>Math.max(52,wrap(it.name,serviceMax,fontSize,'700').length*20+18));
  const h=headerH+14+clientH+18+tableHead+rowHeights.reduce((a,b)=>a+b,0)+14+64+46+54+Math.max(44,Math.ceil((String(s.notes||'Sin observaciones').length)/70)*20+24)+64+footerH;
  const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;const ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.textBaseline='alphabetic';
  const rr=(x,y,ww,hh,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,ww,hh,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}};
  const fit=(text,max,font,weight='400')=>{ctx.font=`${weight} ${font}px Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;let t=String(text??'');while(ctx.measureText(t).width>max&&t.length>2)t=t.slice(0,-2)+'…';return t};
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
  const grad=ctx.createLinearGradient(0,0,w,headerH);grad.addColorStop(0,'#063d73');grad.addColorStop(.55,'#0868a5');grad.addColorStop(1,'#24b8d0');ctx.fillStyle=grad;ctx.fillRect(0,0,w,headerH);
  ctx.fillStyle='#fff';ctx.textAlign='left';ctx.font=`950 ${Math.max(24,w*.045)}px Inter, system-ui, sans-serif`;ctx.fillText('Guerrero',pad,Math.round(w*.09));ctx.font=`400 ${Math.max(24,w*.045)}px Inter, system-ui, sans-serif`;ctx.fillText('Clean',pad+ctx.measureText('Guerrero').width+7,Math.round(w*.09));
  ctx.font=`800 ${Math.max(9,w*.015)}px Inter, system-ui, sans-serif`;ctx.fillText('L A V A N D E R Í A',pad,Math.round(w*.125));
  ctx.font=`950 ${Math.max(15,w*.027)}px Inter, system-ui, sans-serif`;ctx.textAlign='center';rr(pad,Math.round(w*.17),bodyW,Math.round(w*.105),28,'rgba(255,255,255,.16)','rgba(255,255,255,.58)');ctx.fillStyle='#fff';ctx.fillText('TICKET DE SERVICIO',w/2,Math.round(w*.235));
  ctx.textAlign='left';ctx.font=`400 ${Math.max(10,w*.016)}px Inter, system-ui, sans-serif`;ctx.fillText('Lavado · Secado · Doblado',pad,Math.round(w*.315));
  const metaY=Math.round(w*.38),metaGap=9,metaW=(bodyW-metaGap)/2,metaH=Math.round(w*.145);[['FOLIO',s.folio],['FECHA',dateParts(s.date).date]].forEach((m,i)=>{const x=pad+i*(metaW+metaGap);rr(x,metaY,metaW,metaH,16,'rgba(255,255,255,.93)');ctx.fillStyle='#708895';ctx.textAlign='left';ctx.font=`800 ${Math.max(9,w*.014)}px Inter, system-ui, sans-serif`;ctx.fillText(m[0],x+12,metaY+22);ctx.fillStyle='#123653';ctx.font=`700 ${Math.max(13,w*.022)}px Inter, system-ui, sans-serif`;String(m[1]).split('\n').forEach((ln,j)=>ctx.fillText(ln,x+12,metaY+43+j*19));});
  let y=headerH+14;rr(pad,y,bodyW,clientH,16,'#dff3fb');
  const clientCol=bodyW*(s.clientRef?.55:.100);ctx.fillStyle='#5d7784';ctx.font=`800 ${Math.max(9,w*.014)}px Inter, system-ui, sans-serif`;ctx.fillText('CLIENTE',pad+14,y+22);ctx.fillStyle='#123653';ctx.font=`700 ${Math.max(16,w*.027)}px Inter, system-ui, sans-serif`;ctx.fillText(fit(s.client||'Cliente sin nombre',clientCol-28,Math.max(16,w*.027),'700'),pad+14,y+49);
  if(s.clientRef){const rx=pad+bodyW*.57;ctx.fillStyle='#64808d';ctx.font=`800 ${Math.max(9,w*.014)}px Inter, system-ui, sans-serif`;ctx.fillText('REFERENCIA',rx,y+22);ctx.fillStyle='#123653';ctx.font=`700 ${Math.max(13,w*.022)}px Inter, system-ui, sans-serif`;ctx.fillText(fit(s.clientRef,bodyW*.36,Math.max(13,w*.022),'700'),rx,y+49)}
  y+=clientH+18;const th=46;rr(pad,y,bodyW,th,14,'#0a5f98');ctx.fillStyle='#fff';ctx.font=`950 ${Math.max(9,w*.014)}px Inter, system-ui, sans-serif`;ctx.textAlign='left';ctx.fillText('Servicio / Artículo',pad+12,y+29);ctx.textAlign='center';ctx.fillText('Cantidad',pad+bodyW*.70,y+29);ctx.textAlign='right';ctx.fillText('Importe',pad+bodyW-12,y+29);ctx.textAlign='left';y+=th;
  s.items.forEach((it,idx)=>{const rh=rowHeights[idx];ctx.fillStyle='#fff';ctx.fillRect(pad,y,bodyW,rh);ctx.strokeStyle='#d7e4ea';ctx.strokeRect(pad,y,bodyW,rh);ctx.fillStyle='#123653';ctx.font=`700 ${fontSize}px Inter, system-ui, sans-serif`;const lines=wrap(it.name,serviceMax,fontSize,'700');lines.forEach((ln,j)=>ctx.fillText(ln,pad+14,y+24+j*20));ctx.font=`400 ${Math.max(10,w*.016)}px Inter, system-ui, sans-serif`;ctx.textAlign='center';ctx.fillText(qtyText(it.qty,it.unit),pad+bodyW*.70,y+rh/2+4);ctx.textAlign='right';ctx.font=`950 ${fontSize}px Inter, system-ui, sans-serif`;ctx.fillText(it.unit==='Kg'?moneyWhole(it.total):money(it.total),pad+bodyW-14,y+rh/2+4);ctx.textAlign='left';y+=rh});
  y+=14;rr(pad,y,bodyW,64,15,'#0a4e86');ctx.fillStyle='#fff';ctx.font=`800 ${Math.max(14,w*.024)}px Inter, system-ui, sans-serif`;ctx.fillText('TOTAL:',pad+14,y+39);ctx.textAlign='right';ctx.font=`700 ${Math.max(25,w*.042)}px Inter, system-ui, sans-serif`;ctx.fillText(moneyWhole(s.total),pad+bodyW-14,y+43);ctx.textAlign='left';y+=76;
  rr(pad,y,bodyW,46,13,'#e0f5fb');ctx.fillStyle='#0b507c';ctx.font=`950 ${Math.max(10,w*.016)}px Inter, system-ui, sans-serif`;ctx.textAlign='center';ctx.fillText('Entrega estimada: 24 – 48 hrs',w/2,y+29);ctx.textAlign='left';y+=56;
  const noteLines=wrap(s.notes||'Sin observaciones',bodyW-120,Math.max(9,w*.014),'400');const noteH=Math.max(44, noteLines.length*20+20);rr(pad,y,bodyW,noteH,13,'#fff','#b9d8e7');ctx.fillStyle='#123653';ctx.font=`700 ${Math.max(9,w*.014)}px Inter, system-ui, sans-serif`;ctx.fillText('Observaciones:',pad+12,y+27);ctx.font=`400 ${Math.max(9,w*.014)}px Inter, system-ui, sans-serif`;noteLines.forEach((ln,i)=>ctx.fillText(ln,pad+102,y+27+i*20));y+=noteH+10;
  rr(pad,y,bodyW,44,13,s.payment==='paid'?'#e3f7ed':'#fff1d8');ctx.fillStyle=s.payment==='paid'?'#18744f':'#a2690c';ctx.font=`950 ${Math.max(11,w*.018)}px Inter, system-ui, sans-serif`;ctx.fillText(s.payment==='paid'?`PAGADO · ${s.method}`:'PENDIENTE DE PAGO',pad+14,y+28);y+=54;
  ctx.fillStyle='#0b5d94';ctx.textAlign='center';ctx.font=`italic 950 ${Math.max(15,w*.025)}px Inter, system-ui, sans-serif`;ctx.fillText('¡Gracias por tu confianza!',w/2,h-footerH+30);ctx.fillStyle='#748894';ctx.font=`500 ${Math.max(9,w*.014)}px Inter, system-ui, sans-serif`;ctx.fillText('GuerreroClean · Lavado · Secado · Doblado',w/2,h-footerH+57);ctx.textAlign='left';
  return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('canvas-toBlob')),'image/png'));
}
async function saveImage(){
 const wasNewTicket=!currentRecordKey;
 try{
  ensureFolio();if(!items.length){toast('Agrega al menos un artículo');return}
  if(wasNewTicket){const saved=saveRecord();if(!saved)return}
  $('ticket').innerHTML=ticketHTML();
  const b=await makeImageBlob();const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download=`GuerreroClean_${ensureFolio().replace('#','')}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  const folio=ensureFolio();
  if(wasNewTicket){$('modal').classList.add('hidden');$('modal').setAttribute('aria-hidden','true');modalMode=null;resetToNewTicket();showView('new')}
  toast(`${folio} guardado correctamente.${wasNewTicket?' Listo para crear un nuevo ticket.':''}`);
 }catch(e){console.error(e);toast('No se pudo crear la imagen en este navegador')}
}
async function share(){
 const wasNewTicket=!currentRecordKey;
 try{
  ensureFolio();if(!items.length){toast('Agrega al menos un artículo');return}
  if(wasNewTicket){const saved=saveRecord();if(!saved)return}
  $('ticket').innerHTML=ticketHTML();
  const b=await makeImageBlob();const f=new File([b],`GuerreroClean_${ensureFolio().replace('#','')}.png`,{type:'image/png'});
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]})){
   await navigator.share({title:`Ticket ${ensureFolio()} · GuerreroClean`,text:'Buen día, le comparto su Ticket de servicio Guerrero Clean',files:[f]});
   if(wasNewTicket){$('modal').classList.add('hidden');$('modal').setAttribute('aria-hidden','true');modalMode=null;resetToNewTicket();showView('new')}
   toast(`Ticket compartido.${wasNewTicket?' Listo para crear uno nuevo.':''}`);return;
  }
  if(navigator.share){
   await navigator.share({title:`Ticket ${ensureFolio()} · GuerreroClean`,text:'Buen día, le comparto su Ticket de servicio Guerrero Clean'});
   if(wasNewTicket){$('modal').classList.add('hidden');$('modal').setAttribute('aria-hidden','true');modalMode=null;resetToNewTicket();showView('new')}
   toast(`Ticket compartido.${wasNewTicket?' Listo para crear uno nuevo.':''}`);return;
  }
  if(wasNewTicket)sharedTicketPendingReset=true;
  const text=encodeURIComponent('Buen día, le comparto su Ticket de servicio Guerrero Clean');window.location.href=`https://wa.me/?text=${text}`;
 }catch(e){if(e.name==='AbortError'){toast('Compartir cancelado');return}console.error(e);toast('El navegador no permite compartir la imagen directamente. Usa Guardar imagen y adjúntala en WhatsApp.')}
}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(window.__toast);window.__toast=setTimeout(()=>t.classList.remove('show'),2500)}
let STATS_PERIOD='week',STATS_FILTER='all',CUSTOM_START=null,CUSTOM_END=null;
const moneyDiff=n=>(n<0?'−':'+')+'$'+Math.abs(n).toFixed(2);
function localStart(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function shiftDate(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x}
function startWeek(d){const x=localStart(d);return shiftDate(x,-((x.getDay()+6)%7))}
function getRateHistory(){try{const a=JSON.parse(localStorage.getItem('gc_kg_rates_v72')||'null');if(Array.isArray(a)&&a.length)return a.sort((x,y)=>x.date.localeCompare(y.date))}catch{}return [{date:'2000-01-01',price:20}]}
function saveRateHistory(a){localStorage.setItem('gc_kg_rates_v72',JSON.stringify(a.sort((x,y)=>x.date.localeCompare(y.date))))}
function getKgRateForDate(date){const key=(date instanceof Date?date:new Date(date)).toISOString().slice(0,10);const eligible=getRateHistory().filter(x=>x.date<=key);return Number((eligible.at(-1)||getRateHistory()[0]).price)||20}
function periodBounds(type,offset=0){const now=new Date();if(type==='week'){const a=shiftDate(startWeek(now),offset*7);return [a,shiftDate(a,7)]}if(type==='month'){const a=new Date(now.getFullYear(),now.getMonth()+offset,1);return [a,new Date(a.getFullYear(),a.getMonth()+1,1)]}if(type==='range'&&CUSTOM_START&&CUSTOM_END){const a=new Date(CUSTOM_START+'T00:00:00');const b=shiftDate(new Date(CUSTOM_END+'T00:00:00'),1);return [a,b]}const a=new Date(now.getFullYear()+offset,0,1);return [a,new Date(a.getFullYear()+1,0,1)]}
function recordDirectKilos(rec){return (rec.items||[]).reduce((sum,it)=>sum+(String(it.unit).toLowerCase()==='kg'?Number(it.qty)||0:0),0)}
function recordEquivalentKilos(rec){const rate=Number(rec.kgRate)||getKgRateForDate(rec.date);if(rec.statsKgMode==='ticket-total-v2'||rec.statsKgMode==='ticket-total-v1')return (Number(rec.total)||0)/rate;return (rec.items||[]).reduce((sum,it)=>sum+(String(it.unit).toLowerCase()==='kg'?0:(Number(it.total)||Number(it.qty)*Number(it.price)||0)/rate),0)}
function recordKilos(rec){return rec.statsKgMode==='ticket-total-v2'||rec.statsKgMode==='ticket-total-v1'?recordEquivalentKilos(rec):recordDirectKilos(rec)+recordEquivalentKilos(rec)}
function statsFor(records,start,end){const selected=records.filter(r=>{const d=new Date(r.date);return !Number.isNaN(d.getTime())&&d>=start&&d<end&&(STATS_FILTER==='all'||r.payment===STATS_FILTER)});return {records:selected,direct:selected.reduce((s,r)=>s+recordDirectKilos(r),0),equivalent:selected.reduce((s,r)=>s+recordEquivalentKilos(r),0),kilos:selected.reduce((s,r)=>s+recordKilos(r),0),sales:selected.reduce((s,r)=>s+(Number(r.total)||0),0),count:selected.length}}
function chartBuckets(type,start,end,records){const buckets=[];if(type==='week'){for(let i=0;i<7;i++){const a=shiftDate(start,i),b=shiftDate(a,1);buckets.push({label:['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'][i],...statsFor(records,a,b)})}}else if(type==='month'){const days=new Date(start.getFullYear(),start.getMonth()+1,0).getDate();for(let i=0;i<days;i+=7){const a=shiftDate(start,i),b=new Date(Math.min(shiftDate(start,Math.min(i+7,days)).getTime(),end.getTime()));buckets.push({label:`${i+1}–${Math.min(i+7,days)}`,...statsFor(records,a,b)})}}else{for(let i=0;i<12;i++){const a=new Date(start.getFullYear(),i,1),b=new Date(start.getFullYear(),i+1,1);buckets.push({label:['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'][i],...statsFor(records,a,b)})}}return buckets}
function trendMarkup(current,previous,key,format){const delta=current[key]-previous[key],pct=previous[key]===0?(current[key]===0?0:null):(delta/previous[key])*100;const cls=delta>0?'up':delta<0?'down':'flat';const pctText=pct===null?'Sin base anterior':`${delta>0?'+':''}${pct.toFixed(1)}%`;return `<div class="trend-line ${cls}"><strong>${delta>0?'↗':delta<0?'↘':'→'} ${format(delta)}</strong><span>${pctText}</span></div>`}
function renderRateHistory(){const rates=getRateHistory();$('kgRateHistory').innerHTML=rates.slice().reverse().map(r=>`<div class="rate-row"><span>Desde ${new Date(r.date+'T00:00:00').toLocaleDateString('es-MX')}</span><strong>${money(r.price)} / Kg</strong></div>`).join('')}
function renderStats(){const records=getHistory(),[start,end]=periodBounds(STATS_PERIOD),[prevStart,prevEnd]=STATS_PERIOD==='range'?[new Date(start.getTime()-(end-start)),start]:periodBounds(STATS_PERIOD,-1),cur=statsFor(records,start,end),prev=statsFor(records,prevStart,prevEnd),buckets=chartBuckets(STATS_PERIOD==='range'?'year':STATS_PERIOD,start,end,records);const dateFmt={day:'numeric',month:'short',year:'numeric'};const endLabel=new Date(end.getTime()-86400000);$('statsPeriodLabel').textContent=STATS_PERIOD==='week'?`${start.toLocaleDateString('es-MX',dateFmt)} – ${endLabel.toLocaleDateString('es-MX',dateFmt)}`:STATS_PERIOD==='month'?start.toLocaleDateString('es-MX',{month:'long',year:'numeric'}):STATS_PERIOD==='range'?`${start.toLocaleDateString('es-MX',dateFmt)} – ${endLabel.toLocaleDateString('es-MX',dateFmt)}`:String(start.getFullYear());$('statsCustomRange').classList.toggle('hidden',STATS_PERIOD!=='range');$('statsKpis').innerHTML=`<div class="stats-kpi primary"><span>TOTAL DE TICKETS</span><strong>${cur.count}</strong>${trendMarkup(cur,prev,'count',n=>`${n>0?'+':''}${n} tickets`)}</div><div class="stats-kpi primary"><span>KG TOTALES</span><strong>${cur.kilos.toFixed(2)} <small>kg</small></strong>${trendMarkup(cur,prev,'kilos',n=>`${n>0?'+':''}${n.toFixed(2)} kg`)}</div>`;$('statsChartTitle').textContent=STATS_PERIOD==='week'?'Kilos totales por día':STATS_PERIOD==='month'?'Kilos totales por semana':'Kilos totales por mes';const max=Math.max(1,...buckets.map(x=>x.equivalent));$('statsChart').innerHTML=buckets.map(x=>`<div class="chart-column"><div class="chart-value">${x.kilos?x.kilos.toFixed(1):''}</div><div class="chart-track"><div class="chart-bar" style="height:${Math.max(x.kilos?4:0,x.kilos/Math.max(1,...buckets.map(v=>v.kilos))*100)}%"></div></div><small>${x.label}</small></div>`).join('');$('statsComparison').innerHTML=`<div class="comparison-row"><span>Kilos totales</span><strong>${cur.kilos.toFixed(2)} kg</strong>${trendMarkup(cur,prev,'kilos',n=>`${n>0?'+':''}${n.toFixed(2)} kg`)}</div><div class="comparison-row"><span>Ingresos</span><strong>${money(cur.sales)}</strong>${trendMarkup(cur,prev,'sales',moneyDiff)}</div><div class="comparison-row"><span>Tickets</span><strong>${cur.count}</strong>${trendMarkup(cur,prev,'count',n=>`${n>0?'+':''}${n}`)}</div>`;$('statsBreakdown').innerHTML=`<div class="comparison-row"><span>Kilos equivalentes (total ÷ tarifa estándar)</span><strong>${cur.equivalent.toFixed(2)} kg</strong></div><div class="comparison-row"><span>Kilos directos (artículos por Kg)</span><strong>${cur.direct.toFixed(2)} kg</strong></div>`;const articleMap={};cur.records.forEach(r=>(r.items||[]).forEach(it=>{const a=articleMap[it.name]||(articleMap[it.name]={qty:0,unit:it.unit,sales:0});a.qty+=Number(it.qty)||0;a.sales+=Number(it.total)||0}));$('statsTopItems').innerHTML=Object.entries(articleMap).sort((a,b)=>b[1].qty-a[1].qty).slice(0,8).map(([name,a])=>`<div class="rate-row"><span>${esc(name)} <small>· ${a.qty.toFixed(2)} ${esc(a.unit)}</small></span><strong>${money(a.sales)}</strong></div>`).join('')||'<p class="muted-note">Sin artículos en este periodo.</p>';document.querySelectorAll('.stats-period-btn').forEach(b=>b.classList.toggle('active',b.dataset.period===STATS_PERIOD));document.querySelectorAll('.stats-filter-btn').forEach(b=>b.classList.toggle('active',b.dataset.filter===STATS_FILTER));renderRateHistory()}
function generateStatsPdf(){
 const [start,end]=periodBounds(STATS_PERIOD),allHistory=getHistory(),s=statsFor(allHistory,start,end);
 const endLabel=new Date(end-86400000),paid=s.records.filter(r=>r.payment==='paid').length,pending=s.count-paid;
 const articleTotals={};s.records.forEach(r=>(r.items||[]).forEach(it=>{const a=articleTotals[it.name]||(articleTotals[it.name]={qty:0,unit:it.unit,sales:0});a.qty+=Number(it.qty)||0;a.sales+=Number(it.total)||0}));
 const articleRows=Object.entries(articleTotals).sort((a,b)=>b[1].sales-a[1].sales).map(([n,a])=>`<tr><td>${esc(n)}</td><td>${a.qty.toFixed(2)} ${esc(a.unit)}</td><td>${money(a.sales)}</td></tr>`).join('');
 // La detección usa todo el historial local, no solo los tickets visibles por periodo o filtro.
 // Así no se marca como faltante un folio que existe pero pertenece a otra fecha o estado de pago.
 const folioNumber=r=>{const m=String(r.folio||'').match(/(\d+)/);return m?Number(m[1]):NaN};
 const knownFolios=new Set(allHistory.map(folioNumber).filter(Number.isSafeInteger));
 const periodRecords=[...s.records].sort((a,b)=>folioNumber(b)-folioNumber(a));
 const missing=[];
 if(periodRecords.length>1){const nums=periodRecords.map(folioNumber).filter(Number.isSafeInteger);const low=Math.min(...nums),high=Math.max(...nums);for(let n=low+1;n<high;n++){if(!knownFolios.has(n))missing.push(n)}}
 const missingSet=new Set(missing);
 const lines=[];periodRecords.forEach((r,i)=>{const n=folioNumber(r);lines.push(`<tr><td>${esc(r.folio)}</td><td>${new Date(r.date).toLocaleDateString('es-MX')}</td><td>${esc(r.client||'')}</td><td>${moneyWhole(r.total)}</td><td>${r.payment==='paid'?'Pagado':'Pendiente'}</td></tr>`);const next=i+1<periodRecords.length?folioNumber(periodRecords[i+1]):NaN;if(Number.isSafeInteger(n)&&Number.isSafeInteger(next)&&n-next>1){for(let gap=n-1;gap>next;gap--){if(missingSet.has(gap))lines.push(`<tr class="folio-missing"><td>#${String(gap).padStart(5,'0')}</td><td colspan="4">⚠ FOLIO FALTANTE · No existe un ticket registrado con este número en el historial local</td></tr>`)}}});
 const missingSummary=missing.length?`<div class="alert-missing"><strong>⚠ Inconsistencias de folios detectadas: ${missing.length}</strong><p>Se encontraron números consecutivos sin un ticket registrado entre los folios incluidos en este periodo: ${missing.map(n=>'#'+String(n).padStart(5,'0')).join(', ')}.</p><small>Esto indica que el folio no aparece en el historial local disponible; no permite determinar por sí solo si el ticket no se guardó o si fue eliminado.</small></div>`:`<div class="alert-ok">✓ Sin saltos de folio detectados entre los tickets de este periodo.</div>`;
 const html=`<!doctype html><html lang="es"><meta charset="utf-8"><title>Informe GuerreroClean</title><style>body{font:14px Arial;padding:28px;color:#18384b}h1{color:#075b91}.kpis{display:flex;gap:20px;margin:20px 0}.kpis div{padding:14px;background:#edf6fa;border-radius:10px;flex:1}table{width:100%;border-collapse:collapse;margin-top:20px}td,th{padding:9px;border-bottom:1px solid #d9e5ea;text-align:left}small{color:#587080}.alert-missing{margin:16px 0;padding:13px 15px;border:1px solid #e6a1a1;border-left:5px solid #c62828;background:#fff5f5;color:#8f1717;border-radius:7px}.alert-missing p{margin:7px 0}.alert-missing small{color:#8f1717}.alert-ok{margin:16px 0;padding:12px 15px;border:1px solid #b8d9c4;background:#f2faf4;color:#24623b;border-radius:7px}.folio-missing td{color:#c62828;background:#fff1f1;font-weight:700;border-bottom:1px solid #efcaca}.folio-missing td:first-child{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}@media print{button{display:none}}</style><h1>GuerreroClean · Informe estadístico</h1><p>Periodo: ${start.toLocaleDateString('es-MX')} – ${endLabel.toLocaleDateString('es-MX')}<br>Filtro: ${STATS_FILTER==='all'?'Todos':STATS_FILTER==='paid'?'Pagados':'Pendientes'}</p><div class="kpis"><div><small>Kilos equivalentes</small><h2>${s.equivalent.toFixed(2)} kg</h2><small>Kilos directos</small><h2>${s.direct.toFixed(2)} kg</h2></div><div><small>Ingresos</small><h2>${money(s.sales)}</h2></div><div><small>Tickets</small><h2>${s.count}</h2></div></div><h2>Distribución de pagos</h2><p>Pagados: ${paid} · Pendientes: ${pending}</p><h2>Artículos y servicios</h2><table><thead><tr><th>Artículo</th><th>Cantidad</th><th>Importe</th></tr></thead><tbody>${articleRows}</tbody></table><h2>Tickets del periodo</h2>${missingSummary}<table><thead><tr><th>Folio</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Pago</th></tr></thead><tbody>${lines.join('')}</tbody></table><p><small>Los tickets nuevos calculan sus kilos equivalentes dividiendo el total del ticket entre la tarifa estándar guardada al registrarlo. Los tickets históricos conservan su cálculo anterior. Los importes originales no se modifican. La revisión de folios compara los tickets del periodo contra todo el historial local disponible.</small></p><script>window.onload=()=>window.print()<\/script></html>`;
 const w=window.open('','_blank');if(!w){toast('Permite ventanas emergentes para generar el PDF');return}w.document.write(html);w.document.close()
}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active-view'));$('view-'+name).classList.add('active-view');document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===name));if(name==='history')renderHistory();if(name==='catalog')renderCatalog();if(name==='stats')renderStats()}
function installPrompt(){
 if(window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true)){toast('La aplicación ya está instalada');return;}
 if(deferredPrompt){
   try{
     deferredPrompt.prompt();
     deferredPrompt.userChoice.then(choice=>{
       if(choice&&choice.outcome==='accepted')toast('Instalación iniciada');
       else if(choice&&choice.outcome==='dismissed')toast('Instalación cancelada');
       deferredPrompt=null;
     }).catch(()=>{deferredPrompt=null;toast('No se pudo iniciar la instalación')});
   }catch(e){console.error(e);deferredPrompt=null;toast('No se pudo iniciar la instalación')}
   return;
 }
 toast('Chrome todavía no ha habilitado la instalación para este sitio. Verifica que estés en la URL HTTPS de GitHub Pages y abre Chrome ⋮ → Instalar aplicación.');
}
function init(){const sel=$('article');refreshArticleOptions();sel.addEventListener('change',updateForm);$('qty').addEventListener('input',updateLine);$('price').addEventListener('input',updateLine);$('addBtn').addEventListener('click',addItem);$('clearBtn').addEventListener('click',clearTicket);$('generateBtn').addEventListener('click',openTicket);$('close').addEventListener('click',closeModal);$('saveImg').addEventListener('click',saveImage);$('shareBtn').addEventListener('click',share);$('editSaveBtn').addEventListener('click',saveEditedRecord);
$('historySearch').addEventListener('input',renderHistory);$('showTicketsTab').addEventListener('click',()=>setHistoryPanel('tickets'));$('showAuditTab').addEventListener('click',()=>setHistoryPanel('audit'));
['client','clientRef','notes','method'].forEach(id=>{ $(id)?.addEventListener('input',markEditDirty); $(id)?.addEventListener('change',markEditDirty); });
const refInput=$('clientRef'), refBox=$('refSuggestions');
if(refInput){
 refInput.addEventListener('input',()=>{
   const q=refInput.value.trim().toLowerCase();
   const refs=[...new Set(getHistory().map(x=>x.clientRef).filter(Boolean))].filter(x=>!q||x.toLowerCase().includes(q)).slice(0,6);
   refBox.innerHTML=refs.length?`<div class="suggestions-heading">REFERENCIAS GUARDADAS</div>${refs.map(x=>`<button type="button" class="suggestion" data-reference="${esc(x)}"><span class="suggestion-pin" aria-hidden="true">⌖</span><span class="suggestion-value">${esc(x)}</span><span class="suggestion-use">Usar</span></button>`).join('')}`:'';
   refBox.classList.toggle('hidden',refs.length===0);
   refBox.querySelectorAll('.suggestion').forEach(b=>b.onclick=()=>{refInput.value=b.dataset.reference||b.dataset.reference||'';refBox.classList.add('hidden')});
 });
 refInput.addEventListener('blur',()=>setTimeout(()=>refBox.classList.add('hidden'),150));
}
$('statsFrom').value=new Date(new Date().getFullYear(),new Date().getMonth(),1).toISOString().slice(0,10);$('statsTo').value=new Date().toISOString().slice(0,10);$('applyStatsRange').addEventListener('click',()=>{if(!$('statsFrom').value||!$('statsTo').value||$('statsFrom').value>$('statsTo').value){toast('Revisa las fechas del rango');return}CUSTOM_START=$('statsFrom').value;CUSTOM_END=$('statsTo').value;renderStats()});$('saveKgRate').addEventListener('click',()=>{const price=Number($('newKgRate').value),date=$('newKgRateDate').value;if(!(price>0)||!date){toast('Indica precio y fecha de vigencia');return}const rates=getRateHistory().filter(x=>x.date!==date);rates.push({date,price});saveRateHistory(rates);$('newKgRate').value='';renderStats();toast('Precio por Kg actualizado')});$('newKgRateDate').value=new Date().toISOString().slice(0,10);$('generateStatsPdf').addEventListener('click',generateStatsPdf);
function exportBackup(){const payload={app:'GuerreroClean',schemaVersion:1,createdAt:new Date().toISOString(),data:{history:getHistory(),catalog:CATALOG,groups:getGroups(),nextFolio:localStorage.getItem('gc_next_folio_v6')||'1',kgRates:getRateHistory(),audit:getAudit()}};const body=JSON.stringify(payload);let hash=2166136261;for(let i=0;i<body.length;i++)hash=Math.imul(hash^body.charCodeAt(i),16777619);payload.checksum=(hash>>>0).toString(16);const blob=new Blob([JSON.stringify(payload,null,2)],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`GuerreroClean_backup_${new Date().toISOString().slice(0,10)}.txt`;a.click();URL.revokeObjectURL(url);$('menuPanel').classList.add('hidden');toast('Copia de seguridad descargada')}
let pendingRestoreData=null,pendingRestoreMode=null;
function restoreBackup(file){const reader=new FileReader();reader.onload=()=>{try{const obj=JSON.parse(reader.result);if(obj.app!=='GuerreroClean'||obj.schemaVersion!==1||!obj.data||!Array.isArray(obj.data.history)||!Array.isArray(obj.data.catalog)||!Array.isArray(obj.data.kgRates)||!obj.checksum)throw Error('Archivo incompatible o incompleto');const checksum=obj.checksum;delete obj.checksum;const body=JSON.stringify(obj);let hash=2166136261;for(let i=0;i<body.length;i++)hash=Math.imul(hash^body.charCodeAt(i),16777619);if((hash>>>0).toString(16)!==checksum)throw Error('La validación de integridad no coincide');pendingRestoreData=obj.data;$('restoreSummary').textContent=`Copia válida: ${obj.data.history.length} tickets y ${obj.data.catalog.length} artículos. Selecciona cómo deseas restaurarla.`;$('restoreChoice').classList.remove('hidden')}catch(e){console.error(e);toast('No se pudo restaurar: '+e.message)}};reader.readAsText(file)}
function chooseRestore(mode){pendingRestoreMode=mode;$('restoreChoice').classList.add('hidden');$('restoreConfirmText').textContent=mode==='replace'?'¿Está seguro de que desea REEMPLAZAR toda la información actual con la copia de seguridad?':'¿Está seguro de que desea COMBINAR la copia con la información actual sin duplicar folios?';$('restoreConfirm').classList.remove('hidden')}
function executeRestore(){if(!pendingRestoreData||!pendingRestoreMode)return;const data=pendingRestoreData,incoming=data.history;if(pendingRestoreMode==='replace'){setHistory(incoming);CATALOG=data.catalog;persistCatalog();persistGroups(data.groups||[]);localStorage.setItem('gc_next_folio_v6',data.nextFolio||'1');saveRateHistory(data.kgRates);if(Array.isArray(data.audit))localStorage.setItem('gc_audit_v800',JSON.stringify(data.audit))}else{const current=getHistory(),seen=new Set(current.map(x=>x.folio));setHistory([...current,...incoming.filter(x=>!seen.has(x.folio))].slice(0,1000));const names=new Set(CATALOG.map(x=>x.name.toLowerCase()));CATALOG=[...CATALOG,...data.catalog.filter(x=>x&&x.name&&!names.has(String(x.name).toLowerCase()))];persistCatalog();persistGroups([...new Set([...getGroups(),...(data.groups||[])])]);const rates=[...getRateHistory()];(data.kgRates||[]).forEach(r=>{if(!rates.some(x=>x.date===r.date))rates.push(r)});saveRateHistory(rates);if(Array.isArray(data.audit)){const au=getAudit(),seenAudit=new Set(au.map(x=>x.at+'|'+x.folio+'|'+x.action));localStorage.setItem('gc_audit_v800',JSON.stringify([...au,...data.audit.filter(x=>!seenAudit.has(x.at+'|'+x.folio+'|'+x.action))].slice(0,5000)))}localStorage.setItem('gc_next_folio_v6',String(Math.max(Number(localStorage.getItem('gc_next_folio_v6')||1),Number(data.nextFolio||1))))}pendingRestoreData=null;pendingRestoreMode=null;$('restoreConfirm').classList.add('hidden');renderHistory();renderCatalog();renderStats();toast('Restauración completada')}
$('restoreReplace').addEventListener('click',()=>chooseRestore('replace'));$('restoreMerge').addEventListener('click',()=>chooseRestore('merge'));$('restoreCancel').addEventListener('click',()=>{$('restoreChoice').classList.add('hidden');pendingRestoreData=null});$('restoreNo').addEventListener('click',()=>{$('restoreConfirm').classList.add('hidden');$('restoreChoice').classList.remove('hidden');pendingRestoreMode=null});$('restoreYes').addEventListener('click',executeRestore);$('menuBackup').addEventListener('click',exportBackup);$('menuRestore').addEventListener('click',()=>{$('menuPanel').classList.add('hidden');$('backupFile').click()});$('backupFile').addEventListener('change',e=>{if(e.target.files[0])restoreBackup(e.target.files[0]);e.target.value=''});
$('installBtn').addEventListener('click',installPrompt);$('menuInstall').addEventListener('click',()=>{$('menuPanel').classList.add('hidden');installPrompt()});$('menuBtn').addEventListener('click',e=>{e.stopPropagation();$('menuPanel').classList.toggle('hidden')});$('menuClose').addEventListener('click',()=>$('menuPanel').classList.add('hidden'));document.addEventListener('pointerdown',e=>{if(!$('menuPanel').classList.contains('hidden')&&!$('menuPanel').contains(e.target)&&!$('menuBtn').contains(e.target))$('menuPanel').classList.add('hidden')});document.addEventListener('keydown',e=>{if(e.key==='Escape')$('menuPanel').classList.add('hidden')});$('catalogAddSection').addEventListener('click',()=>{const name=prompt('Nombre de la nueva sección:');if(!name)return;const clean=name.trim();if(!clean)return;const groups=getGroups();if(groups.some(g=>g.toLowerCase()===clean.toLowerCase())){toast('Esa sección ya existe');return}persistGroups([...groups,clean]);refreshGroupSelect();renderCatalog();toast(`Sección “${clean}” creada`)});
$('menuClearHistory').addEventListener('click',()=>{if(confirm('¿Borrar todo el historial guardado en este dispositivo?')){localStorage.removeItem('gc_history_v6');renderHistory();toast('Historial eliminado')}});document.querySelectorAll('.history-filter').forEach(b=>b.addEventListener('click',()=>{HISTORY_FILTER=b.dataset.filter;HISTORY_PAGE=1;renderHistory()}));document.querySelectorAll('.stats-period-btn').forEach(b=>b.addEventListener('click',()=>{STATS_PERIOD=b.dataset.period;renderStats()}));document.querySelectorAll('.stats-filter-btn').forEach(b=>b.addEventListener('click',()=>{STATS_FILTER=b.dataset.filter;renderStats()}));$('catalogAddItem').addEventListener('click',addCatalogItem);document.querySelectorAll('.pay').forEach(b=>b.addEventListener('click',()=>setPayment(b.dataset.pay)));document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>navigateToView(b.dataset.view)));updateForm();renderItems();renderHistory();renderCatalog();if('serviceWorker' in navigator)navigator.serviceWorker.register('./service-worker.js?v=8.2.1').catch(console.error);window.addEventListener('beforeinstallprompt',e=>{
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
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&sharedTicketPendingReset){sharedTicketPendingReset=false;$('modal')?.classList.add('hidden');if($('modal'))$('modal').setAttribute('aria-hidden','true');modalMode=null;resetToNewTicket();showView('new');toast('Listo para crear un nuevo ticket')}});
window.addEventListener('pageshow',()=>{if(sharedTicketPendingReset){sharedTicketPendingReset=false;$('modal')?.classList.add('hidden');if($('modal'))$('modal').setAttribute('aria-hidden','true');modalMode=null;resetToNewTicket();showView('new')}});
