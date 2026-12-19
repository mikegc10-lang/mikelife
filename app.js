'use strict';
/* ---------- Utilidades ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const hoy=()=>ymd(new Date()),aD=s=>new Date(s+'T12:00:00');
const mas=(s,n)=>{const d=aD(s);d.setDate(d.getDate()+n);return ymd(d)};
const dif=(a,b)=>Math.round((aD(b)-aD(a))/864e5);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const fecha=(s,o={weekday:'long',day:'numeric',month:'long'})=>cap(aD(s).toLocaleDateString('es-MX',o).replace(',',''));
const corta=s=>{const n=dif(hoy(),s);return n===0?'Hoy':n===1?'Mañana':n===-1?'Ayer':fecha(s,n>0&&n<7?{weekday:'long',day:'numeric'}:{day:'numeric',month:'short',...(s.slice(0,4)!==hoy().slice(0,4)?{year:'numeric'}:{})})};
const peso=v=>(v<0?'−':'')+new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:Math.abs(v)%1?2:0,minimumFractionDigits:Math.abs(v)%1?2:0}).format(Math.abs(v));
const num=s=>{const v=parseFloat(String(s??'').replace(/[^0-9.]/g,''));return isFinite(v)?Math.round(v*100)/100:0};
const suma=(a,f)=>a.reduce((t,x)=>t+(+f(x)||0),0);
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)}

const P={orbita:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/><circle cx="18.4" cy="5.6" r="1.6" fill="currentColor"/>',marea:'<path d="M2 15c3 0 3-7 6.500-7s3.500 9 7 9 3.500-5 6.500-5"/>',ticket:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',dinero:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',carro:'<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/>',proyectos:'<path d="M3 7h7l2 2h9v10H3z"/>',trabajo:'<rect x="3" y="8" width="18" height="11" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>',amigos:'<circle cx="9" cy="9" r="3"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M16 6a3 3 0 0 1 0 6M18 14c2 1 3 3 3 5"/>',planes:'<path d="M5 21V4h12l-2 4 2 4H5"/>',mas:'<path d="M12 5v14M5 12h14"/>',areas:'<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',mes:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',subs:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 5v4h-4M20 12a8 8 0 0 1-14 5l-2-2M4 19v-4h4"/>',deuda:'<path d="M5 19L19 5"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',diario:'<path d="M6 4h12v16H6zM10 4v16M3 8h3M3 12h3M3 16h3"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',foto:'<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3"/>',reloj:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',llave:'<path d="M14 7a4 4 0 0 1 5-3l-2 3 2 2 3-2a4 4 0 0 1-5 4l-8 9-3-3z"/>',prioridad:'<path d="M12 3l9 17H3zM12 10v4M12 17v.01"/>',recibo:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',play:'<path d="M8 5l11 7-11 7z"/>',pausa:'<path d="M8 5v14M16 5v14"/>',der:'<path d="M9 5l7 7-7 7"/>',izq:'<path d="M15 5l-7 7 7 7"/>',ok:'<path d="M5 12l5 5 9-10"/>',ajustes:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',entra:'<path d="M12 4v13M6 11l6 6 6-6M4 21h16"/>',estrella:'<path d="M12 4l2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8z"/>'};
const ic=(n,c='currentColor',s=24)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n]||P.planes}</svg>`;
const A='#5B2FA6',W='#FFFFFF';

/* ---------- Catálogos ---------- */
const AREAS0=[['dinero','Dinero','#5B2FA6'],['carro','Carro','#E0653A'],['proyectos','Proyectos','#1E7A57'],['trabajo','Trabajo','#3E6FC4'],['amigos','Amigos','#C79200'],['planes','Planes a futuro','#B0408A']];
const COL=['#4C7D1E','#B4541A','#0E7FA8','#7A6A1F','#9B3FA6'];
function areas(conOcultas){
  const ed=new Map(todos('area').map(a=>[a.id,a])),o=AREAS0.map(([k,n,c])=>({k,c,n,fija:1,...(ed.get('area-'+k)||{})}));
  let i=0;for(const a of ed.values())if(!AREAS0.some(x=>'area-'+x[0]===a.id))o.push({...a,k:a.id,c:COL[i++%COL.length]});
  return conOcultas?o:o.filter(a=>!a.oculta);
}
const area=k=>areas(1).find(a=>a.k===k)||{k,n:'Sin área',c:'#5E5273'};
const CATS0={gasto:[['comida','Comida'],['super','Súper'],['gasolina','Gasolina','carro'],['taller','Carro','carro'],['transporte','Transporte'],['casa','Casa'],['servicios','Servicios'],['salud','Salud'],['ropa','Ropa'],['ocio','Salidas'],['subs','Suscripciones'],['deudas','Deudas'],['pago-tarjeta','Pago de tarjeta'],['otros','Otros']],ingreso:[['sueldo','Sueldo'],['comisiones','Comisiones'],['freelance','Extra'],['regalo','Regalo'],['otros_in','Otros']]};
function cats(t,conOcultas){
  const ed=new Map(todos('cat').filter(c=>c.type===t).map(c=>[c.k,c])),o=CATS0[t].map(([k,n,ar])=>({k,n,ar,...(ed.get(k)||{})}));
  for(const c of ed.values())if(!o.some(x=>x.k===c.k))o.push(c);
  return conOcultas?o:o.filter(c=>!c.oculta);
}
const cat=(t,k)=>cats(t,1).find(c=>c.k===k)||{n:'Sin categoría'};
const REP={'':'No se repite',semanal:'Cada semana',catorcenal:'Cada catorcena',mensual:'Cada mes',bimestral:'Cada 2 meses',semestral:'Cada 6 meses',anual:'Cada año'};
const TIPO={tarea:'Tarea',pago:'Pago',sub:'Suscripción',deuda:'Deuda',servicio:'Servicio del carro',papel:'Papeles del carro',evento:'Evento',cobro:'Por cobrar'};
const TIC={pago:'dinero',sub:'subs',deuda:'deuda',servicio:'llave',papel:'recibo',evento:'mes',cobro:'entra'};
const MOOD={5:['Increíble','#0B6E5B',W,'M7 13h10a5 5 0 0 1-10 0z'],4:['Bueno','#A9DFD2','#25123F','M8 14c2 2.5 6 2.5 8 0'],3:['Normal','#D9CFF0','#25123F','M8 15h8'],2:['Malo','#FFCB73','#25123F','M8 16c2-2.5 6-2.5 8 0'],1:['Horrible','#B3261E',W,'M7 17a5 5 0 0 1 10 0z']};
const cara=(l,s)=>{const[n,b,c,m]=MOOD[l];return `<svg role="img" aria-label="${n}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="12" fill="${b}" stroke="none"/><path d="M8.5 9v.6M15.5 9v.6"/><path d="${m}"/></svg>`};
const aj=()=>({turno:'22:30',descanso:'20:00',viaje:'21:00',...(uno('ajustes')||{})});
const diaTipo=f=>uno('dia-'+f)?.tipo||'turno',diaHora=f=>uno('dia-'+f)?.hora||aj()[diaTipo(f)];
const DT={turno:'Turno',descanso:'Descanso',viaje:'Viaje'};

/* ---------- Fechas que se repiten ---------- */
function sigue(f,rep,dia){
  if(rep==='semanal')return mas(f,7);if(rep==='catorcenal')return mas(f,14);
  const n={mensual:1,bimestral:2,semestral:6,anual:12}[rep];if(!n)return '';
  const d=aD(f),q=dia||d.getDate(),r=new Date(d.getFullYear(),d.getMonth()+n,1,12);
  r.setDate(Math.min(q,new Date(r.getFullYear(),r.getMonth()+1,0).getDate()));return ymd(r);
}
function diaPago(c){ // siguiente pago de una tarjeta de crédito
  if(!c.diaPago)return '';
  let d=aD(c.pagado||mas(hoy(),-1));
  for(let i=0;i<3;i++){const ult=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),f=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(Math.min(+c.diaPago,ult));
    if(f>(c.pagado||mas(hoy(),-1)))return f;d=new Date(d.getFullYear(),d.getMonth()+1,1,12)}
  return '';
}
/* Todo lo pendiente: lo tuyo, los pagos de tarjetas y las entregas de proyectos */
function pendientes(){
  const o=todos('pend').filter(p=>!p.done).map(p=>({...p,ref:p.id}));
  for(const c of todos('cuenta'))if(c.tipo==='credito'&&c.diaPago&&(c.pago||c.saldo))o.push({ref:'card:'+c.id,n:'Pagar '+c.n,area:'dinero',tipo:'pago',date:diaPago(c),amount:c.pago||c.saldo,repeat:'mensual',dia:+c.diaPago,imp:true,snooze:c.snooze,pos:c.pos});
  for(const p of todos('proyecto'))if(p.status==='activo'&&(p.due||p.imp)){const s=p.tasks.find(t=>!t.done);o.push({ref:'proy:'+p.id,n:s?s.t:p.n,sub:p.n,area:'proyectos',tipo:'entrega',date:p.due,imp:p.imp,entrega:'Entrega: '+p.n,snooze:p.snooze,pos:p.pos})}
  const km=+aj().km||0;
  for(const p of o){const fk=fechaKm(p);if(fk&&(!p.date||fk<p.date)){p.est=1;p.date=fk}p.kmf=p.km&&km?p.km-km:null;const d=p.date?dif(hoy(),p.date):9999;
    p.d=d;p.nivel=d<=1||(p.imp&&d<=3)||(p.kmf!==null&&p.kmf<=0)?0:d<=7||(p.kmf!==null&&p.kmf<=500)?1:p.date?2:p.imp?1:3}
  return o.sort((a,b)=>a.nivel-b.nivel||a.d-b.d||(b.imp?1:0)-(a.imp?1:0)||String(a.n).localeCompare(b.n));
}
function enRango(a,b){ // apariciones en el calendario, incluidas las repeticiones
  const o=[];
  for(const p of pendientes()){if(!p.date)continue;let f=p.date,n=0,max=p.tipo==='deuda'&&p.quedan?+p.quedan:400;
    while(f&&f<=b&&n<max){if(f>=a)o.push({...p,date:f,prim:f===p.date});f=p.repeat?sigue(f,p.repeat,p.dia):'';n++}}
  return o.sort((x,y)=>x.date.localeCompare(y.date));
}
const cuando=p=>{
  if(p.kmf!==null&&p.kmf!==undefined&&(p.d>7||p.kmf<=0))return p.kmf<=0?['Ya le toca','r']:p.kmf<=500?[`Faltan ${p.kmf} km`,'w']:[p.date?corta(p.date):`En ${p.kmf.toLocaleString('es-MX')} km`,''];
  if(!p.date)return p.imp?['Importante','w']:null;
  if(p.d<0)return [`Venció hace ${-p.d} ${p.d===-1?'día':'días'}`,'r'];
  if(p.d<=1)return [corta(p.date),'r'];if(p.d<=7)return [p.d+' días','w'];return [p.d<=31?p.d+' días':corta(p.date),''];
};
const pill=p=>{const c=cuando(p);return c?`<span class="pill ${c[1]}">${c[0]}</span>`:''};

