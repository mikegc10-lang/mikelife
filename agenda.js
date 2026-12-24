'use strict';
/* Agenda: a la izquierda lo que toca, a la derecha las 24 horas. */
P.agenda='<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M8 17h6"/>';P.alarma='<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.500 2M5 4L2.500 6.500M19 4l2.500 2.500"/>';
const GR=[15,30,45,60],gran=()=>+aj().gran||30,ZM=[.6,1.5],zoom=()=>Math.min(ZM[1],Math.max(ZM[0],+aj().zoom||.8)),pxm=()=>58*zoom()/gran();let agB=0;
let agD='';const agF=()=>agD&&agD>=hoy()?agD:hoy();
const aMin=h=>{if(!h)return null;const[a,b]=h.split(':').map(Number);return a*60+b},aHor=m=>p2(Math.floor(m/60)%24)+':'+p2(m%60);
const h12=h=>{const m=aMin(h),a=Math.floor(m/60);return `${a%12||12}:${p2(m%60)} ${a<12?'a. m.':'p. m.'}`};
const metaDe=f=>{const m=(aj().meta||{})[f];if(m&&uno(m)?.status==='activo')return m;const c={};for(const{p,t}of pasosDe(f))if(!t.done)c[p.id]=(c[p.id]||0)+1;return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||''};
function bloques(f){ // todo lo que tiene hora ese día
  const o=[];for(const p of todos('proyecto'))for(const t of p.tasks||[])if(t.hora&&t.date===f)o.push({k:'tar',id:p.id+':'+t.id,n:t.t,sub:p.n,h:t.hora,min:+t.min||30,done:t.done,c:linP(p.id)});
  for(const p of todos('pend'))if(p.hora&&!p.done&&(p.date===f||(!p.date&&f===hoy())))o.push({k:'pend',id:p.id,n:p.n,sub:'Recordatorio',h:p.hora,min:+p.min||15,c:'#F7D774'});
  return o.sort((a,b)=>a.h.localeCompare(b.h));
}
function temas(f){ // lo de hoy sin hora, primero la meta
  const m=metaDe(f),o=pasosDe(f).filter(x=>!x.t.hora&&!x.t.done).map(({p,t})=>({id:p.id+':'+t.id,n:t.t,p,t,min:+t.min||20}));
  const mp=uno(m);if(mp)for(const t of mp.tasks)if(!t.done&&!t.hora&&!o.some(x=>x.t.id===t.id&&x.p.id===m)&&o.filter(x=>x.p.id===m).length<5)o.push({id:m+':'+t.id,n:t.t,p:mp,t,min:+t.min||20,sig:1});
  for(const p of todos('pend'))if(!p.done&&!p.hora&&p.date===f&&p.tipo==='tarea')o.push({id:'pend:'+p.id,n:p.n,pend:p,min:15});
  return o.sort((a,b)=>(b.p?.id===m)-(a.p?.id===m)||(a.sig||0)-(b.sig||0));
}
const libre=(f,min,desde)=>{const bs=bloques(f),g=gran();let s=Math.ceil(Math.max(desde??(f===hoy()?new Date().getHours()*60+new Date().getMinutes():8*60),6*60)/g)*g;for(;s+min<=24*60;s+=g)if(!bs.some(b=>{const a=aMin(b.h);return s<a+b.min&&a<s+min}))return s;return null};
let agSel='';
V.agenda=()=>{
  const h=hoy(),f=agF(),ds=Array.from({length:7},(_,i)=>mas(h,i)),m=metaDe(f),ac=todos('proyecto').filter(p=>p.status==='activo'),ts=temas(f).filter(x=>!x.sig||ac.length<2||x.p?.id===m),bs=bloques(f),tu=diaTipo(f)==='turno',F_=FRA[fraseI()];
  const pa=ts.filter(x=>x.id!==agSel);
  return `<div class="agv" style="--z:${zoom()}"><div class="ah"><h1>Agenda</h1><button class="azm" data-a="zoomA" aria-label="Tamaño de la agenda: ${Math.round(zoom()*100)}%. Cambiar">${Math.round(zoom()*100)}%</button><div class="tg" role="group" aria-label="Modo"><button data-a="temaP" data-k="dia" class="${noche()?'':'on'}" aria-label="Modo de día" aria-pressed="${!noche()}">${ic('sol','currentColor',18)}</button><button data-a="temaP" data-k="noche" class="${noche()?'on':''}" aria-label="Modo oscuro" aria-pressed="${noche()}">${ic('luna','currentColor',18)}</button></div></div>
  ${aj().sinFra?'':`<button class="afr" data-a="frase">${esc(F_[0])} <span>— ${esc(autor(F_))}</span></button>`}
  <div class="a7">${ds.map(d=>`<button data-a="agD" data-d="${d}" class="${d===f?'on':''}" aria-pressed="${d===f}" aria-label="${fecha(d)}"><span>${fecha(d,{weekday:'narrow'})}</span><b>${+d.slice(8)}</b>${bloques(d).length||pasosDe(d).length?'<i></i>':''}${diaTipo(d)!=='turno'?`<em class="t-${diaTipo(d)}"></em>`:''}</button>`).join('')}</div>
  <button class="adi" data-a="miDia" data-d="${f}"><span><b>${f===h?'Hoy':fecha(f,{weekday:'long'})}</b> · ${DT[diaTipo(f)]}${tu?' de 10 a 22':''}</span><em>Mi día ›</em></button>
  <div class="aca"><div class="bnd" id="bnd"><button class="amas" data-a="agN" aria-label="Agregar actividad">${ic('mas','currentColor',22)}</button><button class="pac ${agB?'on':''}" data-a="burA" aria-expanded="${!!agB}" aria-controls="bur"><span>${ts.length?`<b>${ts.length}</b> por acomodar`:'Todo acomodado'}</span>${ic('der','currentColor',16)}</button>${agB?`<div class="bur" id="bur" role="dialog" aria-label="Actividades de este día sin hora"><p class="xs">Arrástrala a una hora, o tócala y luego toca la hora</p><div class="bul">${ts.map(x=>`<button class="fi ${agSel===x.id?'sel':''}" data-i="${x.id}" style="--c:${x.p?linP(x.p.id):'#F7D774'}" aria-label="${esc(x.n)}, ${x.min} minutos">${esc(x.n)}<small>${x.min}′</small></button>`).join('')||'<span class="xs">No hay nada sin hora. Toca + para agregar</span>'}</div></div>`:''}${agSel&&!agB?(()=>{const x=ts.find(y=>y.id===agSel);return x?`<button class="fi sel" data-i="${x.id}" style="--c:${x.p?linP(x.p.id):'#F7D774'}">${esc(x.n)}</button>`:''})():''}<button class="gch" data-a="granC" aria-label="Ver la agenda cada ${gran()===60?'hora':gran()+' minutos'}. Cambiar">${ic('reloj','currentColor',16)}<span>${gran()===60?'1 h':gran()+'′'}</span></button></div>
  ${agSel?'<p class="hin">Toca la hora donde va</p>':''}
  <div class="hrs" id="hrs" style="height:${24*60*pxm()}px">${tu?`<div class="turno" style="top:${600*pxm()}px;height:${720*pxm()}px"></div>`:''}${Array.from({length:24*60/gran()},(_,i)=>{const t=i*gran();return `<div class="sl ${t%60?'':'hh'}" data-m="${t}" style="top:${t*pxm()}px;height:${gran()*pxm()}px">${t%60?'':`<span>${t/60}</span>`}</div>`}).join('')}${f===h?`<i class="ya" style="top:${(new Date().getHours()*60+new Date().getMinutes())*pxm()}px"></i>`:''}${bs.map(b=>`<div class="bq2 ${b.done?'ok':''} ${b.min*pxm()<40?'ch':''}" data-k="${b.k}" data-i="${b.id}" role="button" tabindex="0" aria-label="${esc(b.n)}, ${h12(b.h)}, ${b.min} minutos" style="top:${aMin(b.h)*pxm()}px;height:${Math.max(26,b.min*pxm()-3)}px;--c:${b.c}"><b>${esc(b.n)}</b><span>${b.h}</span></div>`).join('')}</div></div></div>`;
};
let arr=null,fant=null;document.addEventListener('touchmove',e=>{if(arr?.on||fant)e.preventDefault()},{passive:false});
const minDe=y=>{const z=$('#hrs').getBoundingClientRect(),g=gran();return Math.max(0,Math.min(1440-g,Math.round((y-z.top)/pxm()/g)*g))};
let rueda=0;const borde=y=>{cancelAnimationFrame(rueda);const v=y<120?-12:y>innerHeight-130?12:0;if(v)rueda=requestAnimationFrame(function f(){scrollBy(0,v);rueda=requestAnimationFrame(f)})};
H.agenda=()=>{
  const z=$('#hrs');if(!z)return;if(!H.agenda.ya&&(!agD||agD===hoy())){H.agenda.ya=1;const n=new Date();scrollTo(0,Math.max(0,z.getBoundingClientRect().top+scrollY+(n.getHours()*60+n.getMinutes()-60)*pxm()-260))}
  // Fichas: tócalas para elegir o arrástralas a la hora
  $$('.fi').forEach(e=>{
    e.onpointerdown=v=>{if(v.button)return;const x0=v.clientX,y0=v.clientY;fant={e,x0,y0,on:0,t:setTimeout(()=>{if(!fant)return;fant.on=1;const g=e.cloneNode(true);g.className='fi fan';document.body.append(g);fant.g=g;$('#bur')?.classList.add('oc');mueve(v.clientX,v.clientY);try{navigator.vibrate?.(10)}catch(x){}},220)};e.setPointerCapture?.(v.pointerId)};
    const mueve=(x,y)=>{if(!fant?.g)return;fant.g.style.transform=`translate(${x-40}px,${y-22}px)`;const r=z.getBoundingClientRect(),den=x>r.left&&y>r.top&&y<r.bottom;$$('.sl.over').forEach(s=>s.classList.remove('over'));if(den){const m=minDe(y),s=$(`.sl[data-m="${m}"]`);s&&s.classList.add('over');fant.g.dataset.h=aHor(m)}else delete fant.g.dataset.h;const tb=$('#bnd').getBoundingClientRect().bottom;if(y>tb+60)fant.bajo=1;if(fant.bajo)borde(y<tb+30?0:y>innerHeight-130?innerHeight:200)};
    e.onpointermove=v=>{if(!fant||fant.e!==e)return;if(!fant.on){if(Math.hypot(v.clientX-fant.x0,v.clientY-fant.y0)>10){clearTimeout(fant.t);fant=null}return}mueve(v.clientX,v.clientY)};
    const fin=v=>{if(!fant||fant.e!==e)return;clearTimeout(fant.t);cancelAnimationFrame(rueda);const a=fant;fant=null;if(!a.on){if(v.type==='pointerup'){agSel=agSel===e.dataset.i?'':e.dataset.i;agB=0;pinta()}return}const h=a.g.dataset.h;a.g.remove();agB=0;if(!h)pinta();$$('.sl.over').forEach(s=>s.classList.remove('over'));if(h)pone(e.dataset.i,h)};
    e.onpointerup=fin;e.onpointercancel=fin;
  });
  $$('.sl',z).forEach(s=>s.onclick=()=>{if(agSel)pone(agSel,aHor(+s.dataset.m))});
  // Bloques: mantén presionado para moverlos
  $$('.bq2',z).forEach(e=>{
    e.onpointerdown=v=>{if(v.button)return;const y0=v.clientY,t0=parseFloat(e.style.top);arr={e,y0,t0,on:0,t:setTimeout(()=>{arr.on=1;e.classList.add('arr');try{navigator.vibrate?.(12)}catch(x){}},320)};e.setPointerCapture?.(v.pointerId)};
    e.onpointermove=v=>{if(!arr||arr.e!==e)return;if(!arr.on){if(Math.abs(v.clientY-arr.y0)>8){clearTimeout(arr.t);arr=null}return}const g=gran()*pxm(),top=Math.max(0,Math.min(24*60*pxm()-g,Math.round((arr.t0+v.clientY-arr.y0)/g)*g));e.style.top=top+'px';$('span',e).textContent=aHor(Math.round(top/pxm()));borde(v.clientY)};
    const fin=v=>{if(!arr||arr.e!==e)return;clearTimeout(arr.t);cancelAnimationFrame(rueda);const a=arr;arr=null;if(!a.on){if(v.type==='pointerup')verB(e.dataset.k,e.dataset.i);return}e.classList.remove('arr');const h=aHor(Math.round(parseFloat(e.style.top)/pxm()));ponHora(e.dataset.k,e.dataset.i,h);toast(h12(h));pinta()};
    e.onpointerup=fin;e.onpointercancel=fin;e.onkeydown=v=>{if(v.key==='Enter')verB(e.dataset.k,e.dataset.i);if(v.key==='ArrowUp'||v.key==='ArrowDown'){v.preventDefault();const b=bloques(agF()).find(x=>x.id===e.dataset.i);ponHora(e.dataset.k,e.dataset.i,aHor(Math.max(0,Math.min(1440-gran(),aMin(b.h)+(v.key==='ArrowUp'?-gran():gran())))));pinta();$(`.bq2[data-i="${e.dataset.i}"]`)?.focus()}};
  });
};
function pone(id,h){const x=temas(agF()).find(y=>y.id===id);agSel='';if(!x)return pinta();x.pend?ponHora('pend',x.pend.id,h):ponHora('tar',x.p.id+':'+x.t.id,h,{date:agF()});toast(h12(h));pinta()}
G.burA=()=>{agB=!agB;pinta()};
G.zoomA=()=>{const dib=()=>{const z=zoom();hoja(`<span class="tt">Tamaño de la agenda</span><p class="s">Lo que elijas se queda fijo.</p><div class="zmr"><button class="ib" data-zm="-1" aria-label="Más chico">A−</button><input type="range" id="zr" min="${ZM[0]*100}" max="${ZM[1]*100}" step="5" value="${Math.round(z*100)}" aria-label="Tamaño"><button class="ib" data-zm="1" aria-label="Más grande">A+</button></div><p class="mon2" id="zv">${Math.round(z*100)}%</p><button class="btn" data-zr style="width:100%">Volver a 80%</button>`);
  const pon=v=>{v=Math.min(ZM[1]*100,Math.max(ZM[0]*100,v));J.no=1;cambiarAj({zoom:v/100});J.no=0;$('#zr',dlg).value=v;$('#zv',dlg).textContent=v+'%';pinta()};
  $('#zr',dlg).oninput=e=>pon(+e.target.value);$$('[data-zm]',dlg).forEach(b=>b.onclick=()=>pon(Math.round(zoom()*100)+5*+b.dataset.zm));$('[data-zr]',dlg).onclick=()=>pon(80)};dib()};
