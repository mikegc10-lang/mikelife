'use strict';
/* Órbita, Proyectos por días, Amigos, plan de pago de tarjetas e historial. */

/* ---------- Órbita: lo que construyes y lo que quieres recordar hoy ---------- */
let oT=0,oSel='',oAng={},oL=[];
const PLC={dinero:'#FF9A6B',carro:'#FFC7A8',proyectos:'#8FE0B8',trabajo:'#A9C9FF',amigos:'#F7D774',planes:'#E3D6FF'};
const faltaD=q=>q<0?(q===-1?'venció ayer':`venció hace ${-q} días`):q===0?'es hoy':q===1?'falta 1 día':`faltan ${q} días`;
const nomC=p=>{const w=String(p.tipo==='paso'?p.sub:p.sub&&p.tipo!=='social'?p.sub:p.corto||p.n).replace(/^(pagar|comprar|entregar|llevar|hacer|renovar|agendar|llamar|hablar|marcar|ver|mandar|recordar|el|la|los|las)\s+(a |al |con )?(el |la |los |las |mi |un |una )?/i,'').split(/\s+/);let o=w[0].length>10?w[0].slice(0,8)+'…':w[0];if(w[1]&&w[1].length>2&&w[1].length<=9&&!/^(del|con|para|por|los|las)$/i.test(w[1]))o+=' '+w[1];return cap(o)};
const letraC=(t,s)=>Math.max(10.5,Math.min(13,s*.88/(Math.max(...t.split(' ').map(x=>x.length))*.56)));
/* Los pagos se quedan fuera hasta que urgen */
const esPago=p=>p.ref.startsWith('card:')||['pago','sub','gasto','abono','ahorro','papel','deuda'].includes(p.tipo)||((p.areas||[]).includes('dinero')&&p.amount&&p.tipo!=='cobro'&&p.tipo!=='tarea'&&p.tipo!=='evento');
const finO=()=>aj().finO??3;
const PU=[[0,'Solo el mismo día'],[3,'3 días antes'],[7,'Una semana antes'],[-1,'Nunca']];
V.orbita=()=>{
  planSem();const hizo=new Set(todos('proyecto').filter(p=>(p.tasks||[]).some(t=>t.done&&t.hecho===hoy()||!t.done&&t.mv===hoy())).map(p=>p.id)),hh=hechosHoy(),h=hoy(),ps=pendientes(),lim=finO(),c=ps.filter(p=>p.date&&p.d<=30&&(!p.snooze||p.snooze<=h)&&(!esPago(p)||(lim>=0&&p.d<=lim))&&(p.tipo!=='paso'||p.d===0||!hizo.has(p.ref.split(':')[1]))&&!(p.mv&&p.d>0)),ver=[],pj={};
  for(const p of c.sort((a,b)=>a.d-b.d||(b.imp?1:0)-(a.imp?1:0))){if(p.tipo==='paso'){const k=p.ref.split(':')[1];pj[k]=(pj[k]||0)+1;if(pj[k]>1)continue}ver.push(p)}
  oL=ver.slice(0,11);const x=oL.find(p=>p.ref===oSel)||oL[0];oSel=x?x.ref:'';oT=Math.min(oT,30);const n=avisos().length,v=viejos();try{n?navigator.setAppBadge?.(n)?.catch?.(()=>{}):navigator.clearAppBadge?.()?.catch?.(()=>{})}catch(e){}
  return `<div class="oh"><h1 id="ot"></h1><a class="ib cam" href="#avisos" aria-label="${n?n+' avisos por ver':'Avisos'}">${ic('campana')}${n?`<em>${n}</em>`:''}</a>${bHer}</div>${frase()}
  <form class="rec2" id="rh"><input aria-label="Recuérdame hoy" placeholder="Recuérdame hoy…" autocomplete="off" enterkeyhint="done"><button aria-label="Guardar recordatorio">${ic('mas','#22113B')}</button></form>
  <div id="map"><div class="lado">${[['proyectos','proyectos','Proyectos'],['amigos','gente','Amigos'],['carro','carro','Auto']].map(([r,i,l],j)=>`<a href="#${r}" class="l${j}" aria-label="${l}">${ic(i,'currentColor',20)}<span>${l}</span></a>`).join('')}</div><svg aria-hidden="true" viewBox="0 0 390 372"><circle cx="195" cy="186" r="182" fill="#124837"/><circle cx="195" cy="186" r="122" fill="#175843"/><circle cx="195" cy="186" r="74" fill="#1E6C52"/></svg><div id="sol"><b></b><span></span></div>
  ${oL.map(p=>`<button class="pl" data-a="planeta" data-r="${p.ref}" aria-label="${esc(p.entrega||p.n)}, ${faltaD(p.d)}" style="background:${esPago(p)?'#FF9A6B':PLC[p.area]||'#E4F6EC'}">${esc(nomC(p))}</button>`).join('')}</div>
  ${oL.length?`<div class="tie"><label for="ort" class="b" id="oe" style="font-size:14px"></label><input class="t" id="ort" type="range" min="0" max="30" value="${oT}"></div><div class="pan" id="pan"></div>`
   :`<div class="pan"><div><div class="n">Tu órbita está libre</div><p style="margin-top:4px">Aquí giran tus proyectos, planes y lo que quieras recordar hoy. Los pagos solo aparecen cuando urgen.</p></div>${v.map(z=>`<button class="btn p" data-a="traer" data-k="${z.k}">Pasar ${esc(z.t)}</button>`).join('')}<div class="acc"><button data-a="ve" data-h="proyectos">Ver proyectos</button><button data-a="pend">Agregar</button></div></div>`}
  <a class="hhh" href="#registro">${ic('ok','currentColor',20)}<span>${hh?`${hh} ${hh===1?'cosa hecha':'cosas hechas'} hoy`:'Lo que hagas hoy se guarda aquí'}</span><b>Registro</b></a>
`;
};
/* Lo que haces se guarda en el centro; lo que mueves sale de la órbita */
let oGh=null;const fantasma=(ref,t)=>{const e=$$('.pl').find(x=>x.dataset.r===ref);oGh=e?{ref,t,h:e.outerHTML,tr:e.style.transform}:null};
G.hecho=(f=>d=>{fantasma(d.r,'hec');f(d)})(G.hecho);G.luego=(f=>d=>{fantasma(d.r,'mov');f(d)})(G.luego);
function despide(){const g=oGh,m=$('#map');if(!g||!m||oL.some(p=>p.ref===g.ref))return;oGh=null;const w=document.createElement('div');w.innerHTML=g.h;const e=w.firstChild,k=m.clientWidth/390;e.removeAttribute('data-a');e.setAttribute('aria-hidden','true');e.tabIndex=-1;e.className='pl adi';e.style.transform=g.tr;m.append(e);void e.offsetWidth;const s=parseFloat(e.style.width)/2;e.style.transform=g.t==='hec'?`translate(${195*k-s}px,${186*k-s}px) scale(.1)`:g.tr.replace(/translate\(([-\d.]+)px, ?([-\d.]+)px\)/,(_,x,y)=>`translate(${(+x+s-195*k)*2.4+195*k}px,${(+y+s-186*k)*2.4+186*k}px) scale(.5)`);e.style.opacity=0;setTimeout(()=>e.remove(),700);if(g.t==='hec')$('#sol').classList.add('lat')}
function datosP(p,q){
  const k=p.ref.split(':')[0],id=p.ref.split(/:(.*)/s)[1],o=[];let txt='';
  if(k==='card'){const c=uno(id),i=interes(c);txt='Decide cuánto vas a pagar esta vez. No tiene que ser lo de siempre.';o.push([peso(+c.saldo||0),'debes hoy'],[p.amount?peso(p.amount):'?','planeas pagar']);if(i)o.push([peso(Math.round(i)),'de interés al mes'])}
  else if(k==='tar'){const r=uno(id.split(':')[0]),f=r.tasks.filter(t=>!t.done).length;txt=`${p.quien==='claude'?'Se hace con Claude':p.quien==='otro'?'Depende de alguien más':'Te toca a ti'}${p.atr?'. Se quedó de un día anterior':''}.`;o.push([p.min?p.min+' min':'–','de tu tiempo'],[`${r.tasks.length-f} de ${r.tasks.length}`,'pasos hechos'],[horasP(r.id).toFixed(1)+' h','llevas invertidas'])}
  else if(k==='proy'){const r=uno(id),f=r.tasks.filter(t=>!t.done).length,h=horasP(id);txt=`Sigue: ${esc(p.n)}.`;o.push([f,f===1?'paso falta':'pasos faltan'],[h.toFixed(1)+' h','invertidas'],[r.cobro?peso(+r.cobro):Math.max(0,q),r.cobro?'por cobrar':'días'])}
  else if(k==='soc'||k==='cum'){txt=p.txt||'';const per=uno(p.per);o.push([p.hace??'–','días sin hablar'],[CIR[per?.circulo]?.[0]||'–','qué tan cerca'])}
  else{
    const y=VECES[p.repeat]||0;
    if(p.kmf!==null&&p.kmf!==undefined){const v=kmDia();txt=p.est?`A tu ritmo llegas a los ${kms(p.km)} km el ${fecha(p.date,{day:'numeric',month:'long'}).toLowerCase()}.`:`Toca a los ${kms(p.km)} km.`;o.push([kms(Math.max(0,p.kmf)),'km faltan'],v?[Math.round(v),'km haces al día']:[kms(aj().km),'km hoy']);if(p.amount)o.push([peso(p.amount),'costará'])}
    else if(p.tipo==='cobro'){txt='Dinero que te deben.';o.push([peso(p.amount||0),'por cobrar'],[Math.max(0,q),q===1?'día':'días'])}
    else if(p.amount){o.push([peso(p.amount),y?'cada vez':'a pagar']);if(y>1){o.push([peso(p.amount*y),'al año']);txt='Se repite '+REP[p.repeat].toLowerCase()+'.'}else if(p.d>1)o.push([peso(Math.ceil(p.amount/p.d)),'al día desde hoy']);if(horasT(p.amount))o.push([horasT(p.amount)+' h','de tu trabajo'])}
    if(p.pos)o.push([p.pos+(p.pos===1?' vez':' veces'),'lo has pospuesto']);if(!o.length)o.push([Math.max(0,q),q===1?'día':'días'],[esc((p.areas||[p.area]).map(a=>area(a).n).join(' y ')),'área']);
    if(p.note)txt=esc(p.note).slice(0,120);
  }
  return{txt,o:o.slice(0,3)};
}
function orbPinta(){
  const m=$('#map');if(!m)return;const k=m.clientWidth/390,cx=195,cy=186;
  const a=oL.map((p,i)=>{const q=p.d-oT,viva=oT===0||q>=0,s=Math.min(110,Math.min(84,62+(p.imp?8:0)+(p.tipo==='entrega'?8:0))+crece(p)),rm=37+s/2,R=182-s/2;if(oAng[p.ref]===undefined)oAng[p.ref]=i*2.399+.6;return{p,q,viva,s,r:viva?rm+(R-rm)*Math.sqrt(Math.min(Math.max(q,0),30)/30):0,g:oAng[p.ref]}}),vs=a.filter(x=>x.viva);
  for(let n=0;n<260;n++){let mal=0;for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++){const u=vs[i],v=vs[j],dx=u.r*Math.cos(u.g)-v.r*Math.cos(v.g),dy=u.r*Math.sin(u.g)-v.r*Math.sin(v.g);
      if(dx*dx+dy*dy<((u.s+v.s)/2+3)**2){mal=1;const z=Math.atan2(Math.sin(v.g-u.g),Math.cos(v.g-u.g))>=0?1:-1;u.g-=.03*z;v.g+=.03*z;if(n>70){const w=v.q>=u.q?v:u;w.r=Math.min(182-w.s/2,w.r+1.2)}}}if(!mal)break}
  for(const x of a){oAng[x.p.ref]=x.g;const e=$$('.pl').find(y=>y.dataset.r===x.p.ref);if(!e)continue;e.style.width=e.style.height=x.s*k+'px';e.style.fontSize=letraC(e.textContent,x.s)*k+'px';e.style.transform=`translate(${(cx+x.r*Math.cos(x.g)-x.s/2)*k}px,${(cy+x.r*Math.sin(x.g)-x.s/2)*k}px)`;e.style.opacity=x.viva?1:0;e.style.pointerEvents=x.viva?'':'none';e.tabIndex=x.viva?0:-1;e.classList.toggle('late',x.viva&&x.q<0)}
  if(vs.length&&!vs.some(x=>x.p.ref===oSel))oSel=vs.reduce((u,v)=>v.q<u.q?v:u).p.ref;$$('.pl').forEach(e=>e.classList.toggle('on',e.dataset.r===oSel));
  const f=mas(hoy(),oT),n=vs.filter(x=>x.q<=0).length;$('#sol b').textContent=+f.slice(8);$('#sol span').textContent=aD(f).toLocaleDateString('es-MX',{month:'short'});
  $('#ot').textContent=oT?(n?`${n} ${n===1?'cosa':'cosas'} ese día`:'Ese día está libre'):n?`${n} ${n===1?'cosa':'cosas'} para hoy`:oL.length?'Hoy vas con calma':'Cielo despejado';
  const l=$('#oe');if(l)l.textContent=oT?fecha(f,{weekday:'short',day:'numeric',month:'short'}):'Adelantar días';
  const pn=$('#pan'),p=oL.find(y=>y.ref===oSel);if(!pn||!p)return;const q=p.d-oT,d=datosP(p,q),kk=p.ref.split(':')[0];
  const hr=p.hora&&q===0,ph=kk==='tar'||(kk===p.ref&&p.tipo);
  pn.innerHTML=`<div class="pc"><span class="cu">${hr?'⏰ '+h12(p.hora):oT&&q<0?'ya pasó':faltaD(q)}${p.sub?' · '+esc(p.sub):''}</span><button class="n" data-a="abrir" data-r="${p.ref}">${esc(p.entrega||p.n)}</button></div><div class="acc">${kk==='card'?`<button data-a="planP" data-k="${p.ref.slice(5)}">Decidir cuánto</button><button data-a="hecho" data-r="${p.ref}">Ya pagué</button>`:`<button data-a="hecho" data-r="${p.ref}">${p.tipo==='cobro'?'Ya me pagaron':p.amount?'Ya pagué':'Hecho'}</button><button data-a="luego" data-r="${p.ref}">${kk==='tar'?'Otro día':'Luego'}</button>`}${ph?`<button data-a="horaP" data-r="${p.ref}" aria-label="${p.hora?'Cambiar hora':'Ponerle hora'}">${ic('alarma','currentColor',20)}</button>`:''}</div><div class="mini">${d.o.map(([v,t])=>`<span><b>${v}</b> ${t}</span>`).join('')}</div>`;
}
H.orbita=()=>{orbPinta();despide();const r=$('#ort');if(r)r.oninput=()=>{oT=+r.value;orbPinta()}};
addEventListener('resize',()=>orbPinta());
document.addEventListener('submit',e=>{if(e.target.id!=='rh')return;const i=$('input',e.target),t=i.value.trim();if(!t)return;const o=entiende(t,'pend');poner('pend',{n:cap(o.n||t),tipo:'tarea',area:o.proy?'proyectos':'planes',areas:[o.proy?'proyectos':'planes'],date:o.fecha||hoy(),repeat:'',amount:o.monto||'',done:false,fotos:[],creado:hoy()});toast(o.fecha&&o.fecha>hoy()?`Te lo recuerdo: ${corta(o.fecha).toLowerCase()}`:'Listo, está en Hoy');pinta()});