/* ---------- Dinero ---------- */
function catorcena(){
  const a=aj();if(!a.pago)return null;let i=a.pago;const n=Math.floor(dif(i,hoy())/14);i=mas(i,n*14);return{i,f:mas(i,14)};
}
function cuentas(){
  const c=catorcena();if(!c)return null;
  const cred=new Set(todos('cuenta').filter(x=>x.tipo==='credito').map(x=>x.id)),mv=todos('mov').filter(m=>m.date>=c.i&&m.date<c.f);
  let ent=suma(mv.filter(m=>m.type==='ingreso'),m=>m.amount),esp=0;if(!ent&&aj().sueldo){ent=+aj().sueldo;esp=1}
  const gas=suma(mv.filter(m=>m.type==='gasto'&&!cred.has(m.cuenta)),m=>m.amount);
  const prox=enRango('2000-01-01',mas(c.f,-1)).filter(p=>p.amount&&p.tipo!=='cobro'),apa=suma(prox,p=>p.amount);
  return{...c,ent,esp,gas,apa,prox,libre:ent-gas-apa,dias:dif(hoy(),c.f)};
}
function efecto(m,s){ // mueve el saldo de las cuentas
  const toca=(id,v)=>{const c=uno(id);if(c&&c.saldo!==undefined&&c.saldo!=='')cambiar(id,{saldo:Math.round((+c.saldo+v)*100)/100})};
  if(m.cuenta){const c=uno(m.cuenta);if(c)toca(m.cuenta,s*(m.type==='ingreso'?1:-1)*(c.tipo==='credito'?-1:1)*m.amount)}
  if(m.paga)toca(m.paga,-s*m.amount);
}
function guardarMov(d,id){const v=id&&uno(id);if(v)efecto(v,-1);const x=poner('mov',d,id||uid());efecto(d,1);if(+d.km>(+aj().km||0))cambiarAj({km:+d.km});return x}

/* ---------- Hojas y formularios ---------- */
const dlg=$('#sheet');let cerrar=null;
function hoja(html,alCerrar){
  if(dlg.open)dlg.close();cerrar=alCerrar||null;dlg.innerHTML=`<div class="sh">${html}</div>`;dlg.showModal();dlg.scrollTop=0;imgs(dlg);
}
dlg.addEventListener('close',()=>{const f=cerrar;cerrar=null;if(f)f()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&!dlg.dataset.fijo)dlg.close()});
const optC=(tipo)=>[['','Sin cuenta'],...todos('cuenta').filter(c=>!tipo||c.tipo!==tipo).map(c=>[c.id,c.n])];
function formulario({t,campos,v={},guardar,borrar,boton='Guardar',extra=''}){
  const fot=[...(v.fotos||[])];
  const campo=([k,l,ty,o={}])=>{
    const val=v[k]??o.def??'',id='f-'+k,h=o.si?` data-si="${k}"`:'';
    if(ty==='chk')return `<div class="f ck2"${h}><input type="checkbox" id="${id}" ${val?'checked':''}><label for="${id}">${l}</label></div>`;
    if(ty==='fotos')return `<div class="f"${h}><span class="lb">${l}</span><div class="fotos" id="f-fotos"></div></div>`;
    let c;
    if(ty==='sel')c=`<select id="${id}">${o.op.map(([a,b])=>`<option value="${esc(a)}" ${String(a)===String(val)?'selected':''}>${esc(b)}</option>`).join('')}</select>`;
    else if(ty==='largo')c=`<textarea id="${id}" rows="3" placeholder="${esc(o.ph||'')}">${esc(val)}</textarea>`;
    else c=`<input id="${id}" type="${{date:'date',time:'time'}[ty]||'text'}" ${ty==='din'||ty==='n'?'inputmode="decimal"':''} value="${esc(val)}" placeholder="${esc(o.ph||'')}" autocomplete="off">`;
    return `<div class="f"${h}><label for="${id}">${l}</label>${c}${o.nota?`<span class="xs">${o.nota}</span>`:''}</div>`;
  };
  hoja(`<div class="top"><span class="tt">${t}</span><button class="ib" data-x aria-label="Cerrar">×</button></div>${extra}
    ${campos.map(c=>Array.isArray(c[0])?`<div class="pair">${c.map(campo).join('')}</div>`:campo(c)).join('')}
    <button class="btn p" data-ok>${boton}</button>${borrar?'<button class="btn d" data-del>Borrar</button>':''}`);
  const pl=campos.flatMap(c=>Array.isArray(c[0])?c:[c]);
  const lee=()=>{const o={};for(const[k,,ty]of pl){if(ty==='fotos'){o.fotos=fot;continue}const e=$('#f-'+k);o[k]=ty==='chk'?e.checked:ty==='din'||ty==='n'?(e.value.trim()===''?'':num(e.value)):e.value.trim()}return o};
  const ver=()=>{const o=lee();for(const[k,,,op={}]of pl)if(op.si){const e=$(`[data-si="${k}"]`,dlg);e.hidden=!op.si(o)}};
  const pf=()=>{const e=$('#f-fotos');if(!e)return;e.innerHTML=fot.map((f,i)=>`<div class="foto"><img data-f="${f}" alt="Foto"><button class="x" data-qf="${i}" aria-label="Quitar foto"><span>×</span></button></div>`).join('')+`<label class="foto" style="cursor:pointer;border:1.5px dashed #8D7FA8;background:none">${ic('foto','#5E5273')}<input type="file" accept="image/*" multiple hidden aria-label="Agregar foto o captura"></label>`;
    imgs(e);$('input',e).onchange=async ev=>{fot.push(...await fotosDe(ev.target.files));pf()};$$('[data-qf]',e).forEach(b=>b.onclick=()=>{fot.splice(+b.dataset.qf,1);pf()})};
  ver();pf();dlg.oninput=ver;dlg.onchange=ver;
  $('[data-x]',dlg).onclick=()=>dlg.close();
  $('[data-ok]',dlg).onclick=()=>{const o=lee(),m=guardar(o);if(typeof m==='string'){toast(m);return}dlg.close();pinta()};
  if(borrar){let ar=0;$('[data-del]',dlg).onclick=e=>{if(!ar){ar=1;e.target.textContent='Toca otra vez para borrar';return}borrar();dlg.close();pinta()}}
}
async function fotosDe(files){
  const o=[];for(const f of files){try{o.push(await guardarArchivo(await achicar(f)))}catch(e){toast('No se pudo abrir esa imagen')}}return o;
}
function imgs(r){$$('img[data-f]',r).forEach(async i=>{const u=await urlArchivo(i.dataset.f).catch(()=>null);if(u)i.src=u;else i.replaceWith(Object.assign(document.createElement('span'),{className:'xs',textContent:'Sin conexión'}))})}

