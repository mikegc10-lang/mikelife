'use strict';
/* Órbita, Marea y Ticket: lo que se mueve y lo que se calcula. */
const H={};
const ahora=()=>{const d=new Date();return p2(d.getHours())+':'+p2(d.getMinutes())};
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const defCta=()=>{const c=todos('cuenta').filter(x=>x.tipo!=='credito');return (c.find(x=>x.id===aj().cta)||c[0])?.id||''};
const kms=v=>(+v).toLocaleString('es-MX');

/* ---------- Cálculos ---------- */
const interes=c=>(+c.saldo||0)*(+c.tasa||0)/1200;
function mesesPago(c){const s=+c.saldo||0,p=+c.pago||0,r=(+c.tasa||0)/1200;if(!(s>0&&p>0))return 0;if(!r)return Math.ceil(s/p);return p<=s*r?Infinity:Math.ceil(-Math.log(1-r*s/p)/Math.log(1+r))}
const horaVale=()=>{const a=aj();return a.sueldo&&a.horasC?a.sueldo/a.horasC:0};
const horasT=v=>{const h=horaVale();return h&&v?(v/h).toFixed(1):''};
function lecturas(){
  const o=new Map(),pon=(d,k)=>{if(d&&+k)o.set(d,Math.max(o.get(d)||0,+k))};
  for(const m of todos('mov'))pon(m.date,m.km);for(const k of todos('km'))pon(k.date,k.km);
  return [...o].map(([d,k])=>({d,k})).sort((a,b)=>a.d.localeCompare(b.d));
}
function kmDia(){const l=lecturas().filter(x=>x.d>=mas(hoy(),-90));if(l.length<2)return 0;const a=l[0],b=l[l.length-1],n=dif(a.d,b.d);return n>=3&&b.k>a.k?(b.k-a.k)/n:0}
function fechaKm(p){
  if(p.tipo!=='servicio'||!p.km)return '';const v=kmDia(),l=lecturas().pop();if(!v||!l)return '';
  const f=mas(l.d,Math.ceil((p.km-l.k)/v));return f<hoy()?hoy():f;
}
function carga(m){ // rendimiento contra la carga anterior
  if(!+m.litros)return null;const o={pl:m.amount/m.litros};
  const a=todos('mov').filter(x=>x.id!==m.id&&+x.litros&&+x.km&&+m.km&&+x.km<+m.km).sort((x,y)=>y.km-x.km)[0];
  if(a){const d=m.km-a.km;o.kml=d/m.litros;o.ckm=m.amount/d;o.d=d}return o;
}
function gastoDia(){ // lo que gastas en un día normal: lo real o lo que estimaste, lo mayor por categoría
  const h=hoy(),cr=new Set(todos('cuenta').filter(c=>c.tipo==='credito').map(c=>c.id)),o={},e=estima(1);
  const m=todos('mov').filter(x=>x.type==='gasto'&&!x.fijo&&!['subs','deudas','pago-tarjeta','ahorro'].includes(x.cat)&&!cr.has(x.cuenta)&&x.date>mas(h,-28)&&x.date<=h),n=m.length<3?0:dif(m.reduce((a,x)=>x.date<a?x.date:a,h),h)+1;
  if(n>=3)for(const x of m)o[x.cat]=(o[x.cat]||0)+x.amount/n;for(const k in e)o[k]=Math.max(o[k]||0,e[k]/30.4);return suma(Object.values(o),x=>x);
}
function marea(on={}){
  const h=hoy(),a=aj(),N=28,ev=[],cs=todos('cuenta').filter(c=>c.tipo!=='credito'&&c.saldo!==''&&c.saldo!==undefined),dia=gastoDia();
  const tengo=suma(cs,c=>c.saldo);
  for(const p of enRango('2000-01-01',mas(h,N)))if(p.amount){const d=Math.max(1,dif(h,p.date));ev.push([d,(p.entrega||p.n)+(p.date<h?' (atrasado)':''),p.tipo==='cobro'?p.amount:-p.amount])}
  const c=catorcena();if(c&&a.sueldo)for(let f=c.f;f<=mas(h,N);f=mas(f,14))ev.push([dif(h,f),'Catorcena',+a.sueldo]);
  const id=ideas();for(const i of id)if(on[i.id])ev.push(...i.e);
  const baja=on.ahorro?dia*.8:dia,s=[];let v=tengo;for(let i=0;i<=N;i++){if(i)v-=baja;for(const e of ev)if(e[0]===i)v+=e[2];s.push(v)}
  return{s,ev,dia:baja,tengo,hay:cs.length>0,id};
}
function ideas(){
  const h=hoy(),o=todos('ysi').map(y=>({id:y.id,n:'¿'+y.n+'?',mio:1,e:[[Math.min(28,Math.max(1,y.date>h?dif(h,y.date):1)),y.n,y.entra?y.amount:-y.amount]]}));
  for(const c of todos('cuenta')){const f=c.tipo==='credito'&&c.saldo>0&&c.pago?diaPago(c):'',d=f?Math.max(1,dif(h,f)):99;if(d<=28)o.push({id:'no-'+c.id,n:'No pago '+c.n,e:[[d,'Te saltas '+c.n,+c.pago]],av:c.tasa?`${esc(c.n)} sube ${peso(interes(c))} de interés, más lo que cobren por atraso.`:`Agrega la tasa de ${esc(c.n)} para saber cuánto te costaría.`})}
  for(const p of todos('proyecto'))if(p.status==='activo'&&p.cobro){const d=p.due&&p.due>h?dif(h,p.due):7;if(d<=28)o.push({id:'co-'+p.id,n:'Me pagan '+p.n,e:[[d,'Cobro: '+p.n,+p.cobro]]})}
  if(gastoDia())o.push({id:'ahorro',n:'Gasto 20% menos al día',e:[]});return o;
}
function faltan(){
  const a=aj(),cs=todos('cuenta'),o=[];
  if(!cs.some(c=>c.tipo!=='credito'&&c.saldo!==''&&c.saldo!==undefined))o.push(['Cuánto tienes en débito y efectivo','cuenta','data-t="debito"']);
  else for(const c of cs)if(c.tipo!=='credito'&&(c.saldo===''||c.saldo===undefined))o.push(['Cuánto tienes en '+c.n,'cuenta',`data-k="${c.id}"`]);
  if(!a.pago||!a.sueldo)o.push(['Tu día de pago y cuánto te llega','catorcena','']);
  if(!a.horasC)o.push(['Cuántas horas trabajas por catorcena','catorcena','']);
  for(const c of cs)if(c.tipo==='credito'&&c.saldo>0&&!c.tasa&&c.int!=='no'&&c.clase!=='persona')o.push(['La tasa de interés de '+c.n,'deudaE',`data-k="${c.id}"`]);
  for(const p of todos('pend'))if(p.tipo==='sub'&&!p.done&&(!p.amount||!p.date))o.push(['Monto y fecha de '+p.n,'abrir',`data-r="${p.id}"`]);
  if(!necP().length)o.push(['Tus gastos necesarios: renta, comida, servicios','ve','data-h="necesarios"']);
  if(!gastoDia())o.push(['Tres días de gastos, para saber tu promedio','irTicket','']);
  if(todos('pend').some(p=>p.area==='carro')&&!kmDia())o.push(['Los km de tu carro en dos fechas distintas','km','']);
  return o;
}