/* ---------- Plan de pago de una deuda y dinero extra ---------- */
Object.assign(G,{
  pasoM:d=>fPaso(d.k,null,d.m),
  metaN:d=>{hoja(`<div class="bar"><button class="ib" data-cerrar aria-label="Cerrar sin guardar">×</button><span class="tt">Nueva meta</span><i></i></div>
    <label class="lb" for="mn">¿Qué quieres lograr?</label><input class="cin" id="mn" maxlength="60" placeholder="Ej. Lanzarla en redes">
    <label class="lb" for="mt">Primera actividad (opcional)</label><input class="cin" id="mt" maxlength="80" placeholder="Ej. Hacer 5 capturas bonitas">
    <div class="two"><button class="btn" data-gm>Guardar</button><button class="btn p" data-gc>${ic('chat','currentColor',18)}Planear con Claude</button></div><p class="xs">Claude propone actividades y tú autorizas cuáles se agregan.</p>`);
    $('[data-cerrar]',dlg).onclick=()=>dlg.close();setTimeout(()=>$('#mn',dlg)?.focus(),350);
    const go=cl=>{const n=$('#mn',dlg).value.trim(),t=$('#mt',dlg).value.trim();if(!n){toast('Ponle nombre a la meta');return $('#mn',dlg).focus()}const q=uno(d.k);if(t||!cl)cambiar(d.k,{tasks:[...q.tasks,{id:uid(),done:false,t:t||'Definir el primer paso',etapa:n,quien:'yo',min:30}]});MA[d.k+'|'+n]=true;dlg.close();toast('Meta agregada al trayecto');pinta();if(cl)setTimeout(()=>planClaude(d.k,n),350)};
    $('[data-gm]',dlg).onclick=()=>go(false);$('[data-gc]',dlg).onclick=()=>go(true)},
  planC:d=>planClaude(d.k,d.m),
  planeta:d=>{oSel=d.r;orbPinta()},
  planP:d=>{
    const c=uno(d.k),s=+c.saldo||0,f0=c.diaPago?diaPago(c):c.planP?.f||catorcena()?.f||mas(hoy(),7),i=interes(c),norm=c.pago?Math.min(+c.pago,s):0;let m=c.planP?+c.planP.m:norm||s;
    hoja(`<div class="top"><span class="tt">¿Cuánto vas a pagar?</span><button class="ib" data-x aria-label="Cerrar">×</button></div><p class="s">${esc(c.n)}: debes ${peso(s)}${c.diaPago?`. Se paga el ${fecha(f0,{day:'numeric',month:'long'}).toLowerCase()}`:''}. Solo es tu plan, lo cambias cuando quieras.</p><div class="ch3 cl">${norm?`<button data-m="${norm}">Lo de siempre, ${peso(norm)}</button>`:''}<button data-m="${s}">Todo, ${peso(s)}</button><button data-m="0">Esta vez nada</button></div><div class="f"><label for="pv">Otra cantidad</label><input id="pv" inputmode="decimal" autocomplete="off" value="${m||''}"></div>${c.diaPago?'':`<div class="f"><label for="pf">¿Cuándo?</label><input id="pf" type="date" value="${f0}"></div>`}<div class="dark" id="pe"></div><button class="btn p" data-ok>Guardar mi plan</button>${c.planP?'<button class="btn" data-q>Quitar el plan</button>':''}`);
    const ver=()=>{const q=Math.max(0,s-m),f=$('#pf')?.value||f0,mr=marea(),n=Math.max(0,Math.min(28,dif(hoy(),f))),ya=montoC(c,f0),antes=c.diaPago||c.planP?+ya||0:0,qu=mr.hay?mr.s[n]+(n>0?antes:0)-m:null;$('#pe').innerHTML=`<div class="tri"><div><b>${peso(q)}</b><span>te quedaría de deuda</span></div><div><b>${i?peso(Math.round(q*(+c.tasa||0)/1200)):'?'}</b><span>${i?'de interés el mes siguiente':'falta la tasa'}</span></div><div><b ${qu!==null&&qu<0?'style="color:#FFC7A8"':''}>${qu===null?'?':peso(Math.round(qu))}</b><span>tendrías tú ese día</span></div></div>${m>s?'<div class="s">Es más de lo que debes.</div>':qu!==null&&qu<0?'<div class="s">Con ese pago no te alcanza para lo demás.</div>':!m&&i?`<div class="s">Si no pagas, pueden sumarse cargos por atraso. Pregunta cuál es el mínimo.</div>`:''}`;$$('[data-m]',dlg).forEach(b=>b.classList.toggle('on',+b.dataset.m===m))};
    $$('[data-m]',dlg).forEach(b=>b.onclick=()=>{m=+b.dataset.m;$('#pv').value=m||'';ver()});$('#pv').oninput=e=>{m=num(e.target.value);ver()};if($('#pf'))$('#pf').onchange=ver;ver();
    $('[data-x]',dlg).onclick=()=>dlg.close();$('[data-ok]',dlg).onclick=()=>{const f=c.diaPago?f0:$('#pf').value;if(!f)return toast('Elige la fecha');if(m>s)return toast('Es más de lo que debes');cambiar(d.k,{planP:{f,m}});toast(m?`Plan: ${peso(m)}`:'Esta vez no la pagas');dlg.close();pinta()};if($('[data-q]',dlg))$('[data-q]',dlg).onclick=()=>{cambiar(d.k,{planP:''});toast('Plan quitado');dlg.close();pinta()};
  },
  cayo:()=>{
    const ds=deudas();if(!ds.length)return toast('No tienes deudas anotadas');const r=resumen(),M=Math.max(abonoM(r),1),met=aj().metodo||'menos',s0=simula(M,met);let x=0;
    hoja(`<div class="top"><span class="tt">Me cae dinero</span><button class="ib" data-x aria-label="Cerrar">×</button></div><div class="pair"><div class="f"><label for="cv">¿Cuánto?</label><input id="cv" inputmode="decimal" autocomplete="off"></div><div class="f"><label for="cf">¿Cuándo?</label><input id="cf" type="date" value="${hoy()}"></div></div><div class="stack" id="co"><p class="s">Pon la cantidad y te muestro formas de repartirla.</p></div><p class="xs">Son cuentas con lo que anotaste, no asesoría financiera. Tú decides.</p>`);
    $('[data-x]',dlg).onclick=()=>dlg.close();const rep=(t,met)=>{const o={};for(const c of ordenD(met)){const a=Math.min(+c.saldo,t);if(a>0)o[c.id]=Math.round(a*100)/100;t-=a}return o};
    const ver=()=>{if(!x)return;const op=[['Bajar la que más te cuesta',rep(x,'menos'),'menos'],['Quitarte las más chicas',rep(x,'rapido'),'rapido'],['Guardar una parte',rep(Math.round(x*.7),met),met]].filter((a,i,l)=>l.findIndex(b=>JSON.stringify(b[1])===JSON.stringify(a[1]))===i);
      $('#co').innerHTML=op.map(([n,o],i)=>{const t=suma(Object.values(o),v=>v),li=ds.filter(c=>(o[c.id]||0)>=+c.saldo-.01).length,s=simula(M,met,0,o),g=s0.m===Infinity||s.m===Infinity?0:s0.m-s.m;return `<div class="card pad stack" style="gap:8px"><div class="b" style="font-size:19px">${n}</div>${Object.entries(o).map(([k,v])=>`<div class="ren"><span>${esc(uno(k).n)}</span><span class="b">${peso(v)}</span></div>`).join('')}${x-t>.5?`<div class="ren"><span>Para ti, de colchón</span><span class="b">${peso(x-t)}</span></div>`:''}<div class="xs">${[li&&(li===1?'Acabas con 1 deuda':`Acabas con ${li} deudas`),g>0&&`terminas ${g} ${g===1?'mes':'meses'} antes`,s0.it-s.it>1&&`te ahorras ${peso(Math.round(s0.it-s.it))} de intereses`].filter(Boolean).join(', ')||'Baja lo que debes desde hoy'}</div><button class="btn p" data-i="${i}">Planearlo así</button></div>`}).join('');
      $$('[data-i]',dlg).forEach(b=>b.onclick=()=>{const f=$('#cf').value||hoy(),o=op[+b.dataset.i][1];poner('pend',{n:'Dinero extra',tipo:'cobro',area:'dinero',areas:['dinero'],date:f,repeat:'',amount:x,done:false,fotos:[],creado:hoy()});for(const[k,v]of Object.entries(o)){const c=uno(k);cambiar(k,{planP:{f:c.diaPago?diaPago(c):f,m:v}})}toast('Plan guardado');dlg.close();ir('deudas')})};
    $('#cv').oninput=e=>{x=num(e.target.value);ver()};
  }
});