function fMov(tipo,id,pre={}){
  const v=id?uno(id):{type:tipo,date:hoy(),cuenta:defCta(),...pre},ty=v.type;
  formulario({t:id?'Editar movimiento':ty==='ingreso'?'Nuevo ingreso':'Nuevo gasto',v,campos:[
    ['amount','Monto','din',{ph:'0'}],['cat','Categoría','sel',{op:[...cats(ty).map(c=>[c.k,c.n]),...(v.cat&&cat(ty,v.cat).oculta?[[v.cat,cat(ty,v.cat).n]]:[]),['+','Nueva categoría…']]}],
    ['nueva','Nombre de la categoría','txt',{si:o=>o.cat==='+'}],
    [['litros','Litros','n',{si:o=>o.cat==='gasolina',ph:'Ej. 22.4'}],['km','Km del tablero','n',{si:o=>cat(ty,o.cat).ar==='carro',ph:'Ej. 58760'}]],['note','Nota','txt',{ph:'Opcional'}],[['date','Fecha','date'],['cuenta','Cuenta o tarjeta','sel',{op:optC()}]],
    ['paga','¿Qué tarjeta pagas?','sel',{op:[['','Ninguna'],...todos('cuenta').filter(c=>c.tipo==='credito').map(c=>[c.id,c.n])],si:o=>o.cat==='pago-tarjeta'}],
    ['fotos','Ticket o captura','fotos']],
    guardar:o=>{if(!o.amount)return 'Escribe el monto';if(!o.date)return 'Elige la fecha';
      if(o.cat==='+'){if(!o.nueva)return 'Escribe el nombre de la categoría';o.cat='c'+uid().slice(0,8);poner('cat',{type:ty,k:o.cat,n:o.nueva},'cat-'+ty+'-'+o.cat)}
      delete o.nueva;if(o.cat!=='pago-tarjeta')o.paga='';guardarMov({...v,...o,type:ty,area:cat(ty,o.cat).ar||v.area||'dinero'},id);if(pre.comp)quitar(pre.comp);toast('Guardado')},
    borrar:id&&(()=>{efecto(v,-1);quitar(id)})});
}
function fPend(id,pre={}){
  const v=id?uno(id):{tipo:'tarea',area:'planes',date:'',repeat:'',...pre};
  formulario({t:id?'Editar':'Nuevo pendiente',v,campos:[
    ['n','¿Qué es?','txt',{ph:'Ej. Pagar el seguro'}],[['tipo','Tipo','sel',{op:Object.entries(TIPO)}],['area','Área','sel',{op:areas().map(a=>[a.k,a.n])}]],
    [['date','Fecha','date'],['repeat','Se repite','sel',{op:Object.entries(REP)}]],['amount','Monto','din',{ph:'Opcional'}],
    ['quedan','Pagos que faltan','n',{si:o=>o.tipo==='deuda',ph:'Ej. 8'}],['km','Kilometraje en que toca','n',{si:o=>o.tipo==='servicio',ph:'Ej. 60000'}],
    ['imp','Es importante','chk'],['note','Notas','largo'],['fotos','Fotos o capturas','fotos']],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';if(o.repeat&&!o.date)return 'Para repetirse necesita una fecha';o.dia=o.date&&o.date!==v.date?aD(o.date).getDate():v.dia||(o.date?aD(o.date).getDate():0);poner('pend',{...v,...o,done:v.done||false},id||uid());toast('Guardado')},
    borrar:id&&(()=>quitar(id))});
}
function fCuenta(id,pre={}){
  const v=id?{...uno(id),prin:aj().cta===id}:{tipo:'debito',...pre},cr=o=>o.tipo==='credito';
  formulario({t:id?'Editar tarjeta':'Nueva tarjeta o cuenta',v,extra:'<p class="s">No escribas el número de la tarjeta. Con un nombre basta.</p>',campos:[
    ['n','Nombre','txt',{ph:'Ej. Nómina'}],['tipo','Tipo','sel',{op:[['debito','Débito'],['credito','Crédito'],['efectivo','Efectivo']]}],
    ['saldo',cr(v)?'Cuánto debes o tienes':'Cuánto tienes (o debes, si es crédito)','din',{nota:'Se mueve solo cuando registras gastos con esta cuenta'}],
    ['pago','Cuánto pagas al mes','din',{si:cr}],[['diaCorte','Día de corte','n',{si:cr,ph:'1 a 31'}],['diaPago','Día límite de pago','n',{si:cr,ph:'1 a 31'}]],
    ['tasa','Tasa de interés anual (%)','n',{si:cr,ph:'Ej. 48',nota:'Viene en tu estado de cuenta. Con ella calculo lo que te cuesta la deuda'}],['inicial','Deuda al empezar, para ver tu avance','din',{si:cr,ph:'Opcional'}],['prin','Es la cuenta que más uso','chk',{si:o=>!cr(o)}]],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';if(/\d{12,}/.test(o.n.replace(/[\s-]/g,'')))return 'No guardes el número completo de la tarjeta';
      if(o.diaPago>31||o.diaCorte>31)return 'El día va de 1 a 31';const pr=o.prin;delete o.prin;delete v.prin;const ci=poner('cuenta',{...v,...o,pagado:v.pagado&&+v.diaPago===+o.diaPago?v.pagado:mas(hoy(),-1)},id||uid());if(pr&&!cr(o))cambiarAj({cta:ci})},
    borrar:id&&(()=>quitar(id))});
}
function fProy(id){
  const v=id?uno(id):{status:'activo',tasks:[]};
  formulario({t:id?'Editar proyecto':'Nuevo proyecto',v,campos:[['n','Nombre','txt'],['tag','¿De quién es?','txt',{ph:'Cliente, personal…'}],[['status','Estado','sel',{op:[['activo','En curso'],['espera','Por empezar'],['hecho','Hecho']]}],['due','Entrega','date']],['cobro','Cuánto vas a cobrar','din',{ph:'Opcional'}],['imp','Es importante','chk'],['notes','Notas','largo']],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';poner('proyecto',{...v,...o},id||uid())},borrar:id&&(()=>{quitar(id);location.hash='proyectos'})});
}
function fArea(k){
  const v=k?area(k):{};
  formulario({t:k?'Editar área':'Nueva área',v,campos:[['n','Nombre','txt'],...(k?[['oculta','Ocultar esta área','chk']]:[])],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';poner('area',{n:o.n,oculta:!!o.oculta},k?(v.fija?'area-'+k:k):uid())},
    borrar:k&&!v.fija&&(()=>{quitar(k);location.hash='areas'})});
}
function fPago(){
  const a=aj();formulario({t:'Tu catorcena',v:a,campos:[['pago','¿Qué día te pagaron por última vez?','date'],['sueldo','¿Cuánto te llega normalmente?','din',{ph:'Opcional',nota:'Se usa mientras no registres el ingreso de la catorcena'}],['horasC','¿Cuántas horas trabajas en la catorcena?','n',{ph:'Ej. 144',nota:'Para decirte cuánto trabajo cuesta cada gasto'}]],
    guardar:o=>{if(!o.pago)return 'Elige la fecha';if(o.pago>hoy())return 'Elige un día que ya pasó';cambiarAj(o)}});
}
const cambiarAj=c=>poner('ajustes',{...(uno('ajustes')||{}),...c},'ajustes');

/* Marcar como hecho */
function hecho(ref){
  const[k,id]=ref.includes(':')?ref.split(/:(.*)/s):['pend',ref];
  if(k==='proy'){const p=uno(id),t=p.tasks.find(x=>!x.done);if(!t){cambiar(id,{status:'hecho'});toast('Proyecto terminado')}else{cambiar(id,{tasks:p.tasks.map(x=>x===t?{...x,done:true}:x)});toast('Tarea hecha')}return pinta()}
  const card=k==='card',p=card?pendientes().find(x=>x.ref===ref):uno(id);if(!p)return;
  const fin=o=>{
    if(o.amount&&p.tipo==='cobro')guardarMov({type:'ingreso',amount:o.amount,cat:'freelance',area:p.area,note:p.n,date:hoy(),hora:ahora(),cuenta:o.cuenta,fotos:o.fotos||[]});
    else if(o.amount&&(card||o.gasto)){const c=card?'pago-tarjeta':{sub:'subs',deuda:'deudas',servicio:'taller',papel:'taller'}[p.tipo]||'servicios';
      guardarMov({type:'gasto',amount:o.amount,cat:c,area:card?'dinero':p.area,note:card?p.n:p.n,date:hoy(),hora:ahora(),fijo:1,cuenta:o.cuenta,paga:card?id:'',fotos:o.fotos||[]})}
    if(card){cambiar(id,{pagado:p.date,snooze:''});return}
    const h=[...(p.hist||[]),{date:hoy(),amount:o.amount||0,km:aj().km||''}].slice(-60),q=p.tipo==='deuda'&&p.quedan?p.quedan-1:p.quedan;
    let f=p.repeat?sigue(p.date,p.repeat,p.dia):'';const acaba=!p.repeat||(p.tipo==='deuda'&&p.quedan&&q<1);
    cambiar(id,acaba?{done:true,hist:h,quedan:q,hecho:hoy()}:{date:f,hist:h,quedan:q,snooze:'',km:''});
  };
  if(!p.amount&&!card){fin({});toast(p.repeat?'Listo. El siguiente ya está en tu calendario':'Hecho');return pinta()}
  formulario({t:p.n,v:{amount:p.amount,gasto:true,cuenta:defCta()},boton:p.tipo==='cobro'?'Ya me pagaron':'Ya pagué',campos:[['amount',p.tipo==='cobro'?'Cuánto te pagaron':'Cuánto pagaste','din'],['cuenta',p.tipo==='cobro'?'¿A dónde entró?':'¿De dónde salió?','sel',{op:optC('credito')}],...(card||p.tipo==='cobro'?[]:[['gasto','Guardarlo también como gasto','chk']]),['fotos','Captura del pago','fotos']],
    guardar:o=>{if(!o.amount)return 'Escribe el monto';fin(o);toast('Pago registrado')}});
}
function luego(ref){
  const[k,id]=ref.includes(':')?ref.split(/:(.*)/s):['pend',ref];
  hoja(`<span class="tt">¿Cuándo te lo recuerdo?</span><p class="s">La fecha de vencimiento no cambia.</p><div class="stack">${[[1,'Mañana'],[3,'En 3 días'],[7,'En una semana']].map(([n,t])=>`<button class="btn" data-n="${n}">${t}</button>`).join('')}</div>`);
  $$('[data-n]',dlg).forEach(b=>b.onclick=()=>{cambiar(id,{snooze:mas(hoy(),+b.dataset.n),pos:(uno(id).pos||0)+1});dlg.close();pinta()});
}
function abrirRef(ref){const[k,id]=ref.includes(':')?ref.split(/:(.*)/s):['pend',ref];k==='card'?fCuenta(id):k==='proy'?location.hash='proyecto/'+id:fPend(id)}

/* ---------- Piezas ---------- */
const cab=(t,s,der='')=>`<div class="top"><div><h1>${esc(t)}</h1><p class="s" style="margin-top:4px">${s}</p></div>${der}</div>`;
const atras=(h,t)=>`<a class="back" href="#${h}">‹ ${t}</a>`;
const bot=(a,i,l,x='')=>`<button class="btn" data-a="${a}" ${x}>${ic(i,A,20)}${l}</button>`;
const fila=(i,n,s,m='',at='',c=A)=>`<button class="row" ${at}>${ic(i,c)}<div><div class="b">${esc(n)}</div>${s?`<div class="xs">${s}</div>`:''}</div>${m?`<span class="m">${m}</span>`:''}</button>`;
const liga=(i,n,s,m,h)=>`<a class="row" href="#${h}">${ic(i,A)}<div><div class="b">${n}</div><div class="xs">${s}</div></div><span class="m">${m}</span>${ic('der','#5E5273',16)}</a>`;
const filaP=p=>fila(TIC[p.tipo]||area(p.area).k,p.entrega||p.n,`${corta(p.date)}${p.tipo==='sub'?' · Suscripción':''}`,p.amount?peso(p.amount):'',`data-a="abrir" data-r="${p.ref}"`,p.nivel===0&&p.prim!==false?'#B3261E':A);
const tarea=p=>`<div class="task ${p.nivel===0?'late':''}"><button class="ck" data-a="hecho" data-r="${p.ref}" aria-label="Marcar hecho: ${esc(p.n)}"><i></i></button><button class="g" data-a="abrir" data-r="${p.ref}"><div class="b">${esc(p.n)}</div><div class="xs">${esc(p.sub||area(p.area).n)}${p.amount?' · '+peso(p.amount):''}${p.imp&&p.date?' · Importante':''}</div></button>${pill(p)}</div>`;
const vacio=(t,b='')=>`<div class="card empty"><p>${t}</p>${b?`<div style="margin-top:12px">${b}</div>`:''}</div>`;
const barra=(v,m)=>`<div class="pb"><i style="width:${m?Math.max(2,Math.min(100,v/m*100)):0}%"></i></div>`;

/* ---------- Pantallas ---------- */
let vm=hoy().slice(0,7),vsel='',vf='todo',dm=hoy().slice(0,7),gf=0,pf='activo';
const celdas=m=>{const[y,n]=m.split('-').map(Number),pri=(new Date(y,n-1,1).getDay()+6)%7,c=new Date(y,n,0).getDate();return{pri,dias:Array.from({length:c},(_,i)=>m+'-'+p2(i+1))}};
const L7='LMMJVSD'.split('').map(x=>`<span class="h">${x}</span>`).join('');
const moverM=(m,n)=>{const[y,k]=m.split('-').map(Number),d=new Date(y,k-1+n,1,12);return ymd(d).slice(0,7)};
const flechas=(a)=>`<div style="display:flex;gap:8px"><button class="ib" data-a="${a}" data-n="-1" aria-label="Mes anterior">${ic('izq')}</button><button class="ib" data-a="${a}" data-n="1" aria-label="Mes siguiente">${ic('der')}</button></div>`;
const faltaDiario=()=>{const n=new Date(),h=p2(n.getHours())+':'+p2(n.getMinutes());return !uno('diario-'+hoy())&&h>=diaHora(hoy())};

const V={
mes(){
  const{pri,dias}=celdas(vm),ult=dias[dias.length-1],t=hoy(),ev=enRango(dias[0],ult).filter(e=>vf==='todo'||e.area===vf),por={};
  for(const e of ev)(por[e.date]=por[e.date]||[]).push(e);
  const ar=areas(),mesT=fecha(dias[0],{month:'long'}),y=vm.slice(0,4);
  const prox=enRango(t,mas(t,45)).filter(e=>vf==='todo'||e.area===vf),venc=pendientes().filter(p=>p.d<0&&(vf==='todo'||p.area===vf));
  const enMes=vm===t.slice(0,7),lista=vsel?por[vsel]||[]:enMes?[...venc,...prox].slice(0,8):ev;
  const n=lista.length,hayAlgo=todos('pend').length+todos('cuenta').length+todos('proyecto').length+todos('mov').length;
  return cab(mesT+(y!==t.slice(0,4)?' '+y:''),n?`${n} ${n===1?'cosa':'cosas'} ${vsel?'ese día':enMes?'por venir':'en el mes'}`:'Sin pendientes aquí',`<div style="display:flex;gap:8px"><a class="ib" href="#areas" aria-label="Áreas">${ic('areas')}</a>${flechas('mesM')}</div>`)
  +`<div class="chips">${[['todo','Todo'],...ar.map(a=>[a.k,a.n,a.c])].map(([k,l,c])=>`<button class="chip ${vf===k?'on':''}" data-a="filtro" data-k="${k}" aria-pressed="${vf===k}">${c?`<i class="dot" style="background:${c}"></i>`:''}${esc(l)}</button>`).join('')}</div>`
  +`<div class="cal">${L7}${'<span></span>'.repeat(pri)}${dias.map(d=>{const c=[...new Set((por[d]||[]).map(e=>area(e.area).c))].slice(0,3);return `<button data-a="dia" data-d="${d}" class="${d===t?'hoy':''} ${d===vsel?'sel':''}" aria-label="${fecha(d)}${c.length?', '+por[d].length+' pendientes':''}"><span>${+d.slice(8)}</span><span class="dots">${c.map(x=>`<i class="dot" style="background:${d===t?W:x}"></i>`).join('')}</span></button>`}).join('')}</div>`
  +(!hayAlgo?bienvenida():viejos().length?`<div class="card pad stack"><div class="b">También encontré en este teléfono</div>${viejos().map(x=>`<button class="btn p" data-a="traer" data-k="${x.k}">Pasar ${esc(x.t)}</button>`).join('')}</div>`:'')
  +(faltaDiario()&&!vsel?`<a class="warn" href="#diario"><div class="b">¿Cómo estuvo tu día?</div><div style="font-size:14px">Falta tu diario de hoy</div></a>`:'')
  +(vsel?`<section><h2>${fecha(vsel)}</h2><div class="seg" style="margin-bottom:10px">${Object.entries(DT).map(([k,l])=>`<button class="${diaTipo(vsel)===k?'on':''}" data-a="tipoDia" data-d="${vsel}" data-k="${k}" aria-pressed="${diaTipo(vsel)===k}">${l}</button>`).join('')}</div>${lista.length?`<div class="card">${lista.map(filaP).join('')}</div>`:''}<div class="two" style="margin-top:10px">${bot('nuevoEn','mas','Agregar',`data-d="${vsel}"`)}${vsel<=t?`<a class="btn" href="#dia/${vsel}">${ic('diario',A,20)}Diario</a>`:''}</div></section>`
   :lista.length?`<div class="card">${lista.map(filaP).join('')}</div>`:hayAlgo?vacio('No hay nada por venir.',bot('pend','mas','Agregar pendiente')):'');
},
areas(){
  const ps=pendientes(),c=cuentas();
  return atras('mes','Mes')+cab('Áreas','Todo se puede editar u ocultar',`<a class="ib" href="#ajustes" aria-label="Ajustes">${ic('ajustes')}</a>`)+`<div class="tiles">${areas().map(a=>{
    const p=ps.filter(x=>x.area===a.k),u=p.some(x=>x.nivel===0);let s=p.length?`${p.length} ${p.length===1?'pendiente':'pendientes'}${p[0].date?'. Próximo: '+corta(p[0].date).toLowerCase():''}`:'Sin pendientes';
    if(a.k==='dinero'&&c)s=peso(c.libre)+' libres esta catorcena';if(a.k==='proyectos'){const e=todos('proyecto').filter(x=>x.status==='activo').length;s=e+' en curso'}
    return `<a class="tile ${u?'w':''}" href="#${['dinero','carro','proyectos'].includes(a.k)?a.k:'area/'+a.k}">${ic(P[a.k]?a.k:'estrella',u?'#25123F':A,26)}<div><div class="t">${esc(a.n)}</div><div class="s">${s}</div></div></a>`}).join('')}</div><button class="btn dash" data-a="area">${ic('mas','#5E5273',20)}Agregar área</button>`;
},
area(k){
  const a=area(k),ps=pendientes().filter(p=>p.area===k),h=todos('pend').filter(p=>p.area===k&&p.done).sort((x,y)=>(y.hecho||'').localeCompare(x.hecho||'')).slice(0,15);
  return atras('areas','Áreas')+cab(a.n,ps.length?ps.length+(ps.length===1?' pendiente':' pendientes'):'Sin pendientes',`<button class="btn" data-a="area" data-k="${k}">Editar</button>`)
  +(ps.length?`<div class="stack">${ps.map(tarea).join('')}</div>`:vacio('Aún no hay nada aquí.'))+bot('pend','mas','Agregar',`data-area="${k}"`)
  +`<section><h2>Notas</h2><textarea rows="6" data-nota="${k}" aria-label="Notas de ${esc(a.n)}" placeholder="Ideas, metas, lo que no quieras olvidar…">${esc(uno('nota-'+k)?.text)}</textarea></section>`+hechos(h);
},
prioridad(){
  const ps=pendientes(),t=hoy(),act=ps.filter(p=>!p.snooze||p.snooze<=t),x=act[0],re=ps.filter(p=>p!==x),g=[['Ya',0],['Esta semana',1],['Con tiempo',2],['Sin prisa',3]];
  if(!ps.length)return atras('orbita','Órbita')+cab('Prioridad','Ordenado por fecha e importancia')+vacio('Nada pendiente. Agrega lo que no se te puede pasar.',bot('pend','mas','Agregar pendiente'));
  return atras('orbita','Órbita')+cab('Prioridad','Ordenado por fecha e importancia')
  +(x?`<div class="hot ${x.nivel>0?'calm':''}"><div><div class="b" style="font-size:14px">Primero esto</div><div class="big">${esc(x.n)}</div><div style="font-size:15px">${[x.sub&&esc(x.sub),(cuando(x)||[])[0],x.amount&&peso(x.amount)].filter(Boolean).join(' · ')}</div></div><div class="two"><button data-a="hecho" data-r="${x.ref}">${x.tipo==='cobro'?'Ya me pagaron':x.amount?'Ya pagué':'Hecho'}</button><button data-a="luego" data-r="${x.ref}">Recordar luego</button></div></div>`:'')
  +g.map(([n,l])=>{const y=re.filter(p=>p.nivel===l);return y.length?`<section><h2>${n}</h2><div class="stack">${y.map(tarea).join('')}</div></section>`:''}).join('')+bot('pend','mas','Agregar pendiente');
},
diario(){
  const t=hoy(),d=uno('diario-'+t)||{},{pri,dias}=celdas(dm);
  return cab('Diario',fecha(t),`<a class="btn" style="background:var(--warn);color:var(--ink)" href="#recordatorios">${ic('reloj','#25123F',20)}${diaHora(t)}</a>`)
  +`<div class="card pad stack">${editor(t,d)}</div>`
  +`<section><div class="top" style="margin-bottom:8px"><h2 style="margin:0">${fecha(dias[0],{month:'long',year:'numeric'})}</h2>${flechas('diarioM')}</div><div class="cal mini">${L7}${'<span></span>'.repeat(pri)}${dias.map(x=>{const r=uno('diario-'+x),in_=`<span>${+x.slice(8)}</span>${r?.mood?cara(r.mood,26):`<span class="nada">${r?'•':'·'}</span>`}`;return x<=t?`<a href="#dia/${x}" class="${x===t?'sel':''}" aria-label="${fecha(x)}${r?.mood?', '+MOOD[r.mood][0]:''}">${in_}</a>`:`<button disabled style="color:#6B5F80">${in_}</button>`}).join('')}</div></section>${resumenAnimo()}`;
},
dia(f){
  const d=uno('diario-'+f)||{},mv=todos('mov').filter(m=>m.date===f);
  return atras('diario','Diario')+cab(fecha(f,{weekday:'long',day:'numeric'}),fecha(f,{month:'long',year:'numeric'})+(d.mood?'. Día '+MOOD[d.mood][0].toLowerCase():''),d.mood?cara(d.mood,48):'')
  +`<div class="card pad stack">${editor(f,d,1)}</div>`
  +(d.audios?.length?`<section><h2>Audios</h2><div class="stack">${d.audios.map((a,i)=>`<div class="card pad stack"><div style="display:flex;align-items:center;gap:12px"><button class="play" data-a="oir" data-f="${a.f}" aria-label="Escuchar audio">${ic('play',W,22)}</button><div class="g"><div class="b">Audio ${i+1}</div><div class="xs">${dur(a.s)}</div></div><button class="btn d" style="min-height:44px;font-size:14px" data-a="quitaAudio" data-d="${f}" data-i="${i}">Borrar</button></div><div class="f"><label for="ta${i}">Texto del audio</label><textarea id="ta${i}" rows="3" data-ta="${f}" data-i="${i}" placeholder="Escríbelo o díctalo con el micrófono del teclado">${esc(a.t)}</textarea></div></div>`).join('')}</div></section>`:'')
  +galeria('Fotos',d.fotos,f,'fotos')+galeria('Cuaderno',d.cuaderno,f,'cuaderno')
  +(mv.length?`<section><h2>Dinero de ese día</h2><div class="card">${mv.map(filaM).join('')}</div></section>`:'');
},
recordatorios(){
  const a=aj(),t=hoy();
  return atras('diario','Diario')+cab('Recordatorios','Cambian según cómo sea tu día')
  +`<section><h2>Según el día</h2><div class="card">${Object.entries({turno:['Día de turno','Al salir'],descanso:['Día de descanso','Se mueve con tu rol'],viaje:['De viaje','Buen momento para un audio']}).map(([k,[n,s]])=>`<div class="row"><div><div class="b">${n}</div><div class="xs">${s}</div></div><div class="f" style="width:118px;flex:none"><input type="time" value="${a[k]}" data-hora="${k}" aria-label="Hora para ${n}"></div></div>`).join('')}</div></section>
  <section><h2>Tus próximos días</h2><div class="card">${Array.from({length:7},(_,i)=>mas(t,i)).map(f=>`<div class="row dias"><div class="b">${dif(t,f)<2?corta(f):fecha(f,{weekday:'short',day:'numeric'})}</div><div class="f"><select data-td="${f}" aria-label="Tipo de día, ${fecha(f)}">${Object.entries(DT).map(([k,l])=>`<option value="${k}" ${diaTipo(f)===k?'selected':''}>${l}</option>`).join('')}</select></div><div class="f"><input type="time" value="${diaHora(f)}" data-hd="${f}" aria-label="Hora, ${fecha(f)}"></div></div>`).join('')}</div></section>
  <div class="card pad stack"><div><div class="b">Que te suene en el iPhone</div><p class="s">Pasa a tu Calendario los próximos 30 días de diario y tus pagos con fecha, con alarma. Hazlo otra vez cuando cambien.</p></div>${bot('ics','mes','Pasar al Calendario')}</div>`;
},
dinero(){
  const c=cuentas(),cs=todos('cuenta'),sub=todos('pend').filter(p=>p.tipo==='sub'&&!p.done),deu=todos('pend').filter(p=>p.tipo==='deuda'&&!p.done),mv=todos('mov').sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0));
  const tc=cs.filter(x=>x.tipo==='credito');
  return atras('areas','Áreas')+cab('Dinero',c?`${c.dias} ${c.dias===1?'día':'días'} para la próxima catorcena`:'Tu catorcena, pagos y gastos',`<button class="ib" data-a="catorcena" aria-label="Editar catorcena">${ic('ajustes')}</button>`)
  +(c?`<div class="card pad stack" style="gap:14px"><div><div class="s">${c.libre<0?'Te faltan':'Puedes gastar'}</div><div class="num" ${c.libre<0?'style="color:var(--red)"':''}>${peso(Math.abs(c.libre))}</div><div class="s">de ${peso(c.ent)} ${c.esp?'que esperas esta catorcena':'que entraron'}</div></div><div class="split">${[[c.apa,A],[c.gas,'#FF9A6B'],[Math.max(0,c.libre),'#D9CFF0']].map(([v,k])=>v?`<i style="flex:${v} 1 0;background:${k}"></i>`:'').join('')}</div><div class="top">${[['Apartado',c.apa,A],['Gastado',c.gas,'#FF9A6B'],['Libre',c.libre,'#D9CFF0']].map(([n,v,k])=>`<div><div class="xs"><i class="dot" style="background:${k}"></i> ${n}</div><div class="b">${peso(v)}</div></div>`).join('')}</div></div>`
   :`<button class="warn" data-a="catorcena" style="text-align:left"><div class="b">Dime cuándo te pagaron</div><div style="font-size:14px">Con eso calculo cuánto puedes gastar cada catorcena</div></button>`)
  +`<div class="two">${bot('gasto','mas','Gasto')}${bot('ingreso','entra','Ingreso')}</div>
  <div class="card">${liga('dinero','Tarjetas y cuentas',cs.length?cs.length+' en total':'Agrega las tuyas',tc.length?'Debes '+peso(suma(tc,x=>x.saldo)):'','tarjetas')}${liga('subs','Suscripciones',sub.length?esc(sub.map(x=>x.n).join(', ')):'Agrega las tuyas',sub.some(x=>x.amount)?peso(suma(sub,x=>x.amount)):'','tarjetas')}${liga('deuda','Deudas',deu.length?deu.length+(deu.length===1?' activa':' activas'):'Ninguna registrada',deu.length?peso(suma(deu,x=>x.amount)):'','tarjetas')}${liga('deuda','En qué se va','Por categoría','','gastos')}${liga('recibo','Comprobantes','Tickets y capturas','','comprobantes')}</div>`
  +(c&&c.prox.length?`<section><h2>Apartado para esta catorcena</h2><div class="card">${c.prox.map(filaP).join('')}</div></section>`:'')
  +`<section><h2>Últimos movimientos</h2>${mv.length?`<div class="card">${mv.slice(0,8).map(filaM).join('')}</div>`:vacio('Registra tu primer gasto o ingreso.')}</section>`;
},
tarjetas(){
  const cs=todos('cuenta'),sub=todos('pend').filter(p=>p.tipo==='sub'&&!p.done),deu=todos('pend').filter(p=>p.tipo==='deuda'&&!p.done),ya=new Set(sub.map(x=>x.n.toLowerCase()));
  const deb=cs.filter(c=>c.tipo==='credito').sort((a,b)=>(+b.saldo||0)-(+a.saldo||0)),otr=cs.filter(c=>c.tipo!=='credito');
  return atras('dinero','Dinero')+cab('Tarjetas',cs.length?`${deb.length} de crédito y ${otr.length} más`:'Agrega las tuyas, sin números')
  +deb.map(c=>{const f=diaPago(c),n=f?dif(hoy(),f):99,s=+c.saldo||0,m=mesesPago(c);return `<button class="dark" data-a="cuenta" data-k="${c.id}"><div class="top" style="width:100%"><span class="b">${esc(c.n)}</span>${f?`<span class="pill ${n<=3?'r':''}">${n<0?'Venció':'Paga'} ${corta(f).toLowerCase()}</span>`:''}</div><div><div style="font-size:32px;font-weight:700;letter-spacing:-.02em;line-height:1.1">${c.saldo===''||c.saldo===undefined?'Agrega el saldo':peso(s)}</div><div class="s">${s>0?'por pagar'+(c.inicial?' de '+peso(c.inicial):''):'Sin deuda'}${c.diaCorte?'. Corte el día '+c.diaCorte:''}</div></div>${c.inicial?barra(Math.max(0,c.inicial-s),c.inicial):''}${s>0&&c.tasa?`<div class="s">Te cuesta ${peso(interes(c))} de interés al mes${horasT(interes(c))?`, o ${horasT(interes(c))} h de tu trabajo`:''}</div>`:''}${m===Infinity?`<div class="b" style="color:var(--warn)">Con ${peso(c.pago)} al mes no terminas nunca: se va en intereses</div>`:m>1?`<div class="s">Con ${peso(c.pago)} al mes terminas en ${m} meses${c.tasa?'':', sin contar intereses'}</div>`:''}</button>`}).join('')
  +(otr.length?`<section><h2>Débito y efectivo</h2><div class="card">${otr.map(c=>fila('dinero',c.n,c.tipo==='efectivo'?'Efectivo':'Débito',c.saldo===''||c.saldo===undefined?'':peso(+c.saldo),`data-a="cuenta" data-k="${c.id}"`)).join('')}</div></section>`:'')
  +`<div class="two">${bot('cuenta','mas','Crédito','data-t="credito"')}${bot('cuenta','mas','Débito','data-t="debito"')}</div>
  <section><h2>Suscripciones</h2>${sub.length?`<div class="card">${sub.map(p=>fila('subs',p.n,p.date?`${corta(p.date)}, ${(REP[p.repeat]||'').toLowerCase()}`:'Agrega monto y día de cobro',p.amount?peso(p.amount):'',`data-a="abrir" data-r="${p.id}"`)).join('')}</div>`:''}<div class="chips" style="margin-top:10px">${['Claude','iCloud','YouTube','Spotify','Netflix','Otra'].filter(x=>!ya.has(x.toLowerCase())).map(x=>`<button class="chip" data-a="sub" data-n="${x}">${ic('mas',A,16)}${x}</button>`).join('')}</div></section>
  <section><h2>Otras deudas</h2>${deu.length?`<div class="card">${deu.map(p=>fila('deuda',p.n,[p.quedan&&`Faltan ${p.quedan} pagos`,p.date&&corta(p.date)].filter(Boolean).join(' · '),p.amount?peso(p.amount):'',`data-a="abrir" data-r="${p.id}"`)).join('')}</div>`:''}<div class="stack" style="margin-top:10px">${bot('deuda','mas','Agregar deuda')}</div></section>`;
},
gastos(){
  const c=catorcena();let a,b,t;
  if(c){a=mas(c.i,gf*14);b=mas(a,14);t=gf===0?'Esta catorcena':`${fecha(a,{day:'numeric',month:'short'})} al ${fecha(mas(b,-1),{day:'numeric',month:'short'})}`}
  else{const m=moverM(hoy().slice(0,7),gf);a=m+'-01';b=moverM(m,1)+'-01';t=fecha(a,{month:'long',year:'numeric'})}
  const mv=todos('mov').filter(m=>m.date>=a&&m.date<b).sort((x,y)=>y.date.localeCompare(x.date)),g=mv.filter(m=>m.type==='gasto'&&m.cat!=='pago-tarjeta'),por={};
  for(const m of g)por[m.cat]=(por[m.cat]||0)+m.amount;const o=Object.entries(por).sort((x,y)=>y[1]-x[1]),tot=suma(g,m=>m.amount);
  return atras('dinero','Dinero')+cab('En qué se va',`${t}: ${peso(tot)}`,flechas('gastosM'))
  +(o.length?`<div class="card pad stack" style="gap:14px">${o.map(([k,v])=>`<div class="stack" style="gap:6px"><div class="top"><span class="b">${esc(cat('gasto',k).n)}</span><span><span class="xs">${Math.round(v/tot*100)}%</span> <span class="b">${peso(v)}</span></span></div>${barra(v,o[0][1])}</div>`).join('')}</div>`:vacio('Sin gastos en este periodo.'))
  +(mv.length?`<section><h2>Movimientos</h2><div class="card">${mv.map(filaM).join('')}</div></section>`:'')+`<div class="stack">${bot('gasto','mas','Agregar gasto')}<a class="btn" href="#categorias">Editar categorías</a></div>`;
},
categorias(){return atras('gastos','En qué se va')+cab('Categorías','Cámbiales el nombre u ocúltalas')+['gasto','ingreso'].map(t=>`<section><h2>${t==='gasto'?'Gastos':'Ingresos'}</h2><div class="card">${cats(t,1).map(c=>fila(t==='gasto'?'dinero':'entra',c.n,c.oculta?'Oculta':'','',`data-a="cat" data-t="${t}" data-k="${esc(c.k)}"`)).join('')}</div></section>`).join('')},
comprobantes(){
  const o=[];
  for(const c of todos('comp'))for(const f of c.fotos||[])o.push({f,d:c.date,n:c.n||'Sin nombre',s:corta(c.date),at:`data-a="comp" data-k="${c.id}"`});
  for(const m of todos('mov'))for(const f of m.fotos||[])o.push({f,d:m.date,n:`${cat(m.type,m.cat).n}, ${peso(m.amount)}`,s:corta(m.date),at:`data-a="mov" data-k="${m.id}"`});
  for(const p of todos('pend'))for(const f of p.fotos||[])o.push({f,d:p.date||'0',n:p.n,s:area(p.area).n,at:`data-a="abrir" data-r="${p.id}"`});
  o.sort((a,b)=>b.d.localeCompare(a.d));
  return atras('dinero','Dinero')+cab('Comprobantes','Tickets y capturas, junto a su pago')+`<div class="two"><label class="btn">${ic('foto',A,20)}Tomar foto<input type="file" accept="image/*" capture="environment" hidden data-sube="comp"></label><label class="btn">${ic('recibo',A,20)}Subir captura<input type="file" accept="image/*" multiple hidden data-sube="comp"></label></div>`
  +(o.length?`<div class="tiles">${o.map(x=>`<button class="comp" ${x.at}><div class="foto"><img data-f="${x.f}" alt="Comprobante"></div><div class="tx"><div class="b" style="font-size:15px">${esc(x.n)}</div><div class="xs">${x.s}</div></div></button>`).join('')}</div>`:vacio('Guarda aquí tickets y capturas de tus pagos.'));
},
carro(){
  const ps=pendientes().filter(p=>p.area==='carro'),x=ps.find(p=>p.tipo==='servicio'),y=hoy().slice(0,4),mv=todos('mov').filter(m=>m.type==='gasto'&&m.area==='carro').sort((a,b)=>b.date.localeCompare(a.date)),km=aj().km;
  const h=todos('pend').filter(p=>p.area==='carro').flatMap(p=>(p.hist||[]).map(z=>({...z,n:p.n}))).sort((a,b)=>b.date.localeCompare(a.date));
  return atras('areas','Áreas')+cab('Carro',km?(+km).toLocaleString('es-MX')+' km':'Mantenimiento, papeles y gastos',`<button class="btn" data-a="km">${km?'Actualizar km':'Agregar km'}</button>`)
  +datosCarro()+(x?`<button class="warn" style="text-align:left;padding:18px" data-a="abrir" data-r="${x.ref}"><div style="font-size:15px">Próximo servicio: ${esc(x.n)}</div><div style="font-size:32px;font-weight:700;letter-spacing:-.02em">${x.date?(x.d===0?'Hoy':x.d<0?'Ya pasó':`En ${x.d} ${x.d===1?'día':'días'}`):(cuando(x)||['Sin fecha'])[0]}</div><div style="font-size:15px">${[x.date&&fecha(x.date,{day:'numeric',month:'long'}),x.km&&(+x.km).toLocaleString('es-MX')+' km'].filter(Boolean).join(', o a los ')}</div></button>`:'')
  +(ps.length?`<section><h2>Lo que viene</h2><div class="stack">${ps.map(tarea).join('')}</div></section>`:vacio('Agrega tu próximo servicio, el seguro o el refrendo.'))
  +`<div class="chips">${[['servicio','Servicio',''],['papel','Seguro','anual'],['papel','Refrendo','anual'],['papel','Verificación','anual'],['servicio','Llantas','']].map(([t,n,r])=>`<button class="chip" data-a="pend" data-area="carro" data-tipo="${t}" data-n="${n}" data-rep="${r}">${ic('mas',A,16)}${n}</button>`).join('')}</div>`
  +`<div class="card pad"><div class="s">Te ha costado en ${y}</div><div style="font-size:28px;font-weight:700">${peso(suma(mv.filter(m=>m.date.startsWith(y)),m=>m.amount))}</div><div class="stack" style="margin-top:10px">${bot('gasto','mas','Gasto del carro','data-c="gasolina"')}</div></div>`
  +(h.length?`<section><h2>Historial</h2><div class="card">${h.slice(0,20).map(z=>`<div class="row">${ic('llave',A)}<div><div class="b">${esc(z.n)}</div><div class="xs">${corta(z.date)}${z.km?', '+(+z.km).toLocaleString('es-MX')+' km':''}</div></div><span class="m">${z.amount?peso(z.amount):''}</span></div>`).join('')}</div></section>`:'')
  +(mv.length?`<section><h2>Gastos del carro</h2><div class="card">${mv.slice(0,10).map(filaM).join('')}</div></section>`:'');
},
proyectos(){
  const ps=todos('proyecto'),v=ps.filter(p=>p.status===pf).sort((a,b)=>(b.imp?1:0)-(a.imp?1:0)||(a.due||'9').localeCompare(b.due||'9')||(b.created||0)-(a.created||0)),n=k=>ps.filter(p=>p.status===k).length,su=pendientes().filter(p=>p.area==='proyectos'&&p.tipo!=='entrega');
  return atras('areas','Áreas')+cab('Proyectos',`${n('activo')} en curso, ${n('espera')} por empezar`)
  +`<div class="seg">${[['activo','En curso'],['espera','Por empezar'],['hecho','Hechos']].map(([k,l])=>`<button class="${pf===k?'on':''}" data-a="pf" data-k="${k}" aria-pressed="${pf===k}">${l}</button>`).join('')}</div>`
  +(v.length?`<div class="stack">${v.map(p=>{const d=p.tasks.filter(t=>t.done).length,s=p.tasks.find(t=>!t.done);return `<a class="card pad stack" style="color:inherit;gap:9px" href="#proyecto/${p.id}"><div class="top"><span class="b" style="font-size:18px">${esc(p.n)}</span><span class="xs">${esc(p.tag||'')}</span></div>${p.tasks.length?`<div style="display:flex;align-items:center;gap:10px"><div class="segs g">${p.tasks.map((_,i)=>`<i class="${i<d?'on':''}"></i>`).join('')}</div><span class="xs b">${d} de ${p.tasks.length}</span></div>`:''}<div style="font-size:14px">${s?'Sigue: '+esc(s.t):p.tasks.length?'Todas las tareas hechas':'Sin tareas todavía'}${p.due?' · '+corta(p.due):''}</div></a>`}).join('')}</div>`:vacio('Nada en esta lista.'))
  +bot('proy','mas','Nuevo proyecto')+`<section><h2>Tareas sueltas</h2><div class="stack">${su.map(tarea).join('')}${bot('pend','mas','Agregar tarea','data-area="proyectos"')}</div></section>`;
},
proyecto(id){
  const p=uno(id);if(!p)return atras('proyectos','Proyectos')+vacio('Ese proyecto ya no existe.');
  return atras('proyectos','Proyectos')+cab(p.n,[p.tag&&esc(p.tag),p.due&&'Entrega: '+corta(p.due).toLowerCase(),p.imp&&'Importante'].filter(Boolean).join(' · ')||'Sin fecha de entrega',`<button class="btn" data-a="proy" data-k="${id}">Editar</button>`)
  +datosProy(p)+`<section><h2>Tareas</h2><div class="stack">${p.tasks.map((t,i)=>`<div class="task ${t.done?'done':''}"><button class="ck ${t.done?'on':''}" data-a="tk" data-k="${id}" data-i="${i}" aria-label="${t.done?'Marcar pendiente':'Marcar hecha'}: ${esc(t.t)}"><i>${t.done?ic('ok',W,16):''}</i></button><button class="g" data-a="tkE" data-k="${id}" data-i="${i}"><div class="b" style="font-weight:500">${esc(t.t)}</div></button></div>`).join('')}<form class="f" data-nt="${id}" style="flex-direction:row;gap:8px"><input placeholder="Nueva tarea" aria-label="Nueva tarea" enterkeyhint="done" autocomplete="off"><button class="btn p" aria-label="Agregar tarea">${ic('mas',W,20)}</button></form></div></section>
  <section><h2>Notas</h2><textarea rows="7" data-np="${id}" aria-label="Notas del proyecto" placeholder="Ideas, enlaces, acuerdos…">${esc(p.notes)}</textarea></section>`;
},
ajustes(){
  const im=viejos();
  return atras('areas','Áreas')+cab('Ajustes','Nube, respaldo y áreas')
  +`<section><h2>Nube</h2><div class="card pad stack">${D.user?`<div><div class="b">${esc(D.user.email)}</div><div class="s" id="nube">${esc(textoNube())}</div></div><div class="two"><button class="btn" data-a="sync">Guardar ahora</button><button class="btn" data-a="salir">Cerrar sesión</button></div>`
   :`<div><div class="b">Respalda todo en tu nube</div><div class="s">Crea tu cuenta para no perder nada y verla en otros equipos. Solo se permite una cuenta: la tuya.</div></div><form id="cta" class="stack"><div class="f"><label for="em">Correo</label><input id="em" type="email" autocomplete="username" autocapitalize="off" required></div><div class="f"><label for="pw">Contraseña</label><input id="pw" type="password" autocomplete="current-password" minlength="8" required><span class="xs">Mínimo 8 caracteres</span></div><div class="two"><button class="btn p" value="entrar">Entrar</button><button class="btn" value="crear">Crear cuenta</button></div></form>`}</div></section>
  <section><h2>Traer tus datos</h2><div class="card pad stack">${im.length?`<p>Encontré en este teléfono:</p>${im.map(x=>`<button class="btn p" data-a="traer" data-k="${x.k}">Pasar ${esc(x.t)}</button>`).join('')}`:'<p class="s">Si tienes un respaldo de Flujo, Mis Proyectos o de esta app, ábrelo aquí. No se duplica nada.</p>'}<label class="btn">Abrir un respaldo<input type="file" accept=".json,application/json,text/plain" hidden data-sube="resp"></label><button class="btn" data-a="otras">Descargar datos de mis otras apps</button></div></section>
  <section><h2>Respaldo</h2><div class="card pad stack"><p class="s">Incluye todo menos fotos y audios, que se guardan en la nube.</p><button class="btn" data-a="respaldo">Descargar respaldo</button></div></section>
  <section><h2>Áreas</h2><div class="card">${areas(1).map(a=>fila(P[a.k]?a.k:'estrella',a.n,a.oculta?'Oculta':'','',`data-a="area" data-k="${a.k}"`)).join('')}</div></section>`;
}};
const hechos=h=>h.length?`<section><h2>Hecho</h2><div class="card">${h.map(p=>fila('ok',p.n,p.hecho?corta(p.hecho):'','',`data-a="reabrir" data-k="${p.id}"`)).join('')}</div></section>`:'';
const filaM=m=>fila(m.type==='ingreso'?'entra':m.area==='carro'?'carro':'dinero',m.note||cat(m.type,m.cat).n,`${m.note?esc(cat(m.type,m.cat).n)+' · ':''}${corta(m.date)}${m.cuenta&&uno(m.cuenta)?' · '+esc(uno(m.cuenta).n):''}`,(m.type==='ingreso'?'+':'')+peso(m.amount),`data-a="mov" data-k="${m.id}"`);
const dur=s=>Math.floor(s/60)+':'+p2(Math.round(s)%60);
const galeria=(t,fs,f,k)=>fs?.length?`<section><h2>${t}</h2><div class="fotos">${fs.map((x,i)=>`<button class="foto" data-a="verFoto" data-f="${x}" data-d="${f}" data-k="${k}" data-i="${i}"><img data-f="${x}" alt="${t}, foto ${i+1}"></button>`).join('')}</div></section>`:'';
function editor(f,d,aqui){
  const n=(d.audios?.length||0),m=(d.fotos?.length||0)+(d.cuaderno?.length||0);
  return `<div class="moods">${[5,4,3,2,1].map(l=>`<button data-a="animo" data-d="${f}" data-l="${l}" class="${d.mood===l?'on':''}" aria-pressed="${d.mood===l}">${cara(l,30)}<span>${MOOD[l][0]}</span></button>`).join('')}</div><textarea rows="${aqui?6:3}" data-td2="${f}" aria-label="Escribe tu día" placeholder="¿Cómo estuvo tu día?">${esc(d.text)}</textarea><div class="f" style="flex-direction:row;align-items:center"><label for="su" style="flex:1">Horas que dormiste</label><input id="su" inputmode="decimal" style="width:84px;text-align:center" value="${esc(d.sueno||'')}" data-su="${f}" placeholder="7.5"></div><div class="two" style="gap:8px"><button class="btn" style="padding:0 2px;font-size:14px;gap:5px" data-a="grabar" data-d="${f}">${ic('mic',A,18)}Audio</button>${[['fotos','foto','Foto'],['cuaderno','diario','Cuaderno']].map(([k,i,l])=>`<label class="btn" style="padding:0 2px;font-size:14px;gap:5px">${ic(i,A,18)}${l}<input type="file" accept="image/*" multiple hidden data-sube="${k}" data-d="${f}"></label>`).join('')}</div>${!aqui&&(n||m)?`<a class="b" style="min-height:32px;display:flex;align-items:center" href="#dia/${f}">Ver ${[n&&n+(n===1?' audio':' audios'),m&&m+(m===1?' foto':' fotos')].filter(Boolean).join(' y ')} de hoy</a>`:''}`;
}
function resumenAnimo(){
  const ds=todos('diario').filter(d=>d.date.startsWith(dm)&&d.mood);if(ds.length<3)return '';
  return `<div class="card pad top">${[5,4,3,2,1].map(l=>`<div style="text-align:center">${cara(l,26)}<div class="b" style="font-size:14px">${ds.filter(d=>d.mood===l).length}</div></div>`).join('')}</div>`;
}
const bienvenida=()=>{const v=viejos();return `<div class="card pad stack"><div><div class="b" style="font-size:18px">Empieza por aquí</div><p class="s">Trae lo que ya tenías o agrega tus tarjetas y pagos.</p></div>${v.map(x=>`<button class="btn p" data-a="traer" data-k="${x.k}">Pasar ${esc(x.t)}</button>`).join('')}<div class="two"><a class="btn" href="#tarjetas">Tarjetas</a><a class="btn" href="#carro">Carro</a></div><a class="btn" href="#ajustes">Traer datos o crear mi cuenta</a></div>`};

