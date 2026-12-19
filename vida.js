'use strict';
/* Órbita, Proyectos por días, Amigos, plan de pago de tarjetas e historial. */

/* ---------- Órbita: lo que construyes y lo que quieres recordar hoy ---------- */
let oT=0,oSel='',oAng={},oL=[];
const PLC={dinero:'#FF9A6B',carro:'#FFC7A8',proyectos:'#8FE0B8',trabajo:'#A9C9FF',amigos:'#F7D774',planes:'#E3D6FF'};
const faltaD=q=>q<0?(q===-1?'venció ayer':`venció hace ${-q} días`):q===0?'es hoy':q===1?'falta 1 día':`faltan ${q} días`;
const nomC=p=>{const w=String(p.tipo==='paso'?p.sub:p.sub&&p.tipo!=='social'?p.sub:p.corto||p.n).replace(/^(pagar|comprar|entregar|llevar|hacer|renovar|agendar|el|la|los|las)\s+(el |la |los |las |un |una )?/i,'').split(/\s+/);let o=w[0].length>10?w[0].slice(0,8)+'…':w[0];if(w[1]&&w[1].length>2&&w[1].length<=9&&!/^(del|con|para|por|los|las)$/i.test(w[1]))o+=' '+w[1];return cap(o)};
const letraC=(t,s)=>Math.max(10.5,Math.min(13,s*.88/(Math.max(...t.split(' ').map(x=>x.length))*.56)));
/* Los pagos se quedan fuera hasta que urgen */
const esPago=p=>p.ref.startsWith('card:')||['pago','sub','gasto','abono','ahorro','papel','deuda'].includes(p.tipo)||((p.areas||[]).includes('dinero')&&p.amount&&p.tipo!=='cobro'&&p.tipo!=='tarea'&&p.tipo!=='evento');
const finO=()=>aj().finO??3;
const PU=[[0,'Solo el mismo día'],[3,'3 días antes'],[7,'Una semana antes'],[-1,'Nunca']];
V.orbita=()=>{
  planSem();const h=hoy(),ps=pendientes(),lim=finO(),c=ps.filter(p=>p.date&&p.d<=30&&(!p.snooze||p.snooze<=h)&&(!esPago(p)||(lim>=0&&p.d<=lim))),ver=[],pj={};
  for(const p of c.sort((a,b)=>a.d-b.d||(b.imp?1:0)-(a.imp?1:0))){if(p.tipo==='paso'){const k=p.ref.split(':')[1];pj[k]=(pj[k]||0)+1;if(pj[k]>1)continue}ver.push(p)}
  oL=ver.slice(0,11);const x=oL.find(p=>p.ref===oSel)||oL[0];oSel=x?x.ref:'';oT=Math.min(oT,30);const n=avisos().length,v=viejos();try{n?navigator.setAppBadge?.(n)?.catch?.(()=>{}):navigator.clearAppBadge?.()?.catch?.(()=>{})}catch(e){}
  return `<div class="oh"><h1 id="ot"></h1><a class="ib cam" href="#avisos" aria-label="${n?n+' avisos por ver':'Avisos'}">${ic('campana')}${n?`<em>${n}</em>`:''}</a><a class="ib" href="#areas" aria-label="Áreas y ajustes">${ic('areas')}</a></div>
  <div class="pue">${[['proyectos','proyectos','Proyectos'],['amigos','gente','Amigos'],['carro','carro','Auto']].map(([r,i,l])=>`<a href="#${r}">${ic(i,'currentColor',20)}${l}</a>`).join('')}</div>
  <div id="map"><svg aria-hidden="true" viewBox="0 0 390 372"><circle cx="195" cy="186" r="182" fill="#124837"/><circle cx="195" cy="186" r="122" fill="#175843"/><circle cx="195" cy="186" r="74" fill="#1E6C52"/></svg><div id="sol"><b></b><span></span></div>
  ${oL.map(p=>`<button class="pl" data-a="planeta" data-r="${p.ref}" aria-label="${esc(p.entrega||p.n)}, ${faltaD(p.d)}" style="background:${esPago(p)?'#FF9A6B':PLC[p.area]||'#E4F6EC'}">${esc(nomC(p))}</button>`).join('')}</div>
  ${oL.length?`<div><label for="ort" class="b" id="oe" style="font-size:14px"></label><input class="t" id="ort" type="range" min="0" max="30" value="${oT}"></div><div class="pan" id="pan"></div>`
   :`<div class="pan"><div><div class="n">Tu órbita está libre</div><p style="margin-top:4px">Aquí giran tus proyectos, planes y lo que quieras recordar hoy. Los pagos solo aparecen cuando urgen.</p></div>${v.map(z=>`<button class="btn p" data-a="traer" data-k="${z.k}">Pasar ${esc(z.t)}</button>`).join('')}<div class="acc"><button data-a="ve" data-h="proyectos">Ver proyectos</button><button data-a="pend">Agregar</button></div></div>`}
  <form class="rec2" id="rh"><input aria-label="Recuérdame hoy" placeholder="Recuérdame hoy…" autocomplete="off" enterkeyhint="done"><button aria-label="Guardar recordatorio">${ic('mas','#22113B')}</button></form>`;
};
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
  const a=oL.map((p,i)=>{const q=p.d-oT,viva=oT===0||q>=0,s=Math.min(84,62+(p.imp?8:0)+(p.tipo==='entrega'?8:0)),rm=37+s/2,R=182-s/2;if(oAng[p.ref]===undefined)oAng[p.ref]=i*2.399+.6;return{p,q,viva,s,r:viva?rm+(R-rm)*Math.sqrt(Math.min(Math.max(q,0),30)/30):0,g:oAng[p.ref]}}),vs=a.filter(x=>x.viva);
  for(let n=0;n<260;n++){let mal=0;for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++){const u=vs[i],v=vs[j],dx=u.r*Math.cos(u.g)-v.r*Math.cos(v.g),dy=u.r*Math.sin(u.g)-v.r*Math.sin(v.g);
      if(dx*dx+dy*dy<((u.s+v.s)/2+3)**2){mal=1;const z=Math.atan2(Math.sin(v.g-u.g),Math.cos(v.g-u.g))>=0?1:-1;u.g-=.03*z;v.g+=.03*z;if(n>70){const w=v.q>=u.q?v:u;w.r=Math.min(182-w.s/2,w.r+1.2)}}}if(!mal)break}
  for(const x of a){oAng[x.p.ref]=x.g;const e=$$('.pl').find(y=>y.dataset.r===x.p.ref);if(!e)continue;e.style.width=e.style.height=x.s*k+'px';e.style.fontSize=letraC(e.textContent,x.s)*k+'px';e.style.transform=`translate(${(cx+x.r*Math.cos(x.g)-x.s/2)*k}px,${(cy+x.r*Math.sin(x.g)-x.s/2)*k}px)`;e.style.opacity=x.viva?1:0;e.style.pointerEvents=x.viva?'':'none';e.tabIndex=x.viva?0:-1;e.classList.toggle('late',x.viva&&x.q<0)}
  if(vs.length&&!vs.some(x=>x.p.ref===oSel))oSel=vs.reduce((u,v)=>v.q<u.q?v:u).p.ref;$$('.pl').forEach(e=>e.classList.toggle('on',e.dataset.r===oSel));
  const f=mas(hoy(),oT),n=vs.filter(x=>x.q<=0).length;$('#sol b').textContent=+f.slice(8);$('#sol span').textContent=aD(f).toLocaleDateString('es-MX',{month:'short'});
  $('#ot').textContent=oT?(n?`${n} ${n===1?'cosa':'cosas'} ese día`:'Ese día está libre'):n?`${n} ${n===1?'cosa':'cosas'} para hoy`:oL.length?'Hoy vas con calma':'Cielo despejado';
  const l=$('#oe');if(l)l.textContent='Adelanta el tiempo: '+(oT?fecha(f,{weekday:'short',day:'numeric',month:'short'}).toLowerCase():'hoy');
  const pn=$('#pan'),p=oL.find(y=>y.ref===oSel);if(!pn||!p)return;const q=p.d-oT,d=datosP(p,q),kk=p.ref.split(':')[0];
  pn.innerHTML=`<div><div class="top" style="align-items:baseline"><span class="n">${esc(p.entrega||p.n)}</span><span class="b" style="font-size:14px;white-space:nowrap">${oT&&q<0?'ya pasó':faltaD(q)}</span></div><div style="font-size:15px;margin-top:4px">${p.sub?`<span class="b">${esc(p.sub)}.</span> `:''}${d.txt}</div></div><div class="tri">${d.o.map(([v,t])=>`<div><b>${v}</b><span>${t}</span></div>`).join('')}</div><div class="acc">${kk==='card'?`<button data-a="planP" data-k="${p.ref.slice(5)}">Decidir cuánto</button><button data-a="hecho" data-r="${p.ref}">Ya pagué</button>`:`<button data-a="hecho" data-r="${p.ref}">${p.tipo==='cobro'?'Ya me pagaron':p.amount?'Ya pagué':'Hecho'}</button><button data-a="luego" data-r="${p.ref}">${kk==='tar'?'Otro día':'Luego'}</button>`}<button data-a="abrir" data-r="${p.ref}">Ver</button></div>`;
}
H.orbita=()=>{orbPinta();const r=$('#ort');if(r)r.oninput=()=>{oT=+r.value;orbPinta()}};
addEventListener('resize',()=>orbPinta());
document.addEventListener('submit',e=>{if(e.target.id!=='rh')return;const i=$('input',e.target),t=i.value.trim();if(!t)return;const o=entiende(t,'pend');poner('pend',{n:cap(o.n||t),tipo:'tarea',area:o.proy?'proyectos':'planes',areas:[o.proy?'proyectos':'planes'],date:o.fecha||hoy(),repeat:'',amount:o.monto||'',done:false,fotos:[],creado:hoy()});toast(o.fecha&&o.fecha>hoy()?`Te lo recuerdo: ${corta(o.fecha).toLowerCase()}`:'Ya gira en tu Órbita');pinta()});