G.granC=()=>{hoja(`<span class="tt">¿Cómo quieres ver tu agenda?</span><div class="stack">${GR.map(g=>`<button class="btn ${g===gran()?'p':''}" data-g="${g}" aria-pressed="${g===gran()}">${g===60?'Por hora':'Cada '+g+' minutos'}</button>`).join('')}</div>`);$$('[data-g]',dlg).forEach(b=>b.onclick=()=>{J.no=1;cambiarAj({gran:+b.dataset.g});J.no=0;H.agenda.ya=0;dlg.close();pinta()})};
/* Mi día — página 1: elige una configuración y los días; página 2: crea configuraciones y conjuntos */
const CFC=['#8E6BEF','#1E9E6E','#3E6FC4','#E0653A','#C79200','#D2489B'];
function cfgs(){let c=todos('plantilla');if(!c.length&&!uno('visto-cfg')){J.no=1;[['Turno','turno',0],['Descanso','descanso',1],['Viaje','viaje',2]].forEach(([n,t,i])=>poner('plantilla',{n,tipo:t,color:CFC[i],ini:t==='turno'?'08:30':'09:00',items:[]},'cfg-'+t));poner('visto',{s:1},'visto-cfg');J.no=0;c=todos('plantilla')}return c.sort((a,b)=>(a.orden??9)-(b.orden??9)||a.n.localeCompare(b.n))}
const horasCfg=c=>{let m=aMin(c.ini||'09:00');return (c.items||[]).map(x=>{const h=x.fija||x.h||aHor(m);m=aMin(h)+(+x.min||15);return {...x,h}})};
const ICF=['sol','luna','fuerza','libro','gente','carro','corazon','planes','dinero','avion'];
function aplicaCfg(c,f){
  for(const p of todos('pend').filter(p=>p.cfg&&p.date===f))quitar(p.id);
  poner('dia',{...(uno('dia-'+f)||{}),date:f,tipo:c.tipo||'turno',cfg:c.id,proys:c.proys||[],hora:''},'dia-'+f);
  for(const it of horasCfg(c)){if(it.pid&&uno(it.pid)){const q=uno(it.pid),ya=q.tasks.find(t=>!t.done&&t.t===it.n);cambiar(it.pid,{tasks:ya?q.tasks.map(t=>t===ya?{...t,date:f,hora:it.h}:t):[...q.tasks,{id:uid(),t:it.n,done:false,date:f,hora:it.h,min:+it.min||30,quien:'yo',etapa:q.tasks.at(-1)?.etapa||'Pasos'}]})}
   else poner('pend',{n:it.n,date:f,hora:it.h,min:+it.min||15,tipo:'tarea',area:'planes',cfg:c.id})}}