/* ---------- Historial y pagos repetidos ---------- */
const retro=(f,rep,dia)=>{if(rep==='semanal')return mas(f,-7);if(rep==='catorcenal')return mas(f,-14);const n={mensual:1,bimestral:2,semestral:6,anual:12}[rep];if(!n)return f;const d=aD(f),q=dia||d.getDate(),r=new Date(d.getFullYear(),d.getMonth()-n,1,12);r.setDate(Math.min(q,new Date(r.getFullYear(),r.getMonth()+1,0).getDate()));return ymd(r)};
function quitaHist(pid,i,mid){ // quita un pago marcado y regresa la fecha
  const p=uno(pid);if(!p)return;const h=(p.hist||[])[i];if(!h)return;const m=mid?uno(mid):todos('mov').find(x=>(x.pend===pid||(x.fijo&&nz(x.note)===nz(p.n)))&&x.date===h.date&&Math.abs(x.amount-(h.amount||0))<.01);
  if(m&&h.amount){efecto(m,-1);quitar(m.id)}cambiar(pid,{hist:p.hist.filter((_,j)=>j!==i),...(p.done?{done:false,hecho:''}:p.repeat&&p.date?{date:retro(p.date,p.repeat,p.dia)}:{})});
}
function quitaMov(id){const m=uno(id);if(!m)return;const p=(m.pend&&uno(m.pend))||(m.fijo&&!m.paga&&todos('pend').find(x=>nz(x.n)===nz(m.note)&&(x.hist||[]).some(h=>h.date===m.date&&h.amount===m.amount)));if(p){const i=(p.hist||[]).map(h=>h.date===m.date&&Math.abs((h.amount||0)-m.amount)<.01).lastIndexOf(true);if(i>=0)return quitaHist(p.id,i,id)}efecto(m,-1);quitar(id);if(m.paga&&m.de&&uno(m.paga))cambiar(m.paga,{pagado:mas(m.de,-1)})}
function dobles(){
  const o=[],v=todos('mov').filter(m=>m.type==='gasto'&&m.fijo&&!m.unico&&dif(m.date,hoy())<=20).sort((a,b)=>a.date.localeCompare(b.date)||(a.hora||'').localeCompare(b.hora||''));
  for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)if(nz(v[i].note)===nz(v[j].note)&&v[i].amount===v[j].amount&&dif(v[i].date,v[j].date)<=3){o.push({k:v[j].id,n:v[j].note,m:v[j].amount,f:v[j].date,mov:1});break}
  for(const p of todos('pend')){const h=p.hist||[];for(let i=1;i<h.length;i++)if(!h[i].ok&&!h[i].amount&&!h[i-1].amount&&h[i].date===h[i-1].date&&dif(h[i].date,hoy())<=20){o.push({k:p.id,i,n:p.n,m:0,f:h[i].date});break}}
  return o;
}
V.cambios=()=>{
  const d=dobles(),l=[...J.lista].reverse(),hf=t=>{const x=new Date(t);return `${corta(ymd(x))}, ${p2(x.getHours())}:${p2(x.getMinutes())}`};
  return atras('anotar','Captura')+cab('Historial','Si algo quedó mal, aquí lo regresas')+d.map(x=>`<div class="warn"><div class="b" style="font-size:18px">¿Pagaste ${esc(x.n)} dos veces?</div><div style="font-size:14px">Está marcado dos veces${x.m?`, ${peso(x.m)} cada una`:''}, el ${fecha(x.f,{day:'numeric',month:'long'}).toLowerCase()}.</div><div class="two" style="margin-top:10px"><button class="btn p" data-a="dobleQ" data-k="${x.k}" data-i="${x.i??''}">Quitar uno</button><button class="btn" data-a="dobleS" data-k="${x.k}" data-i="${x.i??''}">Sí fueron dos</button></div></div>`).join('')
  +(l.length?`<div class="card">${l.map(x=>`<div class="row"><div><div class="b">${esc(x.n.q)}</div><div class="xs">${x.n.v}${x.n.m?' '+peso(+x.n.m):''} · ${hf(x.t)}</div></div><button class="btn" style="min-height:44px;font-size:14px" data-a="deshaz" data-k="${x.id}">Deshacer</button></div>`).join('')}</div>`:vacio('Desde hoy, cada cambio que hagas queda aquí para poder regresarlo.'));
};
Object.assign(G,{
  deshaz:d=>{if(deshacer(d.k)){avisa('Listo, quedó como antes')}pinta()},quitaHist:d=>{quitaHist(d.k,+d.i);toast('Quité ese pago');dlg.close();pinta()},
  dobleQ:d=>{d.i===''?quitaMov(d.k):quitaHist(d.k,+d.i);toast('Quité el repetido');pinta()},dobleS:d=>{if(d.i==='')cambiar(d.k,{unico:1});else{const p=uno(d.k);cambiar(d.k,{hist:p.hist.map((h,i)=>i===+d.i?{...h,ok:1}:h)})}pinta()}
});

/* ---------- Proyectos: líneas, estaciones y salidas por día ---------- */
const CLA={vida:['Proyecto personal','#FF9A6B'],inversion:['Inversión','#9FD4FF'],dinero:['Negocio','#8FE0B8'],crecer:['Aprendizaje','#F7D774'],claude:['Proyecto personal','#C9B3FF']};
const QUI={claude:'Con Claude',yo:'Yo',otro:'Espero a alguien'};
const LIN=['#C9B3FF','#8FE0B8','#FF9A6B','#F7D774','#A9C9FF','#F3A6D0'];
const linP=id=>{const i=todos('proyecto').sort((a,b)=>a.id.localeCompare(b.id)).findIndex(p=>p.id===id);return LIN[i%LIN.length]};
const sigla=n=>{const w=n.replace(/^(el|la|los|mi|mis|plan de)\s+/i,'').split(/\s+/);return (w[0][0]+(w[1]?.[0]||w[0][1]||'')).toUpperCase()};
const bala=p=>`<i class="bala" style="background:${linP(p.id)}">${esc(sigla(p.n))}</i>`;
let pV='dias',pD='';
const CAPD={turno:30,descanso:120,viaje:20};
const capaz=f=>(aj().capD||CAPD)[diaTipo(f)]??30;
const pasosDe=f=>todos('proyecto').filter(p=>p.status==='activo').flatMap(p=>(p.tasks||[]).filter(t=>t.date===f||(f===hoy()&&t.date&&t.date<f&&!t.done)).map(t=>({p,t})));
const minsDe=f=>suma(pasosDe(f).filter(x=>!x.t.done),x=>x.t.min||20);
function reparte(id,todo){ // acomoda los pasos según el tiempo de cada día, sin saltarse el orden
  const ps=todos('proyecto').filter(p=>p.status==='activo'&&(!id||p.id===id)).sort((a,b)=>(b.imp?1:0)-(a.imp?1:0)||(a.due||'9').localeCompare(b.due||'9')),h=hoy(),ini=new Date().getHours()>=21?mas(h,1):h,co=ps.map(p=>({p,q:(p.tasks||[]).filter(t=>!t.done&&(todo||!t.date||t.date<h)),f:{}}));
  let quedan=suma(co,c=>c.q.length);const mov=new Set(co.flatMap(c=>c.q.map(t=>c.p.id+t.id)));
  for(let n=0;n<200&&quedan;n++){const f=mas(ini,n),fijo=suma(todos('proyecto').filter(p=>p.status==='activo').flatMap(p=>(p.tasks||[]).filter(t=>!t.done&&t.date===f&&!mov.has(p.id+t.id))),t=>t.min||20),c=capaz(f);let li=c-fijo,puso=fijo>0,va=true;
    while(va&&li>0){va=false;for(const x of co){const t=x.q[0];if(!t)continue;const m=t.min||20;if(m<=li||(!puso&&li===c)){x.f[t.id]=f;x.q.shift();quedan--;li-=m;puso=va=true}}}}
  for(const x of co)if(Object.keys(x.f).length)cambiar(x.p.id,{tasks:x.p.tasks.map(t=>x.f[t.id]?{...t,date:x.f[t.id]}:t)});
}
const salida=({p,t},con=1)=>`<div class="sld ${t.done?'done':''}"><button class="ck ${t.done?'on':''}" data-a="paso" data-k="${p.id}" data-t="${t.id}" aria-label="${t.done?'Marcar pendiente':'Marcar hecho'}: ${esc(t.t)}"><i>${t.done?ic('ok','#17131F',16):''}</i></button><button class="g" data-a="pasoE" data-k="${p.id}" data-t="${t.id}"><div class="b">${esc(t.t)}</div><div class="xs">${[con&&esc(p.n),QUI[t.quien]||'Yo',t.min&&t.min+' min',t.date&&t.date<hoy()&&!t.done&&'atrasado',!con&&t.date&&!t.done&&corta(t.date)].filter(Boolean).join(' · ')}</div></button>${t.quien==='claude'&&!t.done?`<button class="cop" data-a="aClaude" data-k="${p.id}" data-t="${t.id}" aria-label="Preparar para Claude: ${esc(t.t)}">${ic('copia','currentColor',18)}Claude</button>`:con?bala(p):''}</div>`;
const etapasDe=p=>{const o=[];for(const t of p.tasks||[]){const e=t.etapa||'Pasos';let x=o.find(y=>y.n===e);if(!x)o.push(x={n:e,ts:[]});x.ts.push(t)}return o};
const ruta=p=>{const e=etapasDe(p),c=linP(p.id);return e.length?`<div class="ruta" style="--c:${c}">${e.map(x=>{const d=x.ts.filter(t=>t.done).length;return `<span class="${d===x.ts.length?'ok':d?'va':''}"><i></i><em>${esc(x.n)}</em></span>`}).join('')}</div>`:''};
let pOrd=0;const pFil='todo';
const ordP=ps=>ps.filter(p=>p.status!=='hecho').sort((a,b)=>prio(clsP(a))-prio(clsP(b))||(a.orden??999)-(b.orden??999)||(a.status==='activo'?0:1)-(b.status==='activo'?0:1)||(a.due||'9').localeCompare(b.due||'9'));
Object.assign(G,{pOrd:()=>{pOrd=!pOrd;pinta()},pMv:d=>{const L=ordP(todos('proyecto')),i=L.findIndex(p=>p.id===d.k),j=i+ +d.v;if(j<0||j>=L.length||clsP(L[j])!==clsP(L[i]))return;[L[i],L[j]]=[L[j],L[i]];J.no=1;L.forEach((p,k)=>{if(p.orden!==k)cambiar(p.id,{orden:k})});J.no=0;pinta()}});
H.proyectos=()=>{let t;$$('[data-lp]').forEach(e=>{e.addEventListener('pointerdown',()=>{t=setTimeout(()=>{if(!pOrd){pOrd=1;try{navigator.vibrate?.(10)}catch(x){}pinta()}},550)});['pointerup','pointerleave','pointercancel','pointermove'].forEach(v=>e.addEventListener(v,ev=>{if(v!=='pointermove'||Math.abs(ev.movementY)>3)clearTimeout(t)}))});
  $$('a[data-lp]').forEach(a=>a.addEventListener('contextmenu',e=>e.preventDefault()))};
