'use strict';
/* Agenda: a la izquierda lo que toca, a la derecha las 24 horas. */
P.agenda='<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M8 17h6"/>';P.alarma='<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.500 2M5 4L2.500 6.500M19 4l2.500 2.500"/>';
const GR=[15,30,45,60],gran=()=>+aj().gran||30,ZM=[.6,1.5],zoom=()=>Math.min(ZM[1],Math.max(ZM[0],+aj().zoom||.8)),pxm=()=>58*zoom()/gran();let agB=0;
let agD='';const agF=()=>agD||hoy();
const aMin=h=>{if(!h)return null;const[a,b]=h.split(':').map(Number);return a*60+b},aHor=m=>p2(Math.floor(m/60)%24)+':'+p2(m%60);
const h12=h=>{const m=aMin(h),a=Math.floor(m/60);return `${a%12||12}:${p2(m%60)} ${a<12?'a. m.':'p. m.'}`};
const metaDe=f=>{const m=(aj().meta||{})[f];if(m&&uno(m)?.status==='activo')return m;const c={};for(const{p,t}of pasosDe(f))if(!t.done)c[p.id]=(c[p.id]||0)+1;return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||''};
function bloques(f){ // todo lo que tiene hora ese día
  const o=[];for(const p of todos('proyecto'))for(const t of p.tasks||[])if(t.hora&&t.date===f)o.push({k:'tar',id:p.id+':'+t.id,n:nomMD(t),sub:p.n,h:t.hora,min:+t.min||30,done:t.done,c:t.color||clsDe(t.cls||clsP(p)).c,cls:t.cls||clsP(p)});
  for(const p of todos('pend'))if(p.hora&&!p.done&&(p.date===f||(!p.date&&f===hoy())))o.push({k:'pend',id:p.id,n:p.n,sub:clsDe(clsI(p)).n,h:p.hora,min:+p.min||15,c:colI(p),cls:clsI(p)});
  return o.sort((a,b)=>a.h.localeCompare(b.h));
}
function temas(f){ // lo de hoy sin hora, primero la meta
  const m=metaDe(f),o=pasosDe(f).filter(x=>!x.t.hora&&!x.t.done).map(({p,t})=>({id:p.id+':'+t.id,n:nomMD(t),p,t,min:+t.min||20}));
  const mp=uno(m);if(mp)for(const t of mp.tasks)if(!t.done&&!t.hora&&!o.some(x=>x.t.id===t.id&&x.p.id===m)&&o.filter(x=>x.p.id===m).length<5)o.push({id:m+':'+t.id,n:nomMD(t),p:mp,t,min:+t.min||20,sig:1});
  for(const p of todos('pend'))if(!p.done&&!p.hora&&p.date===f&&p.tipo==='tarea')o.push({id:'pend:'+p.id,n:p.n,pend:p,min:15});
  return o.sort((a,b)=>(b.p?.id===m)-(a.p?.id===m)||(a.sig||0)-(b.sig||0));
}
const libre=(f,min,desde)=>{const bs=bloques(f),g=gran();let s=Math.ceil(Math.max(desde??(f===hoy()?new Date().getHours()*60+new Date().getMinutes():8*60),6*60)/g)*g;for(;s+min<=24*60;s+=g)if(!bs.some(b=>{const a=aMin(b.h);return s<a+b.min&&a<s+min}))return s;return null};
let agSel='';
V.agenda=()=>{
  const h=hoy(),f=agF(),A0=agIni(f),l0=mas(f,-((aD(f).getDay()+6)%7)),ds=Array.from({length:7},(_,i)=>mas(l0,i)),m=metaDe(f),ac=todos('proyecto').filter(p=>p.status==='activo'),ts=temas(f).filter(x=>!x.sig||ac.length<2||x.p?.id===m),bs=bloques(f),tu=diaTipo(f)==='turno',F_=FRA[fraseI()];
  const pa=ts.filter(x=>x.id!==agSel);
  return `<div class="agv" style="--z:${zoom()}"><a class="back" href="#agenda">‹ ${fecha(f,{month:'long'})}</a><div class="ah"><h1>${f===h?'Hoy':fecha(f,{weekday:'long',day:'numeric'})}</h1><button class="azm" data-a="zoomA" aria-label="Tamaño de la agenda: ${Math.round(zoom()*100)}%. Cambiar">${Math.round(zoom()*100)}%</button><div class="tg" role="group" aria-label="Modo"><button data-a="temaP" data-k="dia" class="${noche()?'':'on'}" aria-label="Modo de día" aria-pressed="${!noche()}">${ic('sol','currentColor',18)}</button><button data-a="temaP" data-k="noche" class="${noche()?'on':''}" aria-label="Modo oscuro" aria-pressed="${noche()}">${ic('luna','currentColor',18)}</button></div></div>
  <div class="a7">${ds.map(d=>`<button data-a="agD" data-d="${d}" class="${d===f?'on':''}" aria-pressed="${d===f}" aria-label="${fecha(d)}"><span>${fecha(d,{weekday:'narrow'})}</span><b>${+d.slice(8)}</b>${bloques(d).length||pasosDe(d).length?'<i></i>':''}${diaTipo(d)!=='turno'?`<em class="t-${diaTipo(d)}"></em>`:''}</button>`).join('')}</div>
  <button class="adi" data-a="miDia" data-d="${f}"><span><b>${f===h?'Hoy':fecha(f,{weekday:'long'})}</b> · ${DT[diaTipo(f)]}${tu?' de 10 a 22':''}</span><em>Mi día ›</em></button>
  <div class="aca"><div class="bnd" id="bnd"><button class="amas" data-a="agN" aria-label="Agregar actividad">${ic('mas','currentColor',22)}</button><button class="pac ${agB?'on':''}" data-a="burA" aria-expanded="${!!agB}" aria-controls="bur"><span>${ts.length?`<b>${ts.length}</b> por acomodar`:'Todo acomodado'}</span>${ic('der','currentColor',16)}</button>${agB?`<div class="bur" id="bur" role="dialog" aria-label="Actividades de este día sin hora"><p class="xs">Arrástrala a una hora, o tócala y luego toca la hora</p><div class="bul">${ts.map(x=>`<button class="fi ${agSel===x.id?'sel':''}" data-i="${x.id}" style="--c:${x.p?linP(x.p.id):'#F7D774'}" aria-label="${esc(x.n)}, ${x.min} minutos">${esc(x.n)}<small>${x.min}′</small></button>`).join('')||'<span class="xs">No hay nada sin hora. Toca + para agregar</span>'}</div></div>`:''}${agSel&&!agB?(()=>{const x=ts.find(y=>y.id===agSel);return x?`<button class="fi sel" data-i="${x.id}" style="--c:${x.p?linP(x.p.id):'#F7D774'}">${esc(x.n)}</button>`:''})():''}<button class="gch" data-a="granC" aria-label="Ver la agenda cada ${gran()===60?'hora':gran()+' minutos'}. Cambiar">${ic('reloj','currentColor',16)}<span>${gran()===60?'1 h':gran()+'′'}</span></button></div>
  ${agSel?'<p class="hin">Toca la hora donde va</p>':''}
  <div class="hsc" id="hsc"><div class="hrs" id="hrs" style="height:${(1440-A0)*pxm()}px">${tu&&A0<1320?`<div class="turno" style="top:${Math.max(0,600-A0)*pxm()}px;height:${(1320-Math.max(600,A0))*pxm()}px"></div>`:''}${Array.from({length:(1440-A0)/gran()},(_,i)=>{const t=A0+i*gran();return `<div class="sl ${t%60?'':'hh'}" data-m="${t}" style="top:${(t-A0)*pxm()}px;height:${gran()*pxm()}px">${t%60?'':`<span>${t/60}</span>`}</div>`}).join('')}${f===h&&new Date().getHours()*60>=A0?`<i class="ya" style="top:${(new Date().getHours()*60+new Date().getMinutes()-A0)*pxm()}px"></i>`:''}${bs.map(b=>`<div class="bq2 ${b.done?'ok':''} ${b.min*pxm()<40?'ch':''}" data-k="${b.k}" data-i="${b.id}" role="button" tabindex="0" aria-label="${esc(b.n)}, ${h12(b.h)}, ${b.min} minutos" style="top:${(aMin(b.h)-A0)*pxm()}px;height:${Math.max(26,b.min*pxm()-3)}px;--c:${b.c}"><b>${esc(b.n)}</b><span>${b.h}</span></div>`).join('')}</div></div></div></div>`;
};
let arr=null,fant=null;document.addEventListener('touchmove',e=>{if(arr?.on||fant?.on)e.preventDefault()},{passive:false});
/* la agenda empieza a las 6 (configurable) o una hora antes de la primera actividad */
let A0g=360;const agIni=f=>{const b=bloques(f),c=(aj().ini0??6)*60,p=b.length?Math.min(...b.map(x=>aMin(x.h)))-60:c;return A0g=Math.max(0,Math.floor(Math.min(c,p)/60)*60)};
const minDe=y=>{const z=$('#hrs').getBoundingClientRect(),g=gran();return Math.max(A0g,Math.min(1440-g,A0g+Math.round((y-z.top)/pxm()/g)*g))};
let rueda=0;const borde=y=>{cancelAnimationFrame(rueda);const sc=$('#hsc'),r=sc?sc.getBoundingClientRect():{top:120,bottom:innerHeight-130},v=y<r.top+50?-12:y>r.bottom-60?12:0;if(v)rueda=requestAnimationFrame(function f(){sc?sc.scrollBy(0,v):scrollBy(0,v);rueda=requestAnimationFrame(f)})};
H.agenda=()=>{
  const z=$('#hrs');if(!z)return;if(!H.agenda.ya&&(!agD||agD===hoy())){H.agenda.ya=1;const n=new Date(),sc=$('#hsc');if(sc)sc.scrollTop=Math.max(0,(n.getHours()*60+n.getMinutes()-60-A0g)*pxm())}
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
    e.onpointermove=v=>{if(!arr||arr.e!==e)return;if(!arr.on){if(Math.abs(v.clientY-arr.y0)>8){clearTimeout(arr.t);arr=null}return}const g=gran()*pxm(),sc=$('#hsc'),ds=sc?sc.scrollTop-(arr.s0??sc.scrollTop):0;if(sc&&arr.s0==null)arr.s0=sc.scrollTop;const top=Math.max(0,Math.min((1440-A0g)*pxm()-g,Math.round((arr.t0+v.clientY-arr.y0+ds)/g)*g));e.style.top=top+'px';$('span',e).textContent=aHor(A0g+Math.round(top/pxm()));borde(v.clientY)};
    const fin=v=>{if(!arr||arr.e!==e)return;clearTimeout(arr.t);cancelAnimationFrame(rueda);const a=arr;arr=null;if(!a.on){if(v.type==='pointerup')verB(e.dataset.k,e.dataset.i);return}e.classList.remove('arr');const h=aHor(A0g+Math.round(parseFloat(e.style.top)/pxm()));ponHora(e.dataset.k,e.dataset.i,h);toast(h12(h));pinta()};
    e.onpointerup=fin;e.onpointercancel=fin;e.onkeydown=v=>{if(v.key==='Enter')verB(e.dataset.k,e.dataset.i);if(v.key==='ArrowUp'||v.key==='ArrowDown'){v.preventDefault();const b=bloques(agF()).find(x=>x.id===e.dataset.i);ponHora(e.dataset.k,e.dataset.i,aHor(Math.max(0,Math.min(1440-gran(),aMin(b.h)+(v.key==='ArrowUp'?-gran():gran())))));pinta();$(`.bq2[data-i="${e.dataset.i}"]`)?.focus()}};
  });
};
function pone(id,h){const x=temas(agF()).find(y=>y.id===id);agSel='';if(!x)return pinta();x.pend?ponHora('pend',x.pend.id,h):ponHora('tar',x.p.id+':'+x.t.id,h,{date:agF()});toast(h12(h));pinta()}
G.burA=()=>{agB=!agB;pinta()};
G.zoomA=()=>{const dib=()=>{const z=zoom();hoja(`<span class="tt">Tamaño de la agenda</span><p class="s">Lo que elijas se queda fijo.</p><div class="zmr"><button class="ib" data-zm="-1" aria-label="Más chico">A−</button><input type="range" id="zr" min="${ZM[0]*100}" max="${ZM[1]*100}" step="5" value="${Math.round(z*100)}" aria-label="Tamaño"><button class="ib" data-zm="1" aria-label="Más grande">A+</button></div><p class="mon2" id="zv">${Math.round(z*100)}%</p><button class="btn" data-zr style="width:100%">Volver a 80%</button><div class="lb" style="margin-top:14px">La agenda empieza a las</div><div class="seg">${[4,5,6,7,8].map(n=>`<button data-i0="${n}" class="${(aj().ini0??6)===n?'on':''}" aria-pressed="${(aj().ini0??6)===n}">${n} a.m.</button>`).join('')}</div><p class="xs">Si tienes algo más temprano, empieza una hora antes de eso.</p>`);
  $$('[data-i0]',dlg).forEach(b=>b.onclick=()=>{J.no=1;cambiarAj({ini0:+b.dataset.i0});J.no=0;H.agenda.ya=0;pinta();$$('[data-i0]',dlg).forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)})});
  const pon=v=>{v=Math.min(ZM[1]*100,Math.max(ZM[0]*100,v));J.no=1;cambiarAj({zoom:v/100});J.no=0;$('#zr',dlg).value=v;$('#zv',dlg).textContent=v+'%';pinta()};
  $('#zr',dlg).oninput=e=>pon(+e.target.value);$$('[data-zm]',dlg).forEach(b=>b.onclick=()=>pon(Math.round(zoom()*100)+5*+b.dataset.zm));$('[data-zr]',dlg).onclick=()=>pon(80)};dib()};
