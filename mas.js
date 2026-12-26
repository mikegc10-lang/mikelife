'use strict';
/* Registro completo, detalle de gastos, frases, herramientas, cielo nocturno. */

/* ---------- Detalle: historial y tendencia de un gasto ---------- */
const MESC=k=>cap(aD(k+'-01').toLocaleDateString('es-MX',{month:'short'}).replace('.',''));
function historia({n,cats:cs,pend,cuenta,prop}){ // movimientos que tienen que ver con ese gasto
  const g=todos('mov').filter(m=>m.type==='gasto'),nn=nz(n||'');
  let l=cuenta?todos('mov').filter(m=>m.cuenta===cuenta||m.paga===cuenta):cs&&prop?g.filter(m=>cs.includes(m.cat)):g.filter(m=>(pend&&m.pend===pend)||(nn&&nz(m.note)===nn));
  if(l.length<2&&cs?.length&&!cuenta){const x=new Set(l.map(m=>m.id));l=[...l,...g.filter(m=>cs.includes(m.cat)&&!x.has(m.id))]}
  return l.sort((a,b)=>b.date.localeCompare(a.date)||(b.hora||'').localeCompare(a.hora||''));
}
function detalle({mv,plan=0,arriba='',hist='',deQue='',cuenta,lista=1}){
  const busca=mv.length&&mv.every(m=>nz(m.note)===nz(mv[0].note))?mv[0].note:mv.length&&mv.every(m=>m.cat===mv[0].cat)?cat('gasto',mv[0].cat).n:'',h=hoy(),act=h.slice(0,7),ms=Array.from({length:6},(_,i)=>moverM(act,i-5)),gs=mv.filter(m=>m.type==='gasto'&&(!cuenta||m.cuenta===cuenta)),por=ms.map(k=>suma(gs.filter(m=>m.date.startsWith(k)),m=>m.amount)),pri=gs.length?gs[gs.length-1].date.slice(0,7):act,pr_=gs.length&&+gs[gs.length-1].date.slice(8)>7?moverM(pri,1):pri,i0=ms.findIndex(k=>k>=pr_),comp=i0<0?[]:por.slice(i0,5),mx=Math.max(...por,plan,1),pro=comp.length?suma(comp,x=>x)/comp.length:0;
  let t='';
  if(!gs.length)t='Aún no hay gastos anotados. Cuando registres el primero, aquí verás su historial.';
  else if(comp.length<2)t=`Con ${comp.length?'un mes más':'dos meses completos'} te digo si va subiendo o bajando.`;
  else{const u=comp[comp.length-1],a=suma(comp.slice(0,-1),x=>x)/(comp.length-1),d=a?Math.round((u/a-1)*100):0;t=Math.abs(d)<8?'Se mantiene parejo: casi lo mismo cada mes.':`${MESC(ms[4])} salió ${Math.abs(d)}% ${d>0?'más caro':'más barato'} que los meses anteriores.`}
  if(plan&&pro>plan*1.1)t+=` Calculaste ${peso(Math.round(plan))} al mes y en realidad gastas ${peso(Math.round(pro))}.`;
  const al=gs.length?gs.reduce((a,m)=>m.amount>a.amount?m:a):null;
  return `${arriba}${deQue?`<p class="xs">${deQue}</p>`:''}<div class="tri"><div><b>${peso(Math.round(por[5]))}</b><span>este mes</span></div><div><b>${pro?peso(Math.round(pro)):'–'}</b><span>al mes, en promedio</span></div><div><b>${al?peso(Math.round(al.amount)):'–'}</b><span>${al?'el más alto, '+fecha(al.date,{day:'numeric',month:'short'}).toLowerCase():'el más alto'}</span></div></div>
  ${gs.length?`<div class="col6" role="img" aria-label="Gasto por mes: ${ms.map((k,i)=>MESC(k)+' '+peso(Math.round(por[i]))).join(', ')}">${plan?`<s style="bottom:${24+plan/mx*76}px"></s>`:''}${ms.map((k,i)=>`<div class="${i===5?'ya':''}"><em>${por[i]?(por[i]>=1e4?'$'+(por[i]/1e3).toFixed(0)+'k':peso(Math.round(por[i]))):''}</em><i style="height:${por[i]?Math.max(3,por[i]/mx*76):1}px"></i><span>${MESC(k)}</span></div>`).join('')}</div>${plan?'<p class="xs">La línea es lo que calculaste al mes.</p>':''}`:''}<p class="ten">${t}</p>${hist}
  ${mv.length&&lista?`<div class="lis">${mv.slice(0,4).map(m=>`<button data-a="mov" data-k="${m.id}"><span>${esc(m.note||cat(m.type,m.cat).n)}<em>${corta(m.date)}</em></span><b>${m.type==='ingreso'?'+':''}${peso(m.amount)}</b></button>`).join('')}</div>${mv.length>4?`<button class="btn" data-a="verTra" data-q="${esc(busca)}">Ver ${mv.length-4} más</button>`:''}`:''}`;
}
/* ¿Qué página se ve primero? Si ya tiene información, la de detalles */
const abreDet=tiene=>(aj().abre||'det')==='det'&&!!tiene;
const hojaDet=(html,tiene,nom='Detalles')=>({html,primero:abreDet(tiene),nom});
function desliza(r){
  const d=$('.des',r);if(!d)return;const ps=$$(':scope>.pag',d),ts=$$('[data-pg]',r),ok=$('[data-ok]',r);let act=-1;
  const alto=()=>{const p=ps[Math.max(0,act)];if(p)d.style.height=p.offsetHeight+'px'};
  const pon=i=>{if(i===act)return;act=i;ts.forEach((t,j)=>{t.classList.toggle('on',j===i);t.setAttribute('aria-pressed',j===i)});if(ok&&d.dataset.ed!==undefined)ok.classList.toggle('no',i!==+d.dataset.ed);alto()};
  const ve=()=>pon(Math.max(0,Math.min(ps.length-1,Math.round(d.scrollLeft/(d.clientWidth||1)))));
  d.onscroll=ve;ts.forEach((t,i)=>t.onclick=()=>{d.scrollTo({left:i*d.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
  if(window.ResizeObserver){const o=new ResizeObserver(()=>{if(!d.isConnected)return o.disconnect();alto()});ps.forEach(p=>o.observe(p))}pon(0);
}
const tabsD=(a,b)=>`<div class="pgs" role="group" aria-label="Páginas"><button data-pg="0" type="button">${a}</button><button data-pg="1" type="button">${b}</button></div>`;

G.verTra=d=>{tq=d.q;tP='todo';ir('anotar');setTimeout(()=>$('#tra')?.scrollIntoView(),60)};

/* ---------- Registro: todo lo que has hecho, por día ---------- */
let rF='todo',rQ='',rN=14;
const RF=[['todo','Todo'],['hecho','Hecho'],['dinero','Dinero'],['gente','Gente'],['diario','Diario'],['auto','Auto']];
function registro(){
  const o=[],pon=(t,f,h,n,s,v,ico,at)=>f&&o.push({t,f,h:h||'',n,s,v:v||'',ico,at});
  for(const p of todos('pend')){for(const h of p.hist||[])if(!h.amount)pon('hecho',h.date,'',p.n,areasDe(p).map(a=>area(a).n).join(' y '),'','ok',`data-a="regV" data-k="${p.id}"`);if(p.done&&p.hecho&&!(p.hist||[]).some(h=>h.date===p.hecho))pon('hecho',p.hecho,'',p.n,areasDe(p).map(a=>area(a).n).join(' y '),'','ok',`data-a="regV" data-k="${p.id}"`)}
  for(const p of todos('proyecto'))for(const t of p.tasks||[])if(t.done)pon('hecho',t.hecho||'','',t.t,p.n,t.min?t.min+' min':'','ok',`data-a="regP" data-k="${p.id}" data-t="${t.id}"`);
  for(const m of todos('mov'))pon(m.area==='carro'||enA(m,'carro')?'auto':'dinero',m.date,m.hora,m.note||cat(m.type,m.cat).n,m.paga?'Abono a deuda':cat(m.type,m.cat).n,(m.type==='ingreso'?'+':'')+peso(m.amount),m.type==='ingreso'?'entra':CI[m.cat]||'dinero',`data-a="mov" data-k="${m.id}"`);
  for(const e of todos('encuentro'))pon('gente',e.date,'',(e.con||[]).map(i=>uno(i)?.n).filter(Boolean).join(', ')||'Convivencia',TS[e.tipo]?.[2]||'',e.min?e.min+' min':'','gente',`data-a="conE" data-k="${e.id}"`);
  for(const t of todos('tiempo'))pon('hecho',t.date,t.hora,uno(t.proy)?.n||'Proyecto','Tiempo trabajado',t.h+' h','reloj',`data-a="tiempo" data-k="${t.id}"`);
  for(const k of todos('km'))pon('auto',k.date,k.hora,'Tablero del auto','',kms(k.km)+' km','carro',`data-a="kmE" data-k="${k.id}"`);
  for(const d of todos('diario'))if(d.mood||d.text||d.sueno||d.audios?.length||d.fotos?.length)pon('diario',d.date,'99','Mi día',[d.mood&&MOOD[d.mood][0],d.sueno&&d.sueno+' h de sueño',d.text&&d.text.replace(/\s+/g,' ').slice(0,70)].filter(Boolean).join(' · '),'','diario',`data-a="verDia" data-d="${d.date}"`);
  return o.sort((a,b)=>b.f.localeCompare(a.f)||b.h.localeCompare(a.h));
}
const hechosHoy=()=>registro().filter(x=>x.f===hoy()&&x.t==='hecho').length;
V.registro=()=>{
  const l=registro(),L=mas(hoy(),-6),s=l.filter(x=>x.f>=L),he=s.filter(x=>x.t==='hecho').length,ho=suma(todos('tiempo').filter(t=>t.date>=L),t=>t.h);
  return atras('proyectos','Proyectos')+cab('Registro',l.length?`${l.length.toLocaleString('es-MX')} cosas guardadas`:'Aquí queda todo lo que haces')+`<div class="med">${[[he,'hechas en 7 días'],[peso(Math.round(suma(todos('mov').filter(m=>m.type==='gasto'&&m.date>=L&&!['pago-tarjeta','ahorro'].includes(m.cat)),m=>m.amount))),'gastado en 7 días'],[ho.toFixed(1)+' h','en tus proyectos']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
  <div class="f"><input id="rq" value="${esc(rQ)}" placeholder="Buscar en todo" aria-label="Buscar en el registro" autocomplete="off"></div><div class="chips">${RF.map(([k,n])=>`<button class="chip ${rF===k?'on':''}" data-a="rF" data-k="${k}" aria-pressed="${rF===k}">${n}</button>`).join('')}</div><div id="rl" class="stack" style="gap:18px"></div>`;
};
function regPinta(){
  const e=$('#rl');if(!e)return;const q=nz(rQ).trim(),l=registro().filter(x=>(rF==='todo'||x.t===rF||(rF==='dinero'&&x.t==='auto'&&/\$/.test(x.v)))&&(!q||nz(`${x.n} ${x.s} ${x.v}`).includes(q))),ds=[...new Set(l.map(x=>x.f))];
  e.innerHTML=ds.slice(0,rN).map(f=>{const y=l.filter(x=>x.f===f);return `<section><div class="top"><h2>${corta(f)}</h2><span class="xs">${y.length}</span></div><div class="card">${y.map(x=>`<button class="row" ${x.at}>${ic(x.ico,x.ico==='ok'?'#1E7A57':A)}<div><div class="b">${esc(x.n)}</div>${x.s?`<div class="xs">${esc(x.s)}</div>`:''}</div>${x.v?`<span class="m">${x.v}</span>`:''}</button>`).join('')}</div></section>`}).join('')+(ds.length>rN?'<button class="btn" data-a="rMas">Ver días anteriores</button>':'')||vacio(q?'No encontré nada con eso.':'Lo que marques como hecho, gastes o escribas aparecerá aquí.');
}
H.registro=()=>{regPinta();$('#rq').oninput=e=>{rQ=e.target.value;regPinta()}};
Object.assign(G,{
  rF:d=>{rF=d.k;rN=14;pinta()},rMas:()=>{rN+=30;regPinta()},
  regV:d=>{const p=uno(d.k);hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">${esc(p.n)}</span><i></i></div><p class="s">${p.done?`Lo terminaste${p.hecho?': '+corta(p.hecho).toLowerCase():''}.`:'Se repite, y este ya quedó.'}${p.note?' '+esc(p.note):''}</p>${p.done?'<button class="btn" data-v>Regresarlo a pendientes</button>':''}<button class="btn" data-e>Ver o editar</button>`);$('[data-x]',dlg).onclick=()=>dlg.close();if($('[data-v]',dlg))$('[data-v]',dlg).onclick=()=>{cambiar(d.k,{done:false,hecho:''});toast('Volvió a pendientes');dlg.close();pinta()};$('[data-e]',dlg).onclick=()=>fPend(d.k)},
  regP:d=>{const p=uno(d.k),t=p.tasks.find(x=>x.id===d.t);hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">Paso hecho</span><i></i></div><p>${esc(t.t)}</p><p class="s">${esc(p.n)}${t.hecho?', '+corta(t.hecho).toLowerCase():''}</p><button class="btn" data-v>Regresarlo a pendientes</button><a class="btn" href="#proyecto/${p.id}">Ver el proyecto</a>`);$('[data-x]',dlg).onclick=()=>dlg.close();$('[data-v]',dlg).onclick=()=>{pasoHecho(d.k,d.t,false);dlg.close();pinta()}}
});

/* ---------- Herramientas, junto a la campana ---------- */
P.herra='<circle cx="6" cy="6" r="1.700"/><circle cx="12" cy="6" r="1.700"/><circle cx="18" cy="6" r="1.700"/><circle cx="6" cy="12" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="18" cy="12" r="1.700"/><circle cx="6" cy="18" r="1.700"/><circle cx="12" cy="18" r="1.700"/><circle cx="18" cy="18" r="1.700"/>';
P.luna='<path d="M19 14.500A7.500 7.500 0 0 1 9.500 5 7.500 7.500 0 1 0 19 14.500z"/>';P.sol='<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>';P.regis='<path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"/>';
const HER=[['Dinero',[['tend','marea','¿Me alcanza?'],['dinero','gastos','En qué se va'],['prioridad','presupuesto','Límites'],['subs','suscripciones','Suscripciones'],['estrella','ahorro','Ahorrar'],['deuda','comparar','Comparar'],['recibo','comprobantes','Comprobantes']]],['Mi vida',[['regis','registro','Registro'],['vuelta','cambios','Deshacer'],['datos','datos','Mis datos'],['areas','areas','Áreas'],['ajustes','ajustes','Ajustes']]]];
const bHer=`<button class="ib" data-a="herra" aria-label="Más herramientas">${ic('herra')}</button>`;
G.herra=()=>{hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">Herramientas</span><button class="ib" data-a="tema" aria-label="Cambiar entre día y noche">${ic(noche()?'sol':'luna')}</button></div>${HER.map(([n,l])=>`<section><h2>${n}</h2><div class="her">${l.map(([i,h,t])=>`<a href="#${h}">${ic(i,'currentColor',24)}<span>${t}</span></a>`).join('')}</div></section>`).join('')}`);$('[data-x]',dlg).onclick=()=>dlg.close();$$('.her a',dlg).forEach(a=>a.addEventListener('click',()=>{if(location.hash===a.getAttribute('href'))dlg.close()}))};

/* ---------- Frases con fuente ---------- */
const FRA=[ // [frase, quién, de dónde, 1 = traducción mía, idea para hoy]
['Caminante, no hay camino, se hace camino al andar.','Antonio Machado, poeta','Proverbios y cantares XXIX, Campos de Castilla',0,'No esperes a tener el plan perfecto: el primer paso ya es parte del camino.'],
['Yo fui el arquitecto de mi propio destino.','Amado Nervo, poeta','En paz',0,'Lo que hagas hoy, aunque sea chico, ya está construyendo a dónde llegas.'],
['Si Aristóteles hubiera guisado, mucho más hubiera escrito.','Sor Juana Inés de la Cruz','Respuesta a Sor Filotea, 1691',0,'Las ideas también llegan haciendo cosas cotidianas. Pon atención a lo que notas hoy.'],
['Solo por ver si con estudiar ignoro menos.','Sor Juana Inés de la Cruz','Respuesta a Sor Filotea, 1691',0,'Aprender algo pequeño hoy cuenta. Una página, un video, una pregunta.'],
['No es que no nos atrevamos porque es difícil: es difícil porque no nos atrevemos.','Séneca, filósofo','Cartas a Lucilio, 104',1,'Elige una cosa que te da miedo empezar y dale 10 minutos.'],
['Todo hombre puede ser, si se lo propone, escultor de su propio cerebro.','Santiago Ramón y Cajal, científico','Reglas y consejos sobre investigación científica',0,'El cerebro cambia con lo que repites. ¿Qué quieres repetir hoy?'],
['Lo grande no nace solo de un impulso: es una serie de cosas pequeñas que se juntan.','Vincent van Gogh, pintor','Carta a su hermano Theo, 22 de octubre de 1882',1,'Junta pasos chicos: hoy solo te toca uno.'],
['Pies, para qué los quiero si tengo alas pa’ volar.','Frida Kahlo, pintora','Su diario, 1953',0,'Cuando algo te detenga, busca otra forma de avanzar.'],
['Uno nunca nota lo que ya hizo; solo ve lo que falta por hacer.','Marie Curie, científica','Carta a su hermano, 1894',1,'Antes de dormir, anota una cosa que sí hiciste hoy.'],
['Somos la forma en que el cosmos se conoce a sí mismo.','Carl Sagan, astrónomo','Serie Cosmos, 1980',1,'Date un momento para ver el cielo o algo grande. Pone las cosas en su tamaño.'],
['El primer principio es no engañarte a ti mismo.','Richard Feynman, físico','Discurso en Caltech, 1974',1,'Revisa una cosa que das por hecha. ¿De verdad es así?'],
['Lo mejor de una gráfica es que nos obliga a ver lo que no esperábamos.','John Tukey, estadístico','Exploratory Data Analysis, 1977',1,'Mira tus datos sin juzgarlos: lo raro es lo que más te enseña.'],
['La valentía no es la ausencia de miedo, sino el triunfo sobre él.','Nelson Mandela','El largo camino hacia la libertad, 1994',1,'Tener miedo no te descalifica. Hazlo con miedo.'],
['No cuenta qué tan fuerte pegas, sino cuánto aguantas y sigues adelante.','Rocky Balboa','Película Rocky Balboa, 2006',1,'Un mal día no borra lo que llevas. Mañana sigues.'],
['Cada día es un poco más fácil. Pero tienes que hacerlo todos los días.','El babuino corredor','BoJack Horseman, final de la temporada 2',1,'Hoy no tiene que ser épico, solo tiene que hacerse.'],
['Sé curioso, no juzgues.','Ted Lasso','Serie Ted Lasso, temporada 1. Ahí se la atribuyen a Walt Whitman, sin prueba',1,'Antes de opinar de alguien, pregúntale algo.'],
['Todas las piezas importan.','Lester Freamon','Serie The Wire',1,'Los detalles que hoy parecen pequeños luego explican todo.'],
['No voy a fingir que ya lo tenía resuelto. Simplemente no renuncié.','Nipsey Hussle, rapero','Entrevista con Big Boy, febrero de 2018 (citada por XXL)',1,'No tienes que tenerlo resuelto. Solo no te rindas hoy.'],
['Quizá no cambie el mundo, pero voy a encender la mente que lo cambie.','Tupac Shakur, rapero','Entrevista con MTV, 1994',1,'Comparte algo que sabes con alguien. Así se multiplica.'],
['No puedo cambiar el mundo hasta cambiarme a mí primero.','Kendrick Lamar, rapero','Entrevista con NPR, diciembre de 2015',1,'Cambia una cosa tuya hoy, por pequeña que sea.']];
let fX=0;const fraseI=()=>{const d=Math.floor(aD(hoy()).getTime()/864e5),b=Math.floor(new Date().getHours()/8);return ((d*3+b)*7+fX)%FRA.length};
const autor=f=>f[1]?f[1].split(',')[0]:'Autor desconocido';
const frase=()=>{if(aj().sinFra)return '';const f=FRA[fraseI()];return `<button class="fra" data-a="frase">${esc(f[0])} <span>${esc(autor(f))}</span></button>`};
const fraseD=()=>{const f=FRA[fraseI()];return `<article class="frd"><span class="xs">Frase de ahorita</span><blockquote>${esc(f[0])}</blockquote><div class="fq"><b>${esc(f[1]||'Autor desconocido')}</b><span>${esc(f[2]||'Sin fuente conocida')}${f[3]?' · Traducida al español':''}</span></div>${f[4]?`<p class="fid"><b>Para hoy:</b> ${esc(f[4])}</p>`:''}<p class="xs">Cambia cada 8 horas.</p><button class="btn" data-a="fraseO">Ver otra</button></article>`};
G.fraseO=()=>{fX++;pinta()};
G.frase=()=>{const f=FRA[fraseI()];hoja(`<div class="bar"><button class="ib" data-x aria-label="Cerrar">×</button><span class="tt">De dónde salió</span><i></i></div><blockquote>${esc(f[0])}</blockquote><div><div class="b">${esc(f[1]||'Autor desconocido')}</div><div class="s">${esc(f[2]||'Sin fuente conocida')}${f[3]?'. Traducida al español':''}</div></div>${f[4]?`<p class="fid"><b>Para hoy:</b> ${esc(f[4])}</p>`:''}<div class="two"><button class="btn" data-o>Otra</button><button class="btn" data-n>No mostrar frases</button></div>`);$('[data-x]',dlg).onclick=()=>dlg.close();$('[data-o]',dlg).onclick=()=>{fX++;G.frase();pinta()};$('[data-n]',dlg).onclick=()=>{cambiarAj({sinFra:1});dlg.close();toast('Las puedes volver a prender en Ajustes');pinta()}};

/* ---------- Día y noche ---------- */
const TEMA=[['auto','Automático'],['dia','Día'],['noche','Noche']];
const noche=()=>{const t=aj().tema||'auto',h=new Date().getHours();return t==='noche'||(t==='auto'&&(h>=20||h<6))};
let cieloW=0;
function cielo(){ // estrellas dibujadas una sola vez
  const n=noche();document.body.classList.toggle('noche',n);document.documentElement.classList.toggle('noche',n);let c=$('#cielo');
  if(!n){if(c)c.hidden=true;return}
  if(!c){c=document.createElement('div');c.id='cielo';c.setAttribute('aria-hidden','true');c.innerHTML='<canvas></canvas><i class="v1"></i><i class="v2"></i>'+Array.from({length:14},(_,i)=>`<b style="left:${(i*37+11)%97}%;top:${(i*53+7)%94}%;animation-delay:${(i*.7)%5}s"></b>`).join('');document.body.prepend(c)}
  c.hidden=false;if(cieloW!==innerWidth){cieloW=innerWidth;const k=$('canvas',c),r=Math.min(2,devicePixelRatio||1),w=innerWidth,h=Math.max(innerHeight,screen.height||0);k.width=w*r;k.height=h*r;const g=k.getContext('2d');g.scale(r,r);let s=7;const z=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<w*h/1700;i++){const b=z();g.globalAlpha=.25+b*.65;g.fillStyle=['#fff','#fff','#CFE3FF','#FFE6C9','#E3D6FF'][Math.floor(z()*5)];g.beginPath();g.arc(z()*w,z()*h,b>.93?1.3:b>.6?.8:.5,0,7);g.fill()}}
}
G.tema=()=>{J.no=1;cambiarAj({tema:noche()?'dia':'noche'});J.no=0;if(dlg.open)dlg.close();pinta()};
G.temaP=d=>{J.no=1;cambiarAj({tema:d.k});J.no=0;pinta()};G.abreP=d=>{cambiarAj({abre:d.k});pinta()};G.fraP=()=>{cambiarAj({sinFra:aj().sinFra?'':1});pinta()};
setInterval(()=>{if(noche()!==document.body.classList.contains('noche')&&!dlg.open)pinta()},6e4);
V.ajustes=(f=>()=>f().replace('<section><h2>Traer tus datos',`<section><h2>Cómo se ve</h2><div class="card pad stack"><div class="lbl">Fondo</div><div class="seg">${TEMA.map(([k,n])=>`<button data-a="temaP" data-k="${k}" class="${(aj().tema||'auto')===k?'on':''}" aria-pressed="${(aj().tema||'auto')===k}">${n}</button>`).join('')}</div><p class="xs">Automático pone la noche de 8 p. m. a 6 a. m.</p><div class="lbl">Al abrir un gasto que ya tiene información</div><div class="seg">${[['det','Detalles primero'],['ed','Editar primero']].map(([k,n])=>`<button data-a="abreP" data-k="${k}" class="${(aj().abre||'det')===k?'on':''}" aria-pressed="${(aj().abre||'det')===k}">${n}</button>`).join('')}</div><button class="btn" data-a="fraP">${aj().sinFra?'Mostrar frases en Órbita':'Quitar frases de Órbita'}</button><details><summary class="b">¿Qué dicen estos colores?</summary><div class="stack" style="margin-top:8px"><p class="s"><b>Negro con estrellas:</b> en un estudio, ver fotos de estrellas despertó más asombro que ver fotos de ciudad. Además cansa menos la vista en un cuarto oscuro.</p><p class="s"><b>Azul y durazno en Mes:</b> los elegí por la idea de amanecer, de algo que empieza. Es una asociación común, no un efecto comprobado.</p><p class="s"><b>Velos de color:</b> verde para Órbita, violeta para Dinero, azul para Mes, coral para Diario. Sirven para ubicarte rápido.</p><p class="xs">La psicología del color todavía tiene poca evidencia firme y cambia según la cultura. Tómalo como gusto, no como receta.</p></div></details></div></section><section><h2>Traer tus datos`).replace('</h1>',`</h1><p class="xs">Versión ${window.VER||'?'} · <button data-a="forzar" style="color:var(--acc);font-weight:600;min-height:36px">Buscar actualización</button></p>`))(V.ajustes);
G.forzar=async()=>{toast('Actualizando… tus datos no se tocan');try{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())await caches.delete(k)}catch(e){}location.replace(location.pathname+'?u='+Date.now()+'#orbita')};
V.ajustes=(f=>()=>f().replace('<section><h2>Cómo se ve</h2>',`<section><h2>Tus clasificaciones</h2><button class="card pad row" data-a="prioCls" style="width:100%;text-align:left"><div><div class="b">Prioridad de cada clasificación</div><div class="xs">${clsOrden().map((x,i)=>`${i+1}. ${x.n}`).join(' · ')}</div></div>${ic('der','currentColor',18)}</button></section><section><h2>Cómo se ve</h2>`))(V.ajustes);