/* ---------- Plan de pago de una deuda y dinero extra ---------- */
Object.assign(G,{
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
  return atras('anotar','Anotar')+cab('Historial','Si algo quedó mal, aquí lo regresas')+d.map(x=>`<div class="warn"><div class="b" style="font-size:18px">¿Pagaste ${esc(x.n)} dos veces?</div><div style="font-size:14px">Está marcado dos veces${x.m?`, ${peso(x.m)} cada una`:''}, el ${fecha(x.f,{day:'numeric',month:'long'}).toLowerCase()}.</div><div class="two" style="margin-top:10px"><button class="btn p" data-a="dobleQ" data-k="${x.k}" data-i="${x.i??''}">Quitar uno</button><button class="btn" data-a="dobleS" data-k="${x.k}" data-i="${x.i??''}">Sí fueron dos</button></div></div>`).join('')
  +(l.length?`<div class="card">${l.map(x=>`<div class="row"><div><div class="b">${esc(x.n.q)}</div><div class="xs">${x.n.v}${x.n.m?' '+peso(+x.n.m):''} · ${hf(x.t)}</div></div><button class="btn" style="min-height:44px;font-size:14px" data-a="deshaz" data-k="${x.id}">Deshacer</button></div>`).join('')}</div>`:vacio('Desde hoy, cada cambio que hagas queda aquí para poder regresarlo.'));
};
Object.assign(G,{
  deshaz:d=>{if(deshacer(d.k)){avisa('Listo, quedó como antes')}pinta()},quitaHist:d=>{quitaHist(d.k,+d.i);toast('Quité ese pago');dlg.close();pinta()},
  dobleQ:d=>{d.i===''?quitaMov(d.k):quitaHist(d.k,+d.i);toast('Quité el repetido');pinta()},dobleS:d=>{if(d.i==='')cambiar(d.k,{unico:1});else{const p=uno(d.k);cambiar(d.k,{hist:p.hist.map((h,i)=>i===+d.i?{...h,ok:1}:h)})}pinta()}
});

/* ---------- Proyectos: líneas, estaciones y salidas por día ---------- */
const CLA={claude:['Los hago con Claude','#C9B3FF'],dinero:['Me dejan dinero','#8FE0B8'],crecer:['Para crecer','#F7D774'],vida:['Personales','#FF9A6B']};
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
V.proyectos=()=>{
  const h=hoy(),ps=todos('proyecto'),ac=ps.filter(p=>p.status==='activo'),f=pD&&pD>=h?pD:h,ds=Array.from({length:7},(_,i)=>mas(h,i)),l=pasosDe(f).sort((a,b)=>(a.t.done?1:0)-(b.t.done?1:0)),fa=l.filter(x=>!x.t.done),mi=suma(fa,x=>x.t.min||20),sin=ac.some(p=>(p.tasks||[]).some(t=>!t.done&&!t.date)),atr=ac.some(p=>(p.tasks||[]).some(t=>!t.done&&t.date&&t.date<h));
  const ot=todos('pend').filter(p=>!p.done&&enA(p,'proyectos')).map(p=>pendientes().find(x=>x.ref===p.id)).filter(Boolean),cr=aj().corre;
  return `<div class="top"><h1>Proyectos</h1><button class="ib" data-a="proy" aria-label="Nuevo proyecto">${ic('mas')}</button></div><div class="seg">${[['dias','Por día'],['lineas','Mis líneas']].map(([k,t])=>`<button class="${pV===k?'on':''}" data-a="pV" data-k="${k}" aria-pressed="${pV===k}">${t}</button>`).join('')}</div>${cr?`<div class="corre"><span>Trabajando en <b>${esc(uno(cr.p)?.n||'')}</b> desde las ${cr.h}</span><button data-a="para">Terminar</button></div>`:''}`
  +(pV==='dias'?`<div class="sem">${ds.map(d=>{const m=minsDe(d),c=capaz(d),q=Math.min(1,m/c);return `<button data-a="pD" data-d="${d}" class="${d===f?'on':''}" aria-pressed="${d===f}" aria-label="${fecha(d)}, ${m} minutos"><span>${fecha(d,{weekday:'short'}).slice(0,3)}</span><b>${+d.slice(8)}</b><i><u style="height:${q*100}%;background:${m>c*1.2?'#FF9A6B':'#8FE0B8'}"></u></i></button>`}).join('')}</div>
   <section class="tab"><div class="top"><div><div class="b" style="font-size:22px">${f===h?'Hoy':fecha(f,{weekday:'long',day:'numeric'})}</div><div class="xs">${fa.length?`${fa.length} ${fa.length===1?'paso':'pasos'}, ${mi} min`:l.length?'Todo hecho':'Sin pasos'} · ${DT[diaTipo(f)].toLowerCase()}</div></div><button class="cop" data-a="tipoDiaH" data-d="${f}">Cambiar día</button></div>${l.map(x=>salida(x)).join('')||`<p class="s" style="padding:18px 0">${ac.length?'Día libre. Puedes adelantar un paso o descansar.':'Crea tu primer proyecto.'}</p>`}</section>
   ${sin||atr?`<button class="btn p" data-a="repartir">${atr?'Reacomodar lo atrasado':'Repartir los pasos en mis días'}</button>`:''}<p class="xs">Calculo ${(aj().capD||CAPD).turno} min en día de turno y ${(aj().capD||CAPD).descanso} en descanso. <button data-a="capD" style="color:#C9B3FF;font-weight:600;min-height:32px">Cambiar</button></p>${ot.length?`<section class="tab"><div class="b" style="font-size:18px">Otros pendientes de proyectos</div>${ot.map(p=>`<div class="sld"><button class="ck" data-a="hecho" data-r="${p.ref}" aria-label="Hecho: ${esc(p.n)}"><i></i></button><button class="g" data-a="abrir" data-r="${p.ref}"><div class="b">${esc(p.n)}</div><div class="xs">${p.date?corta(p.date):'Sin fecha'}</div></button></div>`).join('')}</section>`:''}`
  :Object.entries(CLA).map(([k,[n,c]])=>{const g=ps.filter(p=>(p.clase||'vida')===k&&p.status!=='hecho');return g.length?`<section><h2 style="color:${c}">${n}</h2><div class="stack">${g.map(p=>{const d=(p.tasks||[]).filter(t=>t.done).length,s=(p.tasks||[]).find(t=>!t.done);return `<a class="lin2" href="#proyecto/${p.id}"><div class="top"><span style="display:flex;align-items:center;gap:10px">${bala(p)}<span class="b" style="font-size:19px">${esc(p.n)}</span></span><span class="xs">${p.status==='espera'?'Por empezar':p.tasks?.length?`${d}/${p.tasks.length}`:''}</span></div>${ruta(p)}<div class="xs">${s?`Sigue: ${esc(s.t)}${s.date?`, ${corta(s.date).toLowerCase()}`:''}`:'Agrega el primer paso'}</div></a>`}).join('')}</div></section>`:''}).join('')+(ps.some(p=>p.status==='hecho')?`<section><h2>Terminados</h2><div class="stack">${ps.filter(p=>p.status==='hecho').map(p=>`<a class="lin2" href="#proyecto/${p.id}"><span class="b">${esc(p.n)}</span></a>`).join('')}</div></section>`:'')+(ps.length?'':vacio('Crea tu primer proyecto.')));
};
V.proyecto=id=>{
  const p=uno(id);if(!p)return atras('proyectos','Proyectos')+vacio('Ese proyecto ya no existe.');const h=horasP(id),e=etapasDe(p),d=p.tasks.filter(t=>t.done).length,u=[...p.tasks].reverse().find(t=>t.date&&!t.done),cr=aj().corre;
  return atras('proyectos','Proyectos')+`<div class="top"><div><h1>${esc(p.n)}</h1><p class="s" style="margin-top:6px">${esc(CLA[p.clase||'vida'][0])}${p.due?'. Entrega: '+corta(p.due).toLowerCase():''}</p></div><button class="cop" data-a="proy" data-k="${id}">Editar</button></div>
  <div class="tri" style="color:${linP(id)}"><div><b>${d} de ${p.tasks.length}</b><span>pasos</span></div><div><b>${h.toFixed(1)} h</b><span>${p.cobro&&h?peso(Math.round(p.cobro/h))+' por hora':'invertidas'}</span></div><div><b>${u?fecha(u.date,{day:'numeric',month:'short'}).toLowerCase():'–'}</b><span>${u?'acabarías':'sin fechas'}</span></div></div>
  <div class="two"><button class="btn p" data-a="repartirU" data-k="${id}">Repartir en mis días</button><button class="btn" data-a="${cr?.p===id?'para':'corre'}" data-k="${id}">${cr?.p===id?'Terminar rato':'Empezar rato'}</button></div>
  <div class="via" style="--c:${linP(id)}">${e.map(x=>{const k=x.ts.filter(t=>t.done).length;return `<section class="etp ${k===x.ts.length?'ok':''}"><h2>${esc(x.n)} <span class="xs">${k}/${x.ts.length}</span></h2>${x.ts.map(t=>salida({p,t},0)).join('')}</section>`}).join('')}</div><button class="btn dash" data-a="pasoE" data-k="${id}">${ic('mas','currentColor',20)}Agregar paso</button>
  <section><h2>Notas</h2><textarea rows="6" data-np="${id}" aria-label="Notas del proyecto" placeholder="Ideas, enlaces, acuerdos…">${esc(p.notes)}</textarea></section><button class="cop" style="align-self:flex-start" data-a="tiempoN" data-k="${id}">Anotar horas a mano</button>`;
};
function pasoHecho(pid,tid,si){const p=uno(pid),t=p?.tasks.find(x=>x.id===tid);if(!t)return;const v=si??!t.done,ts=p.tasks.map(x=>x===t?{...x,done:v,hecho:v?hoy():''}:x);cambiar(pid,{tasks:ts});toast(v?(ts.every(x=>x.done)?`Terminaste ${p.n}`:'Un paso menos'):'Regresó a pendientes')}
function moverPaso(pid,tid){
  const t=uno(pid).tasks.find(x=>x.id===tid),ds=Array.from({length:7},(_,i)=>mas(hoy(),i+(t.date===hoy()?1:0)));hoja(`<span class="tt">¿Qué día lo haces?</span><div class="stack">${ds.map(d=>`<button class="btn" data-d="${d}" style="justify-content:space-between"><span>${corta(d)}</span><span class="xs">${DT[diaTipo(d)]}, ${minsDe(d)} min ocupados</span></button>`).join('')}</div>`);
  $$('[data-d]',dlg).forEach(b=>b.onclick=()=>{cambiar(pid,{tasks:uno(pid).tasks.map(x=>x.id===tid?{...x,date:b.dataset.d}:x)});toast('Movido');dlg.close();pinta()});
}
fProy=id=>{
  const v=id?uno(id):{status:'activo',tasks:[],clase:'claude'};formulario({t:id?'Editar proyecto':'Nuevo proyecto',v,campos:[['n','Nombre','txt'],['clase','¿Qué tipo de proyecto es?','sel',{op:Object.entries(CLA).map(([k,x])=>[k,x[0]]),def:'vida'}],[['status','Estado','sel',{op:[['activo','En curso'],['espera','Por empezar'],['hecho','Terminado']]}],['due','Fecha de entrega','date']],['tag','¿Para quién?','txt',{ph:'Ej. Cliente, yo'}],['cobro','Cuánto vas a cobrar','din'],['repo','Repositorio de GitHub','txt',{si:o=>o.clase==='claude',ph:'usuario/repositorio'}],['imp','Es importante','chk'],['notes','Notas','largo'],['datos','Tus propios datos','pares']],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';const x=poner('proyecto',{...v,...o,created:v.created||Date.now()},id||uid());toast('Guardado');if(!id)setTimeout(()=>ir('proyecto/'+x),0)},borrar:id&&(()=>{quitar(id);toast('Borrado');location.hash='proyectos'})});
};
function fPaso(pid,tid){
  const p=uno(pid),t=tid&&p.tasks.find(x=>x.id===tid),es=[...new Set(p.tasks.map(x=>x.etapa||'Pasos'))],v=t?{...t,etapa:t.etapa||'Pasos'}:{quien:p.clase==='claude'?'claude':'yo',min:30,etapa:es[es.length-1]||'Primera etapa'};
  formulario({t:t?'Editar paso':'Nuevo paso',v,campos:[['t','¿Qué hay que hacer?','largo'],[['quien','¿Quién?','sel',{op:Object.entries(QUI),def:'yo'}],['min','Minutos','n']],[['date','¿Qué día?','date'],['etapa','Etapa','txt']],['det','Detalle o instrucción para Claude','largo']],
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
function planesListos(){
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
  const o=[],s=uno('sem-'+lunes(hoy()));if(s)s.it.forEach((x,i)=>{const p=uno(x.con);if(!x.ok&&p)o.push({ref:`soc:${s.id}:${i}`,n:`${TS[x.t][0]} ${p.n}`,corto:p.n,area:'amigos',areas:['amigos'],tipo:'social',date:x.d<hoy()?hoy():x.d,per:p.id,hace:haceC(p),txt:`Idea: “${MSJ[x.t][0]}”`})});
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
  const pon=y=>{cambiar(a,{it:s.it.map((z,j)=>j===+i?{...z,...y}:z)});dlg.close();pinta()};$$('[data-d]',dlg).forEach(b=>b.onclick=()=>pon({d:b.dataset.d}));$$('[data-p]',dlg).forEach(b=>b.onclick=()=>pon({con:b.dataset.p}));
}
V.amigos=()=>{
  const ps=todos('persona').sort((a,b)=>lejos(b)-lejos(a)),s=planSem(),L=lunes(hoy()),es=todos('encuentro').filter(e=>e.date>=L&&e.date<=hoy()),gen=new Set(es.flatMap(e=>e.con||[])).size,cer=ps.filter(p=>p.circulo==='cercano').length,ho=suma(es,e=>+e.min||0)/60,bd=ps.filter(p=>cumple(p)&&dif(hoy(),cumple(p))<=30).sort((a,b)=>cumple(a).localeCompare(cumple(b)));
  const otros=pendientes().filter(p=>enA(p,'amigos')&&p.tipo!=='social');
  return atras('orbita','Órbita')+`<div class="top"><h1>Amigos</h1><button class="btn" data-a="conAlg">Vi a alguien</button></div>`
  +(s?`<section><h2>Esta semana, solo esto</h2><div class="stack">${s.it.map((x,i)=>{const p=uno(x.con);if(!p)return '';const h=haceC(p);return `<div class="soc ${x.ok?'ok':''} t${i}">${ic(TS[x.t][1],'currentColor',30)}<div class="g"><div class="dia">${x.ok?'Listo':corta(x.d<hoy()?hoy():x.d)}</div><div class="n">${TS[x.t][0]} ${esc(p.n)}</div>${x.ok?'':`<div style="font-size:14px">${h===null?'Retoma el contacto':h>=14?`Llevan ${h} días sin hablar`:CIR[p.circulo][2]}</div><div class="acc"><button data-a="hecho" data-r="soc:${s.id}:${i}">Listo</button>${x.t==='llamada'?'':`<a href="https://wa.me/?text=${encodeURIComponent(MSJ[x.t][(i+gen)%MSJ[x.t].length])}" target="_blank" rel="noopener">Mandar mensaje</a>`}<button data-a="luego" data-r="soc:${s.id}:${i}">Cambiar</button></div>`}</div></div>`}).join('')}</div></section>`:`<div class="card pad stack"><div class="b" style="font-size:19px">Empieza con 3 personas</div><p class="s">Alguien con quien te abres, alguien con quien te diviertes y alguien a quien quieras conocer más. Yo te digo a quién buscar y cuándo.</p></div>`)
  +bot('perN','mas','Agregar persona')
  +(ps.length?`<div class="med">${[[`${gen}/5`,'personas distintas esta semana'],[`${cer}/3`,'relaciones cercanas'],[`${ho.toFixed(1)} h`,'de convivencia esta semana']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div><section><h2>¿A quién te está alejando la rutina?</h2><div class="card">${ps.map(p=>{const h=haceC(p),q=lejos(p);return `<button class="row" data-a="perE" data-k="${p.id}"><i class="ava" style="background:${q>1.2?'#FF9A6B':q>.8?'#F7D774':'#8FE0B8'}">${esc(p.n[0].toUpperCase())}</i><div><div class="b">${esc(p.n)}</div><div class="pb" style="height:6px;margin:5px 0"><i style="height:6px;width:${Math.min(100,q/1.5*100)}%;background:${q>1.2?'#E0653A':q>.8?'#C79200':'#1E7A57'}"></i></div><div class="xs">${h===null?'Aún no anotas contacto':h===0?'Hablaron hoy':`Hace ${h} ${h===1?'día':'días'}`} · cada ${+p.cada||CIR[p.circulo][1]}</div></div></button>`}).join('')}</div></section>`:'')
  +(bd.length?`<section><h2>Cumpleaños</h2><div class="card">${bd.map(p=>fila('estrella',p.n,corta(cumple(p)),'',`data-a="perE" data-k="${p.id}"`)).join('')}</div></section>`:'')+(otros.length?`<section><h2>Planes y pendientes</h2><div class="stack">${otros.map(tarea).join('')}</div></section>`:'')
  +`<details class="card pad"><summary class="b">¿Qué es una vida social sana?</summary><div class="stack" style="margin-top:12px;gap:12px"><p><b>Una guía sencilla: 5, 3, 1.</b> Convive con 5 personas distintas a la semana, cuida al menos 3 relaciones cercanas y busca cerca de 1 hora de conexión al día. Es una referencia, no un examen: cada quien necesita distinto.</p><p><b>La amistad se hace con horas.</b> Un estudio estimó unas 50 horas juntos para pasar de conocido a amigo casual, 90 para ser amigos y más de 200 para una amistad cercana. Trabajar juntos casi no cuenta; pasarla bien sí.</p><p><b>Importa para tu salud.</b> La OMS calcula que 1 de cada 6 personas se siente sola y que eso afecta la salud física y mental.</p><p><b>Con tus turnos de 10 a 22:</b> un mensaje cuenta, una llamada en el camino también, y el plan en persona va en tu descanso. Mejor poco y constante.</p><p class="xs">Fuentes: <a href="https://greatergood.berkeley.edu/article/item/how_your_relationships_affect_your_health" target="_blank" rel="noopener">Kasley Killam, regla 5-3-1</a>, <a href="https://news.ku.edu/news/article/2018/03/06/study-reveals-number-hours-it-takes-make-friend" target="_blank" rel="noopener">Jeffrey Hall, Universidad de Kansas</a>, <a href="https://www.who.int/groups/commission-on-social-connection/report" target="_blank" rel="noopener">Comisión de la OMS sobre Conexión Social, 2025</a>.</p></div></details>`;
};
function fPer(id){
  const v=id?uno(id):{circulo:'amigo'};formulario({t:id?esc(v.n):'Agregar persona',v,campos:[['n','Nombre','txt'],['circulo','¿Qué es para ti?','sel',{op:Object.entries(CIR).map(([k,x])=>[k,`${x[0]}: ${x[2].toLowerCase()}`])}],[['cada','Hablar cada cuántos días','n',{ph:'7, 21 o 60'}],['cumple','Cumpleaños','date']],...(id?[]:[['ultimo','¿Cuándo hablaron por última vez?','date']]),['note','Cosas que quieres recordar','largo',{ph:'Gustos, pendientes, de qué platicaron'}],['datos','Tus propios datos','pares']],
    guardar:o=>{if(!o.n)return 'Escribe su nombre';poner('persona',{...v,...o},id||uid());const s=uno('sem-'+lunes(hoy()));if(!id&&s&&s.it.length<3&&!s.it.some(x=>x.ok)){J.no=1;quitar(s.id);D.m.delete(s.id);J.no=0}toast('Guardado')},borrar:id&&(()=>{quitar(id);toast('Borrado')})});
}
function fConv(id){
  const ps=todos('persona');if(!ps.length)return fPer();const v=id?uno(id):{date:hoy(),tipo:'ver',con:[],min:60};formulario({t:id?'Editar contacto':'¿Con quién conviviste?',v,campos:[['con','Personas','multi',{op:ps.map(p=>[p.id,p.n])}],[['tipo','¿Cómo?','sel',{op:[['ver','En persona'],['llamada','Llamada'],['mensaje','Mensajes']]}],['min','Minutos','n']],['date','¿Cuándo?','date'],['nota','¿De qué hablaron?','largo']],
    guardar:o=>{if(!o.con.length)return 'Elige al menos a una persona';if(!o.date)return 'Elige la fecha';poner('encuentro',{...v,...o},id||uid());toast('Anotado')},borrar:id&&(()=>{quitar(id);toast('Borrado')})});
}
Object.assign(G,{perN:()=>fPer(),perE:d=>fPer(d.k),conAlg:()=>fConv(),conE:d=>fConv(d.k)});
/* Avisos: resumen al inicio del mes y pagos repetidos */
avisos=(f=>t=>{
  const no=new Set(pendientes().filter(p=>['paso','social'].includes(p.tipo)&&p.d>0&&!p.ref.startsWith('cum')).map(p=>p.ref)),o=f(t).filter(a=>!no.has(a.k)),h=hoy(),pon=(k,s,n,tt,d,i,at)=>{const v=visto(k,s);if(t||!v)o.push({k,s,n,t:tt,d,i,at,v})};
  if(+h.slice(8)<=4){const ult=mas(moverM(h.slice(0,7),1)+'-01',-1),p=enRango(h,ult).filter(x=>x.amount&&x.tipo!=='cobro');if(p.length)pon('mes',h.slice(0,7),2,`Este mes vienen ${p.length} ${p.length===1?'pago':'pagos'}`,`En total ${peso(suma(p,x=>x.amount))}. Míralos en Mes`,'mes','data-a="ve" data-h="mes"')}
  for(const x of dobles())pon('doble-'+x.k,x.f,1,`¿Pagaste ${x.n} dos veces?`,'Toca para quitar el repetido','vuelta','data-a="ve" data-h="cambios"');return o.sort((a,b)=>a.n-b.n);
})(avisos);
V.avisos=(f=>()=>f().replace('<div class="card pad stack"><div><div class="b">Que suene',`<section><h2>¿Cuándo aparecen los pagos en tu Órbita?</h2><div class="ch3 cl">${PU.map(([n,l])=>`<button data-a="finO" data-n="${n}" class="${finO()===n?'on':''}" aria-pressed="${finO()===n}">${l}</button>`).join('')}</div><p class="xs" style="margin-top:8px">Además, los primeros días del mes te aviso aquí cuántos pagos vienen.</p></section><div class="card pad stack"><div><div class="b">Que suene`))(V.avisos);
G.finO=d=>{cambiarAj({finO:+d.n});pinta()};