let pSec='proy',fAnim=null;
const _anim=G.animo;G.animo=d=>{fAnim={d:d.d,t:Date.now()};_anim(d)};
V.proyectos=()=>{
  const h=hoy(),ps=todos('proyecto'),cr=aj().corre,hr=new Date().getHours(),dd=uno('diario-'+h)||{},dc=dd.cerrado;
  const anillo=(a,b)=>{const q=b?a/b:0,c=2*Math.PI*18;return `<svg width="44" height="44" viewBox="0 0 44 44" role="img" aria-label="${b?`${a} de ${b} pasos`:'Sin pasos'}"><circle cx="22" cy="22" r="18" fill="none" stroke="#3A3248" stroke-width="5"/><circle cx="22" cy="22" r="18" fill="none" stroke="#C9B3FF" stroke-width="5" stroke-linecap="round" stroke-dasharray="${Math.max(q*c,b?3:0)} ${c}" transform="rotate(-90 22 22)"/></svg>`};
  const vs=ordP(ps),pers=todos('persona');
  const diario=`<div class="pjd fin"><a href="#diario" class="pdh" aria-label="Mi Diario. ${hr<18?'¿Cómo te está yendo?':'¿Cómo te fue?'}"><b>Mi Diario</b></a><div class="pjc fu ${dd.mood?'enc':''}" role="radiogroup" aria-label="¿Cómo te va hoy? Del 1 al 5">${[1,2,3,4,5].map(l=>{const m=+dd.mood||0,on=l<=m,an=fAnim&&fAnim.d===h&&Date.now()-fAnim.t<1500;return `<button role="radio" data-a="animo" data-d="${h}" data-l="${l}" class="${on?'lit':''} ${on&&an?'ign':''} ${l===m?'on':''}" style="--i:${l-1}" aria-checked="${l===m}" aria-label="${l}: ${MOOD[l][0]}">${cara(on?m:l,22)}${l===5&&m===5?`<svg class="rayo ${an?'cae':''}" viewBox="0 0 24 40" aria-hidden="true"><path d="M14 0 5 22h6l-3 18 11-25h-7l4-15z" fill="#E9FBFF" stroke="#7DF9FF" stroke-width="1.2" stroke-linejoin="round"/></svg>`:''}</button>`}).join('')}</div><button class="pdc" data-a="cieA" aria-label="${dc?'Día cerrado. Revisar':'Cerrar el día'}">${ic(dc?'ok':'cierre','#1B1426',18)}</button></div>`;
  const split=`<div class="psp" role="tablist">${[['proy','Proyectos',`${vs.length} en marcha`,'planes'],['sie','De siempre',`${pers.length} personas · tu carro`,'gente']].map(([k,t,x,i])=>`<button role="tab" aria-selected="${pSec===k}" class="${pSec===k?'on':''}" data-a="pSec" data-k="${k}">${ic(i,'currentColor',20)}<b>${t}</b><small>${x}</small></button>`).join('')}</div>`;
  const grupos=clsOrden().filter(x=>pFil==='todo'||pFil===x.k).map(x=>{const g=vs.filter(p=>clsP(p)===x.k);return g.length||pFil===x.k?`<div class="pjs3" style="--c:${x.c}"><b>${clsOrden().indexOf(x)+1}</b><span>${x.n}</span><small>${g.length}</small></div>
  <div class="pjg">${g.map((p,i)=>{const t=p.tasks||[],d=t.filter(x=>x.done).length,s=t.find(x=>!x.done),pc=t.length?Math.round(d/t.length*100):0;return `<${pOrd?'div':'a'} class="pjt ${pOrd?'ord':''}" ${pOrd?'':`href="#proyecto/${p.id}"`} data-lp="${p.id}" style="--c:${x.c}">${pOrd?`<div class="pmv"><button class="ib" data-a="pMv" data-k="${p.id}" data-v="-1" aria-label="Mover ${esc(p.n)} antes" ${i?'':'disabled'}><span style="display:flex;transform:rotate(180deg)">${ic('der','#F1EAFF',20)}</span></button><button class="ib" data-a="pMv" data-k="${p.id}" data-v="1" aria-label="Mover ${esc(p.n)} después" ${i<g.length-1?'':'disabled'}>${ic('der','#F1EAFF',20)}</button></div>`:''}<div class="tx"><b>${esc(p.n)}</b><em>${s?'Sigue: '+esc(s.t):p.status==='espera'?'Por empezar':'Agrega el primer paso'}</em></div><div class="r">${anillo(d,t.length)}<span class="pc"><b>${pc}%</b><small>${p.due?corta(p.due).toLowerCase():'sin fecha'}</small></span></div></${pOrd?'div':'a'}>`}).join('')||'<p class="xs">Nada aquí todavía. Toca + para crear uno.</p>'}</div>`:''}).join('');
  const avances=vs.map(p=>{const e=etapasDe(p),T=(p.tasks||[]).length,D=(p.tasks||[]).filter(t=>t.done).length,pc=T?Math.round(D/T*100):0,c=clsDe(clsP(p)).c,cur=e.findIndex(x=>x.ts.some(t=>!t.done));
    return `<a class="avc" href="#proyecto/${p.id}" style="--c:${c}"><div class="avt"><span class="avn"><b>${esc(p.n)}</b><small>${e.length} ${e.length===1?'meta':'metas'} · ${D} de ${T} pasos${p.due?' · entrega '+corta(p.due).toLowerCase():''}</small></span><span class="avp">${pc}<small>%</small></span></div>
     <div class="avr" role="img" aria-label="Avance de ${esc(p.n)}: ${pc}%">${e.map((x,j)=>{const d=x.ts.filter(t=>t.done).length,q=x.ts.length?d/x.ts.length:0;return `<span class="avs ${q===1?'ok':j===cur?'va':''}" style="flex:${Math.max(1,x.ts.length)}"><i style="width:${q*100}%"></i>${j===cur?`<u style="left:${q*100}%"></u>`:''}</span>`}).join('')||'<span class="avs" style="flex:1"><i style="width:0"></i></span>'}<em class="avf">${ic(pc===100?'ok':'estrella','currentColor',14)}</em></div>
     <div class="avm">${e.map((x,j)=>`<span class="${j===cur?'va':''}" style="flex:${Math.max(1,x.ts.length)}">${esc(x.n)}</span>`).join('')}</div></a>`}).join('');
  const terminados=ps.filter(p=>p.status==='hecho');
  return `<div class="pjh"><div><p>¿Qué onda, ${esc((aj().nombre||'Mike').split(' ')[0])}?</p><h1>Esto traes<br>entre manos</h1></div><button class="pjm" data-a="proy" aria-label="Nuevo proyecto">${ic('mas','#1B1426',24)}</button></div>
  ${diario}${split}
  ${pSec==='sie'?`<div class="pjg sie">${[['amigos','gente','Amigos',pers.length?`${pers.length} personas`:'Tu gente'],['carro','carro','Auto','Tu carro'],['diarioA','datos','Análisis del diario','Lo que dicen tus días']].map(([r,i,n,x])=>`<a class="pjt pjs" href="#${r}"><div class="tx"><b>${n}</b><em>${x}</em></div><div class="r">${ic(i,'#C9B3FF',22)}<span class="pc"><small>siempre</small></span></div></a>`).join('')}</div>`
  :`<div class="pjs2"><h2>Tus proyectos</h2><button class="pjo ${pOrd?'on':''}" data-a="pOrd" aria-pressed="${!!pOrd}">${pOrd?'Listo':'Ordenar'}</button></div>
  ${pOrd?'<p class="xs" style="margin:-4px 0 0">Mueve cada proyecto con las flechas dentro de su clasificación</p>':''}
  ${grupos||'<p class="xs">Toca + para tu primer proyecto</p>'}
  <h2 class="pjx">Tus pasos · Avances</h2>${cr?`<div class="corre"><span>Trabajando en <b>${esc(uno(cr.p)?.n||'')}</b> desde las ${cr.h}</span><button data-a="para">Terminar</button></div>`:''}
  <div class="avl">${avances||'<p class="xs">Cuando tengas proyectos con metas, aquí ves cuánto llevas.</p>'}</div>
  ${terminados.length?`<section><h2>Terminados</h2><div class="stack">${terminados.map(p=>`<a class="lin2" href="#proyecto/${p.id}"><span class="b">${esc(p.n)}</span></a>`).join('')}</div></section>`:''}`}`};
G.pSec=d=>{pSec=d.k;pinta()};
const urlP=p=>{const u=(p.url||'').trim();if(/^https?:\/\//.test(u))return u;const m=(p.repo||'').match(/^([\w.-]+)\/([\w.-]+)$/);return m?`https://${m[1].toLowerCase()}.github.io/${m[2]}/`:''};
/* metas plegables: se recuerda cuáles abriste o cerraste */
const MA=(()=>{try{return JSON.parse(localStorage.metaAb||'{}')}catch(e){return {}}})();
const metaAb=(p,n,def)=>MA[p+'|'+n]??def;
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset?.mt){MA[d.dataset.mt]=d.open;try{localStorage.metaAb=JSON.stringify(MA)}catch(x){}}},true);
V.proyecto=id=>{
  const p=uno(id);if(!p)return atras('proyectos','Proyectos')+vacio('Ese proyecto ya no existe.');const h=horasP(id),e=etapasDe(p),d=p.tasks.filter(t=>t.done).length,u=[...p.tasks].reverse().find(t=>t.date&&!t.done),cr=aj().corre;
  return atras('proyectos','Proyectos')+`<div class="top"><div><h1>${esc(p.n)}</h1>${p.due?`<p class="s" style="margin-top:6px">Entrega: ${corta(p.due).toLowerCase()}</p>`:''}</div></div>
  <div class="pbt">${urlP(p)?`<a class="btn abr" href="${esc(urlP(p))}" target="_blank" rel="noopener">${ic('der','currentColor',18)}Abrir ${esc(p.n)}</a>`:''}<button class="btn" data-a="proy" data-k="${id}">${ic('anotar','currentColor',18)}Editar</button></div>
  <div class="tri" style="color:${linP(id)}"><div><b>${d} de ${p.tasks.length}</b><span>pasos</span></div><div><b>${h.toFixed(1)} h</b><span>${p.cobro&&h?peso(Math.round(p.cobro/h))+' por hora':'invertidas'}</span></div><div><b>${u?fecha(u.date,{day:'numeric',month:'short'}).toLowerCase():'–'}</b><span>${u?'acabarías':'sin fechas'}</span></div></div>

  <section class="mis" style="--c:${linP(id)}"><span class="xs">Misión</span>${p.mision?`<p>${esc(p.mision)}</p>`:`<button class="cop" data-a="proy" data-k="${id}">${ic('mas','currentColor',16)}Escribe para qué existe este proyecto</button>`}</section>
  <h2 style="margin-top:4px">Trayecto de metas</h2>
  <ol class="tra" style="--c:${linP(id)}">${(()=>{const ya=e.findIndex(x=>x.ts.some(t=>!t.done));return e.map((x,j)=>{const k=x.ts.filter(t=>t.done).length,n=x.ts.length,est=k===n?'ok':j===ya?'va':'';return `<li class="${est}"><i aria-hidden="true">${k===n?ic('ok','#17131F',14):j+1}</i><details data-mt="${esc(id+'|'+x.n)}" ${metaAb(id,x.n,j===ya)?'open':''}><summary><span class="b">${esc(x.n)}</span><i class="chv" aria-hidden="true">${ic('der','currentColor',16)}</i><span class="xs">${k===n?'Lograda':j===ya?'Vas aquí · ':''}${k}/${n}</span><u><b style="width:${n?k/n*100:0}%"></b></u></summary>${x.ts.filter(t=>!t.done).map(t=>salida({p,t},0)).join('')}${k?`<details class="hec"><summary>Hechos (${k})</summary>${x.ts.filter(t=>t.done).map(t=>salida({p,t},0)).join('')}</details>`:''}<div class="mbt"><button class="cop" data-a="pasoM" data-k="${id}" data-m="${esc(x.n)}">${ic('mas','currentColor',16)}Actividad</button><button class="cop" data-a="planC" data-k="${id}" data-m="${esc(x.n)}">${ic('chat','currentColor',16)}Planear con Claude</button></div></details></li>`}).join('')})()}</ol>
  <div class="two"><button class="btn dash" data-a="metaN" data-k="${id}">${ic('planes','currentColor',20)}Nueva meta</button><button class="btn dash" data-a="pasoE" data-k="${id}">${ic('mas','currentColor',20)}Actividad</button></div>
  <section><h2>Notas</h2><textarea rows="6" data-np="${id}" aria-label="Notas del proyecto" placeholder="Ideas, enlaces, acuerdos…">${esc(p.notes)}</textarea></section><button class="cop" style="align-self:flex-start" data-a="tiempoN" data-k="${id}">Anotar horas a mano</button>`;
};
function pasoHecho(pid,tid,si){const p=uno(pid),t=p?.tasks.find(x=>x.id===tid);if(!t)return;const v=si??!t.done,md=multiD(t);
  if(v&&md&&md.k<md.n){cambiar(pid,{tasks:p.tasks.map(x=>x===t?{...x,diaK:md.k+1,date:mas(hoy(),1),hora:x.hora||'',hecho:''}:x)});toast(`Día ${md.k} de ${md.n} listo. Mañana sigue el día ${md.k+1}`);return}
  const ts=p.tasks.map(x=>x===t?{...x,done:v,hecho:v?hoy():''}:x);cambiar(pid,{tasks:ts});toast(v?(ts.every(x=>x.done)?`Terminaste ${p.n}`:'Un paso menos'):'Regresó a pendientes')}