/* ---------- Órbita ---------- */
let oT=0,oSel='',oAng={},oL=[];
const PLC={dinero:'#FF9A6B',carro:'#FFC7A8',proyectos:'#8FE0B8',trabajo:'#A9C9FF',amigos:'#F7D774',planes:'#E3D6FF'};
const faltaD=q=>q<0?(q===-1?'venció ayer':`venció hace ${-q} días`):q===0?'es hoy':q===1?'falta 1 día':`faltan ${q} días`;
const nomC=p=>{const w=String(p.sub||p.n).replace(/^(pagar|comprar|entregar|llevar|hacer|renovar|agendar)\s+(el |la |los |las |un |una )?/i,'').split(/\s+/);let o=w[0].length>10?w[0].slice(0,8)+'…':w[0];if(w[1]&&w[1].length>2&&w[1].length<=9&&!/^(del|con|para|por|los|las)$/i.test(w[1]))o+=' '+w[1];return cap(o)};
const letraC=(t,s)=>Math.max(10.5,Math.min(13,s*.88/(Math.max(...t.split(' ').map(x=>x.length))*.56)));
V.orbita=()=>{
  const ps=pendientes(),cerca=ps.filter(p=>p.date&&p.d<=45).sort((a,b)=>a.d-b.d||(b.amount||0)-(a.amount||0));oL=cerca.slice(0,11);
  const x=oL.find(p=>p.ref===oSel)||oL.find(p=>!p.snooze||p.snooze<=hoy())||oL[0];oSel=x?x.ref:'';oT=Math.min(oT,45);const fuera=ps.length-oL.length,v=viejos();
  return `<div class="oh"><h1 id="ot"></h1><a class="ib" href="#areas" aria-label="Áreas y ajustes">${ic('areas')}</a></div>
  <div id="map"><svg aria-hidden="true" viewBox="0 0 390 372"><circle cx="195" cy="186" r="182" fill="#124837"/><circle cx="195" cy="186" r="116" fill="#175843"/><circle cx="195" cy="186" r="70" fill="#1E6C52"/></svg><div id="sol"><b></b><span></span></div>
  ${oL.map((p,i)=>`<button class="pl" data-a="planeta" data-r="${p.ref}" aria-label="${esc(p.entrega||p.n)}, ${faltaD(p.d)}" style="background:${PLC[p.area]||'#E4F6EC'}">${esc(nomC(p))}</button>`).join('')}</div>
  ${oL.length?`<div><label for="ort" class="b" id="oe" style="font-size:14px"></label><input class="t" id="ort" type="range" min="0" max="45" value="${oT}"><p style="font-size:13px;color:#B9DCC9">Más cerca del centro, más pronto. Más grande, más pesa.</p></div><div class="pan" id="pan"></div>`
   :`<div class="pan"><div><div class="n">${ps.length?'Nada con fecha cerca':'Tu cielo está vacío'}</div><p style="margin-top:4px">${ps.length?'Ponle fecha a un pendiente para verlo girar.':'Agrega un pago o un pendiente con fecha y lo verás acercarse día con día.'}</p></div>${v.map(z=>`<button class="btn p" data-a="traer" data-k="${z.k}">Pasar ${esc(z.t)}</button>`).join('')}<div class="acc"><button data-a="pend">Agregar el primero</button><button data-a="irTicket">Escribirlo</button></div></div>`}
  <div class="links" style="margin-top:6px"><a href="#prioridad" style="border-color:#2F7A60">Ver como lista${fuera>0?` (${fuera} más)`:''}</a><button data-a="pend" style="border-color:#2F7A60">${ic('mas','#E4F6EC',18)}Agregar</button></div>`;
};
function datosP(p,q){
  const k=p.ref.split(':')[0],id=p.ref.split(/:(.*)/s)[1],o=[];let txt='';
  if(k==='card'){const c=uno(id),i=interes(c),m=mesesPago(c);txt=c.tasa?(m===Infinity?`Con ${peso(c.pago)} al mes no terminas nunca: se va en intereses.`:m>1?`Pagando ${peso(c.pago)} al mes terminas en ${m} meses.`:'Con este pago la dejas en ceros.'):'Agrega la tasa de interés y te digo cuánto te cuesta esta deuda.';
    o.push([peso(+c.saldo||0),'debes hoy']);if(i)o.push([peso(i),'de interés al mes']);o.push(horasT(i||p.amount)?[horasT(i||p.amount)+' h',i?'de trabajo en interés':'de tu trabajo']:[peso(p.amount),'este pago'])}
  else if(k==='proy'){const r=uno(id),f=r.tasks.filter(t=>!t.done).length,h=horasP(id);txt=`Sigue: ${esc(p.n)}. `+(q>0&&f?f>q?`Te tocan ${(f/q).toFixed(1)} tareas al día para llegar.`:`Con una tarea cada ${Math.floor(q/f)===1?'día':Math.floor(q/f)+' días'} llegas.`:'');
    o.push([f,f===1?'tarea falta':'tareas faltan'],[h?h.toFixed(1)+' h':'0 h','llevas invertidas']);o.push(r.cobro?[h?peso(r.cobro/h):peso(r.cobro),h?'por hora, hasta hoy':'por cobrar']:[r.tasks.length-f+' de '+r.tasks.length,'hechas'])}
  else{
    const y={semanal:52,catorcenal:26,mensual:12,bimestral:6,semestral:2,anual:1}[p.repeat]||0;
    if(p.kmf!==null&&p.kmf!==undefined){const v=kmDia();txt=p.est?`A tu ritmo llegas a los ${kms(p.km)} km el ${fecha(p.date,{day:'numeric',month:'long'}).toLowerCase()}.`:`Toca a los ${kms(p.km)} km.`;o.push([kms(Math.max(0,p.kmf)),'km faltan'],v?[Math.round(v),'km haces al día']:[kms(aj().km),'km hoy']);if(p.amount)o.push([peso(p.amount),'costará'])}
    else if(p.tipo==='cobro'){txt='Dinero que te deben.';o.push([peso(p.amount||0),'por cobrar'],[Math.max(0,q),q===1?'día':'días'])}
    else if(p.amount){o.push([peso(p.amount),y?'cada vez':'a pagar']);if(y>1){o.push([peso(p.amount*y),'al año']);txt='Se repite '+REP[p.repeat].toLowerCase()+'.'}else if(p.d>1){o.push([peso(Math.ceil(p.amount/p.d)),'al día desde hoy']);txt='Si apartas un poco diario, ni lo sientes.'}if(horasT(p.amount))o.push([horasT(p.amount)+' h','de tu trabajo']);if(p.quedan)o.push([p.quedan,'pagos faltan'])}
    if(p.pos)o.push([p.pos+(p.pos===1?' vez':' veces'),'lo has pospuesto']);if(!o.length)o.push([Math.max(0,q),q===1?'día':'días'],[esc(area(p.area).n),'área']);
    if(p.note)txt=esc(p.note).slice(0,120);
  }
  return{txt,o:o.slice(0,3)};
}
function orbPinta(suave){
  const m=$('#map');if(!m)return;const W=m.clientWidth,k=W/390,cx=195,cy=186,N=oL.length;
  const a=oL.map((p,i)=>{const q=p.d-oT,viva=oT===0||q>=0,s=Math.min(86,58+Math.sqrt(p.amount||(p.tipo==='entrega'?uno(p.ref.slice(5))?.cobro:0)||0)*.34+(p.imp?6:0)),rm=37+s/2,R=182-s/2;
    if(oAng[p.ref]===undefined)oAng[p.ref]=i*2.399+.6;return{p,q,viva,s,r:viva?rm+(R-rm)*Math.sqrt(Math.min(Math.max(q,0),45)/45):0,g:oAng[p.ref]}}),vs=a.filter(x=>x.viva);
  for(let n=0;n<220;n++){let mal=0;for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++){const u=vs[i],v=vs[j],dx=u.r*Math.cos(u.g)-v.r*Math.cos(v.g),dy=u.r*Math.sin(u.g)-v.r*Math.sin(v.g);
      if(dx*dx+dy*dy<((u.s+v.s)/2+3)**2){mal=1;let dg=Math.atan2(Math.sin(v.g-u.g),Math.cos(v.g-u.g));const z=dg>=0?1:-1;u.g-=.03*z;v.g+=.03*z;if(n>70){const w=v.q>=u.q?v:u;w.r=Math.min(182-w.s/2,w.r+1.2)}}}if(!mal)break}
  for(const x of a){oAng[x.p.ref]=x.g;const e=$(`.pl[data-r="${x.p.ref}"]`);e.style.width=e.style.height=x.s*k+'px';e.style.fontSize=letraC(e.textContent,x.s)*k+'px';e.style.transform=`translate(${(cx+x.r*Math.cos(x.g)-x.s/2)*k}px,${(cy+x.r*Math.sin(x.g)-x.s/2)*k}px)`;e.style.opacity=x.viva?1:0;e.style.pointerEvents=x.viva?'':'none';e.tabIndex=x.viva?0:-1;e.classList.toggle('on',x.p.ref===oSel);e.classList.toggle('late',x.viva&&x.q<=0)}
  if(vs.length&&!vs.some(x=>x.p.ref===oSel)){oSel=vs.reduce((u,v)=>v.q<u.q?v:u).p.ref;$$('.pl').forEach(e=>e.classList.toggle('on',e.dataset.r===oSel))}
  const f=mas(hoy(),oT),c=vs.filter(x=>x.q<=2).length,ve=vs.filter(x=>x.q<0).length;
  $('#sol b').textContent=+f.slice(8);$('#sol span').textContent=aD(f).toLocaleDateString('es-MX',{month:'short'});
  $('#ot').textContent=ve?(ve===1?'1 cosa ya se te pasó':ve+' cosas ya se te pasaron'):c?(c===1?'1 cosa te está cayendo encima':c+' cosas te están cayendo encima'):vs.length?'Todo a buena distancia':'Cielo despejado';
  const l=$('#oe');if(l)l.textContent='Adelanta el tiempo: '+(oT?fecha(f,{weekday:'short',day:'numeric',month:'short'}).toLowerCase():'hoy');
  const pn=$('#pan'),p=oL.find(y=>y.ref===oSel);if(!pn||!p)return;const q=p.d-oT,d=datosP(p,q);
  pn.innerHTML=`<div><div class="top" style="align-items:baseline"><span class="n">${esc(p.entrega||p.n)}</span><span class="b" style="font-size:14px;white-space:nowrap">${oT&&q<0?'ya pasó':faltaD(q)}</span></div>${d.txt?`<div style="font-size:15px;margin-top:4px">${d.txt}</div>`:''}</div><div class="tri">${d.o.map(([v,t])=>`<div><b>${v}</b><span>${t}</span></div>`).join('')}</div><div class="acc"><button data-a="hecho" data-r="${p.ref}">${p.tipo==='cobro'?'Ya me pagaron':p.amount?'Ya pagué':p.tipo==='entrega'?'Terminé la tarea':'Hecho'}</button><button data-a="luego" data-r="${p.ref}">Luego</button><button data-a="abrir" data-r="${p.ref}">Editar</button></div>`;
}
H.orbita=()=>{orbPinta();const r=$('#ort');if(r)r.oninput=()=>{oT=+r.value;orbPinta(1)}};
addEventListener('resize',()=>orbPinta());

