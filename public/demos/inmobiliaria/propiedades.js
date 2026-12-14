'use strict';
const main = document.querySelector('main');
const example = 'Propiedad de ejemplo para esta demostración';
const storageKey = 'oriavision.demo.inmobiliaria.v1';
const types = ['Departamento','PH','Casa','Local'];
const ops = ['Venta','Alquiler'];
const statuses = ['Disponible','Reservada','Retirada'];
const stock = [
  {id:'caballito', title:'Semipiso con balcón corrido',area:'Caballito',type:'Departamento',op:'Venta',currency:'USD',price:168000,rooms:3,meters:78,status:'Disponible',photos:['living.webp'],description:'Living comedor abierto al balcón, dos dormitorios y cocina independiente. La distribución separa el área social de los espacios de descanso.'},
  {id:'villa-crespo', title:'PH con patio propio',area:'Villa Crespo',type:'PH',op:'Venta',currency:'USD',price:143000,rooms:3,meters:86,status:'Disponible',photos:['patio.webp'],description:'Un patio de uso propio conecta el comedor con el exterior. Dos dormitorios y un espacio de guardado completan la planta.'},
  {id:'palermo',title:'Dos ambientes con luz natural',area:'Palermo',type:'Departamento',op:'Alquiler',currency:'ARS',price:690000,rooms:2,meters:48,status:'Disponible',photos:['estudio.webp'],description:'Un departamento con dormitorio separado y cocina integrada al living, pensado para aprovechar la luz durante el día.'}
];
const filters = {op:'',area:'',type:'',rooms:''};
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(){const raw=localStorage.getItem(storageKey);return raw?JSON.parse(raw):structuredClone(stock)}
function option(value,current,label=value){return '<option value="'+esc(value)+'"'+(value===current?' selected':'')+'>'+esc(label)+'</option>'}
function selectList(values,current){return values.map(v=>option(v,current)).join('')}
function photo(src){return /^(living|patio|estudio|interior)\.webp$/.test(src)||/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(src)?src:'interior.webp'}
function first(p){return photo(p.photos?.[0])}
function money(p){return (p.currency==='USD'?'USD ':'$ ')+Number(p.price).toLocaleString('es-AR')+(p.op==='Alquiler'?' / mes':'')}
function facts(p){return esc(p.type)+' · '+esc(p.rooms)+' amb. · '+esc(p.meters)+' m²'}
function admin(all){main.innerHTML='<section class="wrap section"><a class="back" href="#inicio">← Ver el sitio</a><div class="split"><div><p class="eyebrow">Administración de prueba</p><h1>Mis propiedades</h1></div><a class="button" href="#nueva">Agregar propiedad</a></div><p class="notice">Probá subir fotos, cambiar precios o reservar una propiedad. Tus cambios se guardan en este navegador y se ven en tu copia del catálogo.</p><div class="adminlist">'+all.map(p=>'<div class="adminrow"><img src="'+first(p)+'" alt=""><div class="summary"><strong>'+esc(p.title)+'</strong><small>'+esc(p.status)+' · '+money(p)+'</small></div><a class="lightbutton" href="#editar/'+encodeURIComponent(p.id)+'" aria-label="Editar '+esc(p.title)+'">Editar</a></div>').join('')+'</div></section>'}
function field(label,name,value,attrs=''){return '<label>'+label+'<input required name="'+name+'" value="'+esc(value)+'" '+attrs+'></label>'}
function dropdown(label,name,choices,current){return '<label>'+label+'<select name="'+name+'">'+selectList(choices,current)+'</select></label>'}
async function resize(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12000000)throw Error('Elegí fotos JPG, PNG o WebP de hasta 12 MB.');
  const bitmap=await createImageBitmap(file);const ratio=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();return canvas.toDataURL('image/webp',0.7);
}
function editor(p){
  const isEdit=!!p;p=p||{title:'',area:'',price:'',rooms:'',meters:'',description:'',op:'Venta',currency:'USD',type:'Departamento',status:'Disponible'};
  main.innerHTML='<section class="wrap section"><a class="back" href="#administrador">← Volver al panel</a><h1>'+ (isEdit?'Editar propiedad':'Agregar propiedad')+'</h1><p class="notice">Usá datos y fotos de ejemplo.</p><form class="formbox"><div class="fields">'+field('Título','title',p.title,'maxlength="85"')+field('Barrio de CABA','area',p.area,'maxlength="55"')+dropdown('Operación','op',ops,p.op)+dropdown('Tipo','type',types,p.type)+dropdown('Moneda','currency',['USD','ARS'],p.currency)+field('Precio','price',p.price,'type="number" min="1" max="999999999999" step="1"')+field('Ambientes','rooms',p.rooms,'type="number" min="1" max="99"')+field('Superficie (m²)','meters',p.meters,'type="number" min="1" max="99999" step="0.1"')+dropdown('Estado','status',statuses,p.status)+'<label class="full">Descripción<textarea name="description" maxlength="1800">'+esc(p.description)+'</textarea></label><label class="full">Fotos de la ficha<input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple><small class="muted">Hasta cuatro fotos. Si elegís fotos nuevas, reemplazan la galería actual.</small></label></div><div class="actions"><button class="button">Guardar propiedad</button><a href="#administrador">Cancelar</a></div><p class="feedback" role="alert"></p></form></section>';
  main.querySelector('form').onsubmit=async e=>{e.preventDefault();const form=e.target;const btn=form.querySelector('button');btn.disabled=true;try{const data=new FormData(form);const files=Array.from(form.elements.images.files);if(files.length>4)throw Error('Seleccioná hasta cuatro fotos.');const photos=files.length?await Promise.all(files.map(resize)):null;const all=read();const old=all.find(x=>x.id===p.id);const next={id:p.id||crypto.randomUUID(),photos:photos||old?.photos||['interior.webp']};for(const key of ['title','area','description','op','currency','type','status'])next[key]=String(data.get(key)).trim();if(!next.title||!next.area)throw Error('Completá el título y el barrio.');for(const key of ['price','rooms','meters'])next[key]=Number(data.get(key));const idx=all.findIndex(x=>x.id===next.id);if(idx<0)all.push(next);else all[idx]=next;localStorage.setItem(storageKey,JSON.stringify(all));location.hash='administrador'}catch(err){form.querySelector('.feedback').textContent=err.name==='QuotaExceededError'?'El navegador se quedó sin espacio. Probá con menos fotos.':err.message||'No se pudo guardar. Probá otra foto.'}finally{btn.disabled=false}};
}
function card(p){
  const href='#propiedad/'+encodeURIComponent(p.id);
  return `<article class="card-focus group relative flex flex-col overflow-hidden rounded bg-white shadow-[0_2px_12px_rgba(0,0,0,0.07)]"><a class="absolute inset-0 z-10" aria-label="Ver ${esc(p.title)}" href="${href}"></a><div class="relative"><div class="relative h-64 w-full overflow-hidden bg-neutral-100 sm:h-72"><img loading="lazy" alt="" src="${first(p)}" class="h-full w-full object-cover transition duration-500 group-hover:scale-105"></div><span class="absolute left-4 top-4 bg-accent-500 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">${esc(p.op)}${p.status==='Reservada'?' · Reservada':''}</span></div><div class="relative flex flex-1 flex-col p-5"><div class="flex flex-col gap-3 md:flex-row md:items-start md:justify-between"><div class="min-w-0"><p class="text-xs font-semibold uppercase tracking-[0.18em] text-brand-800">${esc(p.area)}</p><h3 class="mt-2 text-xl font-semibold leading-tight text-neutral-950">${esc(p.title)}</h3></div><span class="shrink-0 text-lg font-bold text-brand-800">${money(p)}</span></div><p class="mt-3 line-clamp-2 text-sm leading-6 text-neutral-600">${esc(p.description)}</p><p class="mt-3 text-xs text-neutral-500">${example}</p><div class="flex-1"></div><div class="mt-4 grid grid-cols-3 gap-2 border-y border-neutral-100 py-3 text-center text-xs text-neutral-600"><span><b class="block text-neutral-950">${esc(p.rooms)}</b>ambientes</span><span><b class="block text-neutral-950">${esc(p.meters)} m²</b>totales</span><span><b class="block text-neutral-950">${esc(p.type)}</b>tipo</span></div><span class="mt-4 inline-flex w-full justify-center rounded border border-brand-800 px-4 py-3 text-sm font-semibold uppercase tracking-wide text-brand-800 group-hover:bg-brand-800 group-hover:text-white">Ver propiedad</span></div></article>`;
}
function listings(all,onCatalog){
  main.replaceChildren(document.getElementById(onCatalog?'catalog-template':'home-template').content.cloneNode(true));
  const visible=all.filter(p=>p.status!=='Retirada');
  const form=main.querySelector('[data-filter]');
  const options={op:['Operación',ops],type:['Tipo de propiedad',types],area:['Zona / barrio',[...new Set(visible.map(p=>p.area))].sort()],rooms:['Ambientes',[...new Set(visible.map(p=>String(p.rooms)))].sort((a,b)=>a-b)]};
  for(const select of form.querySelectorAll('select')){
    const [title,choices]=options[select.name];
    select.innerHTML=option('',filters[select.name],title)+choices.map(v=>option(v,filters[select.name],select.name==='rooms'?v+' amb.':v)).join('');
  }
  const matches=onCatalog?visible.filter(p=>Object.entries(filters).every(([k,v])=>!v||String(p[k])===v)):visible.slice(0,3);
  main.querySelector('[data-cards]').innerHTML=matches.length?matches.map(card).join(''):'<p class="empty">No hay propiedades con esos filtros.</p>';
  if(onCatalog)main.querySelector('[data-count]').textContent=matches.length+(matches.length===1?' propiedad encontrada':' propiedades encontradas');
  form.onsubmit=e=>{e.preventDefault();Object.assign(filters,Object.fromEntries(new FormData(form)));if(onCatalog)route();else location.hash='catalogo'};
  form.querySelector('[data-reset]')?.addEventListener('click',()=>{for(const k in filters)filters[k]='';route()});
}
function detail(p){
  main.innerHTML=`<section class="mx-auto w-full max-w-7xl px-4 py-6 md:py-10"><a class="mb-5 inline-flex text-sm font-semibold text-brand-800" href="#catalogo">← Volver a propiedades</a><div class="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8"><section class="min-w-0"><section class="rounded-sm border border-neutral-200 bg-white p-3 shadow-sm md:p-4"><div class="relative h-[300px] overflow-hidden rounded-sm bg-neutral-100 md:h-[540px]"><img class="cover h-full w-full object-cover" alt="Imagen ilustrativa de la propiedad" src="${first(p)}"></div>${p.photos.length>1?'<div class="thumbs">'+p.photos.map((v,i)=>'<button aria-label="Ver foto '+(i+1)+'"><img src="'+photo(v)+'" alt=""></button>').join('')+'</div>':''}</section><div class="mt-8 rounded-sm border border-neutral-200 bg-white p-6 shadow-sm"><span class="bg-accent-500 px-3 py-1 text-xs font-semibold uppercase text-white">${esc(p.op)} · ${esc(p.status)}</span><span class="px-3 text-sm text-brand-800">${esc(p.area)} · CABA</span><h1 class="mt-4 font-display text-3xl leading-tight text-neutral-950 md:text-5xl">${esc(p.title)}</h1><p class="mt-4 text-lg font-bold text-brand-800">${money(p)}</p><p class="mt-2 text-xs text-neutral-500">${example}</p></div><div class="mt-6 overflow-hidden rounded-sm border border-neutral-200 bg-white shadow-sm"><div class="bg-brand-800 p-6 text-white"><h2 class="font-display text-3xl">Detalle de la propiedad</h2></div><div class="p-6"><strong>${facts(p)}</strong><p class="mt-3">${esc(p.description)}</p></div></div></section><aside class="min-w-0 lg:sticky lg:top-32 lg:self-start"><div class="rounded-sm border border-neutral-200 bg-white p-4 shadow-sm"><p class="text-xs font-semibold uppercase tracking-[0.22em] text-brand-800">Consulta rápida</p><h2 class="mt-2 font-display text-xl text-neutral-950">Consultar esta propiedad</h2><p class="mt-2 text-sm leading-6 text-neutral-600">La consulta incluye la propiedad que estás viendo.</p><button class="mt-4 bg-accent-500 px-5 py-3 text-sm font-semibold text-white" id="ask">Consultar por esta propiedad</button></div></aside></div><dialog class="consult"><h2 class="font-display text-2xl text-brand-800">Consulta de ejemplo</h2><p>Hola, vi «${esc(p.title)}» en ${esc(p.area)} y quisiera coordinar una visita. ¿Qué horarios tienen disponibles?</p><button class="dialog-btn">Volver a la ficha</button></dialog></section>`;
  main.querySelectorAll('.thumbs button').forEach(b=>b.onclick=()=>main.querySelector('.cover').src=b.querySelector('img').src);
  const dialog=main.querySelector('dialog');main.querySelector('#ask').onclick=()=>dialog.showModal();dialog.querySelector('button').onclick=()=>dialog.close();
}
function contact(){
 main.innerHTML='<section class="bg-brand-800 px-4 py-12 text-white md:py-16"><div class="mx-auto max-w-7xl"><p class="text-xs font-semibold uppercase tracking-[0.22em]">Umbral Inmuebles</p><h1 class="mt-3 font-display text-4xl md:text-6xl">Contacto</h1></div></section><div class="work"><form class="contact-demo formbox"><h2 class="font-display text-2xl">Consulta de demostración</h2><p>Probá cómo se prepara una consulta por una propiedad o una tasación.</p><label>Tu consulta<textarea required maxlength="800">Quisiera consultar por una tasación.</textarea></label><button class="button">Ver consulta</button><output aria-live="polite"></output></form></div>';
 const form=main.querySelector('form');form.onsubmit=e=>{e.preventDefault();form.querySelector('output').textContent='Vista previa de tu consulta: '+form.querySelector('textarea').value};
}
const menu=document.getElementById('menu'),nav=document.getElementById('navdemo');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')));
nav.addEventListener('click',closeMenu);
function route(){
 closeMenu();const [view,id]=location.hash.slice(1).split('/');
 let all;try{all=read()}catch{all=structuredClone(stock)}
 const p=all.find(x=>x.id===id);
 main.classList.toggle('work',['administrador','editar','nueva'].includes(view));
 if(view==='administrador')admin(all);
 else if(view==='nueva'||(view==='editar'&&p))editor(view==='editar'?p:null);
 else if(view==='propiedad'&&p&&p.status!=='Retirada')detail(p);
 else if(view==='contacto')contact();
 else listings(all,view==='catalogo');
 main.querySelectorAll('.reveal-soft,.reveal-card,.reveal-up,.reveal-stagger').forEach(n=>n.classList.add('is-visible'));
 if(['nosotros','servicios','tasaciones'].includes(view))requestAnimationFrame(()=>document.getElementById(view)?.scrollIntoView());else window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',route);route();