function moverPaso(pid,tid){
  const t=uno(pid).tasks.find(x=>x.id===tid),ds=Array.from({length:7},(_,i)=>mas(hoy(),i+(t.date&&t.date<=hoy()?1:0)));hoja(`<span class="tt">¿Qué día lo haces?</span><div class="stack">${ds.map(d=>`<button class="btn" data-d="${d}" style="justify-content:space-between"><span>${corta(d)}</span><span class="xs">${DT[diaTipo(d)]}, ${minsDe(d)} min ocupados</span></button>`).join('')}</div>`);
  $$('[data-d]',dlg).forEach(b=>b.onclick=()=>{cambiar(pid,{tasks:uno(pid).tasks.map(x=>x.id===tid?{...x,date:b.dataset.d,mv:hoy()}:x)});toast('Movido: '+corta(b.dataset.d).toLowerCase());dlg.close();pinta()});
}
fProy=id=>{
  const v=id?{...uno(id)}:{status:'activo',tasks:[],clase:'vida',cls:pFil!=='todo'?pFil:'trabajo'};v.cls=clsP(v);formulario({t:id?'Editar proyecto':'Nuevo proyecto',v,campos:[['n','Nombre','txt'],['mision','Misión: ¿para qué existe este proyecto?','largo',{ph:'Ej. Que cualquiera pueda ver arte del mundo desde su celular'}],['cls','Clasificación','sel',{op:clsOps(),def:v.cls}],[['status','Estado','sel',{op:[['activo','En curso'],['espera','Por empezar'],['hecho','Terminado']]}],['due','Fecha de entrega','date']],['tag','¿Para quién?','txt',{ph:'Ej. Cliente, yo'}],['cobro','Cuánto vas a cobrar','din'],['repo','Repositorio de GitHub (opcional)','txt',{ph:'usuario/repositorio'}],['url','Enlace de la app (para abrirla desde aquí)','txt',{ph:'https://…'}],['imp','Es importante','chk'],['notes','Notas','largo'],['datos','Tus propios datos','pares']],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';const x=poner('proyecto',{...v,...o,created:v.created||Date.now()},id||uid());toast('Guardado');if(!id)setTimeout(()=>ir('proyecto/'+x),0)},borrar:id&&(()=>{quitar(id);toast('Borrado');location.hash='proyectos'})});
};
/* Claude planea una meta: tú copias la petición, Claude responde y tú autorizas qué se agrega */
function planClaude(pid,meta){const p=uno(pid),hechas=p.tasks.filter(t=>t.etapa===meta).map(t=>'- '+t.t).join('\n'),hoyF=hoy();
  const pr=`Ayúdame a planear una meta de mi proyecto "${p.n}".${p.mision?`\nMisión del proyecto: ${p.mision}`:''}\nMeta: ${meta}${hechas?`\nYa tengo estas actividades:\n${hechas}`:''}\nHoy es ${hoyF}. Trabajo de 10:00 a 22:00 con un día de descanso que cambia cada semana, así que en días de turno solo tengo ratos cortos antes de las 9:30 o después de las 22:30.\n\nPropón de 3 a 8 actividades concretas, en orden. Responde SOLO con una actividad por renglón, con este formato exacto:\nActividad | minutos | AAAA-MM-DD | HH:MM\nSi no sabes la fecha u hora, deja ese espacio vacío.`;
  hoja(`<div class="bar"><button class="ib" data-cerrar aria-label="Cerrar">×</button><span class="tt">Planear con Claude</span><i></i></div>
   <p class="s"><b>1.</b> Copia la petición y ábrela en Claude.</p><textarea rows="7" id="pc" aria-label="Petición para Claude">${esc(pr)}</textarea>
   <div class="two"><button class="btn" data-cp>Copiar</button><a class="btn p" href="https://claude.ai/new?q=${encodeURIComponent(pr)}" target="_blank" rel="noopener">Abrir en Claude</a></div>
   <p class="s" style="margin-top:6px"><b>2.</b> Pega aquí lo que te respondió.</p><textarea rows="6" id="rc" placeholder="Actividad | 30 | 2026-12-28 | 09:00" aria-label="Respuesta de Claude"></textarea><button class="btn p" data-rv>Revisar antes de agregar</button><div id="pvc"></div>`);
  $('[data-cerrar]',dlg).onclick=()=>dlg.close();$('[data-cp]',dlg).onclick=async()=>{try{await navigator.clipboard.writeText($('#pc',dlg).value);toast('Copiado')}catch(e){$('#pc',dlg).select();toast('Selecciónalo y cópialo')}};
  $('[data-rv]',dlg).onclick=()=>{const L=$('#rc',dlg).value.split('\n').map(l=>l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/,'').trim()).filter(l=>l&&!/^actividad\s*\|/i.test(l)).map(l=>{const[t,m,f,h]=l.split('|').map(x=>(x||'').trim());return {t,min:Math.max(5,parseInt(m)||30),date:/^\d{4}-\d{2}-\d{2}$/.test(f)?f:'',hora:/^\d{1,2}:\d{2}$/.test(h)?h.padStart(5,'0'):''}}).filter(x=>x.t).slice(0,15);
    if(!L.length)return toast('No encontré actividades. Pega la respuesta de Claude');
    $('#pvc',dlg).innerHTML=`<div class="lb" style="margin-top:8px">Marca las que autorizas</div><div class="mda">${L.map((x,i)=>`<label><input type="checkbox" data-pv="${i}" checked><span>${esc(x.t)}<small>${x.min}′${x.date?' · '+fecha(x.date,{weekday:'short',day:'numeric',month:'short'}):''}${x.hora?' · '+h12(x.hora):''}</small></span></label>`).join('')}</div><button class="btn p" data-au style="width:100%;margin-top:10px">Autorizo agregar y programar</button>`;
    $('[data-au]',dlg).onclick=()=>{const ok=L.filter((_,i)=>$(`[data-pv="${i}"]`,dlg).checked);if(!ok.length)return toast('No marcaste ninguna');const q=uno(pid);cambiar(pid,{tasks:[...q.tasks,...ok.map(x=>({id:uid(),done:false,t:x.t,etapa:meta,quien:'yo',min:x.min,date:x.date,hora:x.date?x.hora:'',det:'Plan de Claude'}))]});dlg.close();toast(`Agregué ${ok.length} ${ok.length===1?'actividad':'actividades'} a “${meta}”`);pinta()}}}
function fPaso(pid,tid,meta){
  const p=uno(pid),t=tid&&p.tasks.find(x=>x.id===tid),es=[...new Set(p.tasks.map(x=>x.etapa||'Pasos'))],v=t?{...t,etapa:t.etapa||'Pasos'}:{quien:p.clase==='claude'?'claude':'yo',min:30,etapa:meta||es[es.length-1]||'Primera meta'};
  formulario({t:t?'Editar paso':'Nuevo paso',v,campos:[['t','¿Qué hay que hacer?','largo'],[['quien','¿Quién?','sel',{op:Object.entries(QUI),def:'yo'}],['min','Minutos','n']],[['date','¿Qué día?','date'],['etapa','Meta','sel',{op:[...new Set([...es,v.etapa])].map(x=>[x,x]),def:v.etapa}]],['det','Detalle o instrucción para Claude','largo']],
    guardar:o=>{if(!o.t)return 'Escribe el paso';const q=uno(pid),n={...(t||{id:uid(),done:false}),...o};cambiar(pid,{tasks:t?q.tasks.map(x=>x.id===tid?n:x):(()=>{const a=[...q.tasks],i=a.map(x=>x.etapa||'Pasos').lastIndexOf(o.etapa);i<0?a.push(n):a.splice(i+1,0,n);return a})()});toast('Guardado')},borrar:t&&(()=>{cambiar(pid,{tasks:uno(pid).tasks.filter(x=>x.id!==tid)});toast('Borrado')})});
}
const pidePrompt=(p,t)=>`Trabajemos en mi proyecto "${p.n}".${p.repo?` Está en el repositorio ${p.repo} de GitHub.`:''}\n\nPaso de hoy: ${t.t}${t.det?`\n\nDetalle: ${t.det}`:''}\n\nYa está hecho: ${p.tasks.filter(x=>x.done).map(x=>x.t).slice(-5).join('; ')||'nada todavía'}.\nSigue después: ${p.tasks.filter(x=>!x.done&&x.id!==t.id)[0]?.t||'es el último paso'}.${p.notes?`\n\nNotas: ${String(p.notes).slice(0,500)}`:''}\n\nHaz solo este paso, pruébalo y al final dime en pocas líneas qué cambió y qué debo revisar.`;
Object.assign(G,{
  pV:d=>{pV=d.k;pinta()},pD:d=>{pD=d.d;pinta()},paso:d=>{pasoHecho(d.k,d.t);pinta()},pasoE:d=>fPaso(d.k,d.t),repartir:()=>{reparte();toast('Repartido según tu tiempo');pinta()},repartirU:d=>{reparte(d.k,1);toast('Repartido en tus días');pinta()},
  tipoDiaH:d=>{hoja(`<span class="tt">¿Cómo es ${corta(d.d).toLowerCase()}?</span><div class="stack">${Object.entries(DT).map(([k,l])=>`<button class="btn" data-k="${k}">${l}, ${(aj().capD||CAPD)[k]} min</button>`).join('')}</div>`);$$('[data-k]',dlg).forEach(b=>b.onclick=()=>{poner('dia',{...(uno('dia-'+d.d)||{}),date:d.d,tipo:b.dataset.k,hora:''},'dia-'+d.d);dlg.close();pinta()})},
  capD:()=>formulario({t:'Tiempo para proyectos',v:aj().capD||CAPD,campos:[['turno','Minutos en día de turno','n'],['descanso','Minutos en día de descanso','n'],['viaje','Minutos de viaje','n']],guardar:o=>{cambiarAj({capD:{turno:+o.turno||0,descanso:+o.descanso||0,viaje:+o.viaje||0}})}}),
  aClaude:d=>{const p=uno(d.k),t=p.tasks.find(x=>x.id===d.t),x=pidePrompt(p,t);hoja(`<span class="tt">Para Claude</span><p class="s">Cópialo, abre un chat y pégalo.</p><textarea rows="12" id="pr" aria-label="Instrucción para Claude">${esc(x)}</textarea><button class="btn p" data-c>Copiar</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Abrir Claude</a><button class="btn" data-l>Ya quedó este paso</button>`);$('[data-c]',dlg).onclick=async()=>{const e=$('#pr');try{await navigator.clipboard.writeText(e.value)}catch(x){e.select();document.execCommand('copy')}$('[data-c]',dlg).textContent='Copiado'};$('[data-l]',dlg).onclick=()=>{pasoHecho(d.k,d.t,true);dlg.close();pinta()}},
  corre:d=>{if(aj().corre)G.para();cambiarAj({corre:{p:d.k,t:Date.now(),h:ahora()}});pinta()},para:()=>{const c=aj().corre;if(!c)return;const h=Math.round((Date.now()-c.t)/36e3)/100;cambiarAj({corre:''});if(h>=.02&&h<=14&&uno(c.p))poner('tiempo',{proy:c.p,h,date:hoy(),hora:c.h});toast(h>14?'Pasó mucho tiempo. Anótalo a mano':h<.02?'Muy poquito, no lo guardé':`Anoté ${h.toFixed(1)} h`);pinta()}
});
/* Planes armados para Museo Digital y Mi Tracker */
const PL=[{k:'museo',re:/museo/,n:'Museo Digital',repo:'mikegc10-lang/museo-digital',e:[
  ['Revisar',[['Recorrer la app en el iPhone y anotar 5 cosas que estorban','yo',20],['Corregir las 5 cosas que anoté','claude',30,'Te paso la lista de lo que encontré al usarla en iPhone. Corrige cada punto sin cambiar el estilo actual y sube la versión del service worker.'],['Escribir el README del proyecto','claude',20,'El repositorio no tiene README. Explica qué es la app, cómo se agrega una obra, de dónde salen los datos y cómo se publica una versión.']]],
  ['Más arte',[['Elegir 10 obras nuevas, con más México y Latinoamérica','yo',20],['Agregar las 10 obras con su ficha','claude',45,'Usa solo obras de dominio público. Verifica autor, año, técnica y museo con fuentes, y guarda las imágenes para verse sin internet.'],['Leer los textos nuevos y corregir el tono','yo',20]]],
  ['Que enganche',[['Crear recorridos de 5 minutos por tema','claude',45,'Recorridos cortos con 5 o 6 obras, por ejemplo: miedo, fiesta, agua, autorretratos. Deben funcionar sin internet.'],['Agregar la obra del día','claude',30,'Una obra distinta cada día según la fecha, sin conexión, con un dato para contarle a alguien.'],['Usarla 3 días seguidos y anotar qué aburre','yo',15]]],
  ['Compartir',[['Enseñársela a 3 personas y ver dónde se atoran','yo',30],['Arreglar lo que las atoró','claude',30,'Te paso lo que vi cuando 3 personas la usaron.'],['Decidir si sigue como portafolio o como producto','yo',20]]]]},
 {k:'tracker',re:/mi tracker|mike tracker/,n:'Mi Tracker',repo:'mikegc10-lang/Fitness',e:[
  ['No perder datos',[['Reactivar el proyecto mi-tracker en Supabase','yo',10,'Al 19 de diciembre aparecía en pausa, y así la nube no guarda nada.'],['Comprobar que las cuentas guardan y recuperan','claude',30,'Revisa que crear cuenta, entrar, guardar y recuperar en otro teléfono funcione, y que cada persona vea solo lo suyo.'],['Entrar desde mi iPhone y confirmar que sale todo','yo',10]]],
  ['Prueba con amigos',[['Elegir a 3 o 5 amigos que sí entrenan','yo',10],['Preparar mensaje de invitación y guía de 1 minuto','claude',20,'Mensaje corto para WhatsApp y una guía con los 3 primeros pasos en iPhone y Android.'],['Mandarles la invitación','yo',10],['Preguntarles a los 3 días qué usaron y qué no','yo',20]]],
  ['Aprender de los datos',[['Crear consultas SQL de uso','claude',40,'Personas activas por semana, quién regresa a los 7 días, qué se registra más y en qué paso se van. Explícame cada consulta porque estoy aprendiendo análisis de datos.'],['Escribir 3 hallazgos con mis palabras','yo',30],['Convertirlos en una página para mi portafolio','claude',40,'Sin datos personales de nadie: solo totales y porcentajes.']]],
  ['Decidir el negocio',[['Preguntar a 5 personas cuánto pagarían y por qué','yo',30],['Armar una página sencilla con la propuesta','claude',40,'Una sola página con el problema, la promesa y un botón para pedir acceso.'],['Decidir: seguir, cambiar o dejarlo','yo',20]]]]}];
function negocio(){if(uno('visto-negocia')||todos('proyecto').some(p=>/negociaimike/i.test(p.n.replace(/\s/g,''))))return;
  const e='Definir el negocio',ts=[['Escribir en una frase qué vendo y a quién',30],['Hacer una lista de 10 clientes posibles',45],['Ponerle precio a la primera oferta',30],['Platicarlo con 3 personas y anotar qué dicen',60]].map(([t,m],i)=>({id:'neg-0-'+i,t,done:false,quien:'yo',min:m,etapa:e}));
  poner('proyecto',{n:'NegocIAIMike',status:'activo',clase:'dinero',mision:'',tag:'Yo',due:'',notes:'',imp:true,tasks:ts,created:Date.now()},'pl-negociaimike');poner('visto',{s:1},'visto-negocia')}
function planesListos(){negocio();
  if(uno('visto-planes1')||D.m.get('visto-planes1'))return;const ids=[];
  for(const P of PL){const ts=P.e.flatMap(([et,l],i)=>l.map(([t,q,m,det],j)=>({id:`${P.k}-${i}-${j}`,t,done:false,quien:q,min:m,etapa:et,det:det||''}))),x=todos('proyecto').find(p=>P.re.test(nz(p.n))),id=x?x.id:'pl-'+P.k;
    if(x)cambiar(id,{tasks:[...x.tasks.map(t=>t.etapa?t:{...t,etapa:'De antes'}),...ts.filter(t=>!x.tasks.some(y=>y.id===t.id))],clase:'claude',repo:x.repo||P.repo,status:'activo'});else poner('proyecto',{n:P.n,status:'activo',clase:'claude',repo:P.repo,tag:'',due:'',notes:'',imp:false,tasks:ts,created:Date.now()},id);ids.push(id)}
  poner('visto',{s:1},'visto-planes1');reparte();
}

/* ---------- Amigos ---------- */
const CIR={cercano:['Cercano',7,'Con quien te abres'],amigo:['Amigo',21,'Con quien la pasas bien'],conocido:['Conocido',60,'A quien quieres conocer más']};
const TS={mensaje:['Escríbele a','chat','Le escribí'],llamada:['Llámale a','tel','Hablamos'],ver:['Haz plan con','gente','Nos vimos']};
const MSJ={mensaje:['Oye, me acordé de ti. ¿Cómo va todo?','¿Qué tal tu semana? Cuéntame algo bueno.'],llamada:['¿Tienes 15 minutos para ponernos al día hoy?'],ver:['¿Cómo andas esta semana? Vamos por un café o a caminar.','Tengo un rato libre. ¿Se arma algo tranquilo?']};
const lunes=f=>mas(f,-((aD(f).getDay()+6)%7));
const ultimoC=id=>todos('encuentro').filter(e=>(e.con||[]).includes(id)).reduce((a,e)=>e.date>a?e.date:a,'');
const haceC=p=>{const u=ultimoC(p.id)||p.ultimo||'';return u?Math.max(0,dif(u,hoy())):null};
const lejos=p=>{const h=haceC(p),c=+p.cada||CIR[p.circulo]?.[1]||21;return (h===null?c*1.3:h)/c};
function planSem(){ // tres acciones por semana: una corta, una voz y un plan
  const L=lunes(hoy()),id='sem-'+L,y=uno(id),ps=todos('persona');if(y||!ps.length)return y;
  const or=[...ps].sort((a,b)=>lejos(b)-lejos(a)),h=hoy(),dias=Array.from({length:7},(_,i)=>mas(L,i)).filter(d=>d>=h),des=dias.find(d=>diaTipo(d)==='descanso')||dias[dias.length-1],it=[],pon=(t,p,d)=>{if(p&&!it.some(x=>x.con===p.id))it.push({t,con:p.id,d,ok:''})};
  const cer=or.filter(p=>p.circulo==='cercano'),otr=or.filter(p=>p.circulo!=='cercano');pon('mensaje',or[0],dias[0]);pon('llamada',cer.find(p=>p!==or[0])||or[1],dias[Math.min(dias.length-1,Math.floor(dias.length/2))]);pon('ver',cer.find(p=>!it.some(x=>x.con===p.id))||otr.find(p=>!it.some(x=>x.con===p.id))||or[2],des);
  J.no=1;poner('semana',{L,it},id);J.no=0;return uno(id);
}
function cumple(p){if(!p.cumple)return '';const h=hoy(),a=h.slice(0,4)+p.cumple.slice(4);return a>=h?a:(+h.slice(0,4)+1)+p.cumple.slice(4)}
function socialP(){
  const o=[],s=uno('sem-'+lunes(hoy()));if(s)s.it.forEach((x,i)=>{const p=uno(x.con);if(!x.ok&&p)o.push({ref:`soc:${s.id}:${i}`,n:`${TS[x.t][0]} ${p.n}`,corto:p.n,area:'amigos',areas:['amigos'],tipo:'social',date:x.d<hoy()?hoy():x.d,mv:x.mv,per:p.id,hace:haceC(p),txt:`Idea: “${MSJ[x.t][0]}”`})});
  for(const p of todos('persona')){const c=cumple(p);if(c&&dif(hoy(),c)<=14&&uno('visto-cum'+p.id)?.s!==c)o.push({ref:'cum:'+p.id,n:'Cumpleaños de '+p.n,corto:p.n,area:'amigos',areas:['amigos'],tipo:'social',date:c,imp:true,per:p.id,hace:haceC(p),txt:'Felicítalo con algo que solo tú sepas de él o ella.'})}
  return o;
}
function socialHecho(k,id){
  if(k==='cum'){const p=uno(id);poner('visto',{s:cumple(p)},'visto-cum'+id);poner('encuentro',{date:hoy(),con:[id],tipo:'mensaje',min:5,nota:'Cumpleaños'});toast('Anotado');return pinta()}
  const[a,i]=id.split(/:(.*)/s),s=uno(a),x=s.it[+i];cambiar(a,{it:s.it.map((y,j)=>j===+i?{...y,ok:hoy()}:y)});poner('encuentro',{date:hoy(),con:[x.con],tipo:x.t,min:{mensaje:5,llamada:20,ver:120}[x.t],nota:''});toast(`Anotado con ${uno(x.con).n}`);pinta();
}
function socialLuego(k,id){
  if(k==='cum'){poner('visto',{s:cumple(uno(id))},'visto-cum'+id);return pinta()}const[a,i]=id.split(/:(.*)/s),s=uno(a),x=s.it[+i],ot=todos('persona').filter(p=>!s.it.some(y=>y.con===p.id));
  hoja(`<span class="tt">¿Qué cambiamos?</span><h2>Otro día</h2><div class="ch3 cl">${Array.from({length:7},(_,j)=>mas(hoy(),j)).map(d=>`<button data-d="${d}">${corta(d)}</button>`).join('')}</div>${ot.length?`<h2>Otra persona</h2><div class="ch3 cl">${ot.map(p=>`<button data-p="${p.id}">${esc(p.n)}</button>`).join('')}</div>`:''}`);
  const pon=y=>{cambiar(a,{it:s.it.map((z,j)=>j===+i?{...z,...y}:z)});dlg.close();pinta()};$$('[data-d]',dlg).forEach(b=>b.onclick=()=>pon({d:b.dataset.d,mv:1}));$$('[data-p]',dlg).forEach(b=>b.onclick=()=>pon({con:b.dataset.p}));
}
V.amigos=()=>{
  const ps=todos('persona').sort((a,b)=>lejos(b)-lejos(a)),s=planSem(),L=lunes(hoy()),es=todos('encuentro').filter(e=>e.date>=L&&e.date<=hoy()),gen=new Set(es.flatMap(e=>e.con||[])).size,cer=ps.filter(p=>p.circulo==='cercano').length,ho=suma(es,e=>+e.min||0)/60,bd=ps.filter(p=>cumple(p)&&dif(hoy(),cumple(p))<=30).sort((a,b)=>cumple(a).localeCompare(cumple(b)));
  const otros=pendientes().filter(p=>enA(p,'amigos')&&p.tipo!=='social');
  return atras('proyectos','Proyectos')+`<div class="top"><h1>Amigos</h1><button class="btn" data-a="conAlg">Vi a alguien</button></div>`
  +`<div class="avb" role="list">${[...ps].sort((a,b)=>(a.circulo==='cercano'?0:1)-(b.circulo==='cercano'?0:1)||a.n.localeCompare(b.n)).map(p=>`<a role="listitem" href="#persona/${p.id}" class="bu">${burb(p,64)}<span>${esc(p.apodo||p.n.split(' ')[0])}</span></a>`).join('')}<button class="bu" data-a="perN"><i class="bb mas">${ic('mas','currentColor',24)}</i><span>Agregar</span></button></div>`
  +(s?`<section><h2>Esta semana, solo esto</h2><div class="stack">${s.it.map((x,i)=>{const p=uno(x.con);if(!p)return '';const h=haceC(p);return `<div class="soc ${x.ok?'ok':''} t${i}">${ic(TS[x.t][1],'currentColor',30)}<div class="g"><div class="dia">${x.ok?'Listo':corta(x.d<hoy()?hoy():x.d)}</div><div class="n">${TS[x.t][0]} ${esc(p.n)}</div>${x.ok?'':`<div style="font-size:14px">${h===null?'Retoma el contacto':h>=14?`Llevan ${h} días sin hablar`:CIR[p.circulo][2]}</div><div class="acc"><button data-a="hecho" data-r="soc:${s.id}:${i}">Listo</button>${x.t==='llamada'?'':`<a href="https://wa.me/?text=${encodeURIComponent(MSJ[x.t][(i+gen)%MSJ[x.t].length])}" target="_blank" rel="noopener">Mandar mensaje</a>`}<button data-a="luego" data-r="soc:${s.id}:${i}">Cambiar</button></div>`}</div></div>`}).join('')}</div></section>`:`<div class="card pad stack"><div class="b" style="font-size:19px">Empieza con 3 personas</div><p class="s">Alguien con quien te abres, alguien con quien te diviertes y alguien a quien quieras conocer más. Yo te digo a quién buscar y cuándo.</p></div>`)
  +bot('perN','mas','Agregar persona')
  +(ps.length?`<div class="med">${[[`${gen}/5`,'personas distintas esta semana'],[`${cer}/3`,'relaciones cercanas'],[`${ho.toFixed(1)} h`,'de convivencia esta semana']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div><section><h2>¿A quién te está alejando la rutina?</h2><div class="card">${ps.map(p=>{const h=haceC(p),q=lejos(p);return `<button class="row" data-a="perE" data-k="${p.id}"><i class="ava" style="background:${q>1.2?'#FF9A6B':q>.8?'#F7D774':'#8FE0B8'}">${esc(p.n[0].toUpperCase())}</i><div><div class="b">${esc(p.n)}</div><div class="pb" style="height:6px;margin:5px 0"><i style="height:6px;width:${Math.min(100,q/1.5*100)}%;background:${q>1.2?'#E0653A':q>.8?'#C79200':'#1E7A57'}"></i></div><div class="xs">${h===null?'Aún no anotas contacto':h===0?'Hablaron hoy':`Hace ${h} ${h===1?'día':'días'}`} · cada ${+p.cada||CIR[p.circulo][1]}</div></div></button>`}).join('')}</div></section>`:'')
  +(bd.length?`<section><h2>Cumpleaños</h2><div class="card">${bd.map(p=>fila('estrella',p.n,corta(cumple(p)),'',`data-a="perE" data-k="${p.id}"`)).join('')}</div></section>`:'')+(otros.length?`<section><h2>Planes y pendientes</h2><div class="stack">${otros.map(tarea).join('')}</div></section>`:'')
  +`<details class="card pad"><summary class="b">¿Qué es una vida social sana?</summary><div class="stack" style="margin-top:12px;gap:12px"><p><b>Una guía sencilla: 5, 3, 1.</b> Convive con 5 personas distintas a la semana, cuida al menos 3 relaciones cercanas y busca cerca de 1 hora de conexión al día. Es una referencia, no un examen: cada quien necesita distinto.</p><p><b>La amistad se hace con horas.</b> Un estudio estimó unas 50 horas juntos para pasar de conocido a amigo casual, 90 para ser amigos y más de 200 para una amistad cercana. Trabajar juntos casi no cuenta; pasarla bien sí.</p><p><b>Importa para tu salud.</b> La OMS calcula que 1 de cada 6 personas se siente sola y que eso afecta la salud física y mental.</p><p><b>Con tus turnos de 10 a 22:</b> un mensaje cuenta, una llamada en el camino también, y el plan en persona va en tu descanso. Mejor poco y constante.</p><p class="xs">Fuentes: <a href="https://greatergood.berkeley.edu/article/item/how_your_relationships_affect_your_health" target="_blank" rel="noopener">Kasley Killam, regla 5-3-1</a>, <a href="https://news.ku.edu/news/article/2018/03/06/study-reveals-number-hours-it-takes-make-friend" target="_blank" rel="noopener">Jeffrey Hall, Universidad de Kansas</a>, <a href="https://www.who.int/groups/commission-on-social-connection/report" target="_blank" rel="noopener">Comisión de la OMS sobre Conexión Social, 2025</a>.</p></div></details>`;
};
const iniciales=n=>n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const BCOL=['#C9B3FF','#8FE0B8','#F7D774','#FF9A6B','#9FD4FF','#F5A3C7'];
const burb=(p,s)=>{const c=BCOL[[...p.id].reduce((a,ch)=>a+ch.charCodeAt(0),0)%BCOL.length],q=lejos(p);return `<i class="bb" style="--c:${c};width:${s}px;height:${s}px;font-size:${Math.round(s*(p.apodo&&p.apodo.length>3&&!p.foto?.22:.36))}px;box-shadow:0 0 0 3px ${q>1.2?'#FF9A6B':q>.8?'#F7D774':'#8FE0B8'}">${p.foto?`<img data-f="${p.foto}" alt="">`:esc(p.apodo&&p.apodo.length<=8?p.apodo:iniciales(p.n))}</i>`};
V.persona=id=>{const p=uno(id);if(!p)return V.amigos();const h=haceC(p),es=todos('encuentro').filter(e=>(e.con||[]).includes(id)).sort((a,b)=>b.date.localeCompare(a.date)),cu=cumple(p),min=suma(es,e=>+e.min||0)/60;
  return atras('amigos','Amigos')+`<div class="pfh">${burb(p,112)}<h1>${esc(p.n)}</h1>${p.apodo?`<p class="s">“${esc(p.apodo)}”</p>`:''}<span class="ch">${CIR[p.circulo]?.[0]||''}</span>
   <label class="btn pfo">${ic('foto','currentColor',18)}${p.foto?'Cambiar foto':'Poner foto'}<input type="file" accept="image/*" data-pf="${id}" hidden></label></div>
   <div class="tri"><div><b>${h===null?'–':h}</b><span>${h===null?'sin contacto':h===1?'día sin hablar':'días sin hablar'}</span></div><div><b>${es.length}</b><span>veces anotadas</span></div><div><b>${min.toFixed(1)} h</b><span>juntos</span></div></div>
   <div class="two"><button class="btn p" data-a="conCon" data-k="${id}">Vi a ${esc(p.apodo||p.n.split(' ')[0])}</button><button class="btn" data-a="perE" data-k="${id}">Editar</button></div>
   ${cu?`<div class="card pad"><div class="xs">Cumpleaños</div><div class="b">${fecha(cu,{day:'numeric',month:'long'})}${dif(hoy(),cu)<=30?` · faltan ${dif(hoy(),cu)} días`:''}</div></div>`:''}
   ${p.note?`<section><h2>Para recordar</h2><div class="card pad" style="white-space:pre-wrap">${esc(p.note)}</div></section>`:''}
   ${(p.datos||[]).length?`<section><h2>Sus datos</h2><div class="card">${p.datos.map(([k,v])=>`<div class="row"><div class="b">${esc(k)}</div><div class="s">${esc(v)}</div></div>`).join('')}</div></section>`:''}
   <section><h2>Lo que han vivido</h2>${es.length?`<div class="card">${es.slice(0,12).map(e=>`<button class="row" data-a="conE" data-k="${e.id}"><div><div class="b">${{ver:'En persona',llamada:'Llamada',mensaje:'Mensajes'}[e.tipo]||'Contacto'} · ${corta(e.date)}</div>${e.nota?`<div class="xs">${esc(e.nota)}</div>`:''}</div></button>`).join('')}</div>`:'<p class="xs">Aún no anotas nada con esta persona.</p>'}</section>`};
H.persona=()=>{$$('[data-pf]').forEach(i=>i.onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const b=await achicar(f),fid=await guardarArchivo(b);cambiar(i.dataset.pf,{foto:fid});toast('Foto lista');pinta()}catch(x){toast('No pude usar esa imagen')}})};
function fPer(id){
  const v=id?uno(id):{circulo:'amigo'};formulario({t:id?esc(v.n):'Agregar persona',v,campos:[['n','Nombre','txt'],['apodo','Apodo (se ve en su burbuja)','txt',{ph:'Ej. Chuy'}],['circulo','¿Qué es para ti?','sel',{op:Object.entries(CIR).map(([k,x])=>[k,`${x[0]}: ${x[2].toLowerCase()}`])}],[['cada','Hablar cada cuántos días','n',{ph:'7, 21 o 60'}],['cumple','Cumpleaños','date']],...(id?[]:[['ultimo','¿Cuándo hablaron por última vez?','date']]),['note','Cosas que quieres recordar','largo',{ph:'Gustos, pendientes, de qué platicaron'}],['datos','Tus propios datos','pares']],
    guardar:o=>{if(!o.n)return 'Escribe su nombre';poner('persona',{...v,...o},id||uid());const s=uno('sem-'+lunes(hoy()));if(!id&&s&&s.it.length<3&&!s.it.some(x=>x.ok)){J.no=1;quitar(s.id);D.m.delete(s.id);J.no=0}toast('Guardado')},borrar:id&&(()=>{quitar(id);toast('Borrado')})});
}
function fConv(id,pre){
  const ps=todos('persona');if(!ps.length)return fPer();const v=id?uno(id):{date:hoy(),tipo:'ver',con:pre?[pre]:[],min:60};formulario({t:id?'Editar contacto':'¿Con quién conviviste?',v,campos:[['con','Personas','multi',{op:ps.map(p=>[p.id,p.n])}],[['tipo','¿Cómo?','sel',{op:[['ver','En persona'],['llamada','Llamada'],['mensaje','Mensajes']]}],['min','Minutos','n']],['date','¿Cuándo?','date'],['nota','¿De qué hablaron?','largo']],
    guardar:o=>{if(!o.con.length)return 'Elige al menos a una persona';if(!o.date)return 'Elige la fecha';poner('encuentro',{...v,...o},id||uid());toast('Anotado')},borrar:id&&(()=>{quitar(id);toast('Borrado')})});
}
Object.assign(G,{conCon:d=>fConv(null,d.k),perN:()=>fPer(),perE:d=>fPer(d.k),conAlg:()=>fConv(),conE:d=>fConv(d.k)});
/* Avisos: resumen al inicio del mes y pagos repetidos */
avisos=(f=>t=>{
  const no=new Set(pendientes().filter(p=>['paso','social'].includes(p.tipo)&&p.d>0&&!p.ref.startsWith('cum')).map(p=>p.ref)),o=f(t).filter(a=>!no.has(a.k)),h=hoy(),pon=(k,s,n,tt,d,i,at)=>{const v=visto(k,s);if(t||!v)o.push({k,s,n,t:tt,d,i,at,v})};
  if(+h.slice(8)<=4){const ult=mas(moverM(h.slice(0,7),1)+'-01',-1),p=enRango(h,ult).filter(x=>x.amount&&x.tipo!=='cobro');if(p.length)pon('mes',h.slice(0,7),2,`Este mes vienen ${p.length} ${p.length===1?'pago':'pagos'}`,`En total ${peso(suma(p,x=>x.amount))}. Míralos en Mes`,'mes','data-a="ve" data-h="mes"')}
  for(const x of dobles())pon('doble-'+x.k,x.f,1,`¿Pagaste ${x.n} dos veces?`,'Toca para quitar el repetido','vuelta','data-a="ve" data-h="cambios"');return o.sort((a,b)=>a.n-b.n);
})(avisos);
V.avisos=(f=>()=>f().replace('<div class="card pad stack"><div><div class="b">Que suene',`<section><h2>¿Cuándo aparecen los pagos en tu Órbita?</h2><div class="ch3 cl">${PU.map(([n,l])=>`<button data-a="finO" data-n="${n}" class="${finO()===n?'on':''}" aria-pressed="${finO()===n}">${l}</button>`).join('')}</div><p class="xs" style="margin-top:8px">Además, los primeros días del mes te aviso aquí cuántos pagos vienen.</p></section><div class="card pad stack"><div><div class="b">Que suene`))(V.avisos);
G.finO=d=>{cambiarAj({finO:+d.n});pinta()};

