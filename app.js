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
let tt;function toast(m){const l=J.lote;if(l)l.dicho=1;avisa(m,l)}
function avisa(m,l){const t=$('#toast');t.textContent=m;if(l){const b=document.createElement('button');b.textContent='Deshacer';b.onclick=()=>{t.classList.remove('on');if(deshacer(l.id)){pinta();avisa('Listo, quedó como antes')}};t.append(b)}t.classList.add('on');t.classList.toggle('con',!!l);clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),l?6500:3000)}
const avisaJ=l=>avisa(`${l.n.v} ${l.n.q.replace(/^[^:]+: /,'')}`,l);

const P={sol:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',luna:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',avion:'<path d="M10.5 21l1.5-1 1.5 1v-2.5L12 17v-4.5l8 3v-2l-8-5V4.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-3V17l-1.5 1.5z" transform="translate(1.5 0)"/>',fuerza:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',corazon:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',libro:'<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',cierre:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M15 3l.6 1.4L17 5l-1.4.6L15 7l-.6-1.4L13 5l1.4-.6z" fill="currentColor"/>',campana:'<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21h4"/>',orbita:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/><circle cx="18.4" cy="5.6" r="1.6" fill="currentColor"/>',tend:'<path d="M2 15c3 0 3-7 6.500-7s3.500 9 7 9 3.500-5 6.500-5"/>',anotar:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',tel:'<path d="M6 4h3l2 5-2 1c1 3 2 4 5 5l1-2 5 2v3c-7 2-16-7-14-14z"/>',gente:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 19c0-4 2-6 5-6s4 1 4 2c0-1 1-2 4-2s5 2 5 6"/>',copia:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',datos:'<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',vuelta:'<path d="M4 10h11a5 5 0 0 1 0 10h-4M4 10l4-4M4 10l4 4"/>',ticket:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',dinero:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',carro:'<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/>',proyectos:'<path d="M3 7h7l2 2h9v10H3z"/>',trabajo:'<rect x="3" y="8" width="18" height="11" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>',amigos:'<circle cx="9" cy="9" r="3"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M16 6a3 3 0 0 1 0 6M18 14c2 1 3 3 3 5"/>',planes:'<path d="M5 21V4h12l-2 4 2 4H5"/>',mas:'<path d="M12 5v14M5 12h14"/>',areas:'<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',mes:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',subs:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 5v4h-4M20 12a8 8 0 0 1-14 5l-2-2M4 19v-4h4"/>',deuda:'<path d="M5 19L19 5"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',diario:'<path d="M6 4h12v16H6zM10 4v16M3 8h3M3 12h3M3 16h3"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',foto:'<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3"/>',reloj:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',llave:'<path d="M14 7a4 4 0 0 1 5-3l-2 3 2 2 3-2a4 4 0 0 1-5 4l-8 9-3-3z"/>',prioridad:'<path d="M12 3l9 17H3zM12 10v4M12 17v.01"/>',recibo:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',play:'<path d="M8 5l11 7-11 7z"/>',pausa:'<path d="M8 5v14M16 5v14"/>',der:'<path d="M9 5l7 7-7 7"/>',izq:'<path d="M15 5l-7 7 7 7"/>',ok:'<path d="M5 12l5 5 9-10"/>',ajustes:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',entra:'<path d="M12 4v13M6 11l6 6 6-6M4 21h16"/>',estrella:'<path d="M12 4l2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8z"/>'};
const ic=(n,c='currentColor',s=24)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n]||P.planes}</svg>`;
const A='#5B2FA6',W='#FFFFFF';

/* ---------- Catálogos ---------- */
const AREAS0=[['dinero','Dinero','#5B2FA6'],['carro','Auto','#E0653A'],['proyectos','Proyectos','#1E7A57'],['trabajo','Trabajo','#3E6FC4'],['amigos','Amigos','#C79200'],['planes','Planes a futuro','#B0408A']];
const COL=['#4C7D1E','#B4541A','#0E7FA8','#7A6A1F','#9B3FA6'];
function areas(conOcultas){
  const ed=new Map(todos('area').map(a=>[a.id,a])),o=AREAS0.map(([k,n,c])=>({k,c,n,fija:1,...(ed.get('area-'+k)||{})}));
  let i=0;for(const a of ed.values())if(!AREAS0.some(x=>'area-'+x[0]===a.id))o.push({...a,k:a.id,c:COL[i++%COL.length]});
  return conOcultas?o:o.filter(a=>!a.oculta);
}
const area=k=>areas(1).find(a=>a.k===k)||{k,n:'Sin área',c:'#5E5273'};
const CATS0={gasto:[['comida','Comida'],['super','Súper'],['gasolina','Gasolina','carro'],['taller','Carro','carro'],['transporte','Transporte'],['casa','Casa'],['servicios','Servicios'],['salud','Salud'],['ropa','Ropa'],['ocio','Salidas'],['subs','Suscripciones'],['deudas','Deudas'],['pago-tarjeta','Pago de tarjeta'],['ahorro','Ahorro'],['otros','Otros']],ingreso:[['sueldo','Sueldo'],['comisiones','Comisiones'],['freelance','Extra'],['regalo','Regalo'],['otros_in','Otros']]};
function cats(t,conOcultas){
  const ed=new Map(todos('cat').filter(c=>c.type===t).map(c=>[c.k,c])),o=CATS0[t].map(([k,n,ar])=>({k,n,ar,...(ed.get(k)||{})}));
  for(const c of ed.values())if(!o.some(x=>x.k===c.k))o.push(c);
  return conOcultas?o:o.filter(c=>!c.oculta);
}
const cat=(t,k)=>cats(t,1).find(c=>c.k===k)||{n:'Sin categoría'};
const enA=(p,k)=>(p.areas||[p.area]).includes(k);
const areasDe=p=>p.areas?.length?p.areas:[p.area||'planes',...(p.amount&&(p.area||'')!=='dinero'?['dinero']:[])];
const REP={'':'No se repite',semanal:'Cada semana',catorcenal:'Cada catorcena',mensual:'Cada mes',bimestral:'Cada 2 meses',semestral:'Cada 6 meses',anual:'Cada año'};
const TIPO={tarea:'Tarea',eval:'Evaluación o entrega',pago:'Pago',sub:'Suscripción',gasto:'Gasto necesario',abono:'Abono a deudas',servicio:'Servicio del carro',papel:'Papeles del carro',evento:'Evento',cobro:'Por cobrar',ahorro:'Ahorro'};
const TIC={pago:'dinero',sub:'subs',deuda:'deuda',gasto:'dinero',abono:'deuda',servicio:'llave',papel:'recibo',evento:'mes',cobro:'entra',ahorro:'estrella'};
const MOOD={5:['Increíble','#0B6E5B',W,'M7 13h10a5 5 0 0 1-10 0z'],4:['Bueno','#A9DFD2','#25123F','M8 14c2 2.5 6 2.5 8 0'],3:['Normal','#D9CFF0','#25123F','M8 15h8'],2:['Malo','#FFCB73','#25123F','M8 16c2-2.5 6-2.5 8 0'],1:['Horrible','#B3261E',W,'M7 17a5 5 0 0 1 10 0z']};
/* ---------- Clasificaciones con prioridad (1 la más alta) ---------- */
const CLS0=[{k:'salud',n:'Salud y energía',c:'#1E9E6E',ej:'Ejercicio, sueño, alimentación, médicos, descanso mental'},
 {k:'trabajo',n:'Trabajo y desarrollo',c:'#3E6FC4',ej:'Trabajo, proyectos, aprendizaje profesional, gestión de dinero'},
 {k:'relaciones',n:'Relaciones y entorno',c:'#D2489B',ej:'Familia, amigos, networking, mantenimiento del hogar y tus cosas'},
 {k:'ocio',n:'Crecimiento y ocio',c:'#D99A00',ej:'Hobbies, proyectos personales sin fines de lucro, tiempo libre sin culpa'},
 {k:'logistica',n:'Logística',c:'#7C7A93',ej:'Tareas de 15 min o menos: responder mensajes, organizar la semana'}];
const clsOrden=()=>{const o=aj().prioCls||[];return [...CLS0].sort((a,b)=>(o.indexOf(a.k)+1||CLS0.indexOf(a)+1)-(o.indexOf(b.k)+1||CLS0.indexOf(b)+1))};
const clsDe=k=>CLS0.find(x=>x.k===k)||CLS0[3],prio=k=>clsOrden().findIndex(x=>x.k===k)+1||5;
const clsOps=()=>clsOrden().map((x,i)=>[x.k,`${i+1}. ${x.n}`]);
const CLSA={dinero:'trabajo',auto:'relaciones',gente:'relaciones',salud:'salud',proyectos:'trabajo',planes:'ocio',casa:'relaciones',trabajo:'trabajo'};
const clsP=p=>p?.cls||({dinero:'trabajo',inversion:'trabajo',crecer:'trabajo'}[p?.clase]||'ocio');
const clsI=x=>x.cls||(x.pid&&uno(x.pid)?clsP(uno(x.pid)):CLSA[x.area]||CLSA[(x.areas||[])[0]]||'logistica');
const COLS=['#8E6BEF','#1E9E6E','#3E6FC4','#E0653A','#D99A00','#D2489B','#2BB3C0','#7C7A93'];
const colI=x=>x.color||clsDe(clsI(x)).c;
const prioClsF=()=>{const dib=()=>{hoja(`<span class="tt">Prioridad de tus clasificaciones</span><p class="s">1 es lo más importante. No es urgencia, solo qué va primero.</p><div class="cfl">${clsOrden().map((x,i,a)=>`<div class="pcl" style="--c:${x.c}"><b>${i+1}</b><span><b>${x.n}</b><small>${x.ej}</small></span><button class="ib" data-pu="${i}" aria-label="Subir ${x.n}" ${i?'':'disabled'}>↑</button><button class="ib" data-pd="${i}" aria-label="Bajar ${x.n}" ${i<a.length-1?'':'disabled'}>↓</button></div>`).join('')}</div>`);
  const mv=(i,j)=>{const o=clsOrden().map(x=>x.k);[o[i],o[j]]=[o[j],o[i]];J.no=1;cambiarAj({prioCls:o});J.no=0;pinta();dib()};
  $$('[data-pu]',dlg).forEach(b=>b.onclick=()=>mv(+b.dataset.pu,+b.dataset.pu-1));$$('[data-pd]',dlg).forEach(b=>b.onclick=()=>mv(+b.dataset.pd,+b.dataset.pd+1))};dib()};
/* Escala con fueguitos: lo peor en naranja, lo mejor en azul intenso con aura azul eléctrica */
const FUEGO={1:['#FF3D00','#FF7A1A','#FFC14D'],2:['#FF7A1A','#FFA235','#FFE08A'],3:['#B07BE8','#D7A9F5','#FFE7F6'],4:['#3D8BFF','#7FC2FF','#E3F4FF'],5:['#0A2BFF','#2F6BFF','#B9F6FF']};let fId=0;
const cara=(l,s)=>{const[n]=MOOD[l],[a,b,c]=FUEGO[l],k='fg'+(++fId);return `<svg class="fx f${l}" role="img" aria-label="${n}" width="${s}" height="${s}" viewBox="0 0 24 24"><defs><radialGradient id="${k}" cx="50%" cy="72%" r="60%"><stop offset="0" stop-color="${c}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient></defs>${l>=4?`<circle class="au" cx="12" cy="14" r="10.5" fill="${l===5?'#7DF9FF':'#9FD4FF'}"/>`:''}<g class="fl"><path d="M12 1.6c1.5 3.6 5.6 5.7 5.6 11.1A5.6 5.6 0 0 1 12 22.4a5.6 5.6 0 0 1-5.6-5.6c0-2.9 1.5-4.6 2.8-5.9.2 1.9 1 3 2.1 3.5 0-3.8-1-6.6.7-12.8z" fill="url(#${k})"/><path class="co" d="M12 12.6c1 2 2.9 3.1 2.9 5.4A2.9 2.9 0 0 1 12 20.9 2.9 2.9 0 0 1 9.1 18c0-1.8 1.8-3 2.9-5.4z" fill="${l===5?'#FFFFFF':c}" opacity=".9"/></g>${l===5?'<g class="ch" fill="#7DF9FF"><circle cx="4" cy="8" r=".9"/><circle cx="20.5" cy="6" r=".7"/><circle cx="19" cy="17" r=".8"/></g>':''}</svg>`};
const aj=()=>({turno:'22:30',descanso:'20:00',viaje:'21:00',...(uno('ajustes')||{})});
const diaTipo=f=>uno('dia-'+f)?.tipo||'turno',diaHora=f=>uno('dia-'+f)?.hora||aj()[diaTipo(f)];
const DT={turno:'Turno',descanso:'Descanso',viaje:'Viaje'};

/* ---------- Actividades de varios días: "Revisar X proyecto · día 1/3" ---------- */
const RXD=/\s*(?:,\s*)?\b(?:por|durante)\s+(\d+|dos|tres|cuatro|cinco|seis|siete)\s+d[ií]as?\b/i,NUMS={dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7};
const multiD=t=>{const m=(t.t||t.n||'').match(RXD),n=+t.dias||(m?(+m[1]||NUMS[m[1].toLowerCase()]):0);return n>1?{n,k:Math.min(n,+t.diaK||1),base:(t.t||t.n||'').replace(RXD,'').trim()}:null};
const nomMD=(t,p)=>{const m=multiD(t);return m?`${m.base}${p?' · '+p.n:''} · día ${m.k}/${m.n}`:t.t};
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
const montoC=(c,f)=>c.planP&&(c.planP.f===f||!c.diaPago)?+c.planP.m:c.pago?Math.min(+c.pago,+c.saldo):'';
function pendientes(){
  const t0=hoy(),o=todos('pend').filter(p=>!p.done&&!(p.tipo==='gasto'&&!p.date)).map(p=>({...p,ref:p.id,areas:areasDe(p)}));
  for(const c of todos('cuenta'))if(c.tipo==='credito'&&c.saldo>0&&(c.diaPago||c.planP?.m)){const f=c.diaPago?diaPago(c):c.planP.f<t0?t0:c.planP.f,m=montoC(c,f);if(m===0)continue;
    o.push({ref:'card:'+c.id,n:'Pagar '+c.n,area:'dinero',areas:['dinero'],tipo:'pago',date:f,amount:m,am2:c.pago?Math.min(+c.pago,+c.saldo):'',repeat:c.diaPago?'mensual':'',dia:+c.diaPago||0,imp:true,snooze:c.snooze,pos:c.pos})}
  for(const p of todos('proyecto'))if(p.status==='activo'){const ts=(p.tasks||[]).filter(t=>!t.done);
    for(const t of ts)if(t.date&&dif(t0,t.date)<=14)o.push({ref:'tar:'+p.id+':'+t.id,n:nomMD(t,p),sub:p.n,area:'proyectos',areas:['proyectos'],tipo:'paso',date:t.date<t0?t0:t.date,atr:t.date<t0,min:t.min,quien:t.quien,hora:t.date===t0?t.hora:''});
    if(p.due)o.push({ref:'proy:'+p.id,n:ts[0]?ts[0].t:p.n,sub:p.n,area:'proyectos',areas:['proyectos'],tipo:'entrega',date:p.due,imp:p.imp,entrega:'Entrega: '+p.n,snooze:p.snooze,pos:p.pos})}
  if(typeof socialP==='function')o.push(...socialP());
  const km=+aj().km||0;
  for(const p of o){const fk=fechaKm(p);if(fk&&(!p.date||fk<p.date)){p.est=1;p.date=fk}p.kmf=p.km&&km?p.km-km:null;const d=p.date?dif(hoy(),p.date):9999;
    p.d=d;p.nivel=d<=1||(p.imp&&d<=3)||(p.kmf!==null&&p.kmf<=0)?0:d<=7||(p.kmf!==null&&p.kmf<=500)?1:p.date?2:p.imp?1:3}
  return o.sort((a,b)=>a.nivel-b.nivel||a.d-b.d||(b.imp?1:0)-(a.imp?1:0)||String(a.n).localeCompare(b.n));
}
let vfC='';
const clsE=e=>{const m=String(e.ref||'').match(/^tar:([^:]+):(.+)$/);if(m){const p=uno(m[1]),t=p?.tasks?.find(x=>x.id===m[2]);return t?.cls||clsP(p)}const r=String(e.ref||'').match(/^pend:(.+)$/),o=r&&uno(r[1]);return o?clsI(o):clsI(e)};
/* hitos del calendario: entregas, metas y evaluaciones (no las actividades de cada día) */
function hitos(a,b){const o=[],en=d=>d&&d>=a&&d<=b,RX=/examen|evaluaci|presentaci|entrega|revisi[oó]n final/i;
  for(const p of todos('proyecto')){if(p.status==='hecho')continue;const c=clsDe(clsP(p)).c;if(en(p.due))o.push({date:p.due,k:'ent',n:'Entrega: '+p.n,c});
    const g={};for(const t of p.tasks||[])(g[t.etapa||'Pasos']=g[t.etapa||'Pasos']||[]).push(t);
    for(const[m,ts]of Object.entries(g)){if(ts.every(t=>t.done))continue;const fs=ts.map(t=>t.date).filter(Boolean).sort();const f=fs.at(-1);if(fs.length&&en(f))o.push({date:f,k:'meta',n:'Meta: '+m+' ('+p.n+')',c})}
    for(const t of p.tasks||[])if(!t.done&&en(t.date)&&RX.test(t.t))o.push({date:t.date,k:'eva',n:t.t,c})}
  for(const x of todos('pend'))if(!x.done&&en(x.date)&&(x.tipo==='eval'||RX.test(x.n)))o.push({date:x.date,k:'eva',n:x.n,c:colI(x)});
  return o}
const pidDe=e=>{const m=String(e.ref||'').match(/^(?:tar|proy):([^:]+)/);return m?m[1]:e.pid||''};
function enRango(a,b){ // apariciones en el calendario, incluidas las repeticiones
  const o=[];
  for(const p of pendientes()){if(!p.date)continue;let f=p.date,n=0,max=p.tipo==='deuda'&&p.quedan?+p.quedan:400;
    while(f&&f<=b&&n<max){if(f>=a)o.push({...p,date:f,prim:f===p.date,...(f!==p.date&&p.am2!==undefined?{amount:p.am2}:{})});f=p.repeat?sigue(f,p.repeat,p.dia):'';n++}}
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
  if(m.sinSaldo)return;
  const toca=(id,v)=>{const c=uno(id);if(c&&c.saldo!==undefined&&c.saldo!=='')cambiar(id,{saldo:Math.round((+c.saldo+v)*100)/100})};
  if(m.cuenta){const c=uno(m.cuenta);if(c)toca(m.cuenta,s*(m.type==='ingreso'?1:-1)*(c.tipo==='credito'?-1:1)*m.amount)}
  if(m.paga)toca(m.paga,-s*m.amount);
}
function guardarMov(d,id){const v=id&&uno(id);if(v)efecto(v,-1);const x=poner('mov',d,id||uid());efecto(d,1);if(+d.km>(+aj().km||0))cambiarAj({km:+d.km});return x}

/* ---------- Hojas y formularios ---------- */
const dlg=$('#sheet');let cerrar=null;
/* las hojas salen del botón que las abrió */
let oriR=null,oriT=0;document.addEventListener('pointerdown',e=>{const b=e.target.closest('button,a,[data-a],label');if(b&&!b.closest('dialog')){oriR=b.getBoundingClientRect();oriT=Date.now()}},true);
function hoja(html,alCerrar){dlg.oninput=dlg.onchange=null;const ya=dlg.open;
  if(dlg.open)dlg.close();cerrar=alCerrar||null;dlg.innerHTML=`<div class="sh">${html}</div>`;dlg.showModal();dlg.scrollTop=0;imgs(dlg);
  if(!ya&&oriR&&Date.now()-oriT<1500&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const r=dlg.getBoundingClientRect(),dx=oriR.left+oriR.width/2-(r.left+r.width/2),dy=oriR.top+oriR.height/2-(r.top+r.height/2);dlg.animate([{transform:`translate(${dx}px,${dy}px) scale(.1)`,opacity:0},{opacity:1,offset:.45},{transform:'none',opacity:1}],{duration:340,easing:'cubic-bezier(.2,.9,.25,1.06)'});oriR=null}
}
dlg.addEventListener('close',()=>{const f=cerrar;cerrar=null;if(f)f()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&!dlg.dataset.fijo)dlg.close()});
const optC=(tipo)=>[['','Sin cuenta'],...todos('cuenta').filter(c=>(!tipo||c.tipo!==tipo)&&(c.tipo!=='credito'||!c.clase||c.clase==='tarjeta'||c.clase==='tienda')).map(c=>[c.id,c.n])];
function formulario({t,campos,v={},guardar,borrar,boton='Guardar',extra='',det}){
  const fot=[...(v.fotos||[])],mul={},par=(v.datos||[]).map(x=>[...x]);
  const campo=([k,l,ty,o={}])=>{
    const val=v[k]??o.def??'',id='f-'+k,h=o.si?` data-si="${k}"`:'';
    if(ty==='chk')return `<div class="f ck2"${h}><input type="checkbox" id="${id}" ${val?'checked':''}><label for="${id}">${l}</label></div>`;
    if(ty==='fotos')return `<div class="f"${h}><span class="lb">${l}</span><div class="fotos" id="f-fotos"></div></div>`;
    if(ty==='multi'){mul[k]=[].concat(v[k]??o.def??[]).filter(x=>x!==undefined&&x!=='');return `<div class="f"${h}><span class="lb">${l}</span><div class="ch3 cl">${o.op.map(([a,b])=>`<button type="button" data-mu="${k}" data-v="${esc(a)}" class="${mul[k].includes(a)?'on':''}" aria-pressed="${mul[k].includes(a)}">${esc(b)}</button>`).join('')}</div>${o.nota?`<span class="xs">${o.nota}</span>`:''}</div>`}
    if(ty==='pares')return `<div class="f"${h}><span class="lb">${l}</span><div class="stack" id="f-pares"></div></div>`;
    let c;
    if(ty==='sel')c=`<select id="${id}">${o.op.map(([a,b])=>`<option value="${esc(a)}" ${String(a)===String(val)?'selected':''}>${esc(b)}</option>`).join('')}</select>`;
    else if(ty==='largo')c=`<textarea id="${id}" rows="3" placeholder="${esc(o.ph||'')}">${esc(val)}</textarea>`;
    else c=`<input id="${id}" type="${{date:'date',time:'time'}[ty]||'text'}" ${ty==='din'||ty==='n'?'inputmode="decimal"':''} value="${esc(val)}" placeholder="${esc(o.ph||'')}" autocomplete="off">`;
    return `<div class="f ${ty==='largo'?'lar':''} ${k==='amount'?'hero':''}"${h}><label for="${id}">${l}</label>${k==='amount'?`<span class="dl">$${c}</span>`:c}${o.nota?`<span class="xs">${o.nota}</span>`:''}</div>`;
  };
  const pl=campos.flatMap(c=>Array.isArray(c[0])?c:c==='mas'?[]:[c]),iM=campos.indexOf('mas'),lin=cs=>cs.flatMap(c=>Array.isArray(c[0])?c:[c]).filter(c=>c[0]!=='amount').map(campo).join(''),am=pl.find(c=>c[0]==='amount');
  const a1=iM<0?campos:campos.slice(0,iM),a2=iM<0?[]:campos.slice(iM+1),ll=a2.flatMap(c=>Array.isArray(c[0])?c:[c]).some(([k])=>{const x=v[k];return Array.isArray(x)?x.length:x});
  const ed=`${extra}${am?campo(am):''}<div class="fm">${lin(a1)}</div>${a2.length?`<details class="mm" ${ll?'open':''}><summary>Más opciones</summary><div class="fm">${lin(a2)}</div></details>`:''}${borrar?'<button class="btn d" data-del>Borrar</button>':''}`;
  hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">${t}</span><button class="gu" data-ok>${boton}</button></div>${det?`${det.primero?tabsD(det.nom,'Editar'):tabsD('Editar',det.nom)}<div class="des" data-ed="${det.primero?1:0}">${det.primero?`<div class="pag">${det.html}</div><div class="pag">${ed}</div>`:`<div class="pag">${ed}</div><div class="pag">${det.html}</div>`}</div>`:ed}`);desliza(dlg);const fa_=$('#f-amount',dlg);if(fa_){const w=()=>fa_.style.width=Math.min(9,Math.max(1,(fa_.value||'0').length)*.64+.25)+'em';w();fa_.addEventListener('input',w)}
  const lee=()=>{const o={};for(const[k,,ty]of pl){if(ty==='fotos'){o.fotos=fot;continue}if(ty==='multi'){o[k]=mul[k];continue}if(ty==='pares'){o[k]=par.filter(x=>x[0].trim()||x[1].trim());continue}const e=$('#f-'+k);o[k]=ty==='chk'?e.checked:ty==='din'||ty==='n'?(e.value.trim()===''?'':num(e.value)):e.value.trim()}return o};
  const ver=()=>{const o=lee();for(const[k,,,op={}]of pl)if(op.si){const e=$(`[data-si="${k}"]`,dlg);e.hidden=!op.si(o)}};
  const pf=()=>{const e=$('#f-fotos');if(!e)return;e.innerHTML=fot.map((f,i)=>`<div class="foto"><img data-f="${f}" alt="Foto"><button class="x" data-qf="${i}" aria-label="Quitar foto"><span>×</span></button></div>`).join('')+`<label class="foto" style="cursor:pointer;border:1.5px dashed #8D7FA8;background:none">${ic('foto','#5E5273')}<input type="file" accept="image/*" multiple hidden aria-label="Agregar foto o captura"></label>`;
    imgs(e);$('input',e).onchange=async ev=>{fot.push(...await fotosDe(ev.target.files));pf()};$$('[data-qf]',e).forEach(b=>b.onclick=()=>{fot.splice(+b.dataset.qf,1);pf()})};
  const pp=()=>{const e=$('#f-pares');if(!e)return;e.innerHTML=par.map((x,i)=>`<div class="pair"><input aria-label="Nombre del dato" placeholder="Ej. Póliza" value="${esc(x[0])}" data-p="${i}" data-q="0"><input aria-label="Valor" value="${esc(x[1])}" data-p="${i}" data-q="1"></div>`).join('')+'<button type="button" class="btn dash" data-mas>Agregar un dato mío</button>';$$('[data-p]',e).forEach(i=>i.oninput=()=>par[+i.dataset.p][+i.dataset.q]=i.value);$('[data-mas]',e).onclick=()=>{par.push(['','']);pp();$$('[data-p]',e).at(-2).focus()}};
  $$('[data-mu]',dlg).forEach(b=>b.onclick=()=>{const m=mul[b.dataset.mu],x=b.dataset.v;m.includes(x)?m.splice(m.indexOf(x),1):m.push(x);b.classList.toggle('on');b.setAttribute('aria-pressed',m.includes(x));ver()});
  ver();pf();pp();dlg.oninput=ver;dlg.onchange=ver;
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
  formulario({t:id?(ty==='ingreso'?'Ingreso':'Gasto'):ty==='ingreso'?'Nuevo ingreso':'Nuevo gasto',v,det:id&&ty==='gasto'&&detMov(v),campos:[
    ['amount','Monto','din',{ph:'0'}],['cat','Categoría','sel',{op:[...cats(ty).map(c=>[c.k,c.n]),...(v.cat&&cat(ty,v.cat).oculta?[[v.cat,cat(ty,v.cat).n]]:[]),['+','Nueva categoría…']]}],
    ['nueva','Nombre de la categoría','txt',{si:o=>o.cat==='+'}],
    [['litros','Litros, si los sabes','n',{si:o=>o.cat==='gasolina'}],['km','Km del tablero','n',{si:o=>cat(ty,o.cat).ar==='carro',ph:'Ej. 58760'}]],['note','Nota','txt',{}],[['date','Fecha','date'],['cuenta','Cuenta o tarjeta','sel',{op:optC()}]],
    ['paga','¿Qué tarjeta pagas?','sel',{op:[['','Ninguna'],...todos('cuenta').filter(c=>c.tipo==='credito').map(c=>[c.id,c.n])],si:o=>o.cat==='pago-tarjeta'}],
    'mas',['fotos','Ticket o captura','fotos']],
    guardar:o=>{if(!o.amount)return 'Escribe el monto';if(!o.date)return 'Elige la fecha';
      if(o.cat==='+'){if(!o.nueva)return 'Escribe el nombre de la categoría';o.cat='c'+uid().slice(0,8);poner('cat',{type:ty,k:o.cat,n:o.nueva},'cat-'+ty+'-'+o.cat)}
      delete o.nueva;if(o.cat!=='pago-tarjeta')o.paga='';guardarMov({...v,...o,type:ty,area:cat(ty,o.cat).ar||v.area||'dinero'},id);if(pre.comp)quitar(pre.comp);toast('Guardado')},
    borrar:id&&(()=>{quitaMov(id);toast('Borrado')})});
}
const detMov=v=>{const ig=historia({n:v.note,cats:[v.cat]}),mis=nz(v.note)&&ig.filter(m=>nz(m.note)===nz(v.note)).length>1,nom=mis?v.note:cat('gasto',v.cat).n;return hojaDet(detalle({mv:mis?ig.filter(m=>nz(m.note)===nz(v.note)):historia({cats:[v.cat],prop:1}),arriba:`<div class="gra"><b>${peso(v.amount)}</b><span>${[v.note&&cat('gasto',v.cat).n,corta(v.date),v.hora,uno(v.cuenta)?.n].filter(Boolean).map(esc).join(' · ')}</span></div>${datosMov(v).length?`<p class="ten">${esc(cap(datosMov(v).join('. ')))}.</p>`:''}`,deQue:`Todo lo de ${esc(nom)}`}),1)};
function fPend(id,pre={}){
  const v=id?{...uno(id)}:{tipo:'tarea',area:'planes',date:'',repeat:'',...pre};v.areas=areasDe(v);const hi=id&&(v.hist||[]).length;
  const hh=hi?`<div class="card">${v.hist.map((h,i)=>[h,i]).slice(-4).reverse().map(([h,i])=>`<div class="row"><div><div class="b">${h.amount?'Pagado '+peso(h.amount):'Hecho'}</div><div class="xs">${corta(h.date)}</div></div><button class="btn d" style="min-height:44px;font-size:14px" data-a="quitaHist" data-k="${id}" data-i="${i}">Quitar</button></div>`).join('')}</div>`:'',mvp=id?historia({n:v.n,pend:id}):[];for(const h of v.hist||[])if(id&&h.amount&&!mvp.some(m=>m.date===h.date&&m.amount===h.amount))mvp.push({type:'gasto',amount:h.amount,date:h.date,note:v.n});mvp.sort((a,b)=>b.date.localeCompare(a.date));
  formulario({t:id?esc(v.n):'Nuevo',v,det:id&&(v.amount||hi)&&hojaDet(detalle({mv:mvp,plan:mensual(v),hist:hh,lista:!hi,arriba:v.amount?`<div class="gra"><b>${peso(+v.amount)}</b><span>${[REP[v.repeat||'']!==REP['']&&REP[v.repeat],v.date&&corta(v.date).toLowerCase(),mensual(v)&&peso(Math.round(mensual(v)*12))+' al año'].filter(Boolean).join(' · ')}</span></div>`:''}),1),campos:[
    ['n','¿Qué es?','txt',{ph:'Ej. Seguro del auto'}],['tipo','Tipo','sel',{op:Object.entries(TIPO).filter(([k])=>k!=='deuda'&&k!=='gasto'||k===v.tipo)}],['areas','¿De qué partes de tu vida es?','multi',{op:areas().map(a=>[a.k,a.n]),nota:'Puedes marcar varias'}],['cls','Clasificación','sel',{op:clsOps(),def:clsI(v)}],['color','Color','sel',{op:[['','El de su clasificación'],['#8E6BEF','Morado'],['#1E9E6E','Verde'],['#3E6FC4','Azul'],['#E0653A','Naranja'],['#D99A00','Mostaza'],['#D2489B','Rosa'],['#2BB3C0','Turquesa']],def:v.color||''}],
    [['date','Fecha','date'],['repeat','Se repite','sel',{op:Object.entries(REP)}]],['amount','Monto','din'],
    ['quedan','Pagos que faltan','n',{si:o=>o.tipo==='deuda'}],['km','Kilometraje en que toca','n',{si:o=>o.tipo==='servicio',ph:'Ej. 60000'}],
    ['usos','Veces que la usas al mes','n',{si:o=>o.tipo==='sub',ph:'Ej. 12'}],'mas',['avisa','Avisarme','sel',{op:[['','Como en Avisos'],['30','Desde 30 días antes'],['15','Desde 15 días antes'],['7','Desde 7 días antes'],['3','Desde 3 días antes'],['1','Un día antes']],si:o=>o.date}],['imp','Es importante','chk'],['note','Notas','largo'],['datos','Tus propios datos','pares'],['fotos','Fotos o capturas','fotos']],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';if(!o.areas.length)o.areas=['planes'];if(o.repeat&&!o.date)return 'Para repetirse necesita una fecha';o.area=o.areas.find(a=>a!=='dinero')||'dinero';o.dia=o.date&&o.date!==v.date?aD(o.date).getDate():v.dia||(o.date?aD(o.date).getDate():0);poner('pend',{...v,...o,done:v.done||false},id||uid());toast('Guardado')},
    borrar:id&&(()=>{quitar(id);toast('Borrado')})});
}
function fCuenta(id,pre={}){
  if((id?uno(id)?.tipo:pre.tipo)==='credito')return fDeuda(id,id?{}:{clase:'tarjeta'});
  const v=id?{...uno(id),prin:aj().cta===id}:{tipo:'debito',...pre},cr=o=>o.tipo==='credito';
  formulario({t:id?esc(v.n):'Nueva tarjeta o cuenta',v,det:id&&v.saldo!==''&&v.saldo!==undefined&&hojaDet(detalle({mv:historia({cuenta:id}),cuenta:id,arriba:`<div class="gra"><b>${peso(+v.saldo)}</b><span>hay ahora</span></div>`}),1),extra:'<p class="s">No escribas el número de la tarjeta. Con un nombre basta.</p>',campos:[
    ['n','Nombre','txt',{ph:'Ej. Nómina'}],['tipo','¿Qué es?','sel',{op:[['debito','Débito: es dinero mío'],['efectivo','Efectivo'],['credito','Deuda: esto lo debo']]}],
    ['saldo','¿Cuánto hay? (o cuánto debes, si es deuda)','din',{nota:'Se mueve solo cuando registras gastos con esta cuenta'}],['prin','Es la cuenta que más uso','chk',{si:o=>!cr(o)}]],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';if(/\d{12,}/.test(o.n.replace(/[\s-]/g,'')))return 'No guardes el número completo de la tarjeta';
      const pr=o.prin;if(cr(o)){o.inicial=o.saldo;o.act=hoy()}delete o.prin;delete v.prin;const ci=poner('cuenta',{...v,...o,pagado:v.pagado||mas(hoy(),-1)},id||uid());if(pr&&!cr(o))cambiarAj({cta:ci})},
    borrar:id&&(()=>quitar(id))});
}
let fProy;
function fArea(k){
  const v=k?area(k):{};
  formulario({t:k?'Editar área':'Nueva área',v,campos:[['n','Nombre','txt'],...(k?[['oculta','Ocultar esta área','chk']]:[])],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';poner('area',{n:o.n,oculta:!!o.oculta},k?(v.fija?'area-'+k:k):uid())},
    borrar:k&&!v.fija&&(()=>{quitar(k);location.hash='areas'})});
}
function fPago(){
  const a=aj();formulario({t:'Tu catorcena',v:a,campos:[['pago','¿Qué día te pagaron por última vez?','date'],['sueldo','¿Cuánto te llega normalmente?','din',{nota:'Se usa mientras no registres el ingreso de la catorcena'}],['horasC','¿Cuántas horas trabajas en la catorcena?','n',{ph:'Ej. 144',nota:'Para decirte cuánto trabajo cuesta cada gasto'}]],
    guardar:o=>{if(!o.pago)return 'Elige la fecha';if(o.pago>hoy())return 'Elige un día que ya pasó';cambiarAj(o)}});
}
const cambiarAj=c=>poner('ajustes',{...(uno('ajustes')||{}),...c},'ajustes');