/* ---------- Pasar datos de las apps anteriores ---------- */
const FL='flujo-finanzas-v1',MP='misproyectos.v1';
const lee=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
function viejos(){
  const o=[],f=lee(FL),p=lee(MP);
  const nf=(f?.tx||[]).filter(t=>!D.m.has('flujo-'+t.id)).length,np=(p?.projects||[]).filter(x=>!D.m.has('mp-'+x.id)).length;
  if(nf)o.push({k:FL,t:`${nf} ${nf===1?'movimiento':'movimientos'} de Flujo`});if(np)o.push({k:MP,t:`${np} ${np===1?'proyecto':'proyectos'} de Mis Proyectos`});return o;
}
function importar(d){
  let n=0;const nuevo=(t,x,id)=>{if(!D.m.has(id)){poner(t,x,id);n++}};
  if(Array.isArray(d?.tx)){
    for(const ty of['gasto','ingreso'])for(const c of d.cats?.[ty]||[]){const b=CATS0[ty].find(x=>x[0]===c.id);if(!b||c.archived)if(!D.m.has('cat-'+ty+'-'+c.id))poner('cat',{type:ty,k:String(c.id),n:String(c.n||'Categoría'),oculta:!!c.archived},'cat-'+ty+'-'+c.id)}
    for(const t of d.tx)if(+t.amount>0&&/^\d{4}-\d\d-\d\d$/.test(t.date))nuevo('mov',{type:t.type==='ingreso'?'ingreso':'gasto',amount:+t.amount,cat:String(t.cat||'otros'),note:String(t.note||''),date:t.date,created:+t.created||0,area:'dinero',fotos:[]},'flujo-'+t.id);
    return n+' movimientos';
  }
  if(d?.app==='mikelife'&&Array.isArray(d.registros)){for(const r of d.registros){const a=D.m.get(r.id);if(r.id&&r.tipo&&r.datos&&(!a||a.editado<r.editado)){escribir({id:String(r.id),tipo:String(r.tipo),datos:r.datos,borrado:!!r.borrado,editado:+r.editado||1,sucio:1});n++}}return n+' registros'}
  if(Array.isArray(d?.projects)){for(const p of d.projects)if(p?.id)nuevo('proyecto',{n:String(p.name||'Sin nombre'),status:{activo:'activo',pausa:'espera',hecho:'hecho'}[p.status]||'activo',due:/^\d{4}-\d\d-\d\d$/.test(p.due||'')?p.due:'',notes:String(p.notes||''),created:+p.created||0,tasks:(p.tasks||[]).map(t=>({id:String(t.id),t:String(t.t||''),done:!!t.done}))},'mp-'+p.id);return n+' proyectos'}
  return null;
}
function bajar(nombre,txt,tipo='application/json'){
  const f=new File([txt],nombre,{type:tipo});
  const liga=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nombre;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)};
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')liga()});else liga();
}
function ics(){
  const q=s=>String(s).replace(/([\\;,])/g,'\\$1').replace(/\r?\n/g,'\\n'),z=s=>s.replace(/[-:]/g,''),ya=new Date().toISOString().replace(/[-:]|\.\d+/g,''),o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//mikelife//ES','CALSCALE:GREGORIAN'];
  const ev=(id,f,h,n,min)=>o.push('BEGIN:VEVENT','UID:'+id+'@mikelife','DTSTAMP:'+ya,'DTSTART:'+z(f)+'T'+z(h)+'00','DURATION:PT15M','SUMMARY:'+q(n),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+q(n),'TRIGGER:'+min,'END:VALARM','END:VEVENT');
  for(let i=0;i<30;i++){const f=mas(hoy(),i);ev('diario-'+f,f,diaHora(f),'¿Cómo estuvo tu día?','PT0M')}
  for(const p of enRango(hoy(),mas(hoy(),60)))ev(p.ref.replace(/\W/g,'-')+'-'+p.date,p.date,'09:00',(p.entrega||p.n)+(p.amount?' '+peso(p.amount):''),'-P1D');
  o.push('END:VCALENDAR');bajar('mi-vida.ics',o.join('\r\n'),'text/calendar');
}