/* ---------- Marea ---------- */
let mD=0,mOn={};
V.marea=()=>{
  const m=marea(mOn),fa=faltan();
  if(!m.hay)return `${atras('dinero','Mi dinero')}<div style="padding-bottom:22px"><h1 style="margin-bottom:8px">¿Cuánto tienes hoy?</h1><p>Suma lo de tus tarjetas de débito y tu efectivo. Con eso calculo cuánto vas a tener cada día.</p><form id="tengo" class="f" style="flex-direction:row;margin-top:16px"><input inputmode="decimal" placeholder="$0" aria-label="Cuánto tienes hoy" autocomplete="off" style="font-size:22px;font-weight:700"><button class="btn p">Empezar</button></form></div><div class="fon"><p>Después puedes separarlo por tarjeta en <a href="#tarjetas" style="color:#C9B3FF;text-decoration:underline">Tarjetas</a>.</p></div>`;
  const av=m.id.filter(i=>mOn[i.id]&&i.av).map(i=>i.av).join(' '),pr=m.id.filter(i=>mOn[i.id]&&i.mio);
  return `${atras('dinero','Mi dinero')}<p class="s" style="margin-bottom:12px">Arrastra el dedo sobre la gráfica para ver cuánto tendrás cada día. Verde es dinero que entra; naranja, pagos.</p><div id="mc"><div class="b" style="font-size:17px" id="mq"></div><h1 class="sal" id="ms"></h1><p id="mf" style="font-size:15px;min-height:42px;margin-top:4px"></p></div><div id="ola"><svg role="img" aria-label="Tu dinero día por día, las próximas cuatro semanas" viewBox="0 0 390 270"><path id="oa" fill="#5B2FA6"/><path id="ob" fill="#3C1C72"/><g id="og"></g></svg><input type="range" min="0" max="28" value="${mD}" aria-label="Elige el día"></div>
  <div class="fon"><div id="mr"></div><section><h2>¿Y si…?</h2><div class="ch2">${m.id.map(i=>`<button data-a="ysi" data-k="${i.id}" class="${mOn[i.id]?'on':''}" aria-pressed="${!!mOn[i.id]}">${esc(i.n)}</button>`).join('')}<button class="mas" data-a="ysiN">Otra idea</button></div><p id="mb" style="margin-top:12px;color:#D9CCFF"></p>${av?`<p style="margin-top:6px;color:#FFC7A8">${av}</p>`:''}${pr.map(i=>`<div class="links" style="margin-top:10px"><button data-a="ysiSi" data-k="${i.id}">Sí lo hago, agendar</button><button data-a="ysiE" data-k="${i.id}">Editar</button></div>`).join('')}</section>
  ${fa.length?`<section><h2>Para que sea exacto falta</h2>${fa.slice(0,6).map(([t,a,x])=>`<button class="fal" data-a="${a}" ${x}><i></i>${esc(t)}</button>`).join('')}</section>`:'<p style="color:#8FE0B8">Ya tengo todo lo necesario para que sea exacto.</p>'}</div>`;
};
let mN=null;
function marPinta(){
  if(!$('#ola'))return;const{s,ev,dia,tengo}=mN,d=mD,B=266,hi=Math.max(...s,tengo,1),lo=Math.min(0,...s),T=hi-lo,X=i=>14+i*362/28,Y=v=>B-14-(v-lo)/T*(B-44),h=hoy();
  const cam=(b)=>{let p=`M0 270L0 ${Y(s[0])}L${X(0)} ${Y(s[0])}`;for(let i=1;i<=b;i++){const x=(X(i-1)+X(i))/2;p+=`C${x} ${Y(s[i-1])} ${x} ${Y(s[i])} ${X(i)} ${Y(s[i])}`}return p+(b===28?`L390 ${Y(s[28])}L390 270Z`:`L${X(b)} 270Z`)};
  $('#oa').setAttribute('d',cam(28));$('#ob').setAttribute('d',d?cam(d):'M0 0');
  $('#og').innerHTML=`<line x1="0" x2="390" y1="${Y(0)}" y2="${Y(0)}" stroke="#E6DEFF" stroke-opacity=".6" stroke-dasharray="3 5"/><line x1="${X(d)}" x2="${X(d)}" y1="0" y2="270" stroke="#25123F" stroke-width="2"/>`+ev.map(e=>`<circle cx="${X(e[0])}" cy="${Y(s[e[0]])}" r="${Math.min(10,4+Math.abs(e[2])/900)}" fill="${e[2]>0?'#8FE0B8':'#FF9A6B'}" stroke="#25123F" stroke-width="2"/>`).join('')+`<circle cx="${X(d)}" cy="${Y(s[d])}" r="12" fill="#fff" stroke="#25123F" stroke-width="4"/>`;
  const fc=i=>fecha(mas(h,i),{weekday:'short',day:'numeric',month:'short'}).toLowerCase(),R=v=>peso(Math.round(v)),hoyE=ev.filter(e=>e[0]===d),sg=ev.filter(e=>e[0]>d).sort((a,b)=>a[0]-b[0])[0],mi=Math.min(...s),dm=s.indexOf(mi);
  $('#mq').textContent=d?`El ${fc(d)} vas a tener`:'Hoy tienes';const ms=$('#ms');ms.textContent=R(s[d]);ms.style.color=s[d]<0?'#B3261E':'';ms.classList.toggle('lg',ms.textContent.length>7);
  $('#mf').textContent=sg?`Después viene: ${sg[1]}, ${sg[2]>0?'+':''}${R(sg[2])}, el ${fc(sg[0])}.`:ev.length?'No hay más movimientos en estas cuatro semanas.':'Agrega pagos con fecha y tu día de pago para ver cómo sube y baja.';
  const l=[[d?'Amaneces con':'Tienes',R(d?s[d-1]:tengo)],...hoyE.map(e=>[e[1],(e[2]>0?'+':'')+R(e[2])])];if(d&&dia)l.push(['Tu gasto de un día normal',R(-dia)]);if(d)l.push(['Terminas con',R(s[d]),1]);
  $('#mr').innerHTML=l.map(([a,b,c])=>`<div class="ren" ${c?'style="font-weight:700"':''}><span>${esc(a)}</span><span>${b}</span></div>`).join('');
  $('#mb').textContent=mi<0?`Así no llegas: el ${fc(dm)} te faltan ${R(-mi)}.`:`Tu punto más bajo: ${R(mi)}, el ${dm?fc(dm):'día de hoy'}.`;
  const r=$('#ola input');r.setAttribute('aria-valuetext',`${d?fc(d):'hoy'}, ${R(s[d])}`);
}
H.marea=()=>{mN=marea(mOn);marPinta();const r=$('#ola input');if(r)r.oninput=()=>{mD=+r.value;marPinta()}};
function fYsi(id){
  const v=id?uno(id):{date:mas(hoy(),1)};
  formulario({t:id?'Editar idea':'¿Y si…?',v,boton:id?'Guardar':'Ver qué pasa',campos:[['n','¿Qué harías?','txt',{ph:'Ej. Compro unos tenis'}],[['amount','Monto','din'],['date','¿Cuándo?','date']],['entra','Es dinero que entra','chk']],
    guardar:o=>{if(!o.n||!o.amount)return 'Escribe qué y cuánto';if(!o.date)return 'Elige la fecha';mOn[poner('ysi',{...v,...o},id||uid())]=1},borrar:id&&(()=>{delete mOn[id];quitar(id)})});
}

