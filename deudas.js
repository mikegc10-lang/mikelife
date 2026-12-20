'use strict';
/* Dinero en claro: lo que tengo, lo que debo, lo que necesito y qué conviene hacer. */
const deudas=()=>todos('cuenta').filter(c=>c.tipo==='credito'&&+c.saldo>0);
const debo=()=>suma(deudas(),c=>c.saldo);
const tengoT=()=>suma(todos('cuenta').filter(c=>c.tipo!=='credito'&&c.saldo!==''&&c.saldo!==undefined),c=>c.saldo);
const CLD={tarjeta:'Tarjeta de crédito',prestamo:'Préstamo de banco o app',persona:'Le debo a una persona',tienda:'Tienda o departamental'};
const abonosDe=id=>todos('mov').filter(m=>m.paga===id).sort((a,b)=>b.date.localeCompare(a.date)||(b.hora||'').localeCompare(a.hora||''));

/* Las deudas viejas eran "pagos con fecha". Ahora son lo que debes, sin fecha obligatoria. */
function migraDeudas(){
  for(const p of todos('pend'))if(p.tipo==='deuda'&&!p.done){const id='deu-'+p.id,q=+p.quedan||0;
    if(!D.m.has(id)){const s=(+p.amount||0)*(q||1);poner('cuenta',{n:p.n,tipo:'credito',clase:'prestamo',saldo:s||'',inicial:s||'',pago:q?p.amount:'',diaPago:q&&p.date?aD(p.date).getDate():'',tasa:'',act:hoy(),pagado:mas(hoy(),-1),rev:1},id)}cambiar(p.id,{done:true,hecho:hoy(),pasada:1})}
}
/* Cosas que parecen deuda pero se anotaron de otra forma */
const ACR=/\b(nu|nubank|stori|klar|plata|didi|kueski|coppel|palacio|liverpool|elektra|suburbia|sears|mercado|rappicard|hey|bbva|santander|banorte|hsbc|banamex|citibanamex|amex|american express|deuda|prestamo|credito|debo)\b/;
const dudosas=()=>[...todos('cuenta').filter(c=>c.tipo!=='credito'&&!c.noDeuda&&ACR.test(nz(c.n))).map(c=>({id:c.id,n:c.n,v:c.saldo,de:'como cuenta donde tienes dinero'})),...todos('pend').filter(p=>!p.done&&!p.noDeuda&&p.tipo!=='abono'&&p.tipo!=='gasto'&&p.tipo!=='cobro'&&p.amount&&ACR.test(nz(p.n))).map(p=>({id:p.id,n:p.n,v:p.amount,de:'como pago'}))];

function fDeuda(id,pre={}){
  const v=id?{...uno(id)}:{clase:'tarjeta',int:'ns',atraso:'',...pre};v.clase=v.clase||'tarjeta';v.int=v.int||(v.tasa?'si':'ns');v.plan=v.plan??!!(v.pago||v.diaPago);
  formulario({t:id?'Editar deuda':'¿A quién le debes?',v,extra:id?'':'<p class="s">Con el nombre y cuánto debes basta. Lo demás es opcional y puedes cambiarlo cuando quieras.</p>',campos:[
    ['n','¿A quién o a qué?','txt',{ph:'Ej. Nu'}],['saldo','¿Cuánto debes hoy en total?','din',{ph:'0'}],['clase','¿Qué es?','sel',{op:Object.entries(CLD)}],
    ['int','¿Te cobra intereses?','sel',{op:[['ns','No sé'],['no','No'],['si','Sí, y sé la tasa']]}],['tasa','Tasa de interés anual (%)','n',{si:o=>o.int==='si',ph:'Ej. 80',nota:'Búscala en tu app o estado de cuenta como “tasa anual” o “CAT”'}],
    ['atraso','¿Cómo vas con ella?','sel',{op:[['','Al corriente o sin fecha'],['si','Estoy atrasado'],['nopago','Ahorita no estoy pagando']]}],
    ['plan','Tengo que pagar algo fijo cada mes','chk'],[['pago','Cuánto al mes','din',{si:o=>o.plan}],['diaPago','Qué día','n',{si:o=>o.plan,ph:'1 a 31'}]],['diaCorte','Día de corte','n',{si:o=>o.clase==='tarjeta'}]],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';if(o.saldo==='')return 'Escribe cuánto debes';if(/\d{12,}/.test(o.n.replace(/[\s-]/g,'')))return 'No guardes el número de la tarjeta';if(o.diaPago>31||o.diaCorte>31)return 'El día va de 1 a 31';
      if(o.int!=='si')o.tasa='';if(!o.plan)o.pago=o.diaPago='';poner('cuenta',{...v,...o,tipo:'credito',inicial:Math.max(+v.inicial||0,+o.saldo||0),act:hoy(),rev:0,pagado:v.pagado&&+v.diaPago===+o.diaPago?v.pagado:mas(hoy(),-1)},id||uid());toast('Guardado. En total debes '+peso(debo()))},
    borrar:id&&(()=>{quitar(id);if(location.hash.includes(id))location.hash='deudas'})});
}
function fAbono(id,pre={}){
  const c=uno(id),s=+c.saldo||0;formulario({t:'Abonar a '+esc(c.n),v:{date:hoy(),cuenta:defCta(),...pre},boton:'Registrar abono',extra:`<p class="s">Debes ${peso(s)}. Puedes abonar lo que quieras, las veces que quieras.</p>`,campos:[['amount','¿Cuánto abonaste?','din',{ph:'0'}],[['date','¿Cuándo?','date'],['cuenta','¿De dónde salió?','sel',{op:optC('credito')}]],['fotos','Captura del pago','fotos']],
    guardar:o=>{if(!o.amount)return 'Escribe cuánto';if(!o.date)return 'Elige la fecha';guardarMov({type:'gasto',amount:o.amount,cat:'pago-tarjeta',area:'dinero',note:'Abono a '+c.n,date:o.date,hora:o.date===hoy()?ahora():'',fijo:1,cuenta:o.cuenta,paga:id,fotos:o.fotos||[]});cambiar(id,{act:hoy(),...(c.diaPago&&(!+c.pago||o.amount>=+c.pago)?{pagado:diaPago(c),snooze:''}:{}),...(c.planP?{planP:''}:{}),...(c.atraso==='nopago'?{atraso:''}:{})});const q=s-o.amount;pre.luego?.();toast(q<=0?`Terminaste con ${c.n}`:`Bien. A ${c.n} le debes ${peso(q)}`)}});
}