/* ---------- Audio ---------- */
let son=null;
async function oir(b){
  const f=b.dataset.f;if(son&&son.f===f&&!son.a.paused){son.a.pause();return}
  if(son)son.a.pause();const u=await urlArchivo(f);if(!u)return toast('Ese audio aún no está en este teléfono. Conéctate e intenta otra vez.');
  const a=new Audio(u);son={f,a};a.onplay=()=>b.innerHTML=ic('pausa',W,22);a.onpause=a.onended=()=>b.innerHTML=ic('play',W,22);a.play().catch(()=>toast('No se pudo reproducir'));
}
async function grabar(f){
  if(!navigator.mediaDevices||!window.MediaRecorder)return toast('Este navegador no permite grabar');
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return toast('Da permiso al micrófono para grabar')}
  const ty=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t)),r=new MediaRecorder(st,{...(ty?{mimeType:ty}:{}),audioBitsPerSecond:48000}),pz=[],t0=Date.now();let si=true,hecho=false;
  r.ondataavailable=e=>{if(e.data.size)pz.push(e.data)};
  r.onstop=async()=>{if(hecho)return;hecho=true;clearInterval(iv);st.getTracks().forEach(t=>t.stop());delete dlg.dataset.fijo;const s=(Date.now()-t0)/1000;
    if(si&&pz.length){const id=await guardarArchivo(new Blob(pz,{type:(r.mimeType||ty||'audio/mp4').split(';')[0]})),d=uno('diario-'+f)||{};poner('diario',{...d,date:f,audios:[...(d.audios||[]),{f:id,s,t:''}]},'diario-'+f);toast('Audio guardado')}
    if(dlg.open)dlg.close();if(si)ir('dia/'+f);else pinta()};
  hoja(`<div class="top"><span class="tt">Grabando</span><span class="rec"></span></div><div class="num" id="crono" style="text-align:center;padding:14px 0">0:00</div><div class="two"><button class="btn" data-no>Descartar</button><button class="btn p" data-si>Terminar</button></div>`);
  dlg.dataset.fijo=1;const iv=setInterval(()=>{const c=$('#crono');if(c)c.textContent=dur(Math.floor((Date.now()-t0)/1000));if(Date.now()-t0>18e5)r.stop()},500);
  $('[data-no]',dlg).onclick=()=>{si=false;r.stop()};$('[data-si]',dlg).onclick=()=>r.stop();dlg.oncancel=e=>{if(dlg.dataset.fijo)e.preventDefault()};
  r.start(1000);
}