const aplicaPl=aplicaCfg;
G.miDia=d=>{const f=d.d,ds=Array.from({length:28},(_,i)=>mas(hoy(),i)),sel=new Set([f]),cf=()=>cfgs();let ac=(uno('dia-'+f)||{}).cfg;if(!uno(ac))ac=(cf().find(x=>x.tipo===diaTipo(f)&&!(x.items||[]).length)||cf().find(x=>x.tipo===diaTipo(f))||cf()[0])?.id;let ed=null,ei=-1;
  const cDe=x=>{const id=(uno('dia-'+x)||{}).cfg,r=id&&D.m.get(id);return r&&!r.borrado&&r.tipo==='plantilla'?uno(id):null};
  const p1=()=>{const L=cf(),c=uno(ac);$('#pg1',dlg).innerHTML=`<h3>¿Cómo es tu día?</h3>
   <div class="cfr" role="group" aria-label="Tus configuraciones">${L.map(x=>`<button data-cf="${x.id}" class="${ac===x.id?'on':''}" aria-pressed="${ac===x.id}" style="--c:${x.color||CFC[0]}"><b>${x.ico?ic(x.ico,'currentColor',16):''}${esc(x.n)}</b><small>${(x.items||[]).length?(x.items.length+' act. · '+h12(x.ini||'09:00')):'Sin actividades'}</small></button>`).join('')}<button class="cfn" data-ir2 aria-label="Nueva configuración">${ic('mas','currentColor',18)}</button></div>
   ${c&&(c.items||[]).length?`<div class="cfp">${horasCfg(c).slice(0,4).map(x=>`<span><b>${h12(x.h)}</b> ${esc(x.n)}</span>`).join('')}${c.items.length>4?`<span class="xs">y ${c.items.length-4} más</span>`:''}</div>`:''}
   <p class="s" style="margin:6px 0 8px">Toca los días que son así</p><div class="mdg">${ds.map(x=>{const k=cDe(x);return `<button data-dd="${x}" class="${sel.has(x)?'on':''}" aria-pressed="${sel.has(x)}" aria-label="${fecha(x)}${k?', ahora: '+esc(k.n):''}" style="--c:${k?k.color:'transparent'}"><span>${fecha(x,{weekday:'narrow'})}</span><b>${+x.slice(8)}</b>${k?`<em>${esc(k.n)}</em>`:''}</button>`}).join('')}</div>
   <p class="xs" style="margin-top:6px">Abajo de cada número ves la configuración que ya tiene.</p>
   <button class="btn p" data-ap style="margin-top:12px;width:100%" ${c?'':'disabled'}>Poner ${c?'“'+esc(c.n)+'”':''} en ${sel.size} ${sel.size===1?'día':'días'}</button>`;
   $$('[data-cf]',dlg).forEach(b=>b.onclick=()=>{ac=b.dataset.cf;p1()});$('[data-ir2]',dlg).onclick=()=>{ed={n:'',tipo:'descanso',color:CFC[cf().length%CFC.length],ini:'09:00',items:[],proys:[]};p2();irPg(1)};
   $$('[data-dd]',dlg).forEach(b=>b.onclick=()=>{const x=b.dataset.dd;sel.has(x)?sel.size>1&&sel.delete(x):sel.add(x);p1()});
   $('[data-ap]',dlg).onclick=()=>{const c=uno(ac);if(!c)return;for(const x of sel)aplicaCfg(c,x);dlg.close();toast(`Listo: ${c.n} en ${sel.size} ${sel.size===1?'día':'días'}`);pinta()}};
  /* página 2: configuraciones y conjuntos */
  const p2=()=>{const g=$('#pg2',dlg);if(!ed){const cs=todos('conjunto');g.innerHTML=`<h3>Tus configuraciones</h3><p class="s">Arma cómo es cada tipo de día y elígelo rápido.</p>
    <div class="cfl">${cf().map(x=>`<button data-ec="${x.id}" style="--c:${x.color}"><i>${x.ico?ic(x.ico,'#fff',16):''}</i><span><b>${esc(x.n)}</b><small>${(x.items||[]).length} actividades · empieza ${h12(x.ini||'09:00')}</small></span>${ic('der','currentColor',16)}</button>`).join('')}</div>
    <button class="btn p" data-nc style="width:100%">${ic('mas','currentColor',18)}Nueva configuración</button>
    <h3 style="margin-top:10px">Tus conjuntos</h3><p class="s">Grupos que repites, como “Mañana”: levantarme, bañarme, desayunar.</p>
    <div class="cfl">${cs.map(x=>`<button data-ej="${x.id}"><span><b>${esc(x.n)}</b><small>${(x.items||[]).map(i=>esc(i.n)).join(' · ')}</small></span>${ic('der','currentColor',16)}</button>`).join('')||'<span class="xs">Aún no tienes conjuntos</span>'}</div>
    <button class="btn" data-nj style="width:100%">${ic('mas','currentColor',18)}Nuevo conjunto</button>`;
    $$('[data-ec]',dlg).forEach(b=>b.onclick=()=>{ed=JSON.parse(JSON.stringify(uno(b.dataset.ec)));ed.items=(ed.items||[]).map(({h,...r})=>r);p2();dlg.scrollTo({top:0})});
    $('[data-nc]',dlg).onclick=()=>{ei=-1;ed={n:'',tipo:'descanso',color:CFC[cf().length%CFC.length],ini:'09:00',items:[],proys:[]};p2();dlg.scrollTo({top:0})};
    $$('[data-ej]',dlg).forEach(b=>b.onclick=()=>{ed={conj:1,...JSON.parse(JSON.stringify(uno(b.dataset.ej)))};p2()});$('[data-nj]',dlg).onclick=()=>{ed={conj:1,n:'',items:[]};p2()};return}
   const cs=todos('conjunto'),pys=todos('proyecto').filter(p=>p.status!=='hecho'),hs=ed.conj?ed.items:horasCfg(ed);
   g.innerHTML=`<button class="back" data-vl>‹ Tus configuraciones</button><h3>${ed.conj?(ed.id?'Editar conjunto':'Nuevo conjunto'):(ed.id?'Editar configuración':'Nueva configuración')}</h3>
    <label class="lb" for="cn">Nombre</label><input class="cin" id="cn" maxlength="30" value="${esc(ed.n)}" placeholder="${ed.conj?'Ej. Mañana':'Ej. Descanso productivo'}">
    ${ed.conj?'':`<div class="lb">¿Qué tipo de día es?</div><div class="seg">${Object.entries(DT).map(([k,l])=>`<button data-tp="${k}" class="${ed.tipo===k?'on':''}" aria-pressed="${ed.tipo===k}">${l}</button>`).join('')}</div>
    <div class="lb">Color</div><div class="cco">${CFC.map(c=>`<button data-co="${c}" style="background:${c}" class="${ed.color===c?'on':''}" aria-label="Color" aria-pressed="${ed.color===c}"></button>`).join('')}</div>
    <div class="lb">Ícono</div><div class="cic2">${ICF.map(k=>`<button data-ico="${k}" class="${ed.ico===k?'on':''}" aria-pressed="${ed.ico===k}" aria-label="Ícono ${k}" style="--c:${ed.color}">${ic(k,'currentColor',20)}</button>`).join('')}</div>
    <div class="lb">Repetir cada semana</div><div class="rsem">${['L','M','M','J','V','S','D'].map((l,k)=>`<button data-ws="${k}" class="${(ed.dias||[]).includes(k)?'on':''}" aria-pressed="${(ed.dias||[]).includes(k)}" aria-label="${['lunes','martes','miércoles','jueves','viernes','sábado','domingo'][k]}" style="--c:${ed.color}">${l}</button>`).join('')}</div><p class="xs">Se pone sola en esos días durante las próximas 4 semanas, si el día no tiene otra.</p>`}
    <div class="lb">Actividades${ed.conj?'':', en orden'}</div><ol class="cia">${hs.map((x,i)=>ei===i?`<li class="ed"><input class="cin" data-en="${i}" value="${esc(x.n)}" maxlength="50" aria-label="Nombre"><div class="ehr">${ed.conj?'':`<label><span>Hora fija</span><input type="time" data-eh="${i}" value="${x.fija||''}"></label>`}<label><span>Minutos</span><input type="number" min="5" step="5" data-em="${i}" value="${+x.min||15}"></label><button class="btn p" data-eo="${i}">Listo</button></div></li>`:`<li>${ed.conj?'':`<span class="hh ${x.fija?'fj':''}">${h12(x.h)}</span>`}<button class="nn" data-ei="${i}" aria-label="Editar ${esc(x.n)}">${esc(x.n)}${x.pid&&uno(x.pid)?`<small>${esc(uno(x.pid).n)}</small>`:x.fija?'<small>hora fija</small>':''}</button><input type="number" inputmode="numeric" min="5" step="5" value="${+x.min||15}" data-mi="${i}" aria-label="Minutos de ${esc(x.n)}"><span class="xs">min</span><button class="ib" data-up="${i}" aria-label="Subir" ${i?'':'disabled'}>↑</button><button class="ib" data-rm="${i}" aria-label="Quitar ${esc(x.n)}">×</button></li>`).join('')||'<li class="xs">Agrega actividades abajo</li>'}</ol>
    <div class="gsv"><input id="na" maxlength="50" placeholder="Nueva actividad" aria-label="Nueva actividad"><button class="btn" data-aa>Agregar</button></div>
    ${!ed.conj&&cs.length?`<div class="lb">Agregar un conjunto</div><div class="ch3">${cs.map(x=>`<button data-ij="${x.id}">${ic('mas','currentColor',14)}${esc(x.n)}</button>`).join('')}</div>`:''}
    ${!ed.conj&&pys.length?`<div class="lb">Proyectos de ese día</div><div class="ch3">${pys.map(p=>`<button data-py="${p.id}" class="${(ed.proys||[]).includes(p.id)?'on':''}" aria-pressed="${(ed.proys||[]).includes(p.id)}" style="--c:${linP(p.id)}">${esc(p.n)}</button>`).join('')}</div>`:''}
    ${ed.conj?'':`<div class="cfh"><label for="ci"><b>¿A qué hora empiezas?</b><small>Con esto acomodo las horas de cada actividad</small></label><input type="time" id="ci" value="${ed.ini||'09:00'}"></div>`}
    <button class="btn p" data-gc style="width:100%;margin-top:10px">Guardar</button>${ed.id?`<div class="two"><button class="btn" data-du>Duplicar</button>${String(ed.id).startsWith('cfg-')?'<span></span>':'<button class="btn dash" data-bc>Borrar</button>'}</div>`:''}`;
   const lee=()=>{ed.n=$('#cn',dlg).value;$$('[data-en]',dlg).forEach(i=>ed.items[+i.dataset.en].n=i.value.trim()||ed.items[+i.dataset.en].n);$$('[data-eh]',dlg).forEach(i=>ed.items[+i.dataset.eh].fija=i.value||'');$$('[data-em]',dlg).forEach(i=>ed.items[+i.dataset.em].min=+i.value||15);if($('#ci',dlg))ed.ini=$('#ci',dlg).value||'09:00';$$('[data-mi]',dlg).forEach(i=>ed.items[+i.dataset.mi].min=+i.value||15)};
   $('[data-vl]',dlg).onclick=()=>{ed=null;ei=-1;p2()};
   $$('[data-ei]',dlg).forEach(b=>b.onclick=()=>{lee();ei=+b.dataset.ei;p2();$(`[data-en="${ei}"]`,dlg)?.focus()});$$('[data-eo]',dlg).forEach(b=>b.onclick=()=>{lee();ei=-1;p2()});
   $$('[data-ico]',dlg).forEach(b=>b.onclick=()=>{lee();ed.ico=ed.ico===b.dataset.ico?'':b.dataset.ico;p2()});
   $$('[data-ws]',dlg).forEach(b=>b.onclick=()=>{lee();const v=new Set(ed.dias||[]),k=+b.dataset.ws;v.has(k)?v.delete(k):v.add(k);ed.dias=[...v].sort();p2()});
   $('[data-du]',dlg)&&($('[data-du]',dlg).onclick=()=>{lee();const{id,conj,...o}=ed;ed={...JSON.parse(JSON.stringify(o)),conj,n:o.n+' (copia)'};p2();toast('Copia lista: cámbiale lo que quieras')});
   $$('[data-tp]',dlg).forEach(b=>b.onclick=()=>{lee();ed.tipo=b.dataset.tp;p2()});$$('[data-co]',dlg).forEach(b=>b.onclick=()=>{lee();ed.color=b.dataset.co;p2()});
   $$('[data-up]',dlg).forEach(b=>b.onclick=()=>{lee();const i=+b.dataset.up;[ed.items[i-1],ed.items[i]]=[ed.items[i],ed.items[i-1]];p2()});
   $$('[data-rm]',dlg).forEach(b=>b.onclick=()=>{lee();ed.items.splice(+b.dataset.rm,1);p2()});
   const add=()=>{lee();const v=$('#na',dlg).value.trim();if(!v)return;ed.items.push({n:v,min:15});p2();$('#na',dlg).focus()};$('[data-aa]',dlg).onclick=add;$('#na',dlg).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}};
   $$('[data-ij]',dlg).forEach(b=>b.onclick=()=>{lee();ed.items.push(...uno(b.dataset.ij).items.map(x=>({...x})));p2();toast('Conjunto agregado')});
   $$('[data-py]',dlg).forEach(b=>b.onclick=()=>{lee();const v=new Set(ed.proys||[]);v.has(b.dataset.py)?v.delete(b.dataset.py):v.add(b.dataset.py);ed.proys=[...v];p2()});
   $('[data-gc]',dlg).onclick=()=>{lee();if(!ed.n.trim())return toast('Ponle nombre');const{conj,...o}=ed;o.n=o.n.trim();
     if(conj){poner('conjunto',o,o.id||uid());toast('Conjunto guardado')}else{const id=o.id||uid();poner('plantilla',o,id);ac=id;let k=0;if((o.dias||[]).length){const c=uno(id);for(let i=0;i<28;i++){const x=mas(hoy(),i);if(o.dias.includes((aD(x).getDay()+6)%7)&&!(uno('dia-'+x)||{}).cfg){aplicaCfg(c,x);k++}}}toast(k?`Guardada y puesta en ${k} días`:'Configuración guardada');p1();pinta()}ed=null;ei=-1;p2()};
   $('[data-bc]',dlg)&&($('[data-bc]',dlg).onclick=()=>{quitar(ed.id);if(ac===ed.id)ac=cf()[0]?.id;ed=null;p1();p2();toast('Borrado')})};
  hoja(`<div class="bar"><button class="ib" data-cerrar aria-label="Cerrar sin guardar">×</button><span class="tt">Mi día</span><i></i></div><div class="pgs" id="pgs"><section class="pg" id="pg1" aria-label="Cómo es tu día"></section><section class="pg" id="pg2" aria-label="Configura tus días"></section></div><div class="pdt" role="tablist"><button class="on" data-pg="0" aria-label="Elegir días"></button><button data-pg="1" aria-label="Configurar"></button></div>`);
  $('[data-cerrar]',dlg).onclick=()=>dlg.close();const g=$('#pgs',dlg),irPg=i=>g.scrollTo({left:i*g.clientWidth,behavior:'smooth'});$$('[data-pg]',dlg).forEach(b=>b.onclick=()=>irPg(+b.dataset.pg));
  let pi=0;g.onscroll=()=>{const i=Math.round(g.scrollLeft/g.clientWidth);if(i!==pi){pi=i;dlg.scrollTo({top:0,behavior:'smooth'})}$$('.pdt button',dlg).forEach((x,j)=>x.classList.toggle('on',i===j))};p1();p2()};