/* ---------- Ticket: entiende lo que escribes ---------- */
let tTx='',tMo='',tF='',tFot=[],tSale=0;
const DIC=[['gasolina',/gasolin|pemex|\bmagna\b|premium/],['taller',/aceite|llanta|taller|mecanic|lavado|estacionamiento|caseta|\bcarro\b|afinacion/],['transporte',/uber|didi|taxi|camion|metro|\btren\b/],['super',/super|walmart|oxxo|soriana|chedraui|costco|mercado|abarrote/],['subs',/netflix|spotify|youtube|icloud|claude|suscrip/],['comida',/comida|cafe|\btacos?\b|cena|desayun|almuerz|pizza|hambur|sushi|refresco|torta|restaur|lonche|botana|helado/],['servicios',/\bluz\b|\bcfe\b|internet|telmex|telcel|celular|\bgas\b|\bagua\b/],['salud',/farmacia|doctor|medic|consulta|dentista/],['ropa',/ropa|playera|tenis|zapato|pantalon|camisa|sudadera/],['casa',/\brenta\b|\bcasa\b|mueble/],['ocio',/cine|\bbar\b|antro|fiesta|concierto|salida|cerveza/]];
const MES3=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],DSEM=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];
function entiende(t,modo){
  let a=' '+t.normalize('NFC').replace(/\s+/g,' ')+' ',b=nz(a);if(b.length!==a.length)a=b;const todo=b,o={fecha:'',txt:t.trim()},h=hoy();
  const saca=re=>{const m=re.exec(b);if(m){const z=' '.repeat(m[0].length);b=b.slice(0,m.index)+z+b.slice(m.index+m[0].length);a=a.slice(0,m.index)+z+a.slice(m.index+m[0].length)}return m};
  const n=(x,mil)=>{x=x.replace(/[.,]$/,'');if(mil&&/^\d{1,3}(\.\d{3})+$/.test(x))x=x.replace(/\./g,'');return parseFloat(x.replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.'))||0};
  const pas=/\b(pague|gaste|compre|cargue|cobre|fui|pagaron|depositaron|recibi|dormi|dieron)\b/.test(b),fut=/\b(tengo que|hay que|recordar|recuerdame|pendiente|debo|me toca|falta)\b/.test(b),inf=/\b(pagar|comprar|agendar|llevar|renovar|hacer|llamar|mandar|enviar|entregar|revisar|ir|hablar|sacar|cotizar|terminar)\b/.test(b);let m;
  if(saca(/\b(antier|anteayer)\b/))o.fecha=mas(h,-2);else if(saca(/\bayer\b/))o.fecha=mas(h,-1);else if(saca(/\bpasado manana\b/))o.fecha=mas(h,2);
  else if((m=/(^|[^a]) manana\b/.exec(b))&&!/\b(la|esta) manana\b/.test(b)){saca(/\bmanana\b/);o.fecha=mas(h,1)}else if(saca(/\bhoy\b/))o.fecha=h;
  else if(m=saca(new RegExp('\\b(?:el |este |proximo )*('+DSEM.join('|')+')( pasado)?\\b'))){const q=(DSEM.indexOf(m[1])-aD(h).getDay()+7)%7;o.fecha=mas(h,pas||m[2]?(q?q-7:(m[2]?-7:0)):q||7)}
  else if((m=saca(new RegExp('\\b(?:el )?(\\d{1,2}) (?:de )?('+MES3.join('|')+')[a-z]*\\b')))||(m=saca(/\bel (?:dia )?(\d{1,2})\b(?! ?(?:km|l|h|pesos|mil))/))){const y=+h.slice(0,4),M=m[2]?MES3.indexOf(m[2]):+h.slice(5,7)-1,q=+m[1];if(q>=1&&q<=31){let d=new Date(y,M,q,12);if(pas&&ymd(d)>h)m[2]?d=new Date(y-1,M,q,12):d=new Date(y,M-1,q,12);if(!pas&&ymd(d)<h&&(fut||inf||dif(ymd(d),h)>10))m[2]?d=new Date(y+1,M,q,12):d=new Date(y,M+1,q,12);o.fecha=ymd(d)}}
  if(m=saca(/(\d[\d.,]*) ?(?:kms?|kilometros?)\b/))o.km=n(m[1],1);
  if(m=saca(/(\d[\d.,]*) ?(?:l|lts?|litros?)\b/))o.litros=n(m[1]);
  if(m=saca(/(\d[\d.,]*) ?(?:h|hrs?|horas?)\b(?: y media\b)?/))o.horas=n(m[1])+(/media/.test(m[0])?.5:0);
  const su=/\bdormi|\bsueno\b/.test(b);if(su&&!o.horas&&(m=saca(/\b(\d{1,2}(?:[.,]\d)?)\b/)))o.horas=n(m[1]);
  if(m=saca(/\$ ?(\d[\d.,]*) ?(mil\b|k\b)?/)||saca(/\b(\d[\d.,]*) ?(mil\b|k\b)?(?: pesos)?/))o.monto=n(m[1],/\.\d{3}$/.test(m[1]))*(m[2]?1000:1);
  const cs=todos('cuenta').sort((x,y)=>y.n.length-x.n.length),cre=cs.filter(c=>c.tipo==='credito'),esc2=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');let cu=null;
  for(const c of cs)if(nz(c.n).length>1&&new RegExp('\\b'+esc2(nz(c.n))+'\\b').test(b)){cu=c;break}
  const pagoT=/\b(pago|pague|pagar|abono|abone|abonar)\b/.test(todo)&&(cu?.tipo==='credito'||(cre.length&&/\b(tarjeta|credito)\b/.test(todo)&&!/\bcon (la )?(tarjeta|credito)\b/.test(todo)));
  if(cu)saca(new RegExp('\\b(?:con |en |de |a )?(?:la |el |mi )?'+esc2(nz(cu.n))+'\\b'));
  if(pagoT){o.paga=(cu?.tipo==='credito'?cu:cre.sort((x,y)=>(+y.saldo||0)-(+x.saldo||0))[0]).id;o.cuenta=defCta()}
  else{if(!cu){const ti=saca(/\b(?:en|con) efectivo\b|\befectivo\b/)?'efectivo':saca(/\b(?:con )?(?:tarjeta de )?debito\b/)?'debito':saca(/\b(?:con )?(?:tarjeta de )?credito\b/)?'credito':'';if(ti)cu=cs.find(c=>c.tipo===ti&&(ti!=='debito'||c.id===defCta()))||cs.find(c=>c.tipo===ti);o.ctaT=ti}o.cuenta=cu?cu.id:o.ctaT?'':defCta()}
  for(const p of todos('proyecto')){const w=nz(p.n);if(w&&p.status!=='hecho'&&(todo.includes(' '+w+' ')||(w.split(' ')[0].length>3&&todo.includes(' '+w.split(' ')[0]+' ')))){o.proy=p.id;break}}
  const an=/\b(increible|excelente|genial)\b/.test(b)?5:/\b(horrible|pesimo|fatal)\b/.test(b)?1:/\b(mal|malo|triste|pesado)\b/.test(b)?2:/\b(buen|bueno|bien|feliz|contento|tranquilo)\b/.test(b)?4:/\b(normal|regular)\b/.test(b)?3:0;
  if(an&&(!o.monto||/\bdia\b/.test(b)))o.animo=an;if(su&&o.horas){o.sueno=o.horas;o.horas=0}
  const ing=/\b(me pagaron|cobre|deposit\w*|recibi|ingreso|sueldo|nomina|comision(es)?|catorcena|quincena|propinas?|me dieron|entraron)\b/.test(b);
  if(saca(/\b(?:me pagaron|me depositaron|me dieron|tengo que|hay que|recuerdame|recordar|pendiente:?|debo|me toca|gaste|pague|compre|cobre|recibi|cargue)\b/));
  o.n=a.replace(/[,;:]/g,' ').replace(/\s+/g,' ').trim().replace(/^((con|en|de|del|el|la|los|las|por|un|una|y|a|que|pesos)\s+)+/i,'').replace(/(\s+(con|en|de|del|el|la|por|y|a|pesos))+$/i,'').trim();
  const dbo=/\b(debo|deuda)\b/.test(todo)&&o.monto&&!pagoT,cad=/\b(al mes|cada mes|mensual(es)?|por mes)\b/.test(todo)?'mensual':/\b(a la semana|por semana|cada semana|semanal(es)?)\b/.test(todo)?'semanal':/\b(por catorcena|cada catorcena|a la catorcena)\b/.test(todo)?'catorcenal':'';o.rep=cad;
  o.modo=modo||(dbo?'deuda':cad&&o.monto&&!ing&&!pas?'nec':pagoT&&o.monto&&!(o.fecha>h)&&!fut?'gasto':(o.fecha>h||fut||(inf&&!pas))?'pend':ing&&o.monto?'ingreso':o.monto?'gasto':o.horas&&o.proy?'tiempo':o.km?'km':o.animo||o.sueno?'diario':o.txt?(o.txt.split(' ').length>7?'diario':'pend'):'');
  if(o.modo==='nec')o.n=o.n.replace(/\s*\b(al mes|cada mes|mensual(es)?|por mes|a la semana|por semana|cada semana|semanal(es)?|por catorcena|cada catorcena|a la catorcena)\b/gi,'').trim();if(o.modo==='deuda')o.n=o.n.replace(/\b(le|les|deuda|de|a|con|del)\b/gi,' ').replace(/\s+/g,' ').trim()||(cu?cu.n:'');
  if(o.modo==='nec')o.cat=/renta/.test(todo)?'casa':(DIC.find(([,r])=>r.test(todo))||['casa'])[0];
  if(o.modo==='gasto'){const v=nz(o.n),ant=v&&todos('mov').filter(x=>x.type==='gasto'&&nz(x.note)===v).sort((x,y)=>y.date.localeCompare(x.date))[0];
    o.cat=o.paga?'pago-tarjeta':o.litros?'gasolina':ant?ant.cat:(cats('gasto').find(c=>/^c/.test(c.k)&&nz(c.n)&&todo.includes(nz(c.n)))||{}).k||(DIC.find(([,r])=>r.test(todo))||['otros'])[0]}
  if(o.modo==='ingreso')o.cat=/comision/.test(todo)?'comisiones':/sueldo|nomina|catorcena|quincena/.test(todo)?'sueldo':/regal/.test(todo)?'regalo':o.proy?'freelance':'otros_in';
  return o;
}
const tMov=o=>({type:o.modo,amount:o.monto,cat:o.cat,area:cat(o.modo,o.cat).ar||(o.proy?'proyectos':'dinero'),note:o.n?cap(o.n):'',date:o.fecha&&o.fecha<=hoy()?o.fecha:hoy(),hora:!o.fecha||o.fecha===hoy()?ahora():'',cuenta:o.cuenta||'',paga:o.paga||'',litros:o.litros||'',km:o.km||'',fotos:tFot});
const CP={n:'#FF9A6B',l:'#C9B3FF',a:'#F7D774',v:'#8FE0B8'};
function datosMov(m,nuevo){ // lo que ese gasto te dice
  const o=[],g=carga(m);
  if(g){o.push(`$${g.pl.toFixed(2)} por litro`);if(g.kml)o.push(`${g.kml.toFixed(1)} km por litro`,`$${g.ckm.toFixed(2)} por km`)}
  if(m.paga){const c=uno(m.paga);if(c&&nuevo)o.push(`debes ${peso((+c.saldo||0)-m.amount)}`);if(c?.tasa)o.push(`te ahorras ${peso(Math.round(m.amount*c.tasa/1200))} de interés al mes`)}
  else if(m.type==='gasto'){
    const ot=todos('mov').filter(x=>x.type==='gasto'&&x.id!==m.id),ig=ot.filter(x=>nz(x.note)&&nz(x.note)===nz(m.note)&&(x.date<m.date||(x.date===m.date&&(x.hora||'')<=(m.hora||''))));
    if(!g&&ig.length>=2){const p=suma(ig,x=>x.amount)/ig.length,d=Math.round(m.amount-p);if(d)o.push(`${peso(Math.abs(d))} ${d>0?'más':'menos'} que tu promedio`)}
    const se=ot.filter(x=>x.cat===m.cat&&x.date>=mas(m.date,-6)&&(x.date<m.date||(x.date===m.date&&(x.hora||'')<=(m.hora||''))));if(!g&&se.length&&m.cat!=='otros')o.push(`${se.length+1}ª vez en 7 días, llevas ${peso(suma(se,x=>x.amount)+m.amount)}`);
    const qp=nuevo&&quedaP(m,1);if(qp)o.push(qp);if(horasT(m.amount))o.push(horasT(m.amount)+' h de trabajo');
  }
  return o;
}
function piezas(o){
  const p=[],h=hoy(),c=uno(o.cuenta),ult=+aj().km||0;
  if(o.modo==='gasto'||o.modo==='ingreso'){
    if(!o.monto)return [['Falta el monto','n']];p.push([(o.modo==='ingreso'?'+':'')+peso(o.monto),'n']);if(o.paga)p.push(['pago a '+uno(o.paga).n,'l']);else{if(o.n)p.push([o.n,'l']);if(nz(o.n)!==nz(cat(o.modo,o.cat).n))p.push([cat(o.modo,o.cat).n,'l'])}
    if(c)p.push([(o.modo==='ingreso'?'a ':'de ')+c.n,'a']);else if(o.ctaT)p.push([o.ctaT,'a']);if(o.fecha&&o.fecha!==h)p.push([corta(o.fecha).toLowerCase(),'a']);if(o.km)p.push([kms(o.km)+' km','a']);datosMov(tMov(o),1).forEach(x=>p.push([x,/^te pasas/.test(x)?'n':'v']));
  }else if(o.modo==='pend'){p.push([o.n||o.txt,'l']);if(o.monto)p.push([peso(o.monto),'n']);p.push([o.fecha?corta(o.fecha).toLowerCase():'sin fecha','a']);if(o.fecha>h&&o.monto)p.push([peso(Math.ceil(o.monto/dif(h,o.fecha)))+' al día para juntarlo','v'])}
  else if(o.modo==='deuda'){if(!o.monto)return [['Falta cuánto debes','n']];p.push(['debes '+peso(o.monto),'n'],[o.n||'¿a quién?','l'],['en total deberías '+peso(debo()+o.monto),'v'])}
  else if(o.modo==='nec'){if(!o.monto)return [['Falta el monto','n']];p.push([peso(o.monto),'n'],[o.n||'gasto','l'],[REP[o.rep||'mensual'].toLowerCase(),'a'],['gasto necesario','v'])}
  else if(o.modo==='tiempo'){if(!o.horas||!o.proy)return [[o.proy?'Faltan las horas':'¿De qué proyecto?','n']];const r=uno(o.proy),t=horasP(o.proy)+o.horas;p.push([o.horas+' h','n'],[r.n,'l'],['llevas '+t.toFixed(1)+' h','v']);if(r.cobro)p.push([peso(r.cobro/t)+' por hora','v'])}
  else if(o.modo==='km'){if(!o.km)return [['Faltan los km','n']];p.push([kms(o.km)+' km','n']);if(ult&&o.km>ult)p.push(['+'+kms(o.km-ult)+' desde la última vez','v']);const v=kmDia();if(v)p.push([Math.round(v)+' km al día','v'])}
  else if(o.modo==='diario'){if(o.animo)p.push(['día '+MOOD[o.animo][0].toLowerCase(),'a']);if(o.sueno){p.push([o.sueno+' h de sueño','l']);const s=todos('diario').filter(d=>d.sueno&&d.date!==h);if(s.length>2){const d=o.sueno-suma(s,x=>x.sueno)/s.length;p.push([(d<0?'−':'+')+Math.abs(d).toFixed(1)+' h contra tu promedio','v'])}}p.push(['a tu diario','l'])}
  if(o.km&&ult&&o.km<ult)p.push([`Revisa: antes marcaba ${kms(ult)} km`,'n']);
  return p;
}
const MODOS=[['gasto','Gasto'],['ingreso','Ingreso'],['pend','Pendiente'],['deuda','Deuda'],['nec','Gasto fijo'],['diario','Diario'],['tiempo','Tiempo'],['km','Km']];
function tkPinta(){
  const z=$('#pz');if(!z)return;const o=tTx.trim()?entiende(tTx,tMo):null;
  z.innerHTML=o&&o.modo?piezas(o).map(([t,c])=>`<span style="background:${CP[c]}">${esc(t)}</span>`).join('')+(tFot.length?`<span style="background:${CP.a}">${tFot.length} ${tFot.length===1?'foto':'fotos'}</span>`:''):tFot.length?`<span style="background:${CP.a}">Foto lista. Escribe de qué es</span>`:'<p style="font-size:14px;color:#BDB3C9">Escribe como hablas. Prueba: “95 café”, “520 gasolina 22.4 L 58760 km”, “debo 8000 a Nu”, “abono 300 a Nu” o “renta 5000 al mes”.</p>';
  $$('.modo button').forEach(b=>{const on=o&&b.dataset.k===o.modo;b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',!!on)});
}
function imprime(){
  const o=tTx.trim()?entiende(tTx,tMo):null,h=hoy();if(!o||!o.modo)return toast('Escribe algo primero');
  if(o.modo==='gasto'||o.modo==='ingreso'){if(!o.monto)return toast('Falta el monto');guardarMov(tMov(o));tF=o.fecha&&o.fecha<h?o.fecha:''}
  else if(o.modo==='pend'){poner('pend',{n:cap(o.n||o.txt),tipo:o.monto?'pago':'tarea',area:o.proy?'proyectos':/carro|llanta|seguro|refrendo|verificacion|aceite/.test(nz(o.txt))?'carro':o.monto?'dinero':'planes',date:o.fecha||'',repeat:'',amount:o.monto||'',dia:o.fecha?aD(o.fecha).getDate():0,done:false,fotos:tFot,creado:h});toast(o.fecha?'Ya gira en tu Órbita':'Guardado en pendientes');tF=''}
  else if(o.modo==='deuda'){if(!o.monto||!o.n)return toast(o.monto?'Escribe a quién le debes':'Escribe cuánto debes');const y=todos('cuenta').find(c=>c.tipo==='credito'&&nz(c.n)===nz(o.n));if(y){const s=(+y.saldo||0)+o.monto;cambiar(y.id,{saldo:s,inicial:Math.max(+y.inicial||0,s),act:h})}else poner('cuenta',{n:cap(o.n),tipo:'credito',clase:ACR.test(nz(o.n))?'tarjeta':'persona',int:ACR.test(nz(o.n))?'ns':'no',saldo:o.monto,inicial:o.monto,act:h,pagado:mas(h,-1)});toast('Anotado. En total debes '+peso(debo()));tF=''}
  else if(o.modo==='nec'){if(!o.monto)return toast('Falta el monto');poner('pend',{n:cap(o.n||'Gasto necesario'),tipo:'gasto',cat:o.cat,area:'dinero',amount:o.monto,repeat:o.rep||'mensual',date:'',dia:0,done:false,fotos:[]});toast('Guardado en lo que necesitas');tF=''}
  else if(o.modo==='tiempo'){if(!o.horas||!o.proy)return toast(o.proy?'Escribe cuántas horas':'Menciona el nombre del proyecto');poner('tiempo',{proy:o.proy,h:o.horas,date:o.fecha&&o.fecha<h?o.fecha:h,hora:ahora()});tF=''}
  else if(o.modo==='km'){if(!o.km)return toast('Escribe los kilómetros');poner('km',{date:h,km:o.km,hora:ahora()});cambiarAj({km:o.km});tF=''}
  else{const f=o.fecha&&o.fecha<h?o.fecha:h,d=uno('diario-'+f)||{};diarioC(f,{...(o.animo?{mood:o.animo}:{}),...(o.sueno?{sueno:o.sueno}:{}),text:[d.text,o.txt].filter(Boolean).join('\n'),fotos:[...(d.fotos||[]),...tFot]});tF=f===h?'':f}
  tTx='';tMo='';tFot=[];tSale=1;pinta();
}
V.ticket=()=>{
  const h=hoy(),f=tF||h,mv=todos('mov').filter(m=>m.date===f),d=uno('diario-'+f),li=[],zz=['0 0','100% 0'];
  for(const m of mv)li.push({h:m.hora||'',n:m.note||cat(m.type,m.cat).n,v:(m.type==='ingreso'?'+':'')+peso(m.amount),s:[cat(m.type,m.cat).n,...datosMov(m)].slice(0,4).join(' · '),at:`data-a="mov" data-k="${m.id}"`,ph:m.fotos?.length});
  for(const t of todos('tiempo'))if(t.date===f)li.push({h:t.hora||'',n:uno(t.proy)?.n||'Proyecto',v:t.h+' h',s:'Tiempo de proyecto',at:`data-a="tiempo" data-k="${t.id}"`});
  for(const k of todos('km'))if(k.date===f)li.push({h:k.hora||'',n:'Tablero',v:kms(k.km)+' km',s:'Lectura del carro',at:`data-a="kmE" data-k="${k.id}"`});
  for(const p of todos('pend'))if(p.creado===f)li.push({h:'',n:p.n,v:p.amount?peso(p.amount):'',s:p.done?'Hecho':'Pendiente'+(p.date?' para '+corta(p.date).toLowerCase():''),at:`data-a="abrir" data-r="${p.id}"`});
  li.sort((a,b)=>b.h.localeCompare(a.h));if(d)li.push({h:'',n:'Mi día',v:d.mood?MOOD[d.mood][0]:'',s:[d.sueno&&`dormí ${d.sueno} h`,d.audios?.length&&`${d.audios.length} audio`,d.text&&d.text.replace(/\s+/g,' ').slice(0,90)].filter(Boolean).join(' · '),at:`data-a="verDia" data-d="${f}"`});
  const g=suma(mv.filter(m=>m.type==='gasto'),m=>m.amount),cs=todos('cuenta').filter(c=>c.tipo!=='credito'&&c.saldo!==''&&c.saldo!==undefined),ten=suma(cs,c=>c.saldo),pr=gastoDia(),sale=tSale;tSale=0;
  for(let i=28;i>=0;i--)zz.push((i/28*100).toFixed(1)+'% '+(i%2?'100%':'calc(100% - 11px)'));
  return `<label for="te" style="font-size:24px;font-weight:700;letter-spacing:-.02em;line-height:1.05">Escríbelo como se lo dirías a alguien</label><form id="tf"><input id="te" value="${esc(tTx)}" autocomplete="off" enterkeyhint="done" placeholder="95 café"><button>Imprimir</button></form><div id="pz" aria-live="polite"></div><div class="modo" role="group" aria-label="Guardar como">${MODOS.map(([k,l])=>`<button data-a="modo" data-k="${k}">${l}</button>`).join('')}</div>
  <div class="links"><label>${ic('foto','#F1EAFF',20)}Foto<input type="file" accept="image/*" multiple hidden data-tfoto></label><button data-a="grabar" data-d="${h}">${ic('mic','#F1EAFF',20)}Audio</button><button data-a="mas">Formularios</button></div>
  <div class="ranura"></div><div class="cor"><div class="pap ${sale?'sale':''}" style="--z:${zz.join(',')}"><div class="top" style="align-items:flex-start"><h1>${fecha(f,{weekday:'long'})}<br>${fecha(f,{day:'numeric',month:'short'}).toLowerCase()}</h1><div class="fl"><button data-a="tDia" data-n="-1" aria-label="Día anterior">${ic('izq')}</button>${f<h?`<button data-a="tDia" data-n="1" aria-label="Día siguiente">${ic('der')}</button>`:''}</div></div><hr>${li.length?li.map(l=>`<button class="lin" ${l.at}><div><span>${l.h?l.h+' ':''}${esc(l.n)}${l.ph?' *':''}</span><span style="white-space:nowrap">${l.v}</span></div>${l.s?`<div class="d">${esc(l.s)}</div>`:''}</button>`).join(''):`<p style="padding:16px 0">${f===h?'Tu día todavía no tiene nada impreso.':'Ese día no registraste nada.'}</p>`}<hr><div class="lin" style="min-height:0"><div><span>Gastaste</span><span>${peso(g)}</span></div><div class="d">${[horasT(g)&&horasT(g)+' h de tu trabajo',pr&&g?(g>pr?peso(Math.round(g-pr))+' arriba':peso(Math.round(pr-g))+' abajo')+' de tu día normal':''].filter(Boolean).join(' · ')}</div></div>${f===h&&cs.length?`<div class="lin" style="min-height:0"><div><span>Te quedan</span><span>${peso(ten)}</span></div></div>`:''}${li.some(l=>l.ph)?'<p class="d" style="font-size:13px">* Con foto</p>':''}</div></div>`;
};
H.ticket=()=>{tkPinta();const i=$('#te');i.oninput=()=>{tTx=i.value;tkPinta()}};

/* ---------- Datos medidos en Carro y Proyectos ---------- */
const horasP=id=>suma(todos('tiempo').filter(t=>t.proy===id),t=>t.h);
function datosCarro(){
  const c=todos('mov').filter(m=>+m.litros&&+m.km).sort((a,b)=>b.km-a.km),k=kmDia(),u=c.map(carga).filter(x=>x.kml).slice(0,5),l=lecturas(),g=todos('mov').filter(m=>m.type==='gasto'&&m.area==='carro'&&l.length&&m.date>l[0].d),d=l.length>1?l[l.length-1].k-l[0].k:0;
  if(!u.length&&!k)return `<div class="med" style="display:block"><div class="b">Todavía no puedo medir tu carro</div><span style="margin-top:4px">En cada carga escribe en Ticket: “520 gasolina 22.4 L 58760 km”. Desde la segunda te digo cuánto rinde y cuánto te cuesta cada km.</span></div>`;
  return `<div class="med">${[[u.length?(suma(u,x=>x.kml)/u.length).toFixed(1):'–','km por litro'],[d&&g.length?'$'+(suma(g,m=>m.amount)/d).toFixed(2):'–','por km, con todo'],[k?Math.round(k):'–','km al día']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
}
function datosProy(p){
  const h=horasP(p.id);return `<div class="med">${[[h.toFixed(1)+' h','invertidas'],[p.cobro?peso(+p.cobro):'–','por cobrar'],[p.cobro&&h?peso(p.cobro/h):'–','por hora']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div><button class="btn" data-a="tiempoN" data-k="${p.id}">${ic('reloj',A,20)}Anotar tiempo</button>`;
}
function fTiempo(id,proy){
  const v=id?uno(id):{proy,date:hoy()};formulario({t:'Tiempo de proyecto',v,campos:[['proy','Proyecto','sel',{op:todos('proyecto').map(p=>[p.id,p.n])}],[['h','Horas','n',{ph:'Ej. 1.5'}],['date','Fecha','date']]],guardar:o=>{if(!o.h)return 'Escribe las horas';if(!o.date)return 'Elige la fecha';poner('tiempo',{...v,...o},id||uid())},borrar:id&&(()=>quitar(id))});
}

/* ---------- Acciones ---------- */
Object.assign(G,{
  planeta:d=>{oSel=d.r;orbPinta()},irTicket:()=>ir('ticket'),verDia:d=>ir('dia/'+d.d),
  ysi:d=>{mOn[d.k]=!mOn[d.k];pinta()},ysiN:()=>fYsi(),ysiE:d=>fYsi(d.k),
  ysiSi:d=>{const y=uno(d.k);poner('pend',{n:y.n,tipo:y.entra?'cobro':'pago',area:'dinero',date:y.date<hoy()?hoy():y.date,repeat:'',amount:y.amount,dia:aD(y.date).getDate(),done:false,fotos:[],creado:hoy()});delete mOn[d.k];quitar(d.k);toast('Agendado. Ya gira en tu Órbita');pinta()},
  modo:d=>{tMo=tMo===d.k?'':d.k;tkPinta();$('#te').focus()},tDia:d=>{const f=mas(tF||hoy(),+d.n);tF=f>=hoy()?'':f;pinta()},
  tiempo:d=>fTiempo(d.k),tiempoN:d=>fTiempo('',d.k),
  kmE:d=>formulario({t:'Lectura del tablero',v:uno(d.k),campos:[['km','Kilómetros','n'],['date','Fecha','date']],guardar:o=>{if(!o.km||!o.date)return 'Faltan datos';cambiar(d.k,o);cambiarAj({km:lecturas().pop().k})},borrar:()=>{quitar(d.k);cambiarAj({km:lecturas().pop()?.k||''})}})
});
document.addEventListener('submit',e=>{
  if(e.target.id==='tf')imprime();
  if(e.target.id==='tengo'){const v=num($('input',e.target).value);if(!v)return toast('Escribe un monto');const c=todos('cuenta').find(x=>x.tipo!=='credito');if(c)cambiar(c.id,{saldo:v});else cambiarAj({cta:poner('cuenta',{n:'Mi dinero',tipo:'debito',saldo:v})});pinta()}
});
document.addEventListener('change',async e=>{if('tfoto'in e.target.dataset){const fs=[...e.target.files];e.target.value='';tFot.push(...await fotosDe(fs));tkPinta()}});
/* Deslizar de Órbita a Dinero */
let sw=null;
document.addEventListener('touchstart',e=>{const t=e.target;sw=e.touches.length===1&&!t.closest('input,dialog,.modo,.chips')&&(t.closest('#map,#pan,.oh')||t.closest('#mc'))?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
document.addEventListener('touchend',e=>{if(!sw)return;const dx=e.changedTouches[0].clientX-sw[0],dy=e.changedTouches[0].clientY-sw[1];sw=null;if(Math.abs(dx)<70||Math.abs(dy)>50)return;const k=document.body.dataset.p;if(k==='orbita'&&dx<0)ir('dinero');else if(k==='marea'&&dx>0)ir('dinero')},{passive:true});