/* ---------- Gastos necesarios ---------- */
const NEC=[['Renta','casa'],['Comida','comida'],['Súper','super'],['Luz','servicios'],['Agua','servicios'],['Gas','servicios'],['Internet','servicios'],['Celular','servicios'],['Transporte','transporte'],['Gasolina','gasolina'],['Salud','salud'],['Ayuda en casa','casa']];
const necP=()=>todos('pend').filter(p=>p.tipo==='gasto'&&!p.done);
function estima(sinFecha){const o={};for(const p of necP())if(!(sinFecha&&p.date))o[p.cat||'otros']=(o[p.cat||'otros']||0)+mensual(p);return o}
function fNec(id,pre={}){
  const v=id?uno(id):{repeat:'mensual',cat:'casa',date:'',...pre};
  const un=id&&necP().filter(x=>x.cat===v.cat).length===1,mv=id?historia({n:v.n,pend:id,...(un?{cats:[v.cat],prop:1}:{})}):[];
  formulario({t:id?esc(v.n):'Gasto necesario',v,det:id&&hojaDet(detalle({mv,plan:mensual(v),arriba:`<div class="gra"><b>${peso(+v.amount||0)}</b><span>${[REP[v.repeat],v.date&&'próximo: '+corta(v.date).toLowerCase(),peso(Math.round(mensual(v)*12))+' al año'].filter(Boolean).join(' · ')}</span></div>`,deQue:mv.length&&un&&nz(cat('gasto',v.cat).n)!==nz(v.n)?`Cuento todo lo de la categoría ${esc(cat('gasto',v.cat).n)}`:''}),v.amount),extra:id?'':'<p class="s">Un aproximado está bien. Luego lo ajustas.</p>',campos:[['n','¿Qué es?','txt',{ph:'Ej. Renta'}],[['amount','¿Cuánto?','din',{ph:'0'}],['repeat','¿Cada cuánto?','sel',{op:Object.entries(REP).filter(([k])=>k)}]],['cat','Categoría','sel',{op:cats('gasto').filter(c=>!['pago-tarjeta','ahorro','subs','deudas'].includes(c.k)).map(c=>[c.k,c.n])}],['date','Próxima fecha de pago','date',{nota:'Déjala vacía si no tiene fecha, como la comida. Con fecha te aviso antes'}]],
    guardar:o=>{if(!o.n)return 'Ponle un nombre';if(!o.amount)return 'Pon cuánto, aunque sea aproximado';poner('pend',{...v,...o,tipo:'gasto',area:cat('gasto',o.cat).ar||'dinero',dia:o.date?aD(o.date).getDate():0,done:false},id||uid());toast('Guardado')},borrar:id&&(()=>quitar(id))});
}
function resumen(){
  const b=base(),e=estima(),ks=Object.keys(b.prom),nec=suma(ks.filter(k=>clase(k)!=='gus'||e[k]),k=>b.prom[k])+b.fijos,gus=suma(ks.filter(k=>clase(k)==='gus'&&!e[k]),k=>b.prom[k]);
  return{b,e,nec,gus,ing:b.ing,libre:b.ing-nec-gus,debo:debo(),tengo:tengoT(),min:suma(deudas(),c=>c.pago)};
}
V.necesarios=()=>{
  const r=resumen(),ps=necP().sort((a,b)=>mensual(b)-mensual(a)),ya=new Set(ps.map(p=>nz(p.n))),fi=todos('pend').filter(p=>!p.done&&p.repeat&&p.amount&&!['gasto','cobro','ahorro','abono'].includes(p.tipo)),sin=Object.entries(r.b.prom).filter(([k,v])=>clase(k)==='nec'&&!r.e[k]&&v>1);
  const pri=atras('dinero','Dinero')+cab('Lo que necesito','Renta, comida y lo que no puedes dejar de pagar')+(r.nec?`<div class="dark"><div class="num">${peso(Math.round(r.nec))}</div><div class="s">al mes${r.ing?`. Es ${Math.round(r.nec/r.ing*100)}% de lo que ganas`:''}${horasT(r.nec)?`, o ${Math.round(r.nec/horaVale())} horas de trabajo`:''}</div></div>`:'');
  const uno_=`<section><h2>${ps.length?'Agregar otro':'Toca los que tengas'}</h2><div class="ch3 cl">${NEC.filter(([n])=>!ya.has(nz(n))).map(([n,c])=>`<button data-a="necN" data-n="${n}" data-c="${c}">${n}</button>`).join('')}<button data-a="necN" style="border-style:dashed">Otro</button></div></section>`
  +(ps.length?`<section><h2>Tus gastos necesarios</h2><div class="card">${ps.map(p=>{const un=ps.filter(x=>x.cat===p.cat).length===1,re=un?realCat(p.cat):0;return fila(TIC[p.tipo]||'dinero',p.n,`${REP[p.repeat]}${p.date?', '+corta(p.date).toLowerCase():''}${re>p.amount*VECES[p.repeat]/12*1.1?`. En realidad gastas ${peso(Math.round(re))} al mes`:''}`,peso(+p.amount),`data-a="nec" data-k="${p.id}"`)}).join('')}</div></section>`:'')
  +(sin.length?`<section><h2>También gastas en esto</h2><div class="card">${sin.map(([k,v])=>fila('dinero',cat('gasto',k).n,'Promedio de lo que has registrado',peso(Math.round(v)),`data-a="necN" data-n="${esc(cat('gasto',k).n)}" data-c="${esc(k)}" data-v="${red(v)}"`)).join('')}</div></section>`:'')
  +(fi.length?`<section><h2>Pagos fijos y suscripciones</h2><div class="card">${fi.map(p=>fila(TIC[p.tipo]||'dinero',p.n,REP[p.repeat],peso(+p.amount),`data-a="abrir" data-r="${p.id}"`)).join('')}</div></section>`:'');
  const nc=[...new Set([...ps.map(p=>p.cat),...cats('gasto').filter(c=>clase(c.k)==='nec').map(c=>c.k)])],mv=historia({cats:nc,prop:1});
  return pri+tabsD('Mis gastos','Historial')+`<div class="des"><div class="pag">${uno_}</div><div class="pag"><div class="card pad stack">${detalle({mv,plan:suma(ps,mensual)})}</div></div></div>`;
};
H.necesarios=()=>desliza($('#v'));
function realCat(k){const h=hoy(),mv=todos('mov').filter(m=>m.type==='gasto'&&m.date>mas(h,-90)&&m.date<=h),n=mv.length?dif(mv.reduce((a,m)=>m.date<a?m.date:a,h),h)+1:0;return n<14?0:suma(mv.filter(m=>m.cat===k),m=>m.amount)*30.4/n}

