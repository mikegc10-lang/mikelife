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
function carga(m){ // rendimiento contra la carga anterior. Sin litros, los calculo con el precio por litro
  if(m.cat!=='gasolina'&&!+m.litros)return null;const li=+m.litros||(+m.precioL?m.amount/m.precioL:0),o={li,est:!+m.litros&&li>0};if(li)o.pl=m.amount/li;
  const a=+m.km?todos('mov').filter(x=>x.id!==m.id&&(x.cat==='gasolina'||+x.litros)&&+x.km&&+x.km<+m.km).sort((x,y)=>y.km-x.km)[0]:null;
  if(a){o.d=m.km-a.km;if(m.lleno!==false){o.ckm=m.amount/o.d;if(li)o.kml=o.d/li}}return li||o.d?o:null;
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
  if(m=saca(/(\d[\d.,]*) ?(?:l|lts?|litros?)\b/))o.litros=n(m[1]);if(saca(/\b(tanque lleno|lleno el tanque|llene el tanque|llene tanque|tanque)\b/))o.lleno=true;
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
    o.cat=o.paga?'pago-tarjeta':o.litros||o.lleno?'gasolina':ant?ant.cat:(cats('gasto').find(c=>/^c/.test(c.k)&&nz(c.n)&&todo.includes(nz(c.n)))||{}).k||(DIC.find(([,r])=>r.test(todo))||['otros'])[0]}
  if(o.modo==='ingreso')o.cat=/comision/.test(todo)?'comisiones':/sueldo|nomina|catorcena|quincena/.test(todo)?'sueldo':/regal/.test(todo)?'regalo':o.proy?'freelance':'otros_in';
  return o;
}
const tMov=o=>({type:o.modo,amount:o.monto,cat:o.cat,area:cat(o.modo,o.cat).ar||(o.proy?'proyectos':'dinero'),note:o.n?cap(o.n):'',date:o.fecha&&o.fecha<=hoy()?o.fecha:hoy(),hora:!o.fecha||o.fecha===hoy()?ahora():'',cuenta:o.cuenta||'',paga:o.paga||'',litros:o.litros||'',...(o.lleno||o.litros||o.cat==='gasolina'?{lleno:true,precioL:o.litros?'':aj().precioL||''}:{}),km:o.km||'',fotos:tFot});
const CP={n:'#FF9A6B',l:'#C9B3FF',a:'#F7D774',v:'#8FE0B8'};
function datosMov(m,nuevo){ // lo que ese gasto te dice
  const o=[],g=carga(m);
  if(g){if(g.pl)o.push(`$${g.pl.toFixed(2)} por litro`);if(g.kml)o.push(`${g.est?'cerca de ':''}${g.kml.toFixed(1)} km por litro`);if(g.ckm)o.push(`$${g.ckm.toFixed(2)} por km`)}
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
const horasP=id=>suma(todos('tiempo').filter(t=>t.proy===id),t=>t.h);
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