function ponHora(k,id,hora,ex={}){
  if(k==='pend'){const p=uno(id);cambiar(id,{hora,...(p.date?{}:{date:agF()}),...ex});return}
  const[pid,tid]=id.split(':');cambiar(pid,{tasks:uno(pid).tasks.map(t=>t.id===tid?{...t,hora,...(hora&&!ex.date?{date:t.date&&t.date>=hoy()?t.date:agF()}:{}),...ex}:t)});
}
function verB(k,id){
  const b=k==='pend'?(({...uno(id),t:uno(id).n})):(()=>{const[p,t]=id.split(':');return uno(p).tasks.find(x=>x.id===t)})(),n=b.t,g=gran();
  hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">${esc(n)}</span><button class="gu" data-ok>Guardar</button></div><div class="fm"><div class="f"><label for="bn">Nombre</label><input id="bn" maxlength="80" value="${esc(n)}"></div><div class="f"><label for="bh">Empieza</label><input id="bh" type="time" step="${g*60}" value="${b.hora||''}"></div><div class="f"><label for="bm">Minutos</label><input id="bm" inputmode="numeric" value="${b.min||''}"></div></div><div class="ch3 cl">${[15,30,45,60,90,120].map(x=>`<button data-m="${x}" class="${+b.min===x?'on':''}">${x<60?x+' min':x/60+' h'}</button>`).join('')}</div><div class="two"><button class="btn p" data-h>${k==='pend'?'Hecho':'Ya lo hice'}</button><button class="btn" data-p>Posponer</button></div><button class="btn" data-q>Quitar del horario</button>${k==='tar'?'<button class="btn" data-e>Editar actividad</button><button class="btn d" data-d>Quitar de la agenda</button>':''}`);
  const $d=s=>$(s,dlg);$d('[data-x]').onclick=()=>dlg.close();$$('[data-m]',dlg).forEach(x=>x.onclick=()=>{$d('#bm').value=x.dataset.m;$$('[data-m]',dlg).forEach(y=>y.classList.toggle('on',y===x))});
  $d('[data-ok]').onclick=()=>{const h=$d('#bh').value,m=num($d('#bm').value)||b.min,nn=$d('#bn').value.trim();if(nn&&nn!==n){if(k==='pend')cambiar(id,{n:nn});else{const[p,t]=id.split(':');cambiar(p,{tasks:uno(p).tasks.map(x=>x.id===t?{...x,t:nn}:x)})}}ponHora(k,id,h,{min:m});dlg.close();pinta()};
  $d('[data-q]').onclick=()=>{ponHora(k,id,'');toast('Ya no tiene hora');dlg.close();pinta()};
  $d('[data-h]').onclick=()=>{dlg.close();k==='pend'?hecho(id):(pasoHecho(...id.split(':'),true),pinta())};
  $d('[data-p]').onclick=()=>{dlg.close();k==='pend'?G.luego({r:id}):moverPaso(...id.split(':'))};
  if($d('[data-e]'))$d('[data-e]').onclick=()=>fPaso(...id.split(':'));if($d('[data-d]'))$d('[data-d]').onclick=()=>{ponHora(k,id,'',{date:''});toast('Lo quité de la agenda. Sigue en su proyecto');dlg.close();pinta()};
}
Object.assign(G,{
  gran:d=>{J.no=1;cambiarAj({gran:+d.n});J.no=0;H.agenda.ya=0;pinta()},agD:d=>{agD=d.d;H.agenda.ya=0;pinta()},
  temA_:d=>{const x=temas(agF()).find(y=>y.id===d.k);if(!x)return;const s=libre(agF(),x.min),op=s===null?[]:[s,libre(agF(),x.min,s+60),libre(agF(),x.min,Math.max(s+120,18*60))].filter((v,i,l)=>v!==null&&l.indexOf(v)===i);
    hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">${esc(x.n)}</span><i></i></div>${x.p?`<p class="s">${esc(x.p.n)} · ${x.min} min${x.t.det?'. '+esc(x.t.det).slice(0,140):''}</p>`:''}<div class="lbl">¿A qué hora?</div><div class="ch3 cl">${op.map(v=>`<button data-h="${aHor(v)}">${h12(aHor(v))}</button>`).join('')}</div><div class="fm"><div class="f"><label for="th">Otra hora</label><input id="th" type="time"></div></div><div class="two"><button class="btn" data-p>Posponer</button><button class="btn" data-q>Quitar de hoy</button></div>${x.p?'<button class="btn" data-o>Ya lo hice</button>':''}`);
    const pon=h=>{x.pend?ponHora('pend',x.pend.id,h):ponHora('tar',x.p.id+':'+x.t.id,h,{date:agF()});toast('Agendado: '+h12(h));dlg.close();pinta()};
    $('[data-x]',dlg).onclick=()=>dlg.close();$$('[data-h]',dlg).forEach(b=>b.onclick=()=>pon(b.dataset.h));$('#th').onchange=e=>e.target.value&&pon(e.target.value);
    $('[data-p]',dlg).onclick=()=>{dlg.close();x.pend?G.luego({r:x.pend.id}):moverPaso(x.p.id,x.t.id)};
    $('[data-q]',dlg).onclick=()=>{x.pend?cambiar(x.pend.id,{date:''}):cambiar(x.p.id,{tasks:x.p.tasks.map(t=>t.id===x.t.id?{...t,date:''}:t)});toast('Quitado de este día');dlg.close();pinta()};
    if($('[data-o]',dlg))$('[data-o]',dlg).onclick=()=>{pasoHecho(x.p.id,x.t.id,true);dlg.close();pinta()}},
  agN:()=>{const m=metaDe(agF());if(!m)return fPend(null,{date:agF(),areas:['planes']});fPaso(m);setTimeout(()=>{const i=$('#f-date',dlg);if(i&&!i.value)i.value=agF()},30)},
  meta:d=>{ // cambiar la meta mueve lo de la meta anterior y trae lo de la nueva
    const f=agF(),a=metaDe(f);if(a===d.k)return;const mt={...(aj().meta||{}),[f]:d.k};cambiarAj({meta:mt});let ido=0,llega=0;
    if(a){const p=uno(a);cambiar(a,{tasks:p.tasks.map(t=>!t.done&&t.date===f&&!t.hora?(ido++,{...t,date:mas(f,1),mv:hoy()}):t)})}
    const p=uno(d.k),cap_=capaz(f);let us=minsDe(f);cambiar(d.k,{tasks:p.tasks.map(t=>{if(t.done||t.date===f||us>=cap_)return t;if(t.date&&t.date<f||!t.date||t.date>f){us+=+t.min||20;llega++;return{...t,date:f}}return t})});
    toast(`Meta: ${p.n}.${llega?` Traje ${llega} ${llega===1?'actividad':'actividades'}.`:''}${ido?` Pasé ${ido} a mañana.`:''}`);pinta()},
  horaP:d=>{ // hora para una burbuja de Hoy
    const[k,...r]=d.r.split(':'),es=k==='tar'?'tar':uno(d.r)?.tipo?'pend':'';if(!es)return toast('A esto no se le puede poner hora');const id=es==='tar'?r.join(':'):d.r,b=es==='tar'?uno(r[0]).tasks.find(t=>t.id===r[1]):uno(d.r),n=new Date(),base=Math.ceil((n.getHours()*60+n.getMinutes())/15)*15;
    hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">¿A qué hora?</span><i></i></div><p class="s">La burbuja crece mientras se acerca la hora.</p><div class="ch3 cl">${[30,60,120,180].map(x=>base+x<1440?`<button data-h="${aHor(base+x)}">${h12(aHor(base+x))}</button>`:'').join('')}</div><div class="fm"><div class="f"><label for="hp">Otra hora</label><input id="hp" type="time" value="${b.hora||''}"></div></div>${b.hora?'<button class="btn" data-q>Quitar la hora</button>':''}`);
    const pon=h=>{ponHora(es,id,h,es==='tar'?{date:hoy()}:{});toast(h?'A las '+h12(h):'Sin hora');dlg.close();pinta()};$('[data-x]',dlg).onclick=()=>dlg.close();$$('[data-h]',dlg).forEach(x=>x.onclick=()=>pon(x.dataset.h));$('#hp').onchange=e=>e.target.value&&pon(e.target.value);if($('[data-q]',dlg))$('[data-q]',dlg).onclick=()=>pon('')}
});
/* Mes: línea de cumplimiento */
function cumple_(f){let p=0,h=0;for(const x of todos('proyecto'))for(const t of x.tasks||[])if(t.date===f){p++;if(t.done)h++}for(const x of todos('pend'))if(x.date===f&&x.tipo==='tarea'&&!x.repeat){p++;if(x.done)h++}const s=uno('sem-'+lunes(f));if(s)for(const i of s.it)if(i.d===f){p++;if(i.ok)h++}return{p,h}}
function lineaCum(m){
  const h=hoy(),n=new Date(+m.slice(0,4),+m.slice(5),0).getDate(),ds=Array.from({length:n},(_,i)=>m+'-'+p2(i+1)),v=ds.map(d=>d<=h?{d,...cumple_(d)}:null).filter(x=>x&&x.p),X=d=>16+(+d.slice(8)-1)/(n-1)*318,Y=q=>104-q*88;
  if(!v.length)return `<section><h2>Cumplimiento</h2><div class="card pad"><p class="s">Cuando planees y termines actividades en ${fecha(m+'-01',{month:'long'})}, aquí verás qué porcentaje cumpliste cada día.</p></div></section>`;
  const pt=v.map(x=>[X(x.d),Y(x.h/x.p)]),tot=suma(v,x=>x.h)/suma(v,x=>x.p),u=v.slice(-7),tu=suma(u,x=>x.h)/suma(u,x=>x.p);
  return `<section><h2>Cumplimiento</h2><div class="card cumg"><div class="top" style="padding:14px 16px 0"><div><b style="font-size:30px;font-weight:800">${Math.round(tot*100)}%</b><span class="xs"> de lo planeado este mes</span></div><span class="xs">${suma(v,x=>x.h)} de ${suma(v,x=>x.p)}</span></div><svg role="img" aria-label="Cumplimiento diario del mes, promedio ${Math.round(tot*100)} por ciento" viewBox="0 0 350 124" style="display:block;width:100%"><line x1="16" x2="334" y1="${Y(.8)}" y2="${Y(.8)}" stroke="#1E7A57" stroke-dasharray="4 4" stroke-width="1.500"/><text x="334" y="${Y(.8)-5}" text-anchor="end" font-size="11" fill="#1E7A57">meta 80%</text>${pt.length>1?`<polyline points="${pt.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#5B2FA6" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`:''}${pt.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="${v[i].h/v[i].p>=.8?'#1E7A57':v[i].h/v[i].p>=.5?'#C79200':'#E0653A'}"/>`).join('')}${[1,8,15,22,n].map(d=>`<text x="${X(m+'-'+p2(d))}" y="121" text-anchor="middle" font-size="11" fill="#5E5273">${d}</text>`).join('')}</svg><p class="s" style="padding:0 16px 14px">${v.length<4?'Con unos días más verás la tendencia.':tu>=tot+.05?'Vas mejorando esta semana.':tu<=tot-.1?'Esta semana bajó. Quizá planeaste de más: prueba con menos actividades.':'Vas parejo.'}</p></div></section>`;
}
V.mes=(f=>a=>f.call(V,a)+lineaCum(vm))(V.mes);
/* Hoy: la burbuja crece cuando se acerca su hora */
const crece=p=>{if(!p.hora||p.d!==0||oT)return 0;const n=new Date(),q=aMin(p.hora)-(n.getHours()*60+n.getMinutes());return q<-30?0:q<=0?26:q>=180?0:Math.round(26*(1-q/180))};
setInterval(()=>{if(document.body.dataset.p==='orbita'&&!dlg.open&&!document.hidden)orbPinta()},6e4);