/* ---------- Plan para pagar ---------- */
function ordenD(met){
  const d=deudas(),con=d.some(c=>+c.tasa);return d.sort((a,b)=>met==='rapido'||!con?(+a.saldo)-(+b.saldo):(+b.tasa||0)-(+a.tasa||0)||(+a.saldo)-(+b.saldo));
}
function simula(M,met,extra=0,ex={}){ // abono total al mes: primero los fijos, lo demás a la primera de la lista
  const d=ordenD(met).map(c=>({id:c.id,n:c.n,s:Math.max(0,+c.saldo-(ex[c.id]||0)),r:(+c.tasa||0)/1200,p:+c.pago||0,fin:0})).filter(x=>x.s>.5);let m=0,it=0;if(!d.length)return{m:0,it:0,d};if(!(M+extra>0))return{m:Infinity,it:0,d};
  while(d.some(x=>x.s>.5)&&m<600){m++;let q=M+extra;for(const x of d)if(x.s>.5){const i=x.s*x.r;x.s+=i;it+=i}
    for(const x of d)if(x.s>.5&&x.p){const a=Math.min(x.s,x.p,q);x.s-=a;q-=a}for(const x of d)if(x.s>.5&&q>0){const a=Math.min(x.s,q);x.s-=a;q-=a}for(const x of d)if(x.s<=.5&&!x.fin)x.fin=m}
  return{m:d.some(x=>x.s>.5)?Infinity:m,it,d};
}
const sugerido=r=>Math.max(0,Math.floor(r.libre*.8/50)*50);
const abonoM=r=>aj().abono!==undefined&&aj().abono!==''?+aj().abono:Math.max(r.min,sugerido(r));
const porPago=v=>catorcena()?{v:v*12/26,t:'cada catorcena'}:{v,t:'al mes'};
const finT=m=>m===Infinity?'así no terminas':m<=1?'en un mes o menos':`en ${m} meses, ${enMes(m).toLowerCase()}`;
V.plan=()=>{
  const r=resumen(),d=deudas(),M=abonoM(r),met=aj().metodo||'menos',con=d.some(c=>+c.tasa),mx=Math.max(2000,red(Math.max(r.libre*1.3,M*1.3,r.debo/4),500));
  if(!d.length)return atras('deudas','Lo que debo')+cab('Plan para pagar','')+vacio('No tienes deudas anotadas.',bot('deuda','mas','Agregar deuda'));
  return atras('deudas','Lo que debo')+cab('Plan para pagar',`Debes ${peso(r.debo)} en total`)+`<div class="dark"><div class="s">Si abonas</div><div class="num" id="pa"></div><div class="s" id="pt"></div></div><div><label class="b" for="pm">Mueve cuánto puedes abonar</label><input class="t" id="pm" type="range" min="0" max="${mx}" step="50" value="${Math.min(mx,M)}"><p class="xs" id="pn"></p></div>`
  +(d.length>1?`<div class="seg">${[['menos',con?'Pagar menos intereses':'La que más urge'],['rapido','Quitarme una rápido']].map(([k,l])=>`<button class="${met===k?'on':''}" data-a="metodo" data-k="${k}" aria-pressed="${met===k}">${l}</button>`).join('')}</div><p class="xs">${met==='rapido'?'Primero la más chica. Liberas una pronto y eso motiva.':con?'Primero la que cobra más interés. Es la que más dinero te ahorra.':'Como no sé las tasas, empiezo por la más chica. Si las agregas, calculo cuál te cuesta más.'}</p>`:'')
  +`<section><h2>En este orden</h2><div class="stack" id="po"></div></section><button class="btn p" data-a="planSi">Recordármelo cada ${catorcena()?'catorcena':'mes'}</button><p class="xs">No te compromete a nada: puedes abonar más, menos o saltártelo. ${d.some(c=>!+c.tasa&&c.int!=='no')?'Faltan tasas de interés, así que el tiempo real puede ser mayor. ':''}Son cuentas con lo que anotaste, no asesoría financiera.</p>`;
};
function planPinta(M){
  const r=resumen(),met=aj().metodo||'menos',s=simula(M,met),p=porPago(M);$('#pa').textContent=peso(Math.round(p.v));$('#pt').innerHTML=`${p.t}, terminas <b>${finT(s.m)}</b>${s.it>1&&s.m!==Infinity?`. Pagarías ${peso(Math.round(s.it))} de intereses`:''}`;
  $('#pn').textContent=!r.ing?'Dime cuánto ganas para saber si te alcanza.':M>r.libre?`Cuidado: después de lo necesario te quedan ${peso(Math.max(0,Math.round(r.libre)))} al mes.`:`Te quedarían ${peso(Math.round(r.libre-M))} al mes para imprevistos.`;
  $('#po').innerHTML=s.d.map((x,i)=>`<a class="card pad top" style="color:inherit" href="#deuda/${x.id}"><span style="display:flex;gap:12px;align-items:center"><span class="nro">${i+1}</span><span><span class="b">${esc(x.n)}</span><br><span class="xs">${i===0?'Aquí va todo lo que puedas':'Después, con lo que liberes'}</span></span></span><span class="xs b" style="text-align:right">${x.fin?enMes(x.fin):'Sin fin'}</span></a>`).join('');
}
H.plan=()=>{const e=$('#pm');if(!e)return;planPinta(+e.value);e.oninput=()=>planPinta(+e.value);e.onchange=()=>cambiarAj({abono:+e.value})};