G.granC=()=>{hoja(`<span class="tt">¿Cómo quieres ver tu agenda?</span><div class="stack">${GR.map(g=>`<button class="btn ${g===gran()?'p':''}" data-g="${g}" aria-pressed="${g===gran()}">${g===60?'Por hora':'Cada '+g+' minutos'}</button>`).join('')}</div>`);$$('[data-g]',dlg).forEach(b=>b.onclick=()=>{J.no=1;cambiarAj({gran:+b.dataset.g});J.no=0;H.agenda.ya=0;dlg.close();pinta()})};
/* Mi día — Actividad < Configuración (conjunto con tiempo esperado) < Rutina (configuraciones dentro de un horario) */
const CFC=COLS;const ICF=['sol','luna','fuerza','libro','gente','carro','corazon','planes','dinero','avion'];
function cfgs(){let c=todos('plantilla');if(!c.length&&!uno('visto-cfg')){J.no=1;[['Turno','turno',0,'10:00','22:00'],['Descanso','descanso',1,'09:00','21:00'],['Viaje','viaje',2,'08:00','22:00']].forEach(([n,t,i,a,b])=>poner('plantilla',{n,tipo:t,color:CFC[i],ini:a,fin:b,confs:[],items:[]},'cfg-'+t));poner('visto',{s:1},'visto-cfg');J.no=0;c=todos('plantilla')}return c.sort((a,b)=>(a.orden??9)-(b.orden??9)||a.n.localeCompare(b.n))}
const durA=x=>x.ini&&x.fin?Math.max(5,aMin(x.fin)-aMin(x.ini)):(+x.min||15);
const confItems=c=>(c?.items||[]).map(x=>{const a=x.aid&&uno(x.aid);return a?{...x,...a,aid:x.aid}:x});
const tEsp=c=>suma(confItems(c),durA);
const rutItems=r=>[...(r.confs||[]).map(uno).filter(Boolean).flatMap(c=>confItems(c).map(x=>({...x,conf:c.n}))),...(r.items||[])];
const horasCfg=r=>{let m=aMin(r.ini||'09:00');return rutItems(r).map(x=>{const h=x.fija||x.ini||x.h||aHor(m),d=durA(x);m=Math.max(m,aMin(h)+d);return {...x,h,min:d}})};
const mm=n=>n>=60?`${Math.floor(n/60)} h${n%60?' '+n%60+' min':''}`:n+' min';
function aplicaCfg(r,f){
  for(const p of todos('pend').filter(p=>p.cfg===r.id&&p.date===f))quitar(p.id);
  const d=uno('dia-'+f)||{},cs=[...new Set([...(d.cfgs||(d.cfg?[d.cfg]:[])),r.id])].filter(x=>uno(x));
  poner('dia',{...d,date:f,tipo:r.tipo||d.tipo||'turno',cfg:r.id,cfgs:cs,proys:[...new Set([...(d.proys||[]),...(r.proys||[])])],hora:''},'dia-'+f);
  for(const it of horasCfg(r)){const o={cls:it.cls||'',color:it.color||''};if(it.pid&&uno(it.pid)){const q=uno(it.pid),ya=q.tasks.find(t=>!t.done&&t.t===it.n);cambiar(it.pid,{tasks:ya?q.tasks.map(t=>t===ya?{...t,date:f,hora:it.h,...o}:t):[...q.tasks,{id:uid(),t:it.n,done:false,date:f,hora:it.h,min:it.min,quien:'yo',etapa:q.tasks.at(-1)?.etapa||'Pasos',...o}]})}
   else poner('pend',{n:it.n,date:f,hora:it.h,min:it.min,tipo:'tarea',area:'planes',cfg:r.id,...o})}}