/* ---------- Navegación y acciones ---------- */
function ir(h){if(location.hash==='#'+h)pinta();else location.hash=h}
let ultima='';
function pinta(){
  const[r,a]=(decodeURIComponent(location.hash.slice(1))||'orbita').split(/\/(.*)/s),k=V[r]?r:'orbita',x=k+'/'+(a||''),y=scrollY,nueva=x!==ultima;
  if(nueva&&son){son.a.pause();son=null}
  $('#v').innerHTML=V[k](a);imgs($('#v'));scrollTo(0,nueva?0:y);ultima=x;
  const tab={orbita:'orbita',prioridad:'orbita',marea:'marea',ticket:'ticket',diario:'diario',dia:'diario',recordatorios:'diario'}[k]||'mes';
  document.body.dataset.p=k;$('meta[name=theme-color]').content={orbita:'#0F3B2E',marea:'#E6DEFF',ticket:'#121014'}[k]||'#EFEAFB';
  if(nueva){const v=$('#v');v.classList.remove('ent');void v.offsetWidth;v.classList.add('ent')}
  $('#nav').innerHTML=[['orbita','Órbita'],['marea','Marea'],['ticket','Ticket'],['mes','Mes'],['diario','Diario']].map(([h,l])=>`<a href="#${h}" class="${tab===h?'on':''} ${h==='ticket'?'gr':''}" ${tab===h?'aria-current="page"':''}>${ic(h,'currentColor',h==='ticket'?28:24)}<span>${l}</span></a>`).join('');
  if(H[k])H[k](a);
}
addEventListener('hashchange',()=>{if(dlg.open&&!dlg.dataset.fijo)dlg.close();pinta()});
const diarioC=(f,c)=>poner('diario',{...(uno('diario-'+f)||{}),...c,date:f},'diario-'+f);
const G={
  mesM:d=>{vm=moverM(vm,+d.n);vsel='';pinta()},diarioM:d=>{dm=moverM(dm,+d.n);pinta()},gastosM:d=>{gf=Math.min(0,gf+ +d.n);pinta()},
  filtro:d=>{vf=d.k;pinta();$('.chip.on')?.scrollIntoView({inline:'center',block:'nearest'})},dia:d=>{vsel=vsel===d.d?'':d.d;pinta()},
  tipoDia:d=>{poner('dia',{...(uno('dia-'+d.d)||{}),date:d.d,tipo:d.k,hora:''},'dia-'+d.d);pinta()},
  nuevoEn:d=>fPend(null,{date:d.d,area:vf==='todo'?'planes':vf}),
  pend:d=>fPend(null,{area:d.area||'planes',...(d.tipo?{tipo:d.tipo}:{}),...(d.n?{n:d.n}:{}),...(d.rep?{repeat:d.rep}:{})}),
  deuda:()=>fPend(null,{tipo:'deuda',area:'dinero',repeat:'mensual',date:hoy()}),
  sub:d=>d.n==='Otra'?fPend(null,{tipo:'sub',area:'dinero',repeat:'mensual',date:hoy()}):(poner('pend',{n:d.n,tipo:'sub',area:'dinero',date:'',repeat:'',done:false,fotos:[]}),toast('Agregada. Tócala para poner monto y fecha'),pinta()),
  abrir:d=>abrirRef(d.r),hecho:d=>hecho(d.r),luego:d=>luego(d.r),reabrir:d=>{cambiar(d.k,{done:false});toast('Volvió a pendientes');pinta()},
  gasto:d=>fMov('gasto',null,d.c?{cat:d.c}:{}),ingreso:()=>fMov('ingreso'),mov:d=>fMov('',d.k),cuenta:d=>fCuenta(d.k,d.t?{tipo:d.t}:{}),
  catorcena:fPago,area:d=>fArea(d.k),proy:d=>fProy(d.k),pf:d=>{pf=d.k;pinta()},
  cat:d=>{const c=cat(d.t,d.k);formulario({t:'Categoría',v:c,campos:[['n','Nombre','txt'],['oculta','Ocultarla al registrar','chk']],guardar:o=>{if(!o.n)return 'Ponle un nombre';poner('cat',{...c,...o,type:d.t,k:d.k},'cat-'+d.t+'-'+d.k)}})},
  km:()=>formulario({t:'Kilometraje',v:aj(),campos:[['km','Kilómetros que marca tu carro','n']],guardar:o=>{if(!o.km)return 'Escribe los kilómetros';poner('km',{date:hoy(),km:o.km});cambiarAj(o)}}),
  tk:d=>{const p=uno(d.k);cambiar(d.k,{tasks:p.tasks.map((t,i)=>i===+d.i?{...t,done:!t.done}:t)});pinta()},
  tkE:d=>{const p=uno(d.k);formulario({t:'Tarea',v:{t:p.tasks[d.i].t},campos:[['t','Tarea','largo']],guardar:o=>{if(!o.t)return 'Escribe la tarea';cambiar(d.k,{tasks:uno(d.k).tasks.map((t,i)=>i===+d.i?{...t,t:o.t}:t)})},borrar:()=>cambiar(d.k,{tasks:uno(d.k).tasks.filter((_,i)=>i!==+d.i)})})},
  animo:d=>{const a=uno('diario-'+d.d);diarioC(d.d,{mood:a?.mood===+d.l?null:+d.l});pinta()},
  grabar:d=>grabar(d.d),oir:(d,b)=>oir(b),
  quitaAudio:d=>{const a=uno('diario-'+d.d),v=a.audios;hoja(`<span class="tt">¿Borrar este audio?</span><p class="s">También se borra su texto.</p><div class="two"><button class="btn" data-no>Cancelar</button><button class="btn d" data-si>Borrar</button></div>`);$('[data-no]',dlg).onclick=()=>dlg.close();$('[data-si]',dlg).onclick=()=>{diarioC(d.d,{audios:v.filter((_,i)=>i!==+d.i)});dlg.close();pinta()}},
  verFoto:d=>{hoja(`<img data-f="${d.f}" alt="Foto" style="width:100%;border-radius:14px"><div class="two"><button class="btn" data-no>Cerrar</button><button class="btn d" data-si>Quitar foto</button></div>`);$('[data-no]',dlg).onclick=()=>dlg.close();$('[data-si]',dlg).onclick=()=>{const a=uno('diario-'+d.d);diarioC(d.d,{[d.k]:a[d.k].filter((_,i)=>i!==+d.i)});dlg.close();pinta()}},
  comp:d=>{const c=uno(d.k);formulario({t:'Comprobante',v:c,extra:`<button class="btn" data-g>Guardarlo como gasto</button>`,campos:[['n','¿De qué es?','txt',{ph:'Ej. Pago de la luz'}],['date','Fecha','date'],['fotos','Imagen','fotos']],guardar:o=>{if(!o.date)return 'Elige la fecha';cambiar(d.k,o)},borrar:()=>quitar(d.k)});$('[data-g]',dlg).onclick=()=>fMov('gasto',null,{note:c.n,date:c.date,fotos:c.fotos,comp:d.k})},
  ics,sync:()=>sync(),salir:async()=>{await sync();await sb.auth.signOut({scope:'local'});toast('Sesión cerrada. Tus datos siguen en este teléfono');pinta()},
  traer:d=>{const r=importar(lee(d.k));toast(r?'Pasé '+r:'No pude leer esos datos');pinta()},
  respaldo:()=>bajar('mi-vida-'+hoy()+'.json',JSON.stringify({app:'mikelife',v:1,registros:[...D.m.values()].map(({sucio,...r})=>r)})),
  otras:()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/auth|token|^sb-|key|secret|mikelife/i.test(k))continue;o[k]=localStorage.getItem(k)}if(!Object.keys(o).length)return toast('No encontré datos de otras apps en este navegador');bajar('mis-otras-apps-'+hoy()+'.json',JSON.stringify(o))},
  mas:()=>{hoja(`<span class="tt">Anotar algo</span><div class="menu">${[['gasto','dinero','Gasto'],['ingreso','entra','Ingreso'],['pend','prioridad','Pendiente o pago'],['proy','proyectos','Proyecto'],['grabar','mic','Audio del día'],['irDiario','diario','Diario'],['irComp','recibo','Comprobante'],['cuenta','dinero','Tarjeta']].map(([a,i,l])=>`<button data-a="${a}" data-d="${hoy()}">${ic(i,A)}${l}</button>`).join('')}</div>`)},
  irDiario:()=>{dlg.close();ir('diario')},irComp:()=>{dlg.close();ir('comprobantes')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&G[b.dataset.a])G[b.dataset.a](b.dataset,b)});