/* ---------- Ideas: qué conviene hacer, con tus números ---------- */
function consejos(){
  const r=resumen(),d=deudas(),o=[],h=hoy(),M=abonoM(r),met=aj().metodo||'menos',pon=(k,t,p,l,at)=>o.push({k,t,p,l,at}),obj=ordenD(met)[0],pp=v=>{const x=porPago(v);return `${peso(Math.round(x.v))} ${x.t}`};
  const du=dudosas()[0];if(du)pon('duda',`¿${du.n} es una deuda?`,`La anotaste ${du.de}, así que no se suma a lo que debes.`,'Revisar','data-a="ve" data-h="deudas"');
  if(!r.ing)pon('ing','Dime cuánto ganas','Sin eso no puedo saber cuánto te sobra ni cuánto puedes abonar.','Anotarlo','data-a="catorcena"');
  if(!necP().length)pon('nec','Anota renta, comida y servicios','Primero se cubre eso. Lo que sobre es lo que de verdad puedes usar para deudas.','Anotarlos','data-a="ve" data-h="necesarios"');
  const at=d.find(c=>c.atraso);if(at)pon('habla-'+at.id,`Habla con ${at.n} antes de que crezca`,at.clase==='persona'?'Dile cuánto puedes darle y cuándo. Un acuerdo claro, aunque sea chico, cuida la relación.':'Pide una reestructura: menos pago al mes o menos tasa. Que te lo den por escrito y paga directo a la institución, no al despacho. Cuidado con la quita o descuento: baja la deuda, pero deja una marca en tu Buró de Crédito.','Ver la deuda',`data-a="ve" data-h="deuda/${at.id}"`);
  const ok=r.ing>0&&necP().length+Object.keys(r.b.prom).length>0;
  if(d.length&&ok){
    if(r.libre<=0){pon('falta','Primero hay que cerrar el hueco',`Cada mes te faltan ${peso(Math.round(-r.libre))} aun sin pagar deudas. Antes de abonar más, baja gastos o suma un ingreso. No cubras el hueco con otro crédito.`,'Ver en qué bajar','data-a="ve" data-h="gastos"')}
    else{const s=simula(M,met);pon('abona',`Abona ${pp(M)} a ${obj.n}`,`Después de lo necesario te sobran ${peso(Math.round(r.libre))} al mes. Con ese ritmo terminas ${d.length>1?'todas ':''}${finT(s.m)} y te queda algo para imprevistos.`,'Ver el plan','data-a="ve" data-h="plan"')}
  }
  const col=Math.max(r.nec,1000);if(d.length&&ok&&r.tengo>col*1.15){const x=Math.min(+obj.saldo,Math.floor((r.tengo-col)/50)*50);if(x>=100)pon('parado',`Podrías abonar ${peso(x)} hoy a ${obj.n}`,`Tienes ${peso(Math.round(r.tengo))}. Aun así te quedas con un mes de gastos necesarios guardado.`,'Abonar',`data-a="abonar" data-k="${obj.id}" data-v="${x}"`)}
  for(const c of d){const i=interes(c);if(c.pago&&i>=+c.pago)pon('nunca-'+c.id,`A ${c.n} le pagas menos que el interés`,`Genera ${peso(Math.round(i))} al mes y pagas ${peso(+c.pago)}. Así la deuda crece. Necesitas abonar más de ${peso(Math.ceil(i))}.`,'Ver el plan','data-a="ve" data-h="plan"')}
  const uso=d.map(c=>({c,v:suma(todos('mov').filter(m=>m.type==='gasto'&&m.cuenta===c.id&&m.date>mas(h,-30)),m=>m.amount)})).sort((a,b)=>b.v-a.v)[0];if(uso?.v>0)pon('uso',`Deja descansar ${uso.c.n}`,`En 30 días compraste ${peso(Math.round(uso.v))} con ella. Mientras la debas, paga con débito para que lo que abonas sí se note.`,'Ver la deuda',`data-a="ve" data-h="deuda/${uso.c.id}"`);
  const md=h.slice(5);if(d.length&&(md>='12-01'||md<='01-10'))pon('agui','¿Te llegó aguinaldo?',`Antes de gastarlo, separa una parte para ${obj.n}. Un solo abono grande adelanta meses.`,'Registrarlo','data-a="ingreso"');
  if(d.length&&M>0&&ok){
    const s0=simula(M,met).m,gana=x=>{const s=simula(M,met,x).m;return s0===Infinity?0:s0-s};
    const sb=subsA().filter(p=>mensual(p)&&(p.usos===undefined||p.usos===''||p.usos<4)).sort((a,b)=>mensual(b)-mensual(a))[0];if(sb){const g=gana(mensual(sb));pon('sub',`¿Sigues usando ${sb.n}?`,`Son ${peso(Math.round(mensual(sb)*12))} al año.${g>0?` Si ese dinero va a tus deudas, terminas ${g} ${g===1?'mes':'meses'} antes.`:''}`,'Revisar','data-a="ve" data-h="suscripciones"')}
    if(r.gus>200){const x=r.gus*.25,g=gana(x);pon('gus',`Baja ${peso(Math.round(x))} en gustos`,`Es una cuarta parte de lo que gastas en salidas, ropa y similares.${g>0?` Terminas tus deudas ${g} ${g===1?'mes':'meses'} antes.`:' No los elimina, solo los ordena.'}`,'Ponerles límite','data-a="ve" data-h="presupuesto"')}
  }
  const st=d.find(c=>!+c.tasa&&c.int!=='no'&&c.clase!=='persona');if(st)pon('tasa',`Busca la tasa de ${st.n}`,'Viene en la app o en el estado de cuenta. Con ella sé cuál deuda te cuesta más y cuál pagar primero.','Agregarla',`data-a="deudaE" data-k="${st.id}"`);
  const vi=d.find(c=>c.clase!=='persona'&&c.int!=='no'&&c.act&&dif(c.act,h)>=30);if(vi)pon('act-'+vi.id,`Actualiza cuánto debes a ${vi.n}`,`No lo revisas desde el ${fecha(vi.act,{day:'numeric',month:'long'}).toLowerCase()}. Con intereses pudo haber subido.`,'Actualizar',`data-a="deudaE" data-k="${vi.id}"`);
  if(!d.length&&ok&&r.libre>0&&r.tengo<r.nec*3)pon('fondo','Arma un fondo para imprevistos',`Te sobran ${peso(Math.round(r.libre))} al mes. Junta primero un mes de gastos necesarios (${peso(Math.round(r.nec))}) y luego tres.`,'Hacer un plan','data-a="ve" data-h="ahorro"');
  if(!d.length&&!debo()&&!aj().sinDeuda)pon('sind','¿Debes algo?','Tarjetas, préstamos, tiendas o a un amigo. Anótalo aunque no estés pagando.','Anotar deuda','data-a="deuda"');
  return o;
}
const tarjI=(c,i)=>`<div class="idea ${i===0?'uno':''}"><div class="b" style="font-size:${i===0?22:18}px;line-height:1.15">${esc(c.t)}</div><p>${esc(c.p)}</p><button ${c.at}>${c.l}</button></div>`;
V.ideas=()=>{const c=consejos();return atras('dinero','Dinero')+cab('Qué te conviene hacer',c.length?'En orden de importancia':'Vas bien')+(c.length?`<div class="stack">${c.map(tarjI).join('')}</div>`:vacio('No tengo nada que sugerirte por ahora.'))+'<p class="xs">Salen de lo que has anotado y se actualizan solas. No son asesoría financiera. CONDUSEF orienta gratis: 55 5340 0999.</p>'};