function quitaRut(f){const d=uno('dia-'+f)||{};for(const p of todos('pend').filter(p=>p.cfg&&p.date===f))quitar(p.id);poner('dia',{...d,date:f,cfg:'',cfgs:[]},'dia-'+f)}
const aplicaPl=aplicaCfg;
G.miDia=d=>{const f=d.d,ds=Array.from({length:28},(_,i)=>mas(hoy(),i)),sel=new Set([f]),cf=()=>cfgs();let ac=(uno('dia-'+f)||{}).cfg;if(!uno(ac))ac=(cf().find(x=>x.tipo===diaTipo(f))||cf()[0])?.id;let ed=null,ei=-1,sec='rut';
  const rDe=x=>{const dd=uno('dia-'+x)||{};return (dd.cfgs||(dd.cfg?[dd.cfg]:[])).map(id=>{const r=D.m.get(id);return r&&!r.borrado&&r.tipo==='plantilla'?uno(id):null}).filter(Boolean)};
  const p1=()=>{const L=cf(),c=uno(ac);$('#pg1',dlg).innerHTML=`<h3>Tus días</h3><p class="s">Elige una rutina y toca los días en que la haces.</p>
   <div class="cfr" role="group" aria-label="Tus rutinas">${L.map(x=>`<button data-cf="${x.id}" class="${ac===x.id?'on':''}" aria-pressed="${ac===x.id}" style="--c:${x.color||CFC[0]}"><b>${x.ico?ic(x.ico,'currentColor',16):''}${esc(x.n)}</b><small>${h12(x.ini||'09:00')}–${h12(x.fin||'21:00')}</small></button>`).join('')}<button class="cfn" data-ir2 aria-label="Nueva rutina">${ic('mas','currentColor',18)}</button></div>
   ${c?`<div class="cfp">${horasCfg(c).slice(0,5).map(x=>`<span><b>${h12(x.h)}</b> <i class="cdot" style="background:${colI(x)}"></i>${esc(x.n)}</span>`).join('')||'<span class="xs">Esta rutina aún no tiene configuraciones. Ármala en la otra página →</span>'}${rutItems(c).length>5?`<span class="xs">y ${rutItems(c).length-5} más</span>`:''}</div>`:''}
   <div class="mdg">${ds.map(x=>{const k=rDe(x);return `<button data-dd="${x}" class="${sel.has(x)?'on':''}" aria-pressed="${sel.has(x)}" aria-label="${fecha(x)}${k.length?', ahora: '+k.map(y=>esc(y.n)).join(', '):''}" style="--c:${k[0]?.color||'transparent'}"><span>${fecha(x,{weekday:'narrow'})}</span><b>${+x.slice(8)}</b>${k.length?`<em>${esc(k[0].n)}${k.length>1?' +'+(k.length-1):''}</em>`:''}</button>`}).join('')}</div>
   <div class="two" style="margin-top:12px"><button class="btn dash" data-qr>Quitar rutinas</button><button class="btn p" data-ap ${c?'':'disabled'}>Poner en ${sel.size} ${sel.size===1?'día':'días'}</button></div>`;
   $$('[data-cf]',dlg).forEach(b=>b.onclick=()=>{ac=b.dataset.cf;p1()});$('[data-ir2]',dlg).onclick=()=>{sec='rut';ed=nueva('rut');p2();irPg(1)};
   $$('[data-dd]',dlg).forEach(b=>b.onclick=()=>{const x=b.dataset.dd;sel.has(x)?sel.size>1&&sel.delete(x):sel.add(x);p1()});
   $('[data-ap]',dlg).onclick=()=>{const c=uno(ac);if(!c)return;for(const x of sel)aplicaCfg(c,x);dlg.close();toast(`Listo: ${c.n} en ${sel.size} ${sel.size===1?'día':'días'}`);pinta()};
   $('[data-qr]',dlg).onclick=()=>{for(const x of sel)quitaRut(x);toast('Quité las rutinas de esos días');pinta();p1()}};
  const nueva=t=>t==='rut'?{t,n:'',tipo:'descanso',color:CFC[cf().length%CFC.length],ini:'09:00',fin:'21:00',confs:[],items:[],proys:[]}:t==='conf'?{t,n:'',items:[]}:{t,n:'',ak:'sen',color:'',cls:'salud',pid:'',modo:'dur',min:30,ini:'',fin:''};
  /* página 2: Rutinas · Configuraciones · Actividades */
  const p2=()=>{const g=$('#pg2',dlg);
   if(!ed){const acts=todos('actividad').sort((a,b)=>prio(a.cls)-prio(b.cls)||a.n.localeCompare(b.n)),cs=todos('conjunto'),T={rut:'Rutinas',conf:'Configuraciones',act:'Actividades'};
    const L={rut:cf().map(x=>`<button data-ed="rut:${x.id}" style="--c:${x.color}"><i>${x.ico?ic(x.ico,'#fff',16):''}</i><span><b>${esc(x.n)}</b><small>${h12(x.ini||'09:00')} a ${h12(x.fin||'21:00')} · ${(x.confs||[]).length} config. · ${mm(suma(rutItems(x),durA))}</small></span>${ic('der','currentColor',16)}</button>`).join(''),
     conf:cs.map(x=>`<button data-ed="conf:${x.id}"><i style="background:${colI(confItems(x)[0]||{cls:'logistica'})}"></i><span><b>${esc(x.n)}</b><small>${confItems(x).length} act. · tiempo esperado ${mm(tEsp(x))}</small></span>${ic('der','currentColor',16)}</button>`).join('')||'<span class="xs">Junta actividades que haces seguidas, como “Mañana”: levantarme, bañarme, desayunar.</span>',
     act:acts.map(x=>`<button data-ed="act:${x.id}"><i style="background:${colI(x)}"></i><span><b>${esc(x.n)}</b><small>${prio(x.cls)}. ${clsDe(x.cls).n} · ${x.ini&&x.fin?h12(x.ini)+'–'+h12(x.fin):mm(+x.min||15)}${x.pid&&uno(x.pid)?' · '+esc(uno(x.pid).n):''}</small></span>${ic('der','currentColor',16)}</button>`).join('')||'<span class="xs">Crea tus actividades: nombre, color, clasificación y cuánto duran.</span>'};
    g.innerHTML=`<h3>Arma tus días</h3><div class="seg">${Object.entries(T).map(([k,l])=>`<button data-sec="${k}" class="${sec===k?'on':''}" aria-pressed="${sec===k}">${l}</button>`).join('')}</div>
     <p class="xs">${{rut:'Una rutina junta configuraciones dentro de un horario, por ejemplo Trabajo de 10 a 22.',conf:'Una configuración es un conjunto de actividades con su tiempo esperado.',act:'Cada actividad tiene nombre, color, clasificación y horario o duración.'}[sec]}</p>
     <div class="cfl">${L[sec]}</div><button class="btn p" data-nv style="width:100%">${ic('mas','currentColor',18)}${{rut:'Nueva rutina',conf:'Nueva configuración',act:'Nueva actividad'}[sec]}</button>`;
    $$('[data-sec]',dlg).forEach(b=>b.onclick=()=>{sec=b.dataset.sec;p2()});$('[data-nv]',dlg).onclick=()=>{ed=nueva(sec);ei=-1;p2();dlg.scrollTo({top:0})};
    $$('[data-ed]',dlg).forEach(b=>b.onclick=()=>{const[t,id]=b.dataset.ed.split(':');ed={t,...JSON.parse(JSON.stringify(uno(id)))};if(t==='act'&&!ed.ak)ed.ak=ed.pid||ed.color?'pro':'sen';ei=-1;p2();dlg.scrollTo({top:0})});return}
   const t=ed.t,pys=todos('proyecto').filter(p=>p.status!=='hecho'),T2={rut:'rutina',conf:'configuración',act:'actividad'}[t];
   const sw=(k,v,lista)=>`<div class="cco">${lista.map(c=>`<button data-${k}="${c}" style="background:${c||clsDe(ed.cls||'logistica').c}" class="${(v||'')===(c||'')?'on':''}" aria-label="${c?'Color':'Color de su clasificación'}" aria-pressed="${(v||'')===(c||'')}">${c?'':'A'}</button>`).join('')}</div>`;
   let body='';
   if(t==='act'){const pro=ed.ak==='pro';body=`<div class="seg akt">${[['sen','Sencilla'],['pro','De proyecto']].map(([k,l])=>`<button data-ak="${k}" class="${(ed.ak||'sen')===k?'on':''}" aria-pressed="${(ed.ak||'sen')===k}">${l}</button>`).join('')}</div>
     ${pro?`<div class="lb">Color</div>${sw('co',ed.color,['',...COLS])}`:''}
     <div class="lb">Clasificación</div><div class="cl5">${clsOrden().map((x,i)=>`<button data-cl="${x.k}" class="${ed.cls===x.k?'on':''}" aria-pressed="${ed.cls===x.k}" style="--c:${x.c}"><b>${i+1}</b>${x.n}</button>`).join('')}</div>
     ${pro?`<label class="lb" for="ap">¿De qué proyecto es?</label><select class="cin" id="ap"><option value="">Ninguno</option>${pys.map(p=>`<option value="${p.id}" ${ed.pid===p.id?'selected':''}>${esc(p.n)}</option>`).join('')}</select>`:''}
     <div class="lb">Horario</div><div class="hor"><div class="seg"><button data-md="dur" class="${ed.modo!=='hor'?'on':''}" aria-pressed="${ed.modo!=='hor'}">Cuánto tarda</button><button data-md="hor" class="${ed.modo==='hor'?'on':''}" aria-pressed="${ed.modo==='hor'}">Inicio y fin</button></div>
     ${ed.modo==='hor'?`<div class="hif"><label><span>Inicio</span><input type="time" id="ai" value="${ed.ini||''}"></label><label><span>Fin</span><input type="time" id="af" value="${ed.fin||''}"></label></div>${ed.ini&&ed.fin?`<p class="xs">Dura ${mm(durA(ed))}</p>`:''}`
      :`<div class="hdu">${[5,10,15,30,45,60,90].map(n=>`<button data-mn="${n}" class="${+ed.min===n?'on':''}" aria-pressed="${+ed.min===n}">${n<60?n+'′':n/60+' h'+(n%60?'':'')}</button>`).join('')}</div><label class="hmn"><span>Otro</span><input type="number" min="5" step="5" id="am" value="${+ed.min||30}" inputmode="numeric"><small>minutos</small></label>`}</div>`}
   if(t==='conf'){const its=confItems(ed),acts=todos('actividad');body=`<div class="lb">Actividades, en orden</div><ol class="cia">${its.map((x,i)=>`<li><i class="cdot" style="background:${colI(x)}"></i><span class="nn">${esc(x.n)}<small>${x.ini&&x.fin?h12(x.ini)+'–'+h12(x.fin):mm(durA(x))}${x.pid&&uno(x.pid)?' · '+esc(uno(x.pid).n):''}</small></span><button class="ib" data-up="${i}" aria-label="Subir" ${i?'':'disabled'}>↑</button><button class="ib" data-rm="${i}" aria-label="Quitar ${esc(x.n)}">×</button></li>`).join('')||'<li class="xs">Elige actividades abajo</li>'}</ol>
     <div class="tes"><span>Tiempo esperado</span><b>${mm(suma(its,durA))}</b></div>
     <div class="lb">Agregar actividad</div><div class="ch3">${acts.map(x=>`<button data-aa="${x.id}" style="--c:${colI(x)}"><i class="cdot" style="background:${colI(x)}"></i>${esc(x.n)}</button>`).join('')}<button data-ana>${ic('mas','currentColor',14)}Nueva actividad</button></div>`}
   if(t==='rut'){const cs=todos('conjunto'),hs=horasCfg(ed),tot=suma(hs,x=>x.min),cap=aMin(ed.fin||'21:00')-aMin(ed.ini||'09:00');body=`<div class="lb">Horario de la rutina</div><div class="ehr"><label><span>Empieza</span><input type="time" id="ri" value="${ed.ini||'09:00'}"></label><label><span>Termina</span><input type="time" id="rf" value="${ed.fin||'21:00'}"></label></div>
     <div class="lb">Configuraciones que incluye</div><div class="ch3">${cs.map(x=>`<button data-rc="${x.id}" class="${(ed.confs||[]).includes(x.id)?'on':''}" aria-pressed="${(ed.confs||[]).includes(x.id)}">${esc(x.n)} <small>${mm(tEsp(x))}</small></button>`).join('')||'<span class="xs">Primero crea configuraciones.</span>'}<button data-rnc>${ic('mas','currentColor',14)}Nueva</button></div>
     ${hs.length?`<ol class="cia rh">${hs.map(x=>`<li><span class="hh">${h12(x.h)}</span><i class="cdot" style="background:${colI(x)}"></i><span class="nn">${esc(x.n)}<small>${esc(x.conf||'')} · ${mm(x.min)}</small></span></li>`).join('')}</ol>`:''}
     <div class="tes ${tot>cap?'mal':''}"><span>${tot>cap?'No cabe en el horario':'Ocupa'}</span><b>${mm(tot)} de ${mm(Math.max(0,cap))}</b></div>
     <div class="lb">¿Qué tipo de día es?</div><div class="seg">${Object.entries(DT).map(([k,l])=>`<button data-tp="${k}" class="${ed.tipo===k?'on':''}" aria-pressed="${ed.tipo===k}">${l}</button>`).join('')}</div>
     <div class="lb">Color</div>${sw('co',ed.color,CFC)}
     <div class="lb">Ícono</div><div class="cic2">${ICF.map(k=>`<button data-ico="${k}" class="${ed.ico===k?'on':''}" aria-pressed="${ed.ico===k}" aria-label="Ícono ${k}" style="--c:${ed.color}">${ic(k,'currentColor',20)}</button>`).join('')}</div>
     <div class="lb">Repetir cada semana</div><div class="rsem">${['L','M','M','J','V','S','D'].map((l,k)=>`<button data-ws="${k}" class="${(ed.dias||[]).includes(k)?'on':''}" aria-pressed="${(ed.dias||[]).includes(k)}" aria-label="${['lunes','martes','miércoles','jueves','viernes','sábado','domingo'][k]}" style="--c:${ed.color}">${l}</button>`).join('')}</div>`}
   g.innerHTML=`<button class="back" data-vl>‹ Volver</button><h3>${ed.id?'Editar':'Nueva'} ${T2}</h3><label class="lb" for="cn">Nombre</label><input class="cin" id="cn" maxlength="40" value="${esc(ed.n)}" placeholder="${{rut:'Ej. Trabajo',conf:'Ej. Mañana',act:'Ej. Cepillarme los dientes'}[t]}">${body}
    <button class="btn p" data-gc style="width:100%;margin-top:12px">Guardar</button>${ed.id?`<div class="two"><button class="btn" data-du>Duplicar</button>${String(ed.id).startsWith('cfg-')?'<span></span>':'<button class="btn dash" data-bc>Borrar</button>'}</div>`:''}`;
   const lee=()=>{ed.n=$('#cn',dlg).value;if($('#ap',dlg))ed.pid=$('#ap',dlg).value;if($('#ai',dlg)){ed.ini=$('#ai',dlg).value;ed.fin=$('#af',dlg).value}if($('#am',dlg))ed.min=+$('#am',dlg).value||15;if($('#ri',dlg)){ed.ini=$('#ri',dlg).value||'09:00';ed.fin=$('#rf',dlg).value||'21:00'}};
   const on=(sel,fn)=>$$(sel,dlg).forEach(b=>b.onclick=()=>{lee();fn(b);p2()});
   $('[data-vl]',dlg).onclick=()=>{ed=null;p2()};
   on('[data-co]',b=>ed.color=b.dataset.co);on('[data-ak]',b=>{ed.ak=b.dataset.ak;if(ed.ak==='sen'){ed.pid='';ed.color=''}});on('[data-mn]',b=>{ed.min=+b.dataset.mn;const i=$('#am',dlg);if(i)i.value=ed.min});on('[data-cl]',b=>ed.cls=b.dataset.cl);on('[data-md]',b=>{ed.modo=b.dataset.md;if(ed.modo==='dur'){ed.ini='';ed.fin=''}});
   on('[data-tp]',b=>ed.tipo=b.dataset.tp);on('[data-ico]',b=>ed.ico=ed.ico===b.dataset.ico?'':b.dataset.ico);
   on('[data-ws]',b=>{const v=new Set(ed.dias||[]),k=+b.dataset.ws;v.has(k)?v.delete(k):v.add(k);ed.dias=[...v].sort()});
   on('[data-rc]',b=>{const v=ed.confs||[],k=b.dataset.rc;ed.confs=v.includes(k)?v.filter(x=>x!==k):[...v,k]});
   on('[data-aa]',b=>ed.items.push({aid:b.dataset.aa}));on('[data-up]',b=>{const i=+b.dataset.up;[ed.items[i-1],ed.items[i]]=[ed.items[i],ed.items[i-1]]});on('[data-rm]',b=>ed.items.splice(+b.dataset.rm,1));
   const sub=(t2)=>{const pila=ed;ed={...nueva(t2),vuelve:pila}};on('[data-ana]',()=>sub('act'));on('[data-rnc]',()=>sub('conf'));
   $('[data-du]',dlg)&&($('[data-du]',dlg).onclick=()=>{lee();const{id,...o}=ed;ed={...JSON.parse(JSON.stringify(o)),n:o.n+' (copia)'};p2();toast('Copia lista: cámbiale lo que quieras')});
   $('[data-gc]',dlg).onclick=()=>{lee();if(!ed.n.trim())return toast('Ponle nombre');const{t,vuelve,...o}=ed;o.n=o.n.trim();const kind={rut:'plantilla',conf:'conjunto',act:'actividad'}[t],id=o.id||uid();
     if(t==='act'&&o.modo==='hor'&&(!o.ini||!o.fin))return toast('Pon la hora de inicio y fin');
     poner(kind,o,id);let k=0;
     if(t==='rut'){ac=id;if((o.dias||[]).length){const c=uno(id);for(let i=0;i<28;i++){const x=mas(hoy(),i);if(o.dias.includes((aD(x).getDay()+6)%7)&&!rDe(x).length){aplicaCfg(c,x);k++}}}p1();pinta()}
     toast(k?`Guardada y puesta en ${k} días`:`${T2[0].toUpperCase()+T2.slice(1)} guardada`);
     if(vuelve){ed=vuelve;if(t==='act')ed.items.push({aid:id});if(t==='conf')ed.confs=[...(ed.confs||[]),id]}else ed=null;p2()};
   $('[data-bc]',dlg)&&($('[data-bc]',dlg).onclick=()=>{quitar(ed.id);if(ac===ed.id)ac=cf()[0]?.id;ed=null;p1();p2();toast('Borrado')})};
  hoja(`<div class="bar"><button class="ib" data-cerrar aria-label="Cerrar sin guardar">×</button><span class="tt">Mi día</span><i></i></div><div class="pgs" id="pgs"><section class="pg" id="pg1" aria-label="Tus días"></section><section class="pg" id="pg2" aria-label="Arma tus días"></section></div><div class="pdt" role="tablist"><button class="on" data-pg="0" aria-label="Tus días"></button><button data-pg="1" aria-label="Arma tus días"></button></div>`);
  $('[data-cerrar]',dlg).onclick=()=>dlg.close();const g=$('#pgs',dlg),irPg=i=>g.scrollTo({left:i*g.clientWidth,behavior:'smooth'});$$('[data-pg]',dlg).forEach(b=>b.onclick=()=>irPg(+b.dataset.pg));
  let pi=0;g.onscroll=()=>{const i=Math.round(g.scrollLeft/g.clientWidth);if(i!==pi){pi=i;dlg.scrollTo({top:0,behavior:'smooth'})}$$('.pdt button',dlg).forEach((x,j)=>x.classList.toggle('on',i===j))};p1();p2()};