/* ---------- Mi Diario: análisis ---------- */
V.diarioA=()=>{
  const N=+aj().daN||30,h=hoy(),ds=Array.from({length:N},(_,i)=>mas(h,i-N+1)),rs=ds.map(f=>({f,d:uno('diario-'+f)||{}})),con=rs.filter(r=>r.d.mood),pr=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
  const tx=r=>!!(r.d.mood||(r.d.text||'').trim()||r.d.audios?.length||r.d.fotos?.length);let ra=0;for(let i=rs.length-1;i>=0&&tx(rs[i]);i--)ra++;
  const av=pr(con.map(r=>r.d.mood)),W=340,Hh=130,x=i=>12+i*(W-24)/Math.max(1,N-1),y=m=>Hh-14-(m-1)*(Hh-28)/4;
  const pts=rs.map((r,i)=>r.d.mood?[x(i),y(r.d.mood),r.d.mood,r.f]:null).filter(Boolean);
  const L7n=['L','M','M','J','V','S','D'],sem=L7n.map((_,k)=>pr(con.filter(r=>(aD(r.f).getDay()+6)%7===k).map(r=>r.d.mood)));
  const tip=Object.keys(DT).map(k=>{const v=con.filter(r=>diaTipo(r.f)===k);return [k,pr(v.map(r=>r.d.mood)),v.length]});
  const su=con.filter(r=>num(r.d.sueno)>0),bien=su.filter(r=>num(r.d.sueno)>=7),poco=su.filter(r=>num(r.d.sueno)<7);
  const pal=rs.reduce((a,r)=>a+((r.d.text||'').trim().split(/\s+/).filter(Boolean).length),0),aud=rs.reduce((a,r)=>a+(r.d.audios?.length||0),0),fot=rs.reduce((a,r)=>a+(r.d.fotos?.length||0)+(r.d.cuaderno?.length||0),0);
  const top=[...con].sort((a,b)=>b.d.mood-a.d.mood||b.f.localeCompare(a.f)),me=top[0],pe=top.at(-1);
  const hal=[];const t1=tip.find(t=>t[0]==='descanso'),t2=tip.find(t=>t[0]==='turno');
  if(t1[2]>=3&&t2[2]>=3)hal.push(`En descanso tu ánimo promedia ${t1[1].toFixed(1)} y en turno ${t2[1].toFixed(1)}.`);
  if(bien.length>=3&&poco.length>=3)hal.push(`Cuando duermes 7 horas o más, promedias ${pr(bien.map(r=>r.d.mood)).toFixed(1)}; con menos, ${pr(poco.map(r=>r.d.mood)).toFixed(1)}.`);
  const sb=sem.map((v,k)=>[v,k]).filter(z=>z[0]);if(sb.length>=4){const mx=sb.reduce((a,b)=>b[0]>a[0]?b:a),mn=sb.reduce((a,b)=>b[0]<a[0]?b:a);if(mx[0]-mn[0]>=.5)hal.push(`Tu mejor día de la semana suele ser el ${['lunes','martes','miércoles','jueves','viernes','sábado','domingo'][mx[1]]} y el más pesado el ${['lunes','martes','miércoles','jueves','viernes','sábado','domingo'][mn[1]]}.`)}
  const mvB=con.filter(r=>num(r.d.mov)>=30),mvP=con.filter(r=>r.d.mov!==undefined&&r.d.mov!==''&&num(r.d.mov)<30);if(mvB.length>=3&&mvP.length>=3)hal.push(`Los días que te mueves 30 minutos o más promedias ${pr(mvB.map(r=>r.d.mood)).toFixed(1)}; si no, ${pr(mvP.map(r=>r.d.mood)).toFixed(1)}.`);
  const esA=con.filter(r=>+r.d.estres>=4),esB=con.filter(r=>+r.d.estres&&+r.d.estres<=2);if(esA.length>=3&&esB.length>=3)hal.push(`Con estrés alto tu ánimo baja a ${pr(esA.map(r=>r.d.mood)).toFixed(1)}; con estrés bajo está en ${pr(esB.map(r=>r.d.mood)).toFixed(1)}.`);
  if(!hal.length)hal.push(con.length<7?'Con una semana de registros empiezo a encontrarte patrones.':'Aún no veo diferencias claras. Sigue registrando.');
  return atras('proyectos','Proyectos')+`<div class="top"><div><h1>Mi Diario</h1><p class="s" style="margin-top:6px">Lo que dicen tus días</p></div></div>
  <div class="seg">${[[30,'30 días'],[90,'3 meses'],[365,'1 año']].map(([n,l])=>`<button data-a="daN" data-n="${n}" class="${N===n?'on':''}" aria-pressed="${N===n}">${l}</button>`).join('')}</div>
  <div class="tri"><div><b>${con.length?cara(Math.round(av),30):'–'}</b><span>${con.length?av.toFixed(1)+' de 5':'sin datos'}</span></div><div><b>${rs.filter(tx).length}/${N}</b><span>días anotados</span></div><div><b>${ra}</b><span>${ra===1?'día seguido':'días seguidos'}</span></div></div>
  <section class="dac"><h2>Tu ánimo día a día</h2>${pts.length?`<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img" aria-label="Ánimo de los últimos ${N} días">${[1,2,3,4,5].map(m=>`<line x1="12" x2="${W-12}" y1="${y(m)}" y2="${y(m)}" stroke="currentColor" stroke-opacity=".12"/>`).join('')}<path d="${pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')}" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="2" stroke-linejoin="round"/>${pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${N>90?2.5:4}" fill="${FUEGO[p[2]][0]}"><title>${fecha(p[3])}: ${MOOD[p[2]][0]}</title></circle>`).join('')}</svg><div class="dal"><span>${fecha(ds[0],{day:'numeric',month:'short'})}</span><span>hoy</span></div>`:'<p class="xs">Califica tu día con los fueguitos y aquí verás la línea.</p>'}</section>
  <section class="dac"><h2>Lo que encontré</h2><ul class="hal">${hal.map(z=>`<li>${z}</li>`).join('')}</ul></section>
  <section class="dac"><h2>Por día de la semana</h2><div class="dsb">${sem.map((v,k)=>`<div><i style="height:${v?Math.max(8,(v-1)/4*100):4}%;background:${v?FUEGO[Math.round(v)][1]:'var(--line)'}"></i><b>${v?v.toFixed(1):'–'}</b><span>${L7n[k]}</span></div>`).join('')}</div></section>
  <section class="dac"><h2>Según tu día</h2><div class="dtp">${tip.map(([k,v,n])=>`<div><span>${DT[k]}</span>${n?cara(Math.round(v),24):''}<b>${n?v.toFixed(1):'–'}</b><small>${n} ${n===1?'día':'días'}</small></div>`).join('')}</div></section>
  ${(()=>{const v=k=>rs.map(r=>r.d[k]).filter(x=>x!==undefined&&x!==''&&x!==null).map(Number).filter(x=>!isNaN(x)),em={};rs.forEach(r=>(r.d.emo||[]).forEach(e=>em[e]=(em[e]||0)+1));const te=Object.entries(em).sort((a,b)=>b[1]-a[1]).slice(0,4),it=[['energia','Energía','de 5',1],['estres','Estrés','de 5',1],['mov','Movimiento','min al día',0],['agua','Agua','vasos al día',1],['lee','Lectura','min al día',0],['sueno','Sueño','horas',1]].map(([k,n,u,dd])=>{const a=v(k);return a.length?`<div><b>${pr(a).toFixed(dd)}</b><span>${n}<br>${u}</span></div>`:''}).join('');
    return it||te.length?`<section class="dac"><h2>Tu chequeo</h2>${it?`<div class="cqg">${it}</div>`:''}${te.length?`<div class="lb">Lo que más sentiste</div><div class="ch3">${te.map(([e,n])=>`<span class="chi">${e} · ${n}</span>`).join('')}</div>`:''}</section>`:''})()}
  <section class="dac"><h2>Lo que guardaste</h2><div class="tri"><div><b>${pal.toLocaleString('es-MX')}</b><span>palabras</span></div><div><b>${aud}</b><span>audios</span></div><div><b>${fot}</b><span>fotos</span></div></div></section>
  ${me&&pe&&me!==pe?`<section class="dac"><h2>Tus extremos</h2><a class="dex" href="#dia/${me.f}">${cara(me.d.mood,28)}<span><b>Mejor día</b><small>${fecha(me.f,{weekday:'long',day:'numeric',month:'short'})}</small></span>›</a><a class="dex" href="#dia/${pe.f}">${cara(pe.d.mood,28)}<span><b>Día más difícil</b><small>${fecha(pe.f,{weekday:'long',day:'numeric',month:'short'})}</small></span>›</a></section>`:''}
  <a class="btn" href="#diario">Ir a escribir</a>`};
G.daN=d=>{J.no=1;cambiarAj({daN:+d.n});J.no=0;pinta()};

/* ---------- Cierre del día ---------- */
let cS=0;
V.cierre=()=>{const f=hoy(),d=uno('diario-'+f)||{},PS=['Lo de hoy','Dinero','Tu diario'];
  const its=[...pendientes().filter(p=>p.date&&p.date<=f&&!/^(card|tar|proy):/.test(String(p.ref))).map(p=>({k:'p',id:p.ref,n:p.n,s:[p.sub||(p.pid&&uno(p.pid)?.n)||area(p.area).n,p.date<f?'venía de antes':p.hora?h12(p.hora):''].filter(Boolean).join(' · ')})),
    ...todos('proyecto').filter(p=>p.status!=='hecho').flatMap(p=>(p.tasks||[]).filter(t=>!t.done&&t.date&&t.date<=f).map(t=>({k:'t',id:p.id+':'+t.id,n:nomMD(t),s:p.n+(t.date<f?' · venía de antes':t.hora?' · '+h12(t.hora):'')})))];
  const hechosH=[...todos('pend').filter(p=>p.done&&(p.hecho===f||p.doneAt===f)),...todos('proyecto').flatMap(p=>(p.tasks||[]).filter(t=>t.done&&t.hecho===f))].length;
  const mv=todos('mov').filter(m=>m.date===f),ga=suma(mv.filter(m=>m.type!=='ingreso'),m=>+m.amount||0),en=suma(mv.filter(m=>m.type==='ingreso'),m=>+m.amount||0);
  if(d.cerrado&&cS===4||cS>2){return `<div class="cie fin"><div class="luna">${ic('cierre','currentColor',56)}</div><h1>Día cerrado</h1><p class="s">${fecha(f,{weekday:'long',day:'numeric',month:'long'})}</p>
    <div class="tri"><div><b>${hechosH}</b><span>cosas hechas</span></div><div><b>${peso(ga)}</b><span>gastaste</span></div><div><b>${d.mood?cara(d.mood,28):'–'}</b><span>${d.mood?MOOD[d.mood][0]:'sin calificar'}</span></div></div>
    <p class="fid">${d.gracias?`Hoy agradeciste: <b>${esc(d.gracias)}</b>`:'Descansa. Mañana sigues.'}</p><div class="two"><button class="btn" data-a="cieI" data-i="0">Revisar otra vez</button><a class="btn p" href="#anotar">Listo</a></div></div>`}
  const paso=[
   ()=>`<h2>¿Qué pasó con lo de hoy?</h2><p class="s">Marca lo que hiciste. Lo demás lo paso para mañana o lo quitas.</p>${its.length?`<div class="cil">${its.map(x=>`<div class="cir"><div><b>${esc(x.n)}</b><small>${esc(x.s)}</small></div><button class="ib ok" data-a="cieH" data-k="${x.k}" data-i="${esc(x.id)}" aria-label="Lo hice: ${esc(x.n)}">${ic('ok','currentColor',20)}</button><button class="cim" data-a="cieM" data-k="${x.k}" data-i="${esc(x.id)}" aria-label="Pasar a mañana: ${esc(x.n)}">Mañana</button></div>`).join('')}</div>`:`<p class="fid">Ya no te queda nada pendiente de hoy${hechosH?`, e hiciste ${hechosH} ${hechosH===1?'cosa':'cosas'}`:''}.</p>`}`,
   ()=>`<h2>Dinero de hoy</h2><p class="s">¿Falta algo? Un café, gasolina, un súper.</p><div class="tri"><div><b>${peso(ga)}</b><span>gastaste</span></div><div><b>${peso(en)}</b><span>te entró</span></div><div><b>${mv.length}</b><span>${mv.length===1?'movimiento':'movimientos'}</span></div></div>
     ${mv.length?`<div class="card">${mv.map(filaM).join('')}</div>`:''}<div class="two"><button class="btn p" data-a="cieG">${ic('mas','currentColor',18)}Gasté</button><button class="btn" data-a="cieI2">Me pagaron</button></div>
     <label class="cck"><input type="checkbox" data-a="cieD" ${d.dinOk?'checked':''}><span>Ya está todo lo de hoy</span></label>`,
   ()=>`<h2>Tu diario</h2><div class="card pad stack">${editor(f,d,'cierre')}</div>`];
  return `<div class="cie"><div class="top"><div><h1>Cierre del día</h1><p class="s" style="margin-top:4px">${fecha(f,{weekday:'long',day:'numeric',month:'long'})}</p></div><a class="ib" href="#anotar" aria-label="Salir">×</a></div>
   <ol class="cip">${PS.map((t,i)=>`<li><button data-a="cieI" data-i="${i}" class="${i===cS?'on':i<cS?'ya':''}" aria-current="${i===cS?'step':'false'}"><i>${i<cS?ic('ok','currentColor',14):i+1}</i><span>${t}</span></button></li>`).join('')}</ol>
   <section class="cic">${paso[cS]()}</section>
   <div class="two cin2">${cS?`<button class="btn" data-a="cieI" data-i="${cS-1}">Atrás</button>`:'<span></span>'}<button class="btn p" data-a="${cS===2?'cieF':'cieI'}" data-i="${cS+1}">${cS===2?'Cerrar el día':'Siguiente'}</button></div></div>`};
Object.assign(G,{
  cieA:()=>{cS=(uno('diario-'+hoy())||{}).cerrado?4:0;ir('cierre')},
  cieI:d=>{cS=+d.i;pinta();scrollTo(0,0)},
  cieH:d=>{if(d.k==='p')hecho(d.i);else{const[p,t]=d.i.split(':');pasoHecho(p,t,true)}pinta();cieSig()},
  cieM:d=>{const m=mas(hoy(),1);if(d.k==='p'){const r=uno(d.i);if(r)cambiar(d.i,{date:m,hora:''});else luego(d.i)}else{const[p,t]=d.i.split(':');cambiar(p,{tasks:uno(p).tasks.map(x=>x.id===t?{...x,date:m,hora:''}:x)})}toast('Pasó a mañana');pinta();cieSig()},
  cieX:d=>{const v=(d.v||$('#cx')?.value||'').trim();if(!v)return toast('Escribe qué hiciste');const a=uno('diario-'+hoy())||{};diarioC(hoy(),{extra:[...(a.extra||[]),v]});pinta();$('#cx')?.focus()},
  cieQ:d=>{const a=uno('diario-'+hoy());diarioC(hoy(),{extra:a.extra.filter((_,i)=>i!==+d.i)});pinta()},
  cieG:()=>fMov('gasto'),cieI2:()=>fMov('ingreso'),
  cieD:()=>{const a=uno('diario-'+hoy())||{};diarioC(hoy(),{dinOk:!a.dinOk});pinta();if(!a.dinOk)setTimeout(()=>{if(cS===1&&location.hash==='#cierre'){cS=2;pinta();scrollTo(0,0)}},650)},
  cieF:()=>{const a=uno('diario-'+hoy())||{};if(!a.mood){toast('Califica tu día con un fueguito');$('.moods')?.scrollIntoView({block:'center',behavior:'smooth'});return}diarioC(hoy(),{cerrado:Date.now()});cS=4;pinta();scrollTo(0,0)}});
function cieSig(){if(cS===0&&!$$('.cir .ok').length)setTimeout(()=>{if(cS===0&&location.hash==='#cierre'){cS=1;pinta();scrollTo(0,0);toast('Listo lo de hoy. Ahora el dinero')}},650)}
const _dq=G.dq;G.dq=d=>{_dq(d);if(location.hash!=='#cierre'||d.m)return;const b=$(`.cq [data-k="${d.k}"]`),bl=b&&(b.closest('.esc')||b.closest('.seg')),all=[...$$('.cq .esc,.cq section>.seg,.cq .cq2,.cq .cqt,.cq .ch3')],nx=all[all.indexOf(bl)+1];nx?.scrollIntoView({block:'center',behavior:'smooth'})};
H.cierre=()=>{const i=$('#cx');if(i)i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();G.cieX({})}}};
