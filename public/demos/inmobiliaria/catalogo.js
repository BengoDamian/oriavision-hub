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
const filters = {op:'',area:'',type:''};
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(){const raw=localStorage.getItem(storageKey);return raw?JSON.parse(raw):structuredClone(stock)}
function option(value,current,label=value){return '<option value="'+esc(value)+'"'+(value===current?' selected':'')+'>'+esc(label)+'</option>'}
function selectList(values,current){return values.map(v=>option(v,current)).join('')}
function photo(src){return /^(living|patio|estudio|interior)\.webp$/.test(src)||/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(src)?src:'interior.webp'}
function first(p){return photo(p.photos?.[0])}
function money(p){return (p.currency==='USD'?'USD ':'$ ')+Number(p.price).toLocaleString('es-AR')+(p.op==='Alquiler'?' / mes':'')}
function facts(p){return esc(p.type)+' · '+esc(p.rooms)+' amb. · '+esc(p.meters)+' m²'}
function card(p){return '<a class="card" href="#propiedad/'+encodeURIComponent(p.id)+'"><div class="pic"><img loading="lazy" src="'+first(p)+'" alt=""><span class="tag">'+esc(p.op)+(p.status==='Reservada'?' · Reservada':'')+'</span></div><div class="cardbody"><span class="eyebrow">'+esc(p.area)+'</span><h3>'+esc(p.title)+'</h3><p class="facts">'+facts(p)+'</p><p class="price">'+money(p)+'</p><p class="note">'+example+'</p></div></a>'}
function home(all){
  const visible=all.filter(p=>p.status!=='Retirada');
  const areas=[...new Set(visible.map(p=>p.area))].sort();
  const controls=[['op','Operación',ops,'Comprar o alquilar'],['area','Barrio',areas,'Todos los barrios'],['type','Tipo de propiedad',types,'Todos los tipos']];
  main.innerHTML='<section class="hero"><div class="wrap"><p class="eyebrow">Propiedades en Buenos Aires</p><h1>Tu próximo lugar,<br><em>en la ciudad.</em></h1></div></section><div class="wrap"><form class="filters" id="filters">'+controls.map(([key,label,choices,blank])=>'<label>'+label+'<select name="'+key+'">'+option('',filters[key],blank)+selectList(choices,filters[key])+'</select></label>').join('')+'<button class="button">Ver propiedades</button></form><section class="section" id="listado"><div class="split"><h2>Propiedades</h2><span class="count" aria-live="polite"></span></div><div id="result"></div></section></div>';
  const result=()=>{const matches=visible.filter(p=>Object.entries(filters).every(([k,v])=>!v||p[k]===v));main.querySelector('.count').textContent=matches.length+' '+(matches.length===1?'propiedad':'propiedades');main.querySelector('#result').innerHTML=matches.length?'<div class="grid">'+matches.map(card).join('')+'</div>':'<div class="empty">No hay propiedades con esos filtros. <button class="lightbutton" id="clear">Ver todas</button></div>';main.querySelector('#clear')?.addEventListener('click',()=>{Object.keys(filters).forEach(k=>filters[k]='');home(all);document.querySelector('#listado').scrollIntoView()})};
  result();main.querySelector('form').onsubmit=e=>{e.preventDefault();Object.assign(filters,Object.fromEntries(new FormData(e.target)));result();main.querySelector('#listado').scrollIntoView()};
}
function detail(p){
  main.innerHTML='<section class="wrap section"><a class="back" href="#catalogo">← Volver al catálogo</a><p class="eyebrow">'+esc(p.op)+' · '+esc(p.area)+' · CABA</p><h1>'+esc(p.title)+'</h1><p class="example">'+example+'</p><div class="detail"><div><img class="cover" src="'+first(p)+'" alt="Fotografía ilustrativa de la propiedad">'+(p.photos.length>1?'<div class="thumbs">'+p.photos.map((src,i)=>'<button aria-label="Ver foto '+(i+1)+'"><img src="'+photo(src)+'" alt=""></button>').join('')+'</div>':'')+'</div><div class="info"><span class="tag">'+esc(p.status)+'</span><p class="bigprice price">'+money(p)+'</p><p>'+facts(p)+'</p><p>'+esc(p.description)+'</p><button class="button" id="ask">Consultar por esta propiedad</button></div></div><dialog><h2>Consulta de ejemplo</h2><p>Así se identificaría la propiedad al iniciar una consulta con la inmobiliaria.</p><p id="draft"></p><button class="button" id="close">Volver a la ficha</button></dialog></section>';
  main.querySelectorAll('.thumbs button').forEach(b=>b.onclick=()=>main.querySelector('.cover').src=b.querySelector('img').src);
  const dialog=main.querySelector('dialog');main.querySelector('#draft').textContent='Hola, vi «'+p.title+'» en '+p.area+' y quisiera coordinar una visita. ¿Qué horarios tienen disponibles?';main.querySelector('#ask').onclick=()=>dialog.showModal();main.querySelector('#close').onclick=()=>dialog.close();
}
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
function route(){
  const [view,id]=location.hash.slice(1).split('/');let all;try{all=read()}catch{all=structuredClone(stock)}
  const p=all.find(x=>x.id===id);
  if(view==='administrador')admin(all);else if(view==='nueva'||(view==='editar'&&p))editor(view==='editar'?p:null);else if(view==='propiedad'&&p&&p.status!=='Retirada')detail(p);else home(all);
  if(view==='catalogo')main.querySelector('#listado')?.scrollIntoView();else window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);route();