function ponHora(k,id,hora,ex={}){
  if(k==='pend'){const p=uno(id);cambiar(id,{hora,...(p.date?{}:{date:agF()}),...ex});return}
  const[pid,tid]=id.split(':');cambiar(pid,{tasks:uno(pid).tasks.map(t=>t.id===tid?{...t,hora,...(hora&&!ex.date?{date:t.date&&t.date>=hoy()?t.date:agF()}:{}),...ex}:t)});
}
function verB(k,id){
  const b=k==='pend'?(({...uno(id),t:uno(id).n})):(()=>{const[p,t]=id.split(':');return {...uno(p).tasks.find(x=>x.id===t)}})(),n=b.t,g=gran();b.cls=b.cls||(k==='pend'?clsI(b):clsP(uno(id.split(':')[0])));
  hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">${esc(n)}</span><button class="gu" data-ok>Guardar</button></div><div class="fm"><div class="f"><label for="bn">Nombre</label><input id="bn" maxlength="80" value="${esc(n)}"></div><div class="f"><label for="bc">Clasificación</label><select id="bc">${clsOps().map(([k,l])=>`<option value="${k}" ${b.cls===k?'selected':''}>${l}</option>`).join('')}</select></div><div class="f"><span class="lb">Color</span><div class="cco">${['',...COLS].map(c=>`<button type="button" data-bk="${c}" style="background:${c||clsDe(b.cls).c}" class="${(c||'')===(b.color||'')?'on':''}" aria-label="${c?'Color':'Color de su clasificación'}">${c?'':'A'}</button>`).join('')}</div></div><div class="f"><label for="bh">Empieza</label><input id="bh" type="time" step="${g*60}" value="${b.hora||''}"></div><div class="f"><label for="bm">Minutos</label><input id="bm" inputmode="numeric" value="${b.min||''}"></div></div><div class="ch3 cl">${[15,30,45,60,90,120].map(x=>`<button data-m="${x}" class="${+b.min===x?'on':''}">${x<60?x+' min':x/60+' h'}</button>`).join('')}</div><div class="two"><button class="btn p" data-h>${k==='pend'?'Hecho':'Ya lo hice'}</button><button class="btn" data-p>Posponer</button></div><button class="btn" data-q>Quitar del horario</button>${k==='tar'?'<button class="btn" data-e>Editar actividad</button><button class="btn d" data-d>Quitar de la agenda</button>':''}`);
  const $d=s=>$(s,dlg);$d('[data-x]').onclick=()=>dlg.close();$$('[data-m]',dlg).forEach(x=>x.onclick=()=>{$d('#bm').value=x.dataset.m;$$('[data-m]',dlg).forEach(y=>y.classList.toggle('on',y===x))});
  let bk=b.color||'';$$('[data-bk]',dlg).forEach(x=>x.onclick=()=>{bk=x.dataset.bk;$$('[data-bk]',dlg).forEach(y=>y.classList.toggle('on',y===x))});
  $d('[data-ok]').onclick=()=>{const h=$d('#bh').value,m=num($d('#bm').value)||b.min,nn=$d('#bn').value.trim()||n,cl=$d('#bc').value;if(k==='pend')cambiar(id,{n:nn,cls:cl,color:bk});else{const[p,t]=id.split(':');cambiar(p,{tasks:uno(p).tasks.map(x=>x.id===t?{...x,t:nn,cls:cl,color:bk}:x)})}ponHora(k,id,h,{min:m});dlg.close();pinta()};
  $d('[data-q]').onclick=()=>{ponHora(k,id,'');toast('Ya no tiene hora');dlg.close();pinta()};
  $d('[data-h]').onclick=()=>{dlg.close();k==='pend'?hecho(id):(pasoHecho(...id.split(':'),true),pinta())};
  $d('[data-p]').onclick=()=>{dlg.close();k==='pend'?G.luego({r:id}):moverPaso(...id.split(':'))};
  if($d('[data-e]'))$d('[data-e]').onclick=()=>fPaso(...id.split(':'));if($d('[data-d]'))$d('[data-d]').onclick=()=>{ponHora(k,id,'',{date:''});toast('Lo quité de la agenda. Sigue en su proyecto');dlg.close();pinta()};
}
Object.assign(G,{
  gran:d=>{J.no=1;cambiarAj({gran:+d.n});J.no=0;H.agenda.ya=0;pinta()},agD:d=>{H.agenda.ya=0;ir('agenda/'+d.d)},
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

/* Agenda según el dibujo: primero el mes; al elegir un día, su semana, Mi día y las horas */
const agDia=V.agenda;
V.agenda=a=>{if(a&&/^\d{4}-\d{2}-\d{2}$/.test(a)){if(agD!==a){agD=a;H.agenda.ya=0}return agDia()}
  agD='';const F_=FRA[fraseI()],m=V.mes();
  const fr=aj().sinFra?'':`<button class="afr am" data-a="frase">${esc(F_[0])} <span>— ${esc(autor(F_))}</span></button>`;
  const i=m.indexOf('<div class="cal">');let o=i>0?m.slice(0,i)+'<p class="xs agh">Toca un día para armarlo</p>'+m.slice(i):m;const j=o.indexOf('</h1>');return j>0?o.slice(0,j+5)+fr+o.slice(j+5):fr+o};
const hAgDia=H.agenda;H.agenda=()=>{if($('#hrs'))hAgDia();else H.mes&&H.mes()};