/* ---------- Pantallas de deuda ---------- */
const cardD=c=>{const i=interes(c),in_=Math.max(+c.inicial||0,+c.saldo),pg=in_-c.saldo;return `<div class="dark"><a href="#deuda/${c.id}" style="color:inherit;display:flex;flex-direction:column;gap:8px"><span class="top"><span class="b" style="font-size:18px">${esc(c.n)}</span>${c.atraso?`<span class="pill r">${c.atraso==='si'?'Atrasada':'Sin pagar ahorita'}</span>`:c.diaPago?`<span class="pill">Paga ${corta(diaPago(c)).toLowerCase()}</span>`:''}</span><span class="num" style="font-size:36px">${peso(+c.saldo)}</span>${pg>0?barra(pg,in_)+`<span class="s">Ya pagaste ${peso(pg)} de ${peso(in_)}</span>`:''}<span class="s">${i?`Crece ${peso(Math.round(i))} al mes por intereses`:c.int==='no'?'Sin intereses':esc(CLD[c.clase]||'Tarjeta de crédito')}</span></a>${c.rev?`<button class="pill w" data-a="deudaE" data-k="${c.id}" style="white-space:normal;line-height:1.3;padding:9px 10px;text-align:left">Revisa que este sea el total que debes</button>`:''}${c.planP?`<button class="pill w" data-a="planP" data-k="${c.id}" style="padding:9px 10px;text-align:left">${+c.planP.m?`Plan: pagar ${peso(+c.planP.m)} el ${fecha(c.planP.f,{day:'numeric',month:'long'}).toLowerCase()}`:'Plan: este mes no la pago'}</button>`:''}<div class="two tres"><button class="btn" data-a="abonar" data-k="${c.id}">Ya aboné</button><button class="btn" data-a="planP" data-k="${c.id}">Planear</button><button class="btn" data-a="deudaE" data-k="${c.id}">Editar</button></div></div>`};
V.deudas=()=>{
  const d=deudas().sort((a,b)=>b.saldo-a.saldo),du=dudosas(),li=todos('cuenta').filter(c=>c.tipo==='credito'&&!(+c.saldo>0));
  return atras('dinero','Dinero')+cab('Lo que debo',d.length?`${d.length} ${d.length===1?'deuda':'deudas'}`:'Nada anotado')+(d.length?`<div class="num" style="color:var(--red)">${peso(debo())}</div><div class="two"><a class="btn p" href="#plan">Cómo pagarlo</a><button class="btn" data-a="cayo">Me cae dinero</button></div>`:'')
  +du.map(x=>`<div class="warn"><div class="b" style="font-size:18px">¿${esc(x.n)} es una deuda?</div><div style="font-size:14px">La anotaste ${x.de}${x.v?`, con ${peso(+x.v)}`:''}. Por eso no se suma.</div><div class="two" style="margin-top:10px"><button class="btn p" data-a="esDeuda" data-k="${x.id}">Sí, la debo</button><button class="btn" data-a="noDeuda" data-k="${x.id}">No</button></div></div>`).join('')
  +d.map(cardD).join('')+(d.length?'':vacio('Anota tarjetas, préstamos, tiendas o lo que le debas a alguien. No necesitas fecha ni plan de pagos.'))+bot('deuda','mas','Agregar deuda')+(li.length?`<section><h2>Sin deuda</h2><div class="card">${li.map(c=>fila('dinero',c.n,c.saldo===''||c.saldo===undefined?'Falta poner cuánto debes':'En ceros','',`data-a="deudaE" data-k="${c.id}"`)).join('')}</div></section>`:'');
};
V.deuda=id=>{
  const c=uno(id);if(!c||c.tipo!=='credito')return atras('deudas','Lo que debo')+vacio('Esa deuda ya no existe.');
  const a=abonosDe(id),s=+c.saldo||0,i=interes(c),in_=Math.max(+c.inicial||0,s),r=resumen(),q=[100,200,500,1000].filter(x=>x<s),M=abonoM(r);
  return atras('deudas','Lo que debo')+cab(c.n,esc(CLD[c.clase]||'Tarjeta de crédito'),`<button class="btn" data-a="deudaE" data-k="${id}">Editar</button>`)+`<div class="dark"><div class="s">${s>0?'Debes':'Ya no debes nada'}</div><div class="num">${peso(s)}</div>${in_>s?barra(in_-s,in_)+`<div class="s">Has bajado ${peso(in_-s)} de ${peso(in_)}</div>`:''}${i?`<div class="s">Cada mes crece ${peso(Math.round(i))}${horasT(i)?`, que son ${horasT(i)} h de tu trabajo`:''}</div>`:''}</div>`
  +(s>0?`<section><h2>¿Cuánto abonaste?</h2><div class="ch3 cl">${q.map(x=>`<button data-a="abonar" data-k="${id}" data-v="${x}">${peso(x)}</button>`).join('')}<button data-a="abonar" data-k="${id}" data-v="${s}">Todo</button><button data-a="abonar" data-k="${id}" style="border-style:dashed">Otra cantidad</button></div></section>${M>0?`<a class="warn" href="#plan"><div class="b">${c.id===ordenD(aj().metodo||'menos')[0]?.id?'Es la primera que conviene pagar':'Otra va primero en tu plan'}</div><div style="font-size:14px">Ver el plan completo</div></a>`:''}`:'')
  +`<section><h2>Abonos</h2>${a.length?`<div class="card">${a.map(filaM).join('')}</div><p class="xs" style="margin-top:8px">En total: ${peso(suma(a,m=>m.amount))} en ${a.length} ${a.length===1?'abono':'abonos'}</p>`:'<p class="s">Todavía no registras abonos. Cualquier cantidad cuenta.</p>'}</section>`;
};
V.tarjetas=()=>{const cs=todos('cuenta').filter(c=>c.tipo!=='credito');return atras('dinero','Dinero')+cab('Lo que tengo',cs.length?'Débito, efectivo y ahorro':'Anota tus cuentas, sin números')+(cs.length?`<div class="num">${peso(tengoT())}</div><div class="card">${cs.map(c=>fila('dinero',c.n,(c.tipo==='efectivo'?'Efectivo':'Débito')+(aj().cta===c.id?', la que más usas':''),c.saldo===''||c.saldo===undefined?'Falta':peso(+c.saldo),`data-a="cuenta" data-k="${c.id}"`)).join('')}</div>`:'')+`<div class="two">${bot('cuenta','mas','Débito','data-t="debito"')}${bot('cuenta','mas','Efectivo','data-t="efectivo"')}</div><p class="xs">Aquí solo va dinero que es tuyo. Las tarjetas de crédito van en <a href="#deudas">Lo que debo</a>.</p>`};