let tE;const tras=f=>{clearTimeout(tE);tras.f=f;tE=setTimeout(()=>{tras.f=null;f()},400)};
const ya=()=>{if(tras.f){clearTimeout(tE);const f=tras.f;tras.f=null;f()}};
addEventListener('pagehide',ya);document.addEventListener('visibilitychange',()=>{if(document.hidden)ya()});document.addEventListener('focusout',ya);
document.addEventListener('input',e=>{
  const t=e.target,d=t.dataset,v=t.value;
  if(d.su)tras(()=>diarioC(d.su,{sueno:num(v)||''}));else if(d.td2)tras(()=>diarioC(d.td2,{text:v}));
  else if(d.ta)tras(()=>{const a=uno('diario-'+d.ta);diarioC(d.ta,{audios:a.audios.map((x,i)=>i===+d.i?{...x,t:v}:x)})});
  else if(d.nota)tras(()=>poner('nota',{text:v},'nota-'+d.nota));else if(d.np)tras(()=>cambiar(d.np,{notes:v}));
});
document.addEventListener('change',async e=>{
  const t=e.target,d=t.dataset;
  if(d.hora&&t.value){cambiarAj({[d.hora]:t.value});pinta()}
  else if(d.td){poner('dia',{date:d.td,tipo:t.value,hora:''},'dia-'+d.td);pinta()}
  else if(d.hd&&t.value)poner('dia',{...(uno('dia-'+d.hd)||{tipo:'turno'}),date:d.hd,hora:t.value},'dia-'+d.hd);
  else if(d.sube){const fs=[...t.files];t.value='';if(!fs.length)return;
    if(d.sube==='resp'){let r=null;try{r=importar(JSON.parse(await fs[0].text()))}catch(x){}toast(r?'Pasé '+r:'No reconozco ese archivo. Mándaselo a Claude y lo adapta');return pinta()}
    const ids=await fotosDe(fs);if(!ids.length)return;
    if(d.sube==='comp'){for(const f of ids)poner('comp',{n:'',date:hoy(),fotos:[f]});toast('Guardado. Tócalo para ponerle nombre');return pinta()}
    const a=uno('diario-'+d.d)||{};diarioC(d.d,{[d.sube]:[...(a[d.sube]||[]),...ids]});toast(ids.length===1?'Foto guardada':'Fotos guardadas');pinta()}
});
document.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target;
  if(f.dataset.nt){const i=$('input',f),v=i.value.trim();if(!v)return;const id=f.dataset.nt;cambiar(id,{tasks:[...uno(id).tasks,{id:uid(),t:v,done:false}]});pinta();$('[data-nt] input').focus()}
  if(f.id==='cta'){
    const email=$('#em').value.trim(),password=$('#pw').value,crear=e.submitter?.value==='crear',bs=$$('button',f);bs.forEach(b=>b.disabled=true);
    const{data,error}=crear?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});bs.forEach(b=>b.disabled=false);
    if(error){const m=error.message;return toast(/Invalid login/i.test(m)?'Correo o contraseña incorrectos':/not confirmed/i.test(m)?'Primero confirma tu cuenta desde el correo que te llegó':/fetch|network/i.test(m)?'Sin internet':/Database error|dueño/i.test(m)?'Esta app ya tiene una cuenta. Usa Entrar':/already/i.test(m)?'Ese correo ya tiene cuenta. Usa Entrar':/rate/i.test(m)?'Demasiados intentos. Espera una hora':m)}
    if(crear&&!data.session)hoja('<span class="tt">Revisa tu correo</span><p>Abre el enlace de confirmación y regresa aquí para entrar.</p><p class="s">Si la página del enlace marca error, no pasa nada: tu cuenta queda confirmada.</p>');
  }
});
D.alCambiar=()=>{const a=document.activeElement;if(dlg.open||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))return;pinta()};