/* Marcar como hecho */
function hecho(ref){
  const[k,id]=ref.includes(':')?ref.split(/:(.*)/s):['pend',ref];
  if(k==='tar'){const[a,b]=id.split(/:(.*)/s);pasoHecho(a,b,true);return pinta()}if(k==='soc'||k==='cum')return socialHecho(k,id);
  if(k==='proy'){const p=uno(id),t=p.tasks.find(x=>!x.done);if(!t){cambiar(id,{status:'hecho'});toast('Proyecto terminado')}else{cambiar(id,{tasks:p.tasks.map(x=>x===t?{...x,done:true,hecho:hoy()}:x)});toast('Tarea hecha')}return pinta()}
  const card=k==='card',p=card?pendientes().find(x=>x.ref===ref):uno(id);if(!p)return;
  const fin=o=>{
    if(o.amount&&p.tipo==='cobro')guardarMov({type:'ingreso',amount:o.amount,cat:'freelance',area:p.area,note:p.n,date:hoy(),hora:ahora(),pend:id,de:p.date||'',cuenta:o.cuenta,fotos:o.fotos||[]});
    else if(o.amount&&(card||o.gasto)){const c=card?'pago-tarjeta':{sub:'subs',deuda:'deudas',ahorro:'ahorro',gasto:p.cat,servicio:'taller',papel:'taller'}[p.tipo]||'servicios';
      guardarMov({type:'gasto',amount:o.amount,cat:c,area:card?'dinero':p.area,note:card?p.n:p.n,date:hoy(),hora:ahora(),fijo:1,cuenta:o.cuenta,paga:card?id:'',pend:card?'':id,de:p.date||'',fotos:o.fotos||[]})}
    if(card){cambiar(id,{pagado:p.date,snooze:'',planP:''});return}
    if(p.tipo==='ahorro'&&o.amount&&aj().meta)cambiarAj({meta:{...aj().meta,tengo:(+aj().meta.tengo||0)+o.amount}});
    const h=[...(p.hist||[]),{date:hoy(),amount:o.amount||0,km:aj().km||''}].slice(-60),q=p.tipo==='deuda'&&p.quedan?p.quedan-1:p.quedan;
    let f=p.repeat?sigue(p.date,p.repeat,p.dia):'';const acaba=!p.repeat||(p.tipo==='deuda'&&p.quedan&&q<1);
    cambiar(id,acaba?{done:true,hist:h,quedan:q,hecho:hoy()}:{date:f,hist:h,quedan:q,snooze:'',km:''});
  };
  if(!p.amount&&!card){fin({});toast(p.repeat?'Listo. El siguiente ya está en tu calendario':'Hecho');return pinta()}
  formulario({t:p.n,v:{amount:p.amount,gasto:true,cuenta:defCta()},boton:p.tipo==='cobro'?'Ya me pagaron':'Ya pagué',campos:[['amount',p.tipo==='cobro'?'Cuánto te pagaron':'Cuánto pagaste','din'],['cuenta',p.tipo==='cobro'?'¿A dónde entró?':'¿De dónde salió?','sel',{op:optC('credito')}],...(card||p.tipo==='cobro'?[]:[['gasto','Guardarlo también como gasto','chk']]),['fotos','Captura del pago','fotos']],
    guardar:o=>{if(!o.amount)return 'Escribe el monto';fin(o);toast('Pago registrado')}});
}
function luego(ref){
  const[k,id]=ref.includes(':')?ref.split(/:(.*)/s):['pend',ref];if(k==='tar'){const[a,b]=id.split(/:(.*)/s);return moverPaso(a,b)}if(k==='soc'||k==='cum')return socialLuego(k,id);
  const p=uno(id),pago=k==='card'||k==='proy'||p.amount||p.repeat||p.tipo==='papel',man=mas(hoy(),1);
  hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">¿Para cuándo?</span><i></i></div><p class="s">${pago?'Lo quito de aquí y vuelve ese día. Su fecha de vencimiento no cambia.':'Lo paso a ese día y lo quito de aquí.'}</p><div class="ch3 cl">${[[1,'Mañana'],[2,fecha(mas(hoy(),2),{weekday:'long'})],[3,fecha(mas(hoy(),3),{weekday:'long'})],[7,'En una semana']].map(([n,t])=>`<button data-n="${n}">${t}</button>`).join('')}</div><div class="fm"><div class="f"><label for="lf">Otra fecha</label><input id="lf" type="date" min="${man}"></div></div>`);
  const pon=f=>{if(!f||f<man)return;cambiar(id,{snooze:f,pos:(p.pos||0)+1,...(pago?{}:{date:f})});toast(`${pago?'Te lo recuerdo':'Movido'}: ${corta(f).toLowerCase()}`);dlg.close();pinta()};
  $('[data-x]',dlg).onclick=()=>dlg.close();$$('[data-n]',dlg).forEach(b=>b.onclick=()=>pon(mas(hoy(),+b.dataset.n)));$('#lf').onchange=e=>pon(e.target.value);
}
function abrirRef(ref){const[k,id]=ref.includes(':')?ref.split(/:(.*)/s):['pend',ref];k==='card'?location.hash='deuda/'+id:k==='proy'?location.hash='proyecto/'+id:k==='tar'?location.hash='proyecto/'+id.split(':')[0]:k==='soc'||k==='cum'?location.hash='amigos':fPend(id)}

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
  const{pri,dias}=celdas(vm),ult=dias[dias.length-1],t=hoy(),enMesF=x=>vm===x.slice(0,7),okF=e=>(vf==='todo'||(vf.startsWith('p:')?pidDe(e)===vf.slice(2):enA(e,vf)))&&(!vfC||clsE(e)===vfC),hs=hitos(dias[0],ult),porH={},todosM=enRango(dias[0],ult),ev=todosM.filter(okF),por={};
  for(const e of ev)(por[e.date]=por[e.date]||[]).push(e);for(const e of hs)(porH[e.date]=porH[e.date]||[]).push(e);
  const ar=areas(),mesT=fecha(dias[0],{month:'long'}),y=vm.slice(0,4);
  const lim=[mas(t,10),ult].sort()[enMesF(t)?1:0],prox=enRango(t,lim).filter(okF),venc=pendientes().filter(p=>p.d<0&&okF(p));
  const enMes=vm===t.slice(0,7),lista=vsel?por[vsel]||[]:enMes?[...venc,...prox].slice(0,8):ev;
  const n=lista.length,hayAlgo=todos('pend').length+todos('cuenta').length+todos('proyecto').length+todos('mov').length;
  const fC=vfC?clsDe(vfC):null,fP=vf.startsWith('p:')?uno(vf.slice(2)):null;
  return `<div class="top amh"><h1>${esc(mesT+(y!==t.slice(0,4)?' '+y:''))}</h1><div class="amb"><button class="ib" data-a="tema" aria-label="${noche()?'Modo día':'Modo noche'}">${ic(noche()?'sol':'luna')}</button>${flechas('mesM')}</div></div>
  <div class="amf"><button class="amd ${fC?'on':''}" data-a="filCls" aria-haspopup="dialog" ${fC?`style="--c:${fC.c}"`:''}>${fC?`<i class="dot" style="background:${fC.c}"></i>`:''}<span>${fC?esc(fC.n):'Clasificación'}</span>${ic('der','currentColor',14)}</button><button class="amd ${fP?'on':''}" data-a="filPro" aria-haspopup="dialog"><span>${fP?esc(fP.n):'Proyecto'}</span>${ic('der','currentColor',14)}</button></div>`
  +`<div class="cal">${L7}${'<span></span>'.repeat(pri)}${dias.map(d=>{const H2=porH[d]||[];return `<button data-a="dia" data-d="${d}" class="${d===t?'hoy':''} ${d===vsel?'sel':''}" aria-label="${fecha(d)}${H2.length?', '+H2.map(x=>x.n).join(', '):''}"><span>${+d.slice(8)}</span><span class="dots">${H2.slice(0,3).map(x=>`<i class="hit h-${x.k}" style="--c:${d===t?W:x.c}"></i>`).join('')}</span></button>`}).join('')}</div>`
  +(!hayAlgo?bienvenida():viejos().length?`<div class="card pad stack"><div class="b">También encontré en este teléfono</div>${viejos().map(x=>`<button class="btn p" data-a="traer" data-k="${x.k}">Pasar ${esc(x.t)}</button>`).join('')}</div>`:'')
  +(faltaDiario()&&!vsel?`<a class="warn" href="#diario"><div class="b">¿Cómo estuvo tu día?</div><div style="font-size:14px">Falta tu diario de hoy</div></a>`:'')
  +(vsel?`<section><h2>${fecha(vsel)}</h2><div class="seg" style="margin-bottom:10px">${Object.entries(DT).map(([k,l])=>`<button class="${diaTipo(vsel)===k?'on':''}" data-a="tipoDia" data-d="${vsel}" data-k="${k}" aria-pressed="${diaTipo(vsel)===k}">${l}</button>`).join('')}</div>${lista.length?`<div class="card">${lista.map(filaP).join('')}</div>`:''}<div class="two" style="margin-top:10px">${bot('nuevoEn','mas','Agregar',`data-d="${vsel}"`)}${vsel<=t?`<a class="btn" href="#dia/${vsel}">${ic('diario',A,20)}Diario</a>`:''}</div></section>`
   :lista.length?`<div class="card">${lista.map(filaP).join('')}</div>`:hayAlgo?vacio('No hay nada por venir.',bot('pend','mas','Agregar pendiente')):'');
},
areas(){
  const ps=pendientes(),c=cuentas();
  return atras('mes','Mes')+cab('Áreas','Todo se puede editar u ocultar',`<a class="ib" href="#ajustes" aria-label="Ajustes">${ic('ajustes')}</a>`)+`<div class="tiles">${areas().map(a=>{
    const p=ps.filter(x=>enA(x,a.k)),u=p.some(x=>x.nivel===0);let s=p.length?`${p.length} ${p.length===1?'pendiente':'pendientes'}${p[0].date?'. Próximo: '+corta(p[0].date).toLowerCase():''}`:'Sin pendientes';
    if(a.k==='dinero'&&c)s=peso(c.libre)+' libres esta catorcena';if(a.k==='proyectos'){const e=todos('proyecto').filter(x=>x.status==='activo').length;s=e+' en curso'}
    return `<a class="tile ${u?'w':''}" href="#${['dinero','carro','proyectos','amigos'].includes(a.k)?a.k:'area/'+a.k}">${ic(P[a.k]?a.k:'estrella',u?'#25123F':A,26)}<div><div class="t">${esc(a.n)}</div><div class="s">${s}</div></div></a>`}).join('')}</div><button class="btn dash" data-a="area">${ic('mas','#5E5273',20)}Agregar área</button>`;
},
area(k){
  const a=area(k),ps=pendientes().filter(p=>enA(p,k)),h=todos('pend').filter(p=>enA(p,k)&&p.done).sort((x,y)=>(y.hecho||'').localeCompare(x.hecho||'')).slice(0,15);
  return atras('areas','Áreas')+cab(a.n,ps.length?ps.length+(ps.length===1?' pendiente':' pendientes'):'Sin pendientes',`<button class="btn" data-a="area" data-k="${k}">Editar</button>`)
  +(ps.length?`<div class="stack">${ps.map(tarea).join('')}</div>`:vacio('Aún no hay nada aquí.'))+bot('pend','mas','Agregar',`data-area="${k}"`)
  +`<section><h2>Notas</h2><textarea rows="6" data-nota="${k}" aria-label="Notas de ${esc(a.n)}" placeholder="Ideas, metas, lo que no quieras olvidar…">${esc(uno('nota-'+k)?.text)}</textarea></section>`+hechos(h);
},
prioridad(){
  const ps=pendientes(),t=hoy(),act=ps.filter(p=>!p.snooze||p.snooze<=t),x=act[0],re=act.filter(p=>p!==x),lu=ps.filter(p=>!act.includes(p)),g=[['Ya',0],['Esta semana',1],['Con tiempo',2],['Sin prisa',3]];
  if(!ps.length)return atras('proyectos','Proyectos')+cab('Prioridad','Ordenado por fecha e importancia')+vacio('Nada pendiente. Agrega lo que no se te puede pasar.',bot('pend','mas','Agregar pendiente'));
  return atras('proyectos','Proyectos')+cab('Prioridad','Ordenado por fecha e importancia')
  +(x?`<div class="hot ${x.nivel>0?'calm':''}"><div><div class="b" style="font-size:14px">Primero esto</div><div class="big">${esc(x.n)}</div><div style="font-size:15px">${[x.sub&&esc(x.sub),(cuando(x)||[])[0],x.amount&&peso(x.amount)].filter(Boolean).join(' · ')}</div></div><div class="two"><button data-a="hecho" data-r="${x.ref}">${x.tipo==='cobro'?'Ya me pagaron':x.amount?'Ya pagué':'Hecho'}</button><button data-a="luego" data-r="${x.ref}">Recordar luego</button></div></div>`:'')
  +g.map(([n,l])=>{const y=re.filter(p=>p.nivel===l);return y.length?`<section><h2>${n}</h2><div class="stack">${y.map(tarea).join('')}</div></section>`:''}).join('')+(lu.length?`<details class="card pad"><summary class="b">Lo moviste para después (${lu.length})</summary>${lu.map(p=>fila('reloj',p.n,'Vuelve: '+corta(p.snooze).toLowerCase(),'',`data-a="abrir" data-r="${p.ref}"`)).join('')}</details>`:'')+bot('pend','mas','Agregar pendiente');
},
diario(){
  const t=hoy(),d=uno('diario-'+t)||{},{pri,dias}=celdas(dm);
  return cab('Diario',fecha(t),`<a class="btn" style="background:var(--warn);color:var(--ink)" href="#recordatorios">${ic('reloj','#25123F',20)}${diaHora(t)}</a>`)
  +`<div class="card pad stack">${editor(t,d)}</div><a class="btn" href="#diarioA">${ic('datos',A,20)}Analizar mi diario</a>`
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
  <div class="card pad stack"><div><div class="b">Que te suene en el iPhone</div><p class="s">Pasa a tu Calendario los próximos 30 días de diario y tus vencimientos de 90 días, con alarma. Hazlo otra vez cuando cambien.</p></div>${bot('ics','mes','Pasar al Calendario')}</div>`;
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
ajustes(){
  const im=viejos();
  return atras('areas','Áreas')+cab('Ajustes','Nube, respaldo y áreas')
  +`<section><h2>Nube</h2><div class="card pad stack">${D.user?`<div><div class="b">${esc(D.user.email)}</div><div class="s" id="nube">${esc(textoNube())}</div></div><div class="two"><button class="btn" data-a="sync">Guardar ahora</button><button class="btn" data-a="salir">Cerrar sesión</button></div>`
   :`<div><div class="b">Respalda todo en tu nube</div><div class="s">Si ya la creaste y abriste el correo, tu cuenta está lista aunque la página haya marcado error. Solo toca Entrar.</div></div><form id="cta" class="stack"><div class="f"><label for="em">Correo</label><input id="em" type="email" autocomplete="username" autocapitalize="off" required></div><div class="f"><label for="pw">Contraseña</label><input id="pw" type="password" autocomplete="current-password" minlength="8" required><span class="xs">Mínimo 8 caracteres</span></div><div class="two"><button class="btn p" value="entrar">Entrar</button><button class="btn" value="crear">Crear cuenta</button></div></form>`}</div></section>
  <section><h2>Traer tus datos</h2><div class="card pad stack">${im.length?`<p>Encontré en este teléfono:</p>${im.map(x=>`<button class="btn p" data-a="traer" data-k="${x.k}">Pasar ${esc(x.t)}</button>`).join('')}`:'<p class="s">Si tienes un respaldo de Flujo, Mis Proyectos o de esta app, ábrelo aquí. No se duplica nada.</p>'}<label class="btn">Abrir un respaldo<input type="file" accept=".json,application/json,text/plain" hidden data-sube="resp"></label><button class="btn" data-a="otras">Descargar datos de mis otras apps</button></div></section>
  <section><h2>Respaldo</h2><div class="card pad stack"><p class="s">Incluye todo menos fotos y audios, que se guardan en la nube.</p><button class="btn" data-a="respaldo">Descargar respaldo</button></div></section>
  <section><h2>Datos e historial</h2><div class="card">${liga('datos','Analizar mis datos','Gráficas, SQL y tablas para descargar','','datos')}${liga('vuelta','Historial','Deshacer cualquier cambio','','cambios')}</div></section><section><h2>Áreas</h2><div class="card">${areas(1).map(a=>fila(P[a.k]?a.k:'estrella',a.n,a.oculta?'Oculta':'','',`data-a="area" data-k="${a.k}"`)).join('')}</div></section>`;
}};
const hechos=h=>h.length?`<section><h2>Hecho</h2><div class="card">${h.map(p=>fila('ok',p.n,p.hecho?corta(p.hecho):'','',`data-a="reabrir" data-k="${p.id}"`)).join('')}</div></section>`:'';
const filaM=m=>fila(m.type==='ingreso'?'entra':m.area==='carro'?'carro':'dinero',m.note||cat(m.type,m.cat).n,`${m.note?esc(cat(m.type,m.cat).n)+' · ':''}${corta(m.date)}${m.cuenta&&uno(m.cuenta)?' · '+esc(uno(m.cuenta).n):''}`,(m.type==='ingreso'?'+':'')+peso(m.amount),`data-a="mov" data-k="${m.id}"`);
const dur=s=>Math.floor(s/60)+':'+p2(Math.round(s)%60);
const galeria=(t,fs,f,k)=>fs?.length?`<section><h2>${t}</h2><div class="fotos">${fs.map((x,i)=>`<button class="foto" data-a="verFoto" data-f="${x}" data-d="${f}" data-k="${k}" data-i="${i}"><img data-f="${x}" alt="${t}, foto ${i+1}"></button>`).join('')}</div></section>`:'';
/* Chequeo del día: física, mental, emocional e intelectual */
const EMO=['Tranquilo','Contento','Agradecido','Motivado','Cansado','Ansioso','Triste','Enojado','Solo','Frustrado'];
function chequeo(f,d,ab){const esc5=(k,a,b)=>`<div class="esc"><div class="seg">${[1,2,3,4,5].map(n=>`<button data-a="dq" data-d="${f}" data-k="${k}" data-v="${n}" class="${+d[k]===n?'on':''}" aria-pressed="${+d[k]===n}" aria-label="${k} ${n} de 5">${n}</button>`).join('')}</div><div class="eme"><span>${a}</span><span>${b}</span></div></div>`,
  ops=(k,l)=>`<div class="seg">${l.map(([v,t])=>`<button data-a="dq" data-d="${f}" data-k="${k}" data-v="${v}" class="${d[k]===v?'on':''}" aria-pressed="${d[k]===v}">${t}</button>`).join('')}</div>`,
  num2=(k,l,u,ph)=>`<label class="cqn"><span>${l}</span><input inputmode="numeric" data-dq="${k}" data-d="${f}" value="${esc(d[k]??'')}" placeholder="${ph}" aria-label="${l}"><small>${u}</small></label>`,
  txt=(k,l,ph)=>`<label class="cqt"><span>${l}</span><input data-dq="${k}" data-d="${f}" value="${esc(d[k]||'')}" placeholder="${ph}" maxlength="140"></label>`,
  hechos=['energia','mov','agua','comida','estres','emo','gracias','aprende'].filter(k=>d[k]!==undefined&&d[k]!==''&&!(Array.isArray(d[k])&&!d[k].length)).length;
  return `<details class="cq" ${ab?'open':''}><summary><span><b>Chequeo de hoy</b><small>Cuerpo, mente, emociones y lo que aprendiste</small></span><em>${hechos}/8</em></summary>
  <section><h4>${ic('fuerza','currentColor',16)}Cuerpo</h4><div class="lb">Energía</div>${esc5('energia','Sin pila','A tope')}
   <div class="cq2">${num2('mov','Me moví','min','30')}${num2('agua','Agua','vasos','8')}</div><div class="lb">¿Cómo comiste?</div>${ops('comida',[['bien','Bien'],['regular','Regular'],['mal','Mal']])}</section>
  <section><h4>${ic('chat','currentColor',16)}Mente</h4><div class="lb">Estrés</div>${esc5('estres','Nada','Mucho')}${txt('vueltas','¿Qué te dio vueltas en la cabeza?','Opcional')}</section>
  <section><h4>${ic('corazon','currentColor',16)}Emociones</h4><div class="lb">¿Qué sentiste? Puedes elegir varias</div><div class="ch3">${EMO.map(e=>`<button data-a="dq" data-d="${f}" data-k="emo" data-v="${e}" data-m="1" class="${(d.emo||[]).includes(e)?'on':''}" aria-pressed="${(d.emo||[]).includes(e)}">${e}</button>`).join('')}</div>${txt('gracias','Algo que agradeces de hoy','Una cosa basta')}</section>
  <section><h4>${ic('libro','currentColor',16)}Aprendizaje</h4>${txt('aprende','¿Qué aprendiste hoy?','Un dato, una idea, algo de alguien')}${num2('lee','Leí o estudié','min','20')}</section></details>`}
function editor(f,d,aqui){
  const n=(d.audios?.length||0),m=(d.fotos?.length||0)+(d.cuaderno?.length||0);
  const hh=new Date().getHours(),pr=f===hoy()?(hh<18?'¿Cómo te está yendo hoy?':'¿Cómo te fue hoy?'):f<hoy()?'¿Cómo te fue ese día?':'';
  return `${pr?`<p class="preg">${pr}</p>`:''}<div class="moods">${[5,4,3,2,1].map(l=>`<button data-a="animo" data-d="${f}" data-l="${l}" class="${d.mood===l?'on':''}" aria-pressed="${d.mood===l}">${cara(l,30)}<span>${MOOD[l][0]}</span></button>`).join('')}</div><textarea rows="${aqui?6:3}" data-td2="${f}" aria-label="Escribe tu día" placeholder="¿Cómo estuvo tu día?">${esc(d.text)}</textarea><div class="f" style="flex-direction:row;align-items:center"><label for="su" style="flex:1">Horas que dormiste</label><input id="su" inputmode="decimal" style="width:84px;text-align:center" value="${esc(d.sueno||'')}" data-su="${f}" placeholder="7.5"></div>${chequeo(f,d,aqui==='cierre')}<div class="two" style="gap:8px"><button class="btn" style="padding:0 2px;font-size:14px;gap:5px" data-a="grabar" data-d="${f}">${ic('mic',A,18)}Audio</button>${[['fotos','foto','Foto'],['cuaderno','diario','Cuaderno']].map(([k,i,l])=>`<label class="btn" style="padding:0 2px;font-size:14px;gap:5px">${ic(i,A,18)}${l}<input type="file" accept="image/*" multiple hidden data-sube="${k}" data-d="${f}"></label>`).join('')}</div>${!aqui&&(n||m)?`<a class="b" style="min-height:32px;display:flex;align-items:center" href="#dia/${f}">Ver ${[n&&n+(n===1?' audio':' audios'),m&&m+(m===1?' foto':' fotos')].filter(Boolean).join(' y ')} de hoy</a>`:''}`;
}
const bienvenida=()=>{const v=viejos();return `<div class="card pad stack"><div><div class="b" style="font-size:18px">Empieza por aquí</div><p class="s">Trae lo que ya tenías o agrega tus tarjetas y pagos.</p></div>${v.map(x=>`<button class="btn p" data-a="traer" data-k="${x.k}">Pasar ${esc(x.t)}</button>`).join('')}<div class="two"><a class="btn" href="#deudas">Lo que debo</a><a class="btn" href="#carro">Carro</a></div><a class="btn" href="#ajustes">Traer datos o crear mi cuenta</a></div>`};

/* ---------- Pasar datos de las apps anteriores ---------- */
const FL='flujo-finanzas-v1',MP='misproyectos.v1';
const lee=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
function viejos(){
  const o=[],f=lee(FL),p=lee(MP);
  const nf=(f?.tx||[]).filter(t=>!D.m.has('flujo-'+t.id)).length,np=(p?.projects||[]).filter(x=>!D.m.has('mp-'+x.id)&&!todos('proyecto').some(y=>nz(y.n)===nz(x.name))).length;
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
  if(Array.isArray(d?.projects)){for(const p of d.projects)if(p?.id&&!todos('proyecto').some(x=>nz(x.n)===nz(p.name)))nuevo('proyecto',{n:String(p.name||'Sin nombre'),status:{activo:'activo',pausa:'espera',hecho:'hecho'}[p.status]||'activo',due:/^\d{4}-\d\d-\d\d$/.test(p.due||'')?p.due:'',notes:String(p.notes||''),created:+p.created||0,tasks:(p.tasks||[]).map(t=>({id:String(t.id),t:String(t.t||''),done:!!t.done}))},'mp-'+p.id);return n+' proyectos'}
  return null;
}
function bajar(nombre,txt,tipo='application/json'){
  const f=new File([txt],nombre,{type:tipo});
  const liga=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nombre;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)};
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')liga()});else liga();
}
function ics(){
  const q=s=>String(s).replace(/([\\;,])/g,'\\$1').replace(/\r?\n/g,'\\n'),z=s=>s.replace(/[-:]/g,''),ya=new Date().toISOString().replace(/[-:]|\.\d+/g,''),o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//mikelife//ES','CALSCALE:GREGORIAN'];
  const ev=(id,f,h,n,min)=>o.push('BEGIN:VEVENT','UID:'+id+'@mikelife','DTSTAMP:'+ya,'DTSTART:'+z(f)+'T'+z(h)+'00','DURATION:PT15M','SUMMARY:'+q(n),...[].concat(min).flatMap(x=>['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+q(n),'TRIGGER:'+x,'END:VALARM']),'END:VEVENT');
  for(let i=0;i<30;i++){const f=mas(hoy(),i);ev('diario-'+f,f,diaHora(f),'¿Cómo estuvo tu día?','PT0M')}
  for(const p of enRango(hoy(),mas(hoy(),90)))ev(p.ref.replace(/\W/g,'-')+'-'+p.date,p.date,'09:00',(p.entrega||p.n)+(p.amount?' '+peso(p.amount):''),antes(p).map(x=>x?`-P${x}D`:'PT0M'));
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
  const[r,a]=(decodeURIComponent(location.hash.slice(1))||'anotar').split(/\/(.*)/s),k=V[r]?r:'anotar',x=k+'/'+(a||''),y=scrollY,nueva=x!==ultima;
  if(nueva&&son){son.a.pause();son=null}
  $('#v').innerHTML=V[k](a);imgs($('#v'));scrollTo(0,nueva?0:y);ultima=x;
  const tab0={cierre:'anotar',agenda:'agenda',mes:'agenda',orbita:'',prioridad:'agenda',proyectos:'proyectos',proyecto:'proyectos',amigos:'proyectos',persona:'proyectos',carro:'proyectos',cambios:'anotar',registro:'orbita',datos:'agenda',anotar:'anotar',marea:'dinero',ideas:'dinero',deudas:'dinero',deuda:'dinero',plan:'dinero',necesarios:'dinero',ticket:'anotar',diario:'proyectos',dia:'proyectos',diarioA:'proyectos',recordatorios:'diario',avisos:'orbita',dinero:'dinero',gastos:'dinero',presupuesto:'dinero',suscripciones:'dinero',ahorro:'dinero',comparar:'dinero',tarjetas:'dinero',comprobantes:'dinero',categorias:'dinero'}[k]||'mes',tab=tab0==='dinero'?'':tab0==='diario'||k==='dia'?'proyectos':tab0;
  document.body.dataset.p=k;cielo();$('meta[name=theme-color]').content=noche()?'#05030B':{mes:'#D3E4FF',orbita:'#0F3B2E',marea:'#E6DEFF',ticket:'#F4F0FF',anotar:'#F4F0FF',proyectos:'#17131F',proyecto:'#17131F'}[k]||'#EFEAFB';
  if(nueva){const v=$('#v');v.classList.remove('ent');void v.offsetWidth;v.classList.add('ent')}
  $('#nav').innerHTML=[['agenda','Agenda'],['anotar','Captura'],['proyectos','Proyectos']].map(([h,l])=>`<a href="#${h}" class="${tab===h?'on':''} ${h==='anotar'?'gr':''}" ${tab===h?'aria-current="page"':''}>${ic(h,'currentColor',h==='anotar'?28:24)}<span>${l}</span></a>`).join('');
  if(H[k])H[k](a);tinte();
}
/* Tinte: el color de fondo se va mezclando al bajar o al cambiar de opción */
const TONO={anotar:270,agenda:205,mes:165,proyectos:300,proyecto:325,diario:20,dia:20,diarioA:35,amigos:45,carro:190};let tR=0;
function tinte(){cancelAnimationFrame(tR);tR=requestAnimationFrame(()=>{const k=document.body.dataset.p,b=(TONO[k]??250)+(k==='anotar'?(['pend','dia','gasto','ingreso','sueno','gente','abono','gas','fraseD'].indexOf(typeof aT==='undefined'?'':aT)+1)*38:0),
  m=Math.max(1,document.documentElement.scrollHeight-innerHeight),f=Math.min(1,scrollY/m),h1=b+f*70,h2=b+60+f*90,n=noche(),al=n?.30:.42,l=n?55:74;
  const st=document.body.style;st.setProperty('--t1',`hsla(${h1%360},85%,${l}%,${al})`);st.setProperty('--t2',`hsla(${h2%360},85%,${l}%,${al*.85})`)})}
addEventListener('scroll',tinte,{passive:true});
addEventListener('hashchange',()=>{if(dlg.open&&!dlg.dataset.fijo)dlg.close();pinta()});
const diarioC=(f,c)=>poner('diario',{...(uno('diario-'+f)||{}),...c,date:f},'diario-'+f);
const G={
  mesM:d=>{vm=moverM(vm,+d.n);vsel='';pinta()},diarioM:d=>{dm=moverM(dm,+d.n);pinta()},gastosM:d=>{gf=Math.min(0,gf+ +d.n);pinta()},
  filtroC:d=>{vfC=vfC===d.k?'':d.k;pinta()},
  filCls:()=>{hoja(`<span class="tt">Clasificación</span><div class="cl5">${[['','Todas','#8E84A3'],...clsOrden().map((x,i)=>[x.k,`${i+1}. ${x.n}`,x.c])].map(([k,l,c])=>`<button data-fc="${k}" class="${vfC===k?'on':''}" aria-pressed="${vfC===k}" style="--c:${c}"><b>${k?'':'·'}</b>${l}</button>`).join('')}</div>`);$$('[data-fc]',dlg).forEach(b=>b.onclick=()=>{vfC=b.dataset.fc;dlg.close();pinta()})},
  filPro:()=>{const ps=todos('proyecto').filter(p=>p.status!=='hecho').sort((a,b)=>prio(clsP(a))-prio(clsP(b))||a.n.localeCompare(b.n));hoja(`<span class="tt">Proyecto</span><div class="cl5">${[['todo','Todos','#8E84A3'],...ps.map(p=>['p:'+p.id,p.n,clsDe(clsP(p)).c])].map(([k,l,c])=>`<button data-fp="${k}" class="${vf===k?'on':''}" aria-pressed="${vf===k}" style="--c:${c}"><b></b>${esc(l)}</button>`).join('')}</div>`);$$('[data-fp]',dlg).forEach(b=>b.onclick=()=>{vf=b.dataset.fp;dlg.close();pinta()})},
  filtro:d=>{vf=vf===d.k?'todo':d.k;pinta();$('.chip.on')?.scrollIntoView({inline:'center',block:'nearest'})},dia:d=>{if(document.body.dataset.p==='agenda'||document.body.dataset.p==='mes')return ir('agenda/'+d.d);vsel=vsel===d.d?'':d.d;pinta()},
  tipoDia:d=>{poner('dia',{...(uno('dia-'+d.d)||{}),date:d.d,tipo:d.k,hora:''},'dia-'+d.d);pinta()},
  nuevoEn:d=>fPend(null,{date:d.d,area:vf==='todo'?'planes':vf}),
  pend:d=>fPend(null,{area:d.area||'planes',...(d.tipo?{tipo:d.tipo}:{}),...(d.n?{n:d.n}:{}),...(d.rep?{repeat:d.rep}:{})}),
  deuda:()=>fPend(null,{tipo:'deuda',area:'dinero',repeat:'mensual',date:hoy()}),
  sub:d=>d.n==='Otra'?fPend(null,{tipo:'sub',area:'dinero',repeat:'mensual',date:hoy()}):(poner('pend',{n:d.n,tipo:'sub',area:'dinero',date:'',repeat:'',done:false,fotos:[]}),toast('Agregada. Tócala para poner monto y fecha'),pinta()),
  abrir:d=>abrirRef(d.r),hecho:d=>hecho(d.r),luego:d=>luego(d.r),reabrir:d=>{cambiar(d.k,{done:false});toast('Volvió a pendientes');pinta()},
  gasto:d=>fMov('gasto',null,d.c?{cat:d.c}:{}),ingreso:()=>fMov('ingreso'),mov:d=>fMov('',d.k),cuenta:d=>fCuenta(d.k,d.t?{tipo:d.t}:{}),
  catorcena:fPago,area:d=>fArea(d.k),proy:d=>fProy(d.k),
  cat:d=>{const c=cat(d.t,d.k);formulario({t:'Categoría',v:c,campos:[['n','Nombre','txt'],...(d.t==='gasto'?[['clase','¿Qué tipo de gasto es?','sel',{op:[['nec','Necesario'],['gus','Gusto'],['fij','Fijo']],def:clase(d.k)}]]:[]),['oculta','Ocultarla al registrar','chk']],guardar:o=>{if(!o.n)return 'Ponle un nombre';poner('cat',{...c,...o,type:d.t,k:d.k},'cat-'+d.t+'-'+d.k)}})},
  km:()=>formulario({t:'Kilometraje',v:aj(),campos:[['km','Kilómetros que marca tu carro','n']],guardar:o=>{if(!o.km)return 'Escribe los kilómetros';poner('km',{date:hoy(),km:o.km});cambiarAj(o)}}),
  tk:d=>{const p=uno(d.k);cambiar(d.k,{tasks:p.tasks.map((t,i)=>i===+d.i?{...t,done:!t.done}:t)});pinta()},
  tkE:d=>{const p=uno(d.k);formulario({t:'Tarea',v:{t:p.tasks[d.i].t},campos:[['t','Tarea','largo']],guardar:o=>{if(!o.t)return 'Escribe la tarea';cambiar(d.k,{tasks:uno(d.k).tasks.map((t,i)=>i===+d.i?{...t,t:o.t}:t)})},borrar:()=>cambiar(d.k,{tasks:uno(d.k).tasks.filter((_,i)=>i!==+d.i)})})},
  dq:d=>{const a=uno('diario-'+d.d)||{};if(d.m){const v=new Set(a[d.k]||[]);v.has(d.v)?v.delete(d.v):v.add(d.v);diarioC(d.d,{[d.k]:[...v]})}else{const v=isNaN(+d.v)?d.v:+d.v;diarioC(d.d,{[d.k]:a[d.k]===v?'':v})}const y=scrollY,op=$('details.cq')?.open;pinta();if(op)$('details.cq')&&($('details.cq').open=true);scrollTo(0,y)},
  animo:d=>{const a=uno('diario-'+d.d),q=a?.mood===+d.l;diarioC(d.d,{mood:q?null:+d.l});pinta();if(!q){const b=$('.moods .on');if(b){b.classList.add('an','m'+d.l);try{navigator.vibrate?.(8)}catch(e){}}}},
  grabar:d=>grabar(d.d),oir:(d,b)=>oir(b),
  quitaAudio:d=>{const a=uno('diario-'+d.d),v=a.audios;hoja(`<span class="tt">¿Borrar este audio?</span><p class="s">También se borra su texto.</p><div class="two"><button class="btn" data-no>Cancelar</button><button class="btn d" data-si>Borrar</button></div>`);$('[data-no]',dlg).onclick=()=>dlg.close();$('[data-si]',dlg).onclick=()=>{diarioC(d.d,{audios:v.filter((_,i)=>i!==+d.i)});dlg.close();pinta()}},
  verFoto:d=>{hoja(`<img data-f="${d.f}" alt="Foto" style="width:100%;border-radius:14px"><div class="two"><button class="btn" data-no>Cerrar</button><button class="btn d" data-si>Quitar foto</button></div>`);$('[data-no]',dlg).onclick=()=>dlg.close();$('[data-si]',dlg).onclick=()=>{const a=uno('diario-'+d.d);diarioC(d.d,{[d.k]:a[d.k].filter((_,i)=>i!==+d.i)});dlg.close();pinta()}},
  comp:d=>{const c=uno(d.k);formulario({t:'Comprobante',v:c,extra:`<button class="btn" data-g>Guardarlo como gasto</button>`,campos:[['n','¿De qué es?','txt',{ph:'Ej. Pago de la luz'}],['date','Fecha','date'],['fotos','Imagen','fotos']],guardar:o=>{if(!o.date)return 'Elige la fecha';cambiar(d.k,o)},borrar:()=>quitar(d.k)});$('[data-g]',dlg).onclick=()=>fMov('gasto',null,{note:c.n,date:c.date,fotos:c.fotos,comp:d.k})},
  ics,sync:()=>sync(),salir:async()=>{await sync();await sb.auth.signOut({scope:'local'});toast('Sesión cerrada. Tus datos siguen en este teléfono');pinta()},
  traer:d=>{const r=importar(lee(d.k));toast(r?'Pasé '+r:'No pude leer esos datos');pinta()},
  respaldo:()=>bajar('mi-vida-'+hoy()+'.json',JSON.stringify({app:'mikelife',v:1,registros:[...D.m.values()].map(({sucio,...r})=>r)})),
  otras:()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/auth|token|^sb-|key|secret|mikelife/i.test(k))continue;o[k]=localStorage.getItem(k)}if(!Object.keys(o).length)return toast('No encontré datos de otras apps en este navegador');bajar('mis-otras-apps-'+hoy()+'.json',JSON.stringify(o))},
  mas:()=>{hoja(`<span class="tt">Anotar algo</span><div class="menu">${[['gasto','dinero','Gasto'],['ingreso','entra','Ingreso'],['pend','prioridad','Pendiente o pago'],['proy','proyectos','Proyecto'],['grabar','mic','Audio del día'],['irDiario','diario','Diario'],['irComp','recibo','Comprobante'],['deuda','deuda','Deuda'],['necN','dinero','Gasto fijo'],['abonarA','entra','Abono a deuda']].map(([a,i,l])=>`<button data-a="${a}" data-d="${hoy()}">${ic(i,A)}${l}</button>`).join('')}</div>`)},
  irDiario:()=>{dlg.close();ir('diario')},irComp:()=>{dlg.close();ir('comprobantes')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&G[b.dataset.a])G[b.dataset.a](b.dataset,b)});
let tE;const tras=f=>{clearTimeout(tE);tras.f=f;tE=setTimeout(()=>{tras.f=null;f()},400)};
const ya=()=>{if(tras.f){clearTimeout(tE);const f=tras.f;tras.f=null;f()}};
addEventListener('pagehide',ya);document.addEventListener('visibilitychange',()=>{if(document.hidden)ya()});document.addEventListener('focusout',ya);
document.addEventListener('input',e=>{
  const t=e.target,d=t.dataset,v=t.value;
  if(d.dq)tras(()=>diarioC(d.d,{[d.dq]:['mov','agua','lee'].includes(d.dq)?(v.trim()===''?'':num(v)):v}));else if(d.su)tras(()=>diarioC(d.su,{sueno:num(v)||''}));else if(d.td2)tras(()=>diarioC(d.td2,{text:v}));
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
    const{data,error}=crear?await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}}):await sb.auth.signInWithPassword({email,password});bs.forEach(b=>b.disabled=false);
    if(error){const m=error.message;return toast(/Invalid login/i.test(m)?'Correo o contraseña incorrectos':/not confirmed/i.test(m)?'Primero confirma tu cuenta desde el correo que te llegó':/fetch|network/i.test(m)?'Sin internet':/Database error|dueño/i.test(m)?'Esta app ya tiene una cuenta. Usa Entrar':/already/i.test(m)?'Ese correo ya tiene cuenta. Usa Entrar':/rate/i.test(m)?'Demasiados intentos. Espera una hora':m)}
    if(crear&&data.user&&!data.user.identities?.length)return hoja('<span class="tt">Tu cuenta ya existe</span><p>Ese correo ya está confirmado. Escribe tu contraseña y toca <b>Entrar</b>.</p>');
    if(!crear){toast('Listo, ya entraste. Subiendo tus datos…');return pinta()}
    if(crear&&!data.session)hoja('<span class="tt">Revisa tu correo</span><p>Abre el enlace de confirmación y regresa aquí para entrar.</p><p class="s">Si la página del enlace marca error, no pasa nada: tu cuenta queda confirmada.</p>');
  }
});
D.alCambiar=()=>{const a=document.activeElement;if(dlg.open||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))return;pinta()};

G.prioCls=prioClsF;