/* ---------- Dinero: todo en una pantalla ---------- */
V.dinero=()=>{
  const r=resumen(),co=consejos(),av=avisos().length,c=catorcena(),T=(h,k,n,v,d,a='')=>`<${a?'button':'a'} class="q ${k}" ${a||`href="#${h}"`}><span class="b">${n}</span><span><b>${v}</b><i>${d}</i></span></${a?'button':'a'}>`,g=Math.max(r.ing,r.nec+r.gus,1);
  const cs=todos('cuenta').some(x=>x.tipo!=='credito'&&x.saldo!==''&&x.saldo!==undefined),nd=deudas().length;
  return `<div class="top"><h1>Mi dinero</h1><div style="display:flex;gap:8px"><a class="ib cam" href="#avisos" aria-label="Avisos" style="margin:0">${ic('campana')}${av?`<em>${av}</em>`:''}</a>${bHer}</div></div>
  <div class="qs">${T('tarjetas','a1','Tengo',cs?peso(Math.round(r.tengo)):'Anótalo','en cuentas y efectivo')}${T('deudas','a2','Debo',nd?peso(Math.round(r.debo)):dudosas().length?'Revisa':'$0',nd?`en ${nd} ${nd===1?'deuda':'deudas'}`:'tarjetas, préstamos, amigos')}${T('necesarios','a3','Necesito',r.nec?peso(Math.round(r.nec)):'Anótalo',r.nec?'al mes para vivir':'renta, comida, servicios')}${T('','a4','Gano',r.ing?peso(Math.round(r.ing)):'Anótalo',r.ing?'al mes':'tu sueldo','data-a="catorcena"')}</div>`
  +(r.ing&&r.nec?`<div class="card pad stack"><div style="font-size:19px;font-weight:600;line-height:1.25">${r.libre>=0?`Cada mes te sobran <span style="color:#1E7A57">${peso(Math.round(r.libre))}</span>${nd?' para deudas y ahorro':''}`:`Cada mes te faltan <span class="rojo">${peso(Math.round(-r.libre))}</span>`}</div><div class="split">${[[r.nec,'#5B2FA6'],[r.gus,'#FF9A6B'],[Math.max(0,r.libre),'#8FE0B8']].map(([v,k])=>v>0?`<i style="flex:${v/g} 1 0;background:${k}"></i>`:'').join('')}</div><div class="xs ley">${[['Necesario',r.nec,'#5B2FA6'],['Gustos',r.gus,'#FF9A6B'],['Te queda',Math.max(0,r.libre),'#8FE0B8']].map(([n,v,k])=>`<span><i class="dot" style="background:${k}"></i> ${n} ${peso(Math.round(v))}</span>`).join('')}</div></div>`:'')
  +(co.length?`<section><h2>Qué te conviene hacer</h2><div class="stack">${co.slice(0,2).map(tarjI).join('')}</div>${co.length>2?`<a class="btn" href="#ideas" style="width:100%;margin-top:10px">Ver ${co.length-2} ${co.length===3?'idea más':'ideas más'}</a>`:''}</section>`:'')
  +`<section><h2>Anotar</h2><div class="two" style="gap:8px">${[['gasto','Gasté'],['ingreso','Me pagaron'],['abonarA','Aboné']].map(([a,l])=>`<button class="btn" style="padding:0 6px" data-a="${a}">${l}</button>`).join('')}</div></section>`;
};
Object.assign(G,{
  deuda:()=>fDeuda(),deudaE:d=>fDeuda(d.k),abonar:d=>fAbono(d.k,d.v?{amount:+d.v}:{}),nec:d=>fNec(d.k),necN:d=>fNec(null,{n:d.n||'',cat:d.c||'casa',amount:d.v||''}),
  abonarA:()=>{const d=deudas();if(!d.length)return fDeuda();if(d.length===1)return fAbono(d[0].id);hoja(`<span class="tt">¿A cuál abonaste?</span><div class="stack">${ordenD(aj().metodo||'menos').map(c=>`<button class="btn" data-a="abonar" data-k="${c.id}">${esc(c.n)}, ${peso(+c.saldo)}</button>`).join('')}</div>`)},
  esDeuda:d=>{const x=uno(d.k),t=D.m.get(d.k).tipo,v=Math.abs(+(t==='cuenta'?x.saldo:x.amount)||0),n=x.n.replace(/^(pagar|pago|deuda|debo)\s+(de |a |la |el )*/i,'')||x.n;if(t==='cuenta'){cambiar(d.k,{tipo:'credito',clase:'tarjeta',saldo:v,inicial:v,act:hoy(),pagado:mas(hoy(),-1)});if(aj().cta===d.k)cambiarAj({cta:''});fDeuda(d.k)}else{const id=poner('cuenta',{n:cap(n),tipo:'credito',clase:'tarjeta',saldo:v,inicial:v,act:hoy(),pagado:mas(hoy(),-1)});cambiar(d.k,{done:true,hecho:hoy(),pasada:1});fDeuda(id)}pinta()},
  noDeuda:d=>{cambiar(d.k,{noDeuda:1});pinta()},metodo:d=>{cambiarAj({metodo:d.k});pinta()},
  planSi:()=>{const M=+$('#pm').value,c=catorcena();if(!M)return toast('Mueve la barra primero');cambiarAj({abono:M});const f=c?c.f:mas(hoy(),30),li=M-suma(deudas(),x=>x.pago);if(li<50){toast('Ese monto ya lo cubren tus pagos fijos');return pinta()}poner('pend',{n:'Abonar a mis deudas',tipo:'abono',area:'dinero',date:f,repeat:c?'catorcenal':'mensual',amount:Math.round(porPago(li).v),dia:aD(f).getDate(),done:false,fotos:[]},'abono-plan');toast(`Te lo recuerdo el ${fecha(f,{weekday:'long',day:'numeric'}).toLowerCase()}`)}
});
/* Un abono del plan se registra en la deuda que toca */
hecho=(f=>ref=>{const p=!ref.includes(':')&&uno(ref);if(p?.tipo==='abono'){const o=ordenD(aj().metodo||'menos')[0];if(!o){quitar(ref);toast('Ya no tienes deudas');return pinta()}return fAbono(o.id,{amount:Math.min(p.amount,o.saldo),luego:()=>cambiar(ref,{date:sigue(p.date,p.repeat,p.dia),snooze:''})})}return f(ref)})(hecho);

