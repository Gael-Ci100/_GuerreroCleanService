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

let items=[],payment='pending',currentFolio=null,currentRecordKey=null,deferredPrompt=null,currentHistoryPage=1;
const $=id=>document.getElementById(id);const money=n=>'$'+Number(n||0).toFixed(2);
function loadCatalog(){try{const saved=JSON.parse(localStorage.getItem('gc_catalog_v6_1')||'null');return Array.isArray(saved)&&saved.length?saved:JSON.parse(JSON.stringify(DEFAULT_CATALOG))}catch{return JSON.parse(JSON.stringify(DEFAULT_CATALOG))}}
function persistCatalog(){localStorage.setItem('gc_catalog_v6_1',JSON.stringify(CATALOG))}
function catalogPrice(x){return x.price===null||x.price===''?'':Number(x.price)}

const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
function getHistory(){try{return JSON.parse(localStorage.getItem('gc_history_v6_1')||'[]')}catch{return[]}}
function setHistory(h){localStorage.setItem('gc_history_v6_1',JSON.stringify(h))}
function nextFolio(){let n=Number(localStorage.getItem('gc_next_folio_v6_1')||1);localStorage.setItem('gc_next_folio_v6_1',String(n+1));return '#'+String(n).padStart(5,'0')}
function ensureFolio(){if(!currentFolio)currentFolio=nextFolio();return currentFolio}
function selected(){return CATALOG[Number($('article').value)]||CATALOG[0]}
function qtyText(q,u){const n=Number(q);if(u==='Kg')return `${n} kg`;const map={Pieza:['pza','pzas'],Par:['par','pares'],Juego:['juego','juegos']};const m=map[u]||[u,u];return `${n} ${n===1?m[0]:m[1]}`}
function updateForm(){const x=selected();$('unit').textContent=x.unit;$('price').value=catalogPrice(x);$('qty').value=1;$('qty').step=x.type==='weight'?'0.01':'1';$('qty').min=x.type==='weight'?'0.01':'1';$('customWrap').classList.toggle('hidden',!x.custom);if(x.custom)$('customName').focus();updateLine()}
function updateLine(){const q=Number($('qty').value)||0,p=Number($('price').value)||0;$('lineTotal').textContent=money(q*p)}
function renderItems(){const total=items.reduce((s,x)=>s+x.total,0);$('count').textContent=`${items.length} ${items.length===1?'artículo':'artículos'}`;$('total').textContent=money(total);$('items').innerHTML='';$('empty').classList.toggle('hidden',items.length>0);items.forEach((x,i)=>{const d=document.createElement('div');d.className='item';d.innerHTML=`<div class="item-icon">${x.unit==='Kg'?'◉':x.unit==='Par'?'◌':'▱'}</div><div><div class="item-name">${esc(x.name)}</div><div class="item-meta">${qtyText(x.qty,x.unit)} × ${money(x.price)}/${esc(x.unit)}</div></div><div class="item-price">${money(x.total)}</div><button class="delete" aria-label="Eliminar ${esc(x.name)}">×</button>`;d.querySelector('.delete').onclick=()=>{items.splice(i,1);renderItems();toast('Artículo eliminado')};$('items').appendChild(d)})}
function addItem(){const x=selected(),q=Number($('qty').value),p=$('price').value===''?NaN:Number($('price').value);if(!(q>0)||!Number.isFinite(p)||p<0){toast('Revisa cantidad y precio');return}const name=x.custom?($('customName').value.trim()||'Otro artículo'):x.name;items.push({name,qty:q,unit:x.unit,price:p,total:q*p});renderItems();$('qty').value=1;if(x.custom){$('customName').value='';$('price').value='';}updateLine();toast('Artículo agregado')}
function clearTicket(){if(items.length&&!confirm('¿Limpiar todos los artículos de este ticket?'))return;items=[];currentFolio=null;currentRecordKey=null;renderItems();toast('Ticket limpio')}
function setPayment(v){payment=v;document.querySelectorAll('.pay').forEach(b=>b.classList.toggle('active',b.dataset.pay===v));$('methodWrap').classList.toggle('hidden',v!=='paid')}
function snapshot(){return {folio:ensureFolio(),client:$('client').value.trim(),reference:$('clientReference').value.trim(),notes:$('notes').value.trim(),items:JSON.parse(JSON.stringify(items)),total:items.reduce((s,x)=>s+x.total,0),payment,method:$('method').value,date:new Date().toISOString()}}
function saveRecord(){if(!items.length){toast('Agrega al menos un artículo');return null}const rec=snapshot();saveReference(rec.reference);let h=getHistory();const idx=currentRecordKey?h.findIndex(x=>x.key===currentRecordKey):h.findIndex(x=>x.folio===rec.folio);if(idx>=0){rec.key=h[idx].key;h[idx]={...h[idx],...rec};currentRecordKey=rec.key}else{rec.key=crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random());h.unshift(rec);currentRecordKey=rec.key}setHistory(h.slice(0,100));renderHistory();return rec}
function loadRecord(key){const rec=getHistory().find(x=>x.key===key);if(!rec)return;currentRecordKey=key;currentFolio=rec.folio;items=JSON.parse(JSON.stringify(rec.items||[]));$('client').value=rec.client||'';$('clientReference').value=rec.reference||'';$('notes').value=rec.notes||'';$('method').value=rec.method||'Efectivo';setPayment(rec.payment||'pending');renderItems();showView('new');$('screenTitle').textContent='Actualizar ticket';$('screenSubtitle').textContent=`Editando ${rec.folio} · los cambios conservan el mismo folio`;window.scrollTo({top:0,behavior:'smooth'});toast(`${rec.folio} cargado para editar`)}
function historyMatches(){
 const h=getHistory(), q=($('historySearch')?.value||'').toLowerCase().trim();
 const filter=document.querySelector('.history-filter.active')?.dataset.filter||'all';
 return h.filter(x=>{
   const text=(x.folio+' '+(x.client||'')+' '+(x.reference||'')).toLowerCase();
   const okSearch=!q||text.includes(q);
   const okFilter=filter==='all'||(filter==='paid'&&x.payment==='paid')||(filter==='pending'&&x.payment!=='paid');
   return okSearch&&okFilter;
 });
}
function renderHistory(){
 const list=historyMatches(), perPage=4, totalPages=Math.max(1,Math.ceil(list.length/perPage));
 currentHistoryPage=Math.min(Math.max(currentHistoryPage,1),totalPages);
 const start=(currentHistoryPage-1)*perPage, pageItems=list.slice(start,start+perPage);
 $('historyList').innerHTML=pageItems.map(x=>`<div class="history-card"><div class="history-top"><div><div class="folio">${esc(x.folio)}</div><div class="history-client">${esc(x.client||'Cliente sin nombre')}${x.reference?`<span class="history-ref">${esc(x.reference)}</span>`:''}</div><div class="history-date">${new Date(x.date).toLocaleString('es-MX')}</div></div><div class="history-total">${money(x.total)}</div></div><div class="history-bottom"><span class="status-pill ${x.payment==='paid'?'paid':'pending'}">${x.payment==='paid'?'PAGADO · '+esc(x.method||''):'PENDIENTE DE PAGO'}</span><button class="edit-btn" data-edit="${esc(x.key)}">Editar ticket</button></div></div>`).join('');
 const noResults=list.length===0;
 $('historyEmpty').classList.toggle('hidden',!noResults);
 if(noResults){$('historyEmpty').querySelector('p').textContent='No hay tickets para este filtro';$('historyEmpty').querySelector('small').textContent='Prueba con Todos, Pagados o Pendientes.';}
 let pag=$('historyPagination');
 if(!pag){pag=document.createElement('div');pag.id='historyPagination';pag.className='pagination';$('historyList').after(pag);}
 pag.innerHTML=totalPages>1||list.length?`<button class="page-btn" data-page="${currentHistoryPage-1}" ${currentHistoryPage===1?'disabled':''}>‹ Anterior</button><div class="page-numbers">${Array.from({length:totalPages},(_,i)=>`<button class="page-number ${i+1===currentHistoryPage?'active':''}" data-page="${i+1}">${i+1}</button>`).join('')}</div><button class="page-btn" data-page="${currentHistoryPage+1}" ${currentHistoryPage===totalPages?'disabled':''}>Siguiente ›</button><span class="page-label">Página ${currentHistoryPage} de ${totalPages}</span>`:'';
 pag.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.page);if(n>=1&&n<=totalPages){currentHistoryPage=n;renderHistory();window.scrollTo({top:0,behavior:'smooth'});}});
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>loadRecord(b.dataset.edit));
}
const CATALOG_GROUPS=['Servicios por kilo & toallas','Juegos de sábanas','Edredones & cobertores','Otros artículos'];
function renderCatalog(){
 let last='';
 $('catalogList').innerHTML=CATALOG.map((x,i)=>{
   const g=x.group!==last?`<div class="catalog-group">${esc(x.group)}</div>`:'';
   last=x.group;
   const shown=x.price===null||x.price===''?'$':money(x.price);
   return `${g}<div class="catalog-item" data-cat="${i}">
     <div class="catalog-fields">
       <input class="cat-name" data-cat="${i}" value="${esc(x.name)}" aria-label="Nombre del artículo">
       <select class="cat-unit" data-cat="${i}" aria-label="Unidad">${['Kg','Pieza','Par','Juego'].map(u=>`<option ${u===x.unit?'selected':''}>${u}</option>`).join('')}</select>
       <div class="cat-price-wrap"><span>$</span><input class="cat-price" data-cat="${i}" type="number" min="0" step="0.01" value="${x.price??''}" placeholder="Precio"></div>
       <select class="cat-group" data-cat="${i}" aria-label="Sección">${CATALOG_GROUPS.map(g=>`<option ${g===x.group?'selected':''}>${esc(g)}</option>`).join('')}</select>
       <div class="cat-actions"><button class="cat-save" data-cat="${i}">Guardar</button><button class="cat-delete" data-cat="${i}" ${x.custom?'disabled title="Otro artículo es una opción especial y no se administra aquí"':''}>Eliminar</button></div>
     </div>
   </div>`;
 }).join('');
 document.querySelectorAll('.cat-save').forEach(b=>b.onclick=()=>{
   const i=Number(b.dataset.cat), row=b.closest('.catalog-item');
   const name=row.querySelector('.cat-name').value.trim(), unit=row.querySelector('.cat-unit').value, raw=row.querySelector('.cat-price').value, group=row.querySelector('.cat-group').value;
   if(!name){toast('Escribe el nombre del artículo');return}
   CATALOG[i]={...CATALOG[i],name,unit,price:raw===''?null:Number(raw),group,custom:false};
   persistCatalog();refreshArticleOptions();updateForm();renderCatalog();toast('Catálogo actualizado');
 });
 document.querySelectorAll('.cat-delete').forEach(b=>b.onclick=()=>{
   if(b.disabled)return;
   const i=Number(b.dataset.cat), name=CATALOG[i]?.name||'este artículo';
   if(confirm(`¿Eliminar "${name}" del catálogo? No se modifican los tickets históricos.`)){
     CATALOG.splice(i,1);persistCatalog();refreshArticleOptions();renderCatalog();toast('Artículo eliminado del catálogo');
   }
 });
}
function addCatalogItem(){
 const name=$('newCatName').value.trim(), unit=$('newCatUnit').value, raw=$('newCatPrice').value, group=$('newCatGroup').value;
 if(!name||raw===''){toast('Completa nombre y precio');return}
 CATALOG.push({name,unit,price:Number(raw),type:unit==='Kg'?'weight':'piece',group,custom:false});
 persistCatalog();refreshArticleOptions();renderCatalog();
 $('newCatName').value='';$('newCatPrice').value='';$('newCatUnit').value='Pieza';$('newCatGroup').value='Otros artículos';
 toast('Artículo agregado al catálogo');
}
function refreshArticleOptions(){
 const sel=$('article'), old=Number(sel.value)||0;
 sel.innerHTML='';
 CATALOG.forEach((x,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${x.name} — ${x.price===null||x.price===''?'$':money(x.price)}/${x.unit}`;sel.appendChild(o)});
 sel.value=String(Math.min(old,CATALOG.length-1));
}

function dateParts(){const d=new Date();return {date:d.toLocaleDateString('es-MX',{day:'2-digit',month:'short',year:'numeric'}),time:d.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}}
function svgText(s){return esc(String(s??''));}
function wrapSvgText(text,max=62){const words=String(text||'').split(/\s+/),out=[];let line='';for(const w of words){if((line+' '+w).trim().length>max){if(line)out.push(line);line=w}else line=(line+' '+w).trim()}if(line)out.push(line);return out.slice(0,3);}
function ticketSVG(){
 const s=snapshot(),d=dateParts(),W=900,pad=46,rowH=66,headerH=310,footerH=120;
 const noteLines=wrapSvgText(s.notes||'Sin observaciones',72), rows=s.items.length;
 const H=headerH+110+rows*rowH+250+footerH+Math.max(0,noteLines.length-1)*24;
 let y=headerH+48, body='';
 const ref=s.reference?`<span class="tref">${svgText(s.reference)}</span>`:'';
 body+=`<text x="${pad}" y="${y}" class="label">CLIENTE</text><text x="${pad}" y="${y+32}" class="client">${svgText(s.client||'Cliente sin nombre')}</text>${ref?`<text x="${W-pad}" y="${y+32}" text-anchor="end" class="ref">${svgText(s.reference)}</text>`:''}`;
 y+=90;
 body+=`<rect x="${pad}" y="${y}" width="${W-pad*2}" height="52" rx="10" fill="#edf8fc"/><text x="${pad+16}" y="${y+32}" class="th">Servicio / Artículo</text><text x="${W-350}" y="${y+32}" class="th">Cantidad</text><text x="${W-150}" y="${y+32}" text-anchor="end" class="th">Importe</text>`;
 y+=52;
 s.items.forEach(x=>{body+=`<rect x="${pad}" y="${y}" width="${W-pad*2}" height="${rowH}" fill="#fff"/><text x="${pad+16}" y="${y+40}" class="itemname">${svgText(String(x.name).slice(0,34))}</text><text x="${W-350}" y="${y+40}" class="qty">${svgText(qtyText(x.qty,x.unit))}</text><text x="${W-pad}" y="${y+40}" text-anchor="end" class="amount">${money(x.total)}</text><line x1="${pad}" y1="${y+rowH}" x2="${W-pad}" y2="${y+rowH}" stroke="#d9e8ef"/>`;y+=rowH});
 y+=26;body+=`<text x="${W-pad}" y="${y}" text-anchor="end" class="total">TOTAL: ${money(s.total)}</text>`;
 y+=58;body+=`<text x="${pad}" y="${y}" class="muted">Entrega estimada: 24 – 48 hrs</text>`;
 y+=40;noteLines.forEach((line,i)=>{body+=`<text x="${pad}" y="${y+i*24}" class="muted"> ${i===0?'Observaciones: ':''}${svgText(line)}</text>`});y+=42+(noteLines.length-1)*24;
 body+=`<text x="${pad}" y="${y}" class="status ${s.payment==='paid'?'paid':'pending'}">${s.payment==='paid'?`PAGADO · ${svgText(s.method)}`:'PENDIENTE DE PAGO'}</text>`;
 const footerY=H-footerH+42;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
 <defs><style>.brand{font:900 40px Arial,sans-serif}.sub{font:800 16px Arial,sans-serif}.title{font:900 24px Arial,sans-serif}.label,.th{font:800 16px Arial,sans-serif;fill:#123653}.client{font:700 22px Arial,sans-serif;fill:#123653}.ref{font:700 18px Arial,sans-serif;fill:#64808d}.itemname{font:700 18px Arial,sans-serif;fill:#123653}.qty{font:400 16px Arial,sans-serif;fill:#123653}.amount{font:800 18px Arial,sans-serif;fill:#123653}.total{font:900 28px Arial,sans-serif;fill:#063d73}.muted{font:400 16px Arial,sans-serif;fill:#64808d}.status{font:900 17px Arial,sans-serif}.paid{fill:#18784f}.pending{fill:#8c5c00}</style></defs>
 <rect width="100%" height="100%" fill="#fff"/><rect width="${W}" height="${headerH}" fill="#063d73"/>
 <text x="${pad}" y="62" class="brand" fill="#fff">Guerrero</text><text x="${pad+202}" y="62" class="brand" fill="#fff" style="font-weight:400">Clean</text>
 <text x="${pad}" y="92" class="sub" fill="#fff">L A V A N D E R Í A</text><text x="${pad}" y="124" class="sub" fill="#fff" style="font-weight:400">Lavado · Secado · Doblado</text>
 <text x="${pad}" y="175" class="title" fill="#fff">TICKET DE SERVICIO</text><text x="${W-260}" y="175" class="sub" fill="#fff">FOLIO</text><text x="${W-260}" y="210" class="brand" fill="#fff" style="font-size:28px">${svgText(s.folio)}</text><text x="${W-260}" y="242" class="sub" fill="#fff">FECHA</text><text x="${W-260}" y="268" class="sub" fill="#fff" style="font-weight:400">${svgText(d.date+' '+d.time)}</text>
 ${body}<text x="${W/2}" y="${footerY}" text-anchor="middle" class="title" fill="#063d73" style="font-size:18px">¡Gracias por tu confianza!</text><text x="${W/2}" y="${footerY+28}" text-anchor="middle" class="muted" style="font-size:14px">GuerreroClean · Lavado · Secado · Doblado</text>
 </svg>`;
}
function svgDataUri(svg){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);}
function ticketHTML(){return `<div class="ticket-svg-wrap"><img id="ticketPreviewImage" alt="Vista previa del ticket" src="${svgDataUri(ticketSVG())}"></div>`}
function openTicket(){if(!items.length){toast('Agrega al menos un artículo');return}ensureFolio();$('ticket').innerHTML=ticketHTML();$('modal').classList.remove('hidden');$('modal').setAttribute('aria-hidden','false')}
async function makeImageBlob(){
 const svg=ticketSVG(),url=svgDataUri(svg);
 return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{const scale=2,c=document.createElement('canvas');c.width=img.naturalWidth*scale;c.height=img.naturalHeight*scale;const ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.drawImage(img,0,0);c.toBlob(b=>b?resolve(b):reject(new Error('canvas-toBlob')),'image/png')};img.onerror=()=>reject(new Error('svg-image'));img.src=url;});
}
async function saveImage(){try{ensureFolio();if(!items.length){toast('Agrega al menos un artículo');return}const rec=saveRecord();$('ticket').innerHTML=ticketHTML();const b=await makeImageBlob();const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download=`GuerreroClean_${ensureFolio().replace('#','')}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast(`${ensureFolio()} guardado correctamente`)}catch(e){console.error(e);toast('No se pudo crear la imagen en este navegador')}}
async function share(){try{ensureFolio();if(!items.length){toast('Agrega al menos un artículo');return}saveRecord();$('ticket').innerHTML=ticketHTML();const b=await makeImageBlob();const f=new File([b],`GuerreroClean_${ensureFolio().replace('#','')}.png`,{type:'image/png'});if(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({title:`Ticket ${ensureFolio()} · GuerreroClean`,text:`Ticket de servicio ${ensureFolio()} de GuerreroClean`,files:[f]});toast('Ticket compartido');return}if(navigator.share){await navigator.share({title:`Ticket ${ensureFolio()} · GuerreroClean`,text:`Ticket de servicio ${ensureFolio()} de GuerreroClean`});toast('Abriendo opciones de compartir');return}const text=encodeURIComponent(`Ticket ${ensureFolio()} · GuerreroClean. La imagen se guardó en el teléfono para adjuntarla en WhatsApp.`);window.location.href=`https://wa.me/?text=${text}`}catch(e){console.error(e);toast('El navegador no permite compartir la imagen directamente. Usa Guardar imagen y adjúntala en WhatsApp.')}}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(window.__toast);window.__toast=setTimeout(()=>t.classList.remove('show'),2500)}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active-view'));$('view-'+name).classList.add('active-view');document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===name));if(name==='history')renderHistory();if(name==='catalog')renderCatalog()}
function installPrompt(){if(deferredPrompt){deferredPrompt.prompt();deferredPrompt.userChoice.finally(()=>{deferredPrompt=null;})}else toast('Si Chrome no muestra la instalación, abre el menú ⋮ y elige “Instalar aplicación” o “Agregar a pantalla de inicio”.')}
function init(){const sel=$('article');refreshArticleOptions();$('clientReference').addEventListener('input',renderReferenceSuggestions);$('clientReference').addEventListener('focus',renderReferenceSuggestions);document.addEventListener('click',e=>{if(!e.target.closest('.reference-autocomplete'))$('referenceSuggestions')?.classList.add('hidden')});$('addCatalogBtn').addEventListener('click',addCatalogItem);sel.addEventListener('change',updateForm);$('qty').addEventListener('input',updateLine);$('price').addEventListener('input',updateLine);$('addBtn').addEventListener('click',addItem);$('clearBtn').addEventListener('click',clearTicket);$('generateBtn').addEventListener('click',openTicket);$('close').addEventListener('click',closeModal);$('saveImg').addEventListener('click',saveImage);$('shareBtn').addEventListener('click',share);$('historySearch').addEventListener('input',()=>{currentHistoryPage=1;renderHistory();});document.querySelectorAll('.history-filter').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.history-filter').forEach(x=>x.classList.remove('active'));b.classList.add('active');currentHistoryPage=1;renderHistory();}));$('menuInstall').addEventListener('click',installPrompt);$('menuBtn').addEventListener('click',()=>$('menuPanel').classList.toggle('hidden'));$('menuClose').addEventListener('click',()=>$('menuPanel').classList.add('hidden'));$('menuClearHistory').addEventListener('click',()=>{if(confirm('¿Borrar todo el historial guardado en este dispositivo?')){localStorage.removeItem('gc_history_v6_1');currentHistoryPage=1;renderHistory();toast('Historial eliminado')}});document.querySelectorAll('.pay').forEach(b=>b.addEventListener('click',()=>setPayment(b.dataset.pay)));document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));updateForm();renderItems();renderHistory();renderCatalog();if('serviceWorker' in navigator)navigator.serviceWorker.register('./service-worker.js').catch(console.error);window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;});window.addEventListener('online',()=>{$('offlineBar').classList.add('hidden');toast('Conexión restablecida')});window.addEventListener('offline',()=>{$('offlineBar').classList.remove('hidden');toast('Sin conexión · datos locales disponibles')});if(!navigator.onLine)$('offlineBar').classList.remove('hidden')}
window.addEventListener('DOMContentLoaded',init);
