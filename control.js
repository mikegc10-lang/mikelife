'use strict';
/* Control: gastos, suscripciones, presupuesto, comparador, avisos y ahorro. */
const VECES={semanal:52,catorcenal:26,mensual:12,bimestral:6,semestral:2,anual:1};
const mensual=p=>(+p.amount||0)*(VECES[p.repeat]||0)/12;
const red=(v,n=10)=>Math.round(v/n)*n;
const subsA=()=>todos('pend').filter(p=>p.tipo==='sub'&&!p.done);
const CLASE0={comida:'nec',super:'nec',gasolina:'nec',taller:'nec',transporte:'nec',casa:'nec',servicios:'nec',salud:'nec',ropa:'gus',ocio:'gus',subs:'fij',deudas:'fij',otros:'gus'};
const clase=k=>cat('gasto',k).clase||CLASE0[k]||'gus';
const CLN={fij:'Fijo',nec:'Necesario',gus:'Gusto'},CLC={fij:'#25123F',nec:'#5B2FA6',gus:'#FF9A6B'};
const gastosEn=(a,b)=>todos('mov').filter(m=>m.type==='gasto'&&!['pago-tarjeta','ahorro'].includes(m.cat)&&m.date>=a&&m.date<b);
const tipoDe=m=>m.fijo?'fij':clase(m.cat);

/* ---------- Periodos y promedios ---------- */
function perio(n=0){
  const c=catorcena(),h=hoy();
  if(c){const a=mas(c.i,n*14);return{a,b:mas(a,14),n:n?`${fecha(a,{day:'numeric',month:'short'})} al ${fecha(mas(a,13),{day:'numeric',month:'short'})}`:'Esta catorcena',cat:1,f:12/26}}
  const m=moverM(h.slice(0,7),n);return{a:m+'-01',b:moverM(m,1)+'-01',n:n?fecha(m+'-01',{month:'long',year:'numeric'}):'Este mes',cat:0,f:1};
}
function base(){ // tu mes típico, con lo registrado en los últimos 90 días
  const h=hoy(),mv=todos('mov').filter(m=>m.date>mas(h,-90)&&m.date<=h),g=mv.filter(m=>m.type==='gasto'&&!m.fijo&&!['subs','deudas','pago-tarjeta','ahorro'].includes(m.cat));
  const ini=mv.reduce((a,m)=>m.date<a?m.date:a,h),dias=dif(ini,h)+1,k=30.4/Math.max(dias,14),prom={};for(const m of g)prom[m.cat]=(prom[m.cat]||0)+m.amount*k;
  const a=aj(),ing=a.sueldo?a.sueldo*26/12:suma(mv.filter(m=>m.type==='ingreso'),m=>m.amount)*k,fijos=suma(todos('pend').filter(p=>!p.done&&p.tipo!=='cobro'&&p.tipo!=='ahorro'),mensual);
  const tar=suma(todos('cuenta').filter(c=>c.tipo==='credito'&&c.saldo>0),c=>Math.max(0,(+c.pago||0)-suma(g.filter(m=>m.cuenta===c.id),m=>m.amount)*k));
  const vari=suma(Object.values(prom),x=>x);return{dias,prom,ing,fijos,tar,vari,libre:ing-fijos-tar-vari,ok:ing>0&&dias>=7&&g.length>=3};
}

/* ---------- 1. Organización de gastos ---------- */
let gQ='';
V.gastos=()=>{
  const p=perio(gf),q=perio(gf-1),g=gastosEn(p.a,p.b),an=gastosEn(q.a,q.b),tot=suma(g,m=>m.amount),cor=gf===0?dif(p.a,hoy())+1:999,ant=an.filter(m=>dif(q.a,m.date)<cor),tA=suma(ant,m=>m.amount),por={},pA={},cl={fij:0,nec:0,gus:0};
  for(const m of g){por[m.cat]=(por[m.cat]||0)+m.amount;cl[tipoDe(m)]+=m.amount}for(const m of ant)pA[m.cat]=(pA[m.cat]||0)+m.amount;
  const o=Object.entries(por).sort((x,y)=>y[1]-x[1]),so=todos('mov').filter(m=>m.type==='gasto'&&m.cat==='otros'&&!m.visto).sort((x,y)=>y.date.localeCompare(x.date)),s0=so[0],df=tot-tA;
  return atras('dinero','Dinero')+cab('Gastos',p.n,flechas('gastosM'))
  +`<div class="dark"><div class="num">${peso(tot)}</div>${tA?`<div class="s">${df>0?peso(Math.round(df))+' más':peso(Math.round(-df))+' menos'} que ${gf===0?'a estas alturas del periodo anterior':'el periodo anterior'}</div>`:''}${tot?`<div class="split">${['fij','nec','gus'].map(k=>cl[k]?`<i style="flex:${cl[k]} 1 0;background:${{fij:'#8FE0B8',nec:'#C9B3FF',gus:'#FF9A6B'}[k]}"></i>`:'').join('')}</div><div class="tri">${[['fij','#8FE0B8'],['nec','#C9B3FF'],['gus','#FF9A6B']].map(([k,c])=>`<div><b>${peso(Math.round(cl[k]))}</b><span><i class="dot" style="background:${c}"></i> ${CLN[k]}</span></div>`).join('')}</div>`:''}</div>`
  +(s0?`<div class="warn"><div class="top"><span class="b">Ponlo en su lugar</span><span style="font-size:14px">${so.length} sin categoría</span></div><div class="num" style="font-size:26px;margin:6px 0 2px">${esc(s0.note||'Sin nota')}, ${peso(s0.amount)}</div><div style="font-size:14px">${corta(s0.date)}</div><div class="ch3">${cats('gasto').filter(c=>!['otros','pago-tarjeta','ahorro'].includes(c.k)).map(c=>`<button data-a="ordena" data-k="${s0.id}" data-c="${esc(c.k)}">${esc(c.n)}</button>`).join('')}<button data-a="ordena" data-k="${s0.id}" data-c="otros">Dejar en Otros</button></div></div>`:'')
  +(o.length?`<section><h2>Por categoría</h2><div class="card">${o.map(([k,v])=>{const d=v-(pA[k]||0);return `<button class="row" data-a="cat" data-t="gasto" data-k="${esc(k)}"><div><div class="top"><span class="b">${esc(cat('gasto',k).n)}</span><span class="b">${peso(Math.round(v))}</span></div><div class="pb" style="margin:6px 0 5px"><i style="width:${Math.max(2,v/o[0][1]*100)}%;background:${CLC[clase(k)]}"></i></div><div class="xs">${CLN[clase(k)]} · ${Math.round(v/tot*100)}% del total${tA?` · ${Math.abs(d)<1?'igual que antes':peso(Math.round(Math.abs(d)))+(d>0?' más':' menos')}`:''}</div></div></button>`}).join('')}</div><p class="xs" style="margin-top:8px">Toca una categoría para decir si es fijo, necesario o gusto.</p></section>`:vacio('Sin gastos en este periodo.'))
  +`<div class="two">${bot('banco','recibo','Pegar del banco')}${bot('gasto','mas','Agregar')}</div><section><h2>Movimientos</h2><div class="f" style="margin-bottom:10px"><input id="gq" value="${esc(gQ)}" placeholder="Busca por nombre, categoría o monto" aria-label="Buscar movimientos" autocomplete="off"></div><div id="gl"></div></section>`;
};
function glPinta(){
  const e=$('#gl');if(!e)return;const p=perio(gf),q=nz(gQ).trim(),mv=todos('mov').filter(m=>q?nz(`${m.note} ${cat(m.type,m.cat).n} ${m.amount} ${uno(m.cuenta)?.n||''}`).includes(q):m.date>=p.a&&m.date<p.b).sort((a,b)=>b.date.localeCompare(a.date)||(b.hora||'').localeCompare(a.hora||''));
  e.innerHTML=mv.length?(q?`<p class="s" style="margin-bottom:8px">${mv.length} en todo tu historial: ${peso(suma(mv.filter(m=>m.type==='gasto'),m=>m.amount))} en gastos</p>`:'')+`<div class="card">${mv.slice(0,60).map(filaM).join('')}</div>`:'<p class="s">Nada por aquí.</p>';
}
H.gastos=()=>{glPinta();$('#gq').oninput=e=>{gQ=e.target.value;glPinta()}};
G.ordena=d=>{
  const m=uno(d.k),mis=d.c==='otros'?[m]:todos('mov').filter(x=>x.type==='gasto'&&x.cat==='otros'&&(x.id===m.id||(nz(x.note)&&clave(x.note)===clave(m.note))));
  for(const x of mis)cambiar(x.id,d.c==='otros'?{visto:1}:{cat:d.c,area:cat('gasto',d.c).ar||'dinero'});toast(mis.length>1?`${mis.length} gastos iguales, organizados`:'Organizado');pinta();
};

/* Pegar movimientos del banco */
const MESN=MES3;
function fechaB(s){
  const b=nz(s),h=hoy(),y=+h.slice(0,4);let m,Y,M,Q;
  if(m=/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/.exec(b))[Y,M,Q]=[+m[1],+m[2]-1,+m[3]];
  else if(m=/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4}|\d{2})\b/.exec(b))[Q,M,Y]=[+m[1],+m[2]-1,+m[3]<100?2000+ +m[3]:+m[3]];
  else if(m=new RegExp('\\b(\\d{1,2})[ \\-/.]*(?:de )?('+MESN.join('|')+')[a-z]*\\.?(?:[ \\-/.]*(?:de )?(20\\d{2}|\\d{2}(?![\\d.,])))?').exec(b))[Q,M,Y]=[+m[1],MESN.indexOf(m[2]),m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):0];
  else if(m=/\b(\d{1,2})\/(\d{1,2})\b/.exec(b))[Q,M,Y]=[+m[1],+m[2]-1,0];
  if(!m||M<0||M>11||Q<1||Q>31)return null;if(!Y){Y=y;if(ymd(new Date(Y,M,Q,12))>h)Y--}
  const d=new Date(Y,M,Q,12);if(d.getMonth()!==M||Y<2000||Y>y+1)return null;return{f:ymd(d),i:m.index,l:m[0].length};
}
const dinB=s=>{const t=String(s).replace(/[^\d.,]/g,'');return parseFloat(/,\d{2}$/.test(t)&&!/\.\d{2}$/.test(t)?t.replace(/\./g,'').replace(',','.'):t.replace(/,/g,''))||0};
const limpia=s=>(t=>t===t.toUpperCase()?t.toLowerCase().replace(/(^|[\s.,*\/-])([a-záéíóúñ])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Cfe|Sat|Imss|Gnp|Axa|Bbva|Hbo|Kfc)\b/g,m=>m.toUpperCase()):t)(cap(s.replace(/[\w*]*(?:\d{7,}|[X*]{4,}\d*)[\w*]*/g,' ').replace(/\$|MXN|\bMN\b/g,' ').replace(/[|;\t"]+/g,' ').replace(/\s+/g,' ').replace(/^[\s\-–,.:+]+|[\s\-–,.:+]+$/g,'').trim()).slice(0,60));
const ENTRA=/\b(abono|deposito|nomina|recibido|recibida|devolucion|reembolso|bonificacion|intereses ganados)\b/;
function leeBanco(t){
  const ls=t.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),o=[];if(!ls.length)return o;
  const hi=ls.findIndex(l=>/fecha/i.test(l)&&/(cargo|retiro|abono|dep[oó]sito|importe|monto|amount)/i.test(l)&&/[,;\t]/.test(l));
  if(hi>=0){
    const se=['\t',';',','].sort((a,b)=>ls[hi].split(b).length-ls[hi].split(a).length)[0],pa=l=>{const r=[];let c='',q=0;for(const x of l){if(x==='"')q=!q;else if(x===se&&!q){r.push(c);c=''}else c+=x}r.push(c);return r},hd=pa(ls[hi]).map(nz),ix=r=>hd.findIndex(x=>r.test(x)),F=ix(/fecha|date/),N=ix(/descrip|concepto|detalle|comercio|movimiento/),C=ix(/cargo|retiro/),B=ix(/abono|deposito/),I=ix(/importe|monto|amount/);
    for(const l of ls.slice(hi+1)){const c=pa(l),f=fechaB(c[F]||'');if(!f)continue;let v=0,e=0;if(C>=0&&dinB(c[C]||''))v=dinB(c[C]);else if(B>=0&&dinB(c[B]||'')){v=dinB(c[B]);e=1}else if(I>=0){v=dinB(c[I]||'');e=C<0&&B<0&&ls.slice(hi+1).some(z=>/-/.test(pa(z)[I]||''))?!/-/.test(c[I]):ENTRA.test(nz(c[N]||''))}if(v)o.push({date:f.f,n:limpia(c[N]||'')||'Sin nombre',v,e:!!e})}
    return o;
  }
  let f=null,ds='';const R=/([+\-−]?\s?\$?\s?[+\-−]?)(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+\.\d{2})(?!\d|[\/\-]\d)|([+\-−]?\s?\$\s?)(\d+)\b/g;
  for(let l of ls){
    const z=fechaB(l);if(z){f=z.f;l=l.slice(0,z.i)+' '+l.slice(z.i+z.l);ds='';const y=fechaB(l.trim().slice(0,12));if(y&&y.i<2)l=l.trim().slice(y.l)}
    const ms=[...l.matchAll(R)],tx=limpia(l.replace(R,' '));if(tx&&!/^(saldo|total|subtotal)/i.test(tx))ds=ds?ds+' '+tx:tx;
    if(ms.length&&f&&ds){const a=ms[0],sg=(a[1]||a[3]||''),v=dinB(a[2]||a[4]);if(v)o.push({date:f,n:ds.slice(0,60),v,e:/\+/.test(sg)||(!/[-−]/.test(sg)&&ENTRA.test(nz(ds)))});ds=''}
  }
  return o;
}
function clasifica(n,ingreso){
  const z=nz(n);if(ingreso)return /nomina|sueldo/.test(z)?'sueldo':'otros_in';
  if(/pago (de |a |tu |su )?(tarjeta|tdc)|pago recibido/.test(z))return 'pago-tarjeta';
  const a=todos('mov').filter(x=>x.type==='gasto'&&x.cat!=='otros'&&nz(x.note)&&clave(x.note)===clave(n))[0];return a?a.cat:marca(n)?'subs':(DIC.find(([,r])=>r.test(z))||['otros'])[0];
}
G.banco=()=>{
  hoja(`<div class="top"><span class="tt">Pegar del banco</span><button class="ib" data-x aria-label="Cerrar">×</button></div><p class="s">Copia tus movimientos desde la app, el PDF o el CSV de tu banco y pégalos. Todo se lee aquí, en tu teléfono, y no cambia tus saldos.</p><div class="f"><label for="bt">Movimientos</label><textarea id="bt" rows="8" placeholder="12 DIC NETFLIX.COM $299.00&#10;13 DIC OXXO ANDARES $86.50"></textarea></div><label class="btn">Abrir un archivo CSV o TXT<input type="file" accept=".csv,.txt,text/csv,text/plain" hidden id="bf"></label><div class="f"><label for="bc">¿De qué cuenta son?</label><select id="bc">${optC().map(([a,b])=>`<option value="${a}">${esc(b)}</option>`).join('')}</select></div><button class="btn p" data-ok>Revisar</button>`);
  $('[data-x]',dlg).onclick=()=>dlg.close();$('#bf').onchange=async e=>{const f=e.target.files[0];if(f)$('#bt').value=await f.text()};
  $('[data-ok]',dlg).onclick=()=>{const r=leeBanco($('#bt').value),cu=$('#bc').value;if(!r.length)return toast('No encontré movimientos con fecha y monto');revisaB(r,cu)};
};
function revisaB(r,cu){
  const ya=todos('mov'),usados=new Set();r=r.filter(x=>x.date<=hoy()).slice(0,400).map(x=>{const d=ya.find(m=>!usados.has(m.id)&&(m.type==='ingreso')===x.e&&Math.abs(m.amount-x.v)<.01&&Math.abs(dif(m.date,x.date))<=2);if(d)usados.add(d.id);return{...x,rep:!!d,c:clasifica(x.n,x.e)}});
  if(!r.length)return toast('Esas fechas todavía no pasan');
  hoja(`<div><span class="tt">Encontré ${r.length}</span><p class="s">Quita los que no quieras. ${r.some(x=>x.rep)?'Los que ya tenías vienen sin marcar.':''}</p></div><div class="card">${r.map((x,i)=>`<label class="row"><input type="checkbox" data-i="${i}" ${x.rep?'':'checked'} style="width:24px;height:24px;margin:0;flex:none;accent-color:var(--acc)"><div><div class="b">${esc(x.n)}</div><div class="xs">${corta(x.date)} · ${esc(cat(x.e?'ingreso':'gasto',x.c).n)}${x.rep?' · ya lo tienes':''}</div></div><span class="m">${x.e?'+':''}${peso(x.v)}</span></label>`).join('')}</div><button class="btn p" data-ok>Guardar los marcados</button>`);
  $('[data-ok]',dlg).onclick=()=>{let n=0;$$('[data-i]:checked',dlg).forEach(c=>{const x=r[+c.dataset.i],ty=x.e?'ingreso':'gasto';poner('mov',{type:ty,amount:x.v,cat:x.c,area:cat(ty,x.c).ar||'dinero',note:x.n,date:x.date,cuenta:cu,sinSaldo:1,fotos:[]});n++});dlg.close();const s=detecta().length;toast(`${n} guardados`+(s?`. Veo ${s} ${s===1?'posible suscripción':'posibles suscripciones'}`:''));s?ir('suscripciones'):pinta()};
}

/* ---------- 2. Suscripciones ---------- */
const MARCAS=[['Netflix',/netflix/],['Spotify',/spotify/],['YouTube',/youtube|google ?\*? ?yt/],['iCloud',/icloud|apple ?(com|\.com)? ?\/? ?bill|itunes/],['Claude',/claude|anthropic/],['ChatGPT',/openai|chatgpt/],['Disney+',/disney/],['HBO Max',/hbo|\bmax\.com/],['Prime Video',/prime ?video|amazon ?prime|amzn ?prime/],['Canva',/canva/],['Google One',/google ?one|google ?storage/],['Adobe',/adobe/],['Microsoft 365',/microsoft ?365|msft/],['Crunchyroll',/crunchyroll/],['Xbox',/xbox/],['PlayStation',/playstation/],['Uber One',/uber ?one/],['Rappi Pro',/rappi ?(pro|prime)/],['Duolingo',/duolingo/],['Smart Fit',/smart ?fit/],['GitHub',/github/],['Supabase',/supabase/],['Vix',/\bvix\b/],['Paramount+',/paramount/]];
const marca=n=>{const z=nz(n);return (MARCAS.find(([,r])=>r.test(z))||[''])[0]};
const clave=n=>marca(n)||nz(n).replace(/[^a-z ]+/g,' ').split(' ').filter(w=>w.length>2&&!/^(com|mex|mexico|pago|compra|cargo|del|con|para|los|las|sa|cv)$/.test(w)).slice(0,2).join(' ')||nz(n);
function grupos(){const g=new Map();for(const m of todos('mov'))if(m.type==='gasto'&&m.note&&m.cat!=='pago-tarjeta'){const k=clave(m.note);if(k)(g.get(k)||g.set(k,[]).get(k)).push(m)}for(const v of g.values())v.sort((a,b)=>a.date.localeCompare(b.date));return g}
const RITMO=[['semanal',6,8],['catorcenal',13,16],['mensual',26,35],['bimestral',55,66],['semestral',170,195],['anual',350,380]];
function detecta(){
  const tengo=new Set(todos('pend').filter(p=>!p.done&&p.repeat||p.tipo==='sub').map(p=>clave(p.n))),o=[];
  for(const[k,v]of grupos()){
    if(tengo.has(k)||uno('nosub-'+k))continue;const mk=marca(v[0].note),u=v[v.length-1],ds=[...new Set(v.map(m=>m.date))],it=ds.slice(1).map((d,i)=>dif(ds[i],d));
    if(!mk&&['comida','super','gasolina','transporte'].includes(u.cat))continue;
    const r=it.length&&RITMO.find(([,a,b])=>it.every(x=>x>=a&&x<=b)),am=v.map(m=>m.amount),va=(Math.max(...am)-Math.min(...am))/Math.max(...am);
    const ok=r&&(mk||(it.length>=2?va<=(/semanal|catorcenal/.test(r[0])?.05:.25):va<=.03&&!/semanal|catorcenal/.test(r[0])));
    if(ok||(mk&&dif(u.date,hoy())<=40)){const rep=r?r[0]:'mensual';let f=sigue(u.date,rep,aD(u.date).getDate());if(dif(u.date,hoy())>(380/VECES[rep])*1.6)continue;while(f<hoy())f=sigue(f,rep,aD(u.date).getDate());o.push({k,n:mk||cap(u.note),amount:u.amount,rep,f,c:v.length,seg:!!ok})}
  }
  return o.sort((a,b)=>b.amount-a.amount);
}
function subio(p){ // el último cobro salió más caro de lo que tenías anotado
  if(!p.amount)return 0;const v=grupos().get(clave(p.n));if(!v)return 0;const u=v[v.length-1];return u.amount>p.amount*1.02&&dif(u.date,hoy())<=45?u.amount:0;
}
V.suscripciones=()=>{
  const s=subsA().sort((a,b)=>mensual(b)-mensual(a)),de=detecta(),m=suma(s,mensual),sin=s.filter(p=>!p.amount||!p.repeat).length,ya=new Set(s.map(x=>clave(x.n)));
  return atras('dinero','Dinero')+cab('Suscripciones',s.length?`${s.length} ${s.length===1?'activa':'activas'}`:'Lo que se cobra solo')
  +(m?`<div class="dark"><div class="num">${peso(Math.round(m*12))}</div><div class="s">al año, o ${peso(Math.round(m))} al mes${horasT(m)?`. Son ${horasT(m)} h de tu trabajo cada mes`:''}</div>${sin?`<div style="color:var(--warn);font-size:14px">Sin contar ${sin} sin monto o sin frecuencia</div>`:''}</div>`:'')
  +(de.length?`<section><h2>Encontré cobros que se repiten</h2><div class="stack">${de.map(x=>`<div class="warn"><div class="top"><span class="b" style="font-size:18px">${esc(x.n)}</span><span class="b">${peso(x.amount)}</span></div><div style="font-size:14px">${x.c>1?`${x.c} cobros, ${REP[x.rep].toLowerCase()}`:'Un cobro. Suele ser mensual'}. Seguiría el ${fecha(x.f,{day:'numeric',month:'long'}).toLowerCase()}</div><div class="two" style="margin-top:10px"><button class="btn p" data-a="subSi" data-k="${esc(x.k)}">Sí, lo es</button><button class="btn" data-a="subNo" data-k="${esc(x.k)}">No</button></div></div>`).join('')}</div></section>`
   :`<div class="card pad stack"><div><div class="b">¿No recuerdas cuáles tienes?</div><p class="s">Pega dos o tres meses de movimientos de tu banco y las busco por ti.</p></div>${bot('banco','recibo','Pegar del banco')}</div>`)
  +s.map(p=>{const a=mensual(p),up=subio(p),us=+p.usos||0;return `<div class="card pad stack"><button class="top" data-a="abrir" data-r="${p.id}" style="width:100%"><span><span class="b" style="font-size:19px">${esc(p.n)}</span><br><span class="xs">${p.date&&p.repeat?`${corta(p.date)}, ${REP[p.repeat].toLowerCase()}`:'Toca para poner monto y fecha'}</span></span><span class="b" style="font-size:19px">${p.amount?peso(+p.amount):''}</span></button>${a?`<div class="tri" style="color:var(--acc)"><div><b>${peso(Math.round(a*12))}</b><span>al año</span></div><div><b>${horasT(a)?horasT(a)+' h':'–'}</b><span>de trabajo al mes</span></div><div><b>${p.usos===undefined||p.usos===''?'?':us?peso(Math.round(a/us)):'$ al aire'}</b><span>${us?'cada vez que la usas':p.usos===0?'no la usas':'por uso'}</span></div></div>`:''}${up?`<button class="pill r" data-a="subSube" data-k="${p.id}" style="white-space:normal;line-height:1.3;padding:9px 10px;text-align:left">Te cobraron ${peso(up)}, no ${peso(+p.amount)}. Toca para actualizarla</button>`:''}${a?`<div class="two tres"><button class="btn" data-a="uso" data-k="${p.id}">${p.usos===undefined||p.usos===''?'¿Cuánto la usas?':us+(us===1?' uso':' usos')+' al mes'}</button><button class="btn" data-a="compDe" data-k="${p.id}">Comparar</button><button class="btn d" data-a="subCan" data-k="${p.id}">Cancelarla</button></div>`:''}</div>`}).join('')
  +`<div class="chips">${['Claude','iCloud','YouTube','Spotify','Netflix','Otra'].filter(x=>!ya.has(clave(x))).map(x=>`<button class="chip" data-a="sub" data-n="${x}">${ic('mas',A,16)}${x}</button>`).join('')}</div>`+(de.length?bot('banco','recibo','Pegar más movimientos'):'');
};
Object.assign(G,{
  subSi:d=>{const x=detecta().find(y=>y.k===d.k);if(!x)return;poner('pend',{n:x.n,tipo:'sub',area:'dinero',date:x.f,repeat:x.rep,amount:x.amount,dia:aD(x.f).getDate(),done:false,fotos:[]});for(const m of grupos().get(x.k))cambiar(m.id,{cat:'subs',fijo:1});toast('Agregada. Te aviso antes del próximo cobro');pinta()},
  subNo:d=>{poner('nosub',{k:d.k},'nosub-'+d.k);pinta()},
  subSube:d=>{const p=uno(d.k),v=subio(p);if(v){cambiar(d.k,{amount:v,antes:p.amount});toast('Actualizada')}pinta()},
  uso:d=>formulario({t:'¿Cuánto la usas?',v:uno(d.k),campos:[['usos','Veces al mes, más o menos','n',{ph:'Ej. 12. Pon 0 si ya no la usas'}]],guardar:o=>{cambiar(d.k,o)}}),
  subCan:d=>{const p=uno(d.k);hoja(`<span class="tt">Cancelar ${esc(p.n)}</span><p>Te ahorras ${peso(Math.round(mensual(p)*12))} al año. Yo no puedo cancelarla por ti: se hace en la página o app del servicio.</p><div class="stack"><button class="btn p" data-r="1">Recordármelo antes del cobro</button><button class="btn" data-r="2">Ya la cancelé</button><button class="btn" data-r="0">Mejor no</button></div>`);
    $$('[data-r]',dlg).forEach(b=>b.onclick=()=>{if(b.dataset.r==='1'){const f=p.date?mas(p.date,-2):mas(hoy(),1);poner('pend',{n:'Cancelar '+p.n,tipo:'tarea',area:'dinero',date:f<hoy()?hoy():f,repeat:'',imp:true,note:`Ahorras ${peso(Math.round(mensual(p)*12))} al año`,done:false,fotos:[]});toast('Ya gira en tu Órbita')}if(b.dataset.r==='2'){cambiar(d.k,{done:true,hecho:hoy()});toast('Una menos')}dlg.close();pinta()})}
});

/* ---------- 3. Presupuesto ---------- */
const presus=()=>todos('presu').filter(p=>p.monto>0);
const limite=(p,pe)=>p.per===(pe.cat?'cat':'mes')?+p.monto:pe.cat?p.monto*12/26:p.monto*26/12;
function estadoP(p,pe=perio()){const li=limite(p,pe),g=suma(gastosEn(pe.a,pe.b).filter(m=>m.cat===p.cat),m=>m.amount),T=dif(pe.a,pe.b),t=Math.min(T,dif(pe.a,hoy())+1),q=Math.max(1,T-t+1);return{li,g,T,t,q,le:li-g,dia:(li-g)/q,proy:t>=3?g/t*T:0,pc:li?g/li:0}}
V.presupuesto=()=>{
  const pe=perio(),ps=presus().sort((a,b)=>estadoP(b).pc-estadoP(a).pc),b=base(),ing=b.ing*pe.f,fi=(b.fijos+b.tar)*pe.f,tot=suma(ps,p=>limite(p,pe)),g=suma(ps,p=>estadoP(p).g),T=dif(pe.a,pe.b),q=Math.max(1,dif(hoy(),pe.b)),li=ing-fi-tot;
  const libres=cats('gasto').filter(c=>!['pago-tarjeta','subs','deudas','ahorro'].includes(c.k)&&!ps.some(p=>p.cat===c.k));
  return atras('dinero','Dinero')+cab('Presupuesto',`${pe.n}, ${q===1?'queda 1 día':`quedan ${q} días`}`)
  +(ps.length?`<div class="dark"><div class="s">Hoy puedes gastar</div><div class="num">${peso(Math.max(0,Math.floor((tot-g)/q)))}</div><div class="s">y te quedan ${peso(Math.round(tot-g))} de ${peso(Math.round(tot))} para ${q===1?'hoy':`los ${q} días`}</div>${ing?`<div class="tri" style="margin-top:4px"><div><b>${peso(Math.round(ing))}</b><span>entra</span></div><div><b>${peso(Math.round(fi))}</b><span>fijo y tarjetas</span></div><div><b style="color:${li<0?'#FFC7A8':'#8FE0B8'}">${peso(Math.round(li))}</b><span>${li<0?'te pasas':'para ahorrar'}</span></div></div>`:''}</div>
   <div class="stack">${ps.map(p=>{const e=estadoP(p,pe),mal=e.g>e.li,al=!mal&&e.proy>e.li*1.05;return `<div class="card pad" data-pp="${p.id}"><div class="top"><span class="b" style="font-size:18px">${esc(cat('gasto',p.cat).n)}</span><span class="b ${mal?'rojo':''}">${mal?peso(Math.round(-e.le))+' de más':'quedan '+peso(Math.round(e.le))}</span></div><div class="pre"><i style="width:${Math.min(100,e.pc*100)}%;background:${mal?'var(--red)':al?'#E0653A':'var(--acc)'}"></i><u style="left:${e.t/e.T*100}%"></u></div><div class="xs">${mal?'Ya pasaste el límite':al?`A este ritmo terminas en ${peso(Math.round(e.proy))}. Baja a ${peso(Math.max(0,Math.floor(e.dia)))} al día`:`${peso(Math.round(e.g))} gastados. Puedes ${peso(Math.max(0,Math.floor(e.dia)))} al día`}</div><div style="display:flex;align-items:center;gap:10px;margin-top:4px"><input class="t" type="range" min="0" max="${Math.max(1000,red(Math.max(e.li,e.g)*2,500))}" step="50" value="${Math.round(e.li)}" data-pr="${p.id}" aria-label="Límite de ${esc(cat('gasto',p.cat).n)}"><output class="b" style="min-width:70px;text-align:right">${peso(Math.round(e.li))}</output></div></div>`}).join('')}</div><p class="xs">La rayita marca qué día del periodo es. Pon una barra en cero para quitar ese límite.</p>`
   :`<div class="card pad stack"><div><div class="b" style="font-size:18px">Ponle límite a lo que se te va</div><p class="s">${b.ok?'Ya tengo registros suficientes para proponerte uno con tus números.':'Registra al menos una semana de gastos y tu sueldo para que te proponga uno, o elige tú los límites.'}</p></div></div>`)
  +(b.ok?bot('propon','prioridad','Propónme uno con mis datos'):'')+`<section><h2>Agregar límite</h2><div class="ch3 cl">${libres.map(c=>`<button data-a="presuN" data-k="${esc(c.k)}">${esc(c.n)}</button>`).join('')}</div></section>`;
};
const ponP=(c,v,pe=perio())=>poner('presu',{cat:c,monto:v,per:pe.cat?'cat':'mes'},'presu-'+c);
H.presupuesto=()=>$$('[data-pr]').forEach(r=>{r.oninput=()=>r.nextElementSibling.textContent=peso(+r.value);r.onchange=()=>{const p=uno(r.dataset.pr);ponP(p.cat,+r.value);pinta()}});
function propuesta(ahorro=.1){
  const b=base(),pe=perio(),o=Object.entries(b.prom).map(([k,v])=>({k,v:v*pe.f,g:clase(k)==='gus'})).filter(x=>x.v>=20),disp=(b.ing-b.fijos-b.tar)*pe.f-b.ing*pe.f*ahorro,nec=suma(o.filter(x=>!x.g),x=>x.v),gus=suma(o.filter(x=>x.g),x=>x.v);
  let kg=1,kn=1;if(nec+gus>disp){kg=gus?Math.max(.3,Math.min(1,(disp-nec)/gus)):1;if(nec+gus*kg>disp)kn=nec?Math.max(.7,(disp-gus*kg)/nec):1}
  return{o:o.map(x=>({k:x.k,de:x.v,a:Math.max(50,Math.floor(x.v*(x.g?kg:kn)/50)*50)})).sort((x,y)=>y.a-x.a),pe,ing:b.ing*pe.f,fi:(b.fijos+b.tar)*pe.f};
}
Object.assign(G,{
  presuN:d=>formulario({t:'Límite para '+esc(cat('gasto',d.k).n),campos:[['m',perio().cat?'Máximo por catorcena':'Máximo por mes','din']],guardar:o=>{if(!o.m)return 'Escribe un monto';ponP(d.k,o.m)}}),
  propon:()=>{const p=propuesta(),s=suma(p.o,x=>x.a),li=p.ing-p.fi-s;hoja(`<div><span class="tt">Mi propuesta</span><p class="s">Sale de lo que has gastado. Primero recorto gustos y busco dejarte 10% para ahorrar.</p></div><div class="card">${p.o.map(x=>`<div class="row"><div><div class="b">${esc(cat('gasto',x.k).n)}</div><div class="xs">Gastas ${peso(Math.round(x.de))}</div></div><span class="m">${peso(x.a)}</span></div>`).join('')}</div><p class="b">${li>=0?`Te quedarían ${peso(Math.round(li))} por ${p.pe.cat?'catorcena':'mes'}.`:`Aun así te faltan ${peso(Math.round(-li))}: tus pagos fijos pesan más que tu ingreso.`}</p><button class="btn p" data-ok>Usar estos límites</button><button class="btn" data-no>Ahora no</button>`);$('[data-no]',dlg).onclick=()=>dlg.close();$('[data-ok]',dlg).onclick=()=>{for(const x of p.o)ponP(x.k,x.a);dlg.close();toast('Presupuesto listo');pinta()}}
});
const quedaP=(m,nuevo)=>{const p=m.type==='gasto'&&uno('presu-'+m.cat),pe=perio();if(!p||!p.monto||m.date<pe.a||m.date>=pe.b)return '';const e=estadoP(p,pe),l=e.le-(nuevo?m.amount:0);return l<0?`te pasas ${peso(Math.round(-l))} en ${cat('gasto',m.cat).n}`:`te quedan ${peso(Math.round(l))} de ${cat('gasto',m.cat).n}`};

/* ---------- 4. Comparador ---------- */
let cM=12;
const anual=o=>(+o.costo||0)*(VECES[o.rep]||12);
const acum=(o,m)=>(+o.inicial||0)+anual(o)/12*m;
V.comparar=id=>{
  if(!id){const cs=todos('comparo'),pos=todos('pend').filter(p=>!p.done&&['sub','papel','pago'].includes(p.tipo)&&p.amount&&p.repeat&&!cs.some(c=>c.de===p.id));
    return atras('dinero','Dinero')+cab('Comparar','El costo real, no el de la promoción')+(cs.length?`<div class="stack">${cs.map(c=>{const o=[...c.op].sort((a,b)=>acum(a,12)-acum(b,12));return `<a class="card pad stack" style="color:inherit;gap:4px" href="#comparar/${c.id}"><span class="b" style="font-size:19px">${esc(c.n)}</span><span class="s">${o.length>1?`Más barata: ${esc(o[0].n)}, ${peso(Math.round(acum(o[0],12)))} el primer año`:'Agrega otra opción'}</span></a>`}).join('')}</div>`:`<div class="card pad"><div class="b">Internet, seguro, celular, streaming, gimnasio…</div><p class="s">Pon lo que cobra cada uno y ves cuál te conviene mes a mes, con inscripción o instalación incluida.</p></div>`)+bot('compN','mas','Nueva comparación')+(pos.length?`<section><h2>Empieza con algo que ya pagas</h2><div class="ch3 cl">${pos.map(p=>`<button data-a="compDe" data-k="${p.id}">${esc(p.n)}</button>`).join('')}</div></section>`:'')}
  const c=uno(id);if(!c)return atras('comparar','Comparar')+vacio('Esa comparación ya no existe.');
  return atras('comparar','Comparar')+cab(c.n,`${c.op.length} ${c.op.length===1?'opción':'opciones'}`,`<button class="btn" data-a="compE" data-k="${id}">Editar</button>`)+(c.op.length>1?`<div class="dark"><div id="cv"></div></div><div class="card pad stack" id="cb"></div><div><label class="b" for="cm" id="cl" style="font-size:15px"></label><input class="t" id="cm" type="range" min="1" max="36" value="${cM}"></div>`:vacio('Agrega al menos dos opciones para compararlas.'))
  +`<div class="stack">${c.op.map((o,i)=>`<div class="card pad stack"><div class="top"><span class="b" style="font-size:18px">${esc(o.n)}</span>${o.act?'<span class="pill w">La que tienes</span>':''}</div><div class="tri" style="color:var(--acc)"><div><b>${peso(+o.costo)}</b><span>${REP[o.rep].toLowerCase()}</span></div><div><b>${o.inicial?peso(+o.inicial):'$0'}</b><span>al contratar</span></div><div><b>${+o.usos?peso(Math.round(anual(o)/12/o.usos)):'–'}</b><span>por uso</span></div></div><div class="xs">Te sirve ${o.cal||3} de 5${o.nota?'. '+esc(o.nota):''}</div><div class="two"><button class="btn" data-a="opE" data-k="${id}" data-i="${i}">Editar</button>${o.act?'':`<button class="btn p" data-a="opSi" data-k="${id}" data-i="${i}">Elegir esta</button>`}</div></div>`).join('')}</div>`+bot('opE','mas','Agregar opción',`data-k="${id}" data-i="-1"`)+'<p class="xs">Los precios los pones tú. Si quieres, pídele a Claude en el chat que busque los de hoy.</p>';
};
function cmpPinta(c){
  const m=cM,o=c.op.map(x=>({...x,v:acum(x,m)})),mx=Math.max(...o.map(x=>x.v),1),or=[...o].sort((a,b)=>a.v-b.v),w=or[0],ac=o.find(x=>x.act),me=[...o].sort((a,b)=>(b.cal||3)/Math.max(acum(b,12),1)-(a.cal||3)/Math.max(acum(a,12),1))[0];
  $('#cl').textContent=`Si te quedas ${m} ${m===1?'mes':'meses'}`;$('#cb').innerHTML=o.map(x=>`<div><div class="top"><span class="b">${esc(x.n)}</span><span class="b">${peso(Math.round(x.v))}</span></div><div class="pre" style="margin-bottom:0"><i style="width:${Math.max(1,x.v/mx*100)}%;background:${x===w?'#1E7A57':'var(--acc)'}"></i></div></div>`).join('');
  let t='';if(ac&&ac!==w){const a=anual(ac)/12-anual(w)/12,ex=(+w.inicial||0)-(+ac.inicial||0);t=`Cambiarte te ahorra ${peso(Math.round(ac.v-w.v))} en ${m===1?'un mes':m+' meses'}.`+(ex>0&&a>0?` Lo que pagas al inicio se recupera en ${Math.ceil(ex/a)} ${Math.ceil(ex/a)===1?'mes':'meses'}.`:'')}else if(ac)t='La que tienes ya es la más barata en ese plazo.';else if(or[1])t=`${peso(Math.round(or[1].v-w.v))} menos que ${esc(or[1].n)}.`;
  if(me&&me.n!==w.n)t+=` Por lo que te sirve, la mejor relación es ${esc(me.n)}.`;$('#cv').innerHTML=`<div class="s">Conviene</div><div class="num" style="font-size:38px">${esc(w.n)}</div><div class="s">${t}</div>`;
}
H.comparar=id=>{const c=id&&uno(id),r=$('#cm');if(c&&r){cmpPinta(c);r.oninput=()=>{cM=+r.value;cmpPinta(c)}}};
function fOp(id,i){
  const c=uno(id),v=i>=0?c.op[i]:{rep:'mensual',cal:3};formulario({t:i>=0?'Editar opción':'Nueva opción',v,campos:[['n','Nombre','txt',{ph:'Ej. Plan de 200 megas'}],[['costo','Cuánto cobra','din'],['rep','Cada cuándo','sel',{op:Object.keys(VECES).map(k=>[k,REP[k]])}]],[['inicial','Pago al contratar','din',{ph:'0'}],['usos','Usos al mes','n',{ph:'Opcional'}]],['cal','¿Qué tanto te sirve?','sel',{op:[[5,'5, justo lo que necesito'],[4,'4, muy bien'],[3,'3, cumple'],[2,'2, a medias'],[1,'1, casi nada']]}],['act','Es la que tengo hoy','chk'],['nota','Nota','txt',{ph:'Plazo forzoso, velocidad, cobertura…'}]],
    guardar:o=>{if(!o.n||o.costo==='')return 'Escribe nombre y costo';o.cal=+o.cal;let op=[...c.op];if(o.act)op=op.map(x=>({...x,act:false}));i>=0?op[i]={...v,...o}:op.push(o);cambiar(id,{op})},borrar:i>=0&&(()=>cambiar(id,{op:c.op.filter((_,j)=>j!==i)}))});
}
Object.assign(G,{
  compN:()=>formulario({t:'¿Qué quieres comparar?',campos:[['n','Nombre','txt',{ph:'Ej. Internet de la casa'}]],guardar:o=>{if(!o.n)return 'Ponle un nombre';const id=poner('comparo',{n:o.n,op:[]});setTimeout(()=>ir('comparar/'+id),0)}}),
  compE:d=>formulario({t:'Comparación',v:uno(d.k),campos:[['n','Nombre','txt']],guardar:o=>{if(!o.n)return 'Ponle un nombre';cambiar(d.k,o)},borrar:()=>{quitar(d.k);location.hash='comparar'}}),
  compDe:d=>{const p=uno(d.k),e=todos('comparo').find(c=>c.de===d.k),id=e?e.id:poner('comparo',{n:p.n,de:d.k,op:[{n:p.n,costo:+p.amount,rep:p.repeat||'mensual',inicial:'',usos:p.usos||'',cal:3,act:true,nota:''}]});ir('comparar/'+id)},
  opE:d=>fOp(d.k,+d.i),
  opSi:d=>{const c=uno(d.k),o=c.op[+d.i],p=c.de&&uno(c.de);hoja(`<span class="tt">Elegir ${esc(o.n)}</span><p>${p?`Cambio ${esc(p.n)} por esta en tus pagos.`:'La agrego a tus pagos.'} El cambio con la empresa lo haces tú.</p><button class="btn p" data-ok>Sí, elegir</button><button class="btn" data-no>Ahora no</button>`);$('[data-no]',dlg).onclick=()=>dlg.close();$('[data-ok]',dlg).onclick=()=>{const f=p?.date||mas(hoy(),30),n={n:o.n,amount:+o.costo,repeat:o.rep,date:f,dia:aD(f).getDate(),usos:o.usos||''};let de=c.de;if(p&&!p.done)cambiar(p.id,n);else de=poner('pend',{...n,tipo:'sub',area:'dinero',done:false,fotos:[]});cambiar(c.id,{de,op:c.op.map((x,i)=>({...x,act:i===+d.i}))});dlg.close();toast('Listo. Ya está en tus pagos');pinta()}}
});

/* ---------- 5. Avisos de vencimiento ---------- */
const AVD=[30,15,7,3,1];
const antes=p=>{const g=aj().avisos||[7,3,1],x=+p.avisa;return [...new Set([...(x?[x,...g.filter(n=>n<x)]:g),0])].sort((a,b)=>b-a)};
const visto=(k,s)=>uno('visto-'+k)?.s===s;
function avisos(todosLos){
  const o=[],h=hoy(),pon=(k,s,n,t,d,i,at)=>{const v=visto(k,s);if(todosLos||!v)o.push({k,s,n,t,d,i,at,v})};
  for(const p of pendientes()){if(!p.date&&!(p.kmf!==null&&p.kmf<=500))continue;const l=antes(p),u=p.d<0?'venc-'+h:l.filter(n=>n>=p.d).pop();if(p.d>l[0]&&!(p.kmf!==null&&p.kmf<=500))continue;
    pon(p.ref,`${p.date}|${u}`,p.d<=0?0:p.d<=3?1:2,p.entrega||p.n,`${p.d>9000?'Faltan '+kms(Math.max(0,p.kmf))+' km':p.d===0?'Vence hoy':p.d===1?'Vence mañana':p.d<0?cap(faltaD(p.d)):`${cap(faltaD(p.d))}, el ${fecha(p.date,{weekday:'long',day:'numeric'}).toLowerCase()}`}${p.amount?' · '+peso(+p.amount):''}`,TIC[p.tipo]||'prioridad',`data-a="abrir" data-r="${p.ref}"`)}
  for(const c of todos('cuenta'))if(c.tipo==='credito'&&c.diaCorte){const f=diaPago({diaPago:c.diaCorte}),d=dif(h,f);if(d<=2)pon('corte-'+c.id,f,2,'Corte de '+c.n,d===0?'Es hoy. Lo que compres mañana entra al siguiente periodo':`${cap(faltaD(d))}. Si esperas, pagas esa compra un mes después`,'dinero',`data-a="cuenta" data-k="${c.id}"`)}
  for(const p of presus()){const e=estadoP(p),n=cat('gasto',p.cat).n;if(e.pc>=.8)pon('pre-'+p.cat,perio().a+(e.pc>=1?'|x':'|8'),e.pc>=1?1:2,e.pc>=1?`Pasaste tu límite de ${n}`:`Vas al ${Math.round(e.pc*100)}% de ${n}`,e.pc>=1?`${peso(Math.round(-e.le))} de más`:`Quedan ${peso(Math.round(e.le))} para ${e.q} días`,'deuda','data-a="ve" data-h="presupuesto"')}
  const m=marea();if(m.hay){const i=m.s.findIndex(v=>v<0);if(i>0)pon('marea',mas(h,i),1,'No te alcanza',`El ${fecha(mas(h,i),{weekday:'long',day:'numeric',month:'long'}).toLowerCase()} te faltarían ${peso(Math.round(-m.s[i]))}`,'marea','data-a="ve" data-h="marea"')}
  for(const p of subsA()){const u=subio(p);if(u)pon('sube-'+p.id,String(u),2,`${p.n} subió de precio`,`Te cobraron ${peso(u)}, antes ${peso(+p.amount)}`,'subs','data-a="ve" data-h="suscripciones"')}
  const de=detecta();if(de.length)pon('detecta',de.map(x=>x.k).join(),2,de.length===1?'Encontré una posible suscripción':`Encontré ${de.length} posibles suscripciones`,de.map(x=>x.n).join(', '),'subs','data-a="ve" data-h="suscripciones"');
  if(!D.user&&todos('mov').length+todos('pend').length>=5)pon('nube',h.slice(0,7),2,'Tus datos solo viven aquí','Crea tu cuenta para no perderlos si cambias de teléfono','entra','data-a="ve" data-h="ajustes"');
  return o.sort((a,b)=>a.n-b.n);
}
const filaA=a=>`<div class="task ${a.n===0?'late':''}" style="padding-left:14px;gap:10px${a.v?';opacity:.6':''}">${ic(a.i,a.n===0?'#B3261E':A)}<button class="g" ${a.at}><div class="b">${esc(a.t)}</div><div class="xs">${esc(a.d)}</div></button>${a.v?'':`<button class="btn" style="min-height:44px;padding:0 12px;font-size:14px" data-a="visto" data-k="${esc(a.k)}" data-s="${esc(a.s)}" aria-label="Marcar visto: ${esc(a.t)}">Visto</button>`}</div>`;
V.avisos=()=>{
  const t=avisos(1),n=t.filter(a=>!a.v),v=t.filter(a=>a.v),g=aj().avisos||[7,3,1];
  return atras('orbita','Órbita')+cab('Avisos',n.length?`${n.length} por ver`:'Nada urgente por ahora')+(n.length?`<div class="stack">${n.map(filaA).join('')}</div>`:'')
  +`<section><h2>¿Con cuánto tiempo te aviso?</h2><div class="ch3 cl">${AVD.map(x=>`<button data-a="avd" data-n="${x}" class="${g.includes(x)?'on':''}" aria-pressed="${g.includes(x)}">${x===1?'1 día':x+' días'}</button>`).join('')}</div><p class="xs" style="margin-top:8px">El mismo día siempre te aviso. En cada pago puedes poner uno distinto.</p></section>`
  +`<div class="card pad stack"><div><div class="b">Que suene tu iPhone</div><p class="s">La app solo avisa cuando la abres. Para que suene aunque esté cerrada, pasa tus vencimientos de los próximos 90 días al Calendario, con estas mismas alarmas. Repítelo cuando agregues pagos.</p></div>${bot('ics','mes','Pasar al Calendario')}</div>`+(v.length?`<section><h2>Ya vistos</h2><div class="stack">${v.map(filaA).join('')}</div></section>`:'');
};
Object.assign(G,{ve:d=>ir(d.h),visto:d=>{poner('visto',{s:d.s},'visto-'+d.k);pinta()},avd:d=>{const n=+d.n,g=aj().avisos||[7,3,1];cambiarAj({avisos:g.includes(n)?g.filter(x=>x!==n):[...g,n].sort((a,b)=>b-a)});pinta()}});
function campana(){const n=avisos().length;try{n?navigator.setAppBadge?.(n)?.catch?.(()=>{}):navigator.clearAppBadge?.()?.catch?.(()=>{})}catch(e){}return n}

/* ---------- 6. Escenarios de ahorro ---------- */
let eSel='';
const PLAN={suave:['Suave',.1],medio:['Medio',.25],fondo:['A fondo',.45]};
function escs(){const b=base(),g=Object.keys(b.prom).filter(k=>clase(k)==='gus');return Object.entries(PLAN).map(([k,[n,c]])=>({id:'esc-'+k,n,cortes:Object.fromEntries(g.map(x=>[x,Math.round(c*20)*5])),subs:k==='suave'?subsA().filter(p=>p.usos===0).map(p=>p.id):k==='medio'?subsA().filter(p=>p.usos!==undefined&&p.usos!==''&&p.usos<3).map(p=>p.id):[],extra:0,...(uno('esc-'+k)||{})})).concat(todos('esc').filter(e=>!PLAN[e.id.slice(4)]))}
function calc(e,b=base()){
  const co=suma(Object.entries(e.cortes||{}),([k,p])=>(b.prom[k]||0)*p/100),su=suma(subsA().filter(p=>(e.subs||[]).includes(p.id)),mensual),li=co+su+(+e.extra||0),mes=b.libre+li,m=aj().meta||{},fa=Math.max(0,(+m.monto||0)-(+m.tengo||0));
  return{co,su,li,mes,fa,n:m.monto?(fa===0?0:mes>0?Math.ceil(fa/mes):Infinity):null};
}
const enMes=n=>{const d=new Date();return cap(new Date(d.getFullYear(),d.getMonth()+n,1).toLocaleDateString('es-MX',{month:'long',year:'numeric'}))};
const ESC=['#8FE0B8','#F7D774','#FF9A6B','#A9C9FF','#E3D6FF'];
V.ahorro=()=>{
  const b=base(),m=aj().meta;
  if(!b.ok)return atras('dinero','Dinero')+cab('Escenarios de ahorro','Planes con tus números reales')+`<div class="card pad stack"><div class="b">Me falta saber</div>${!b.ing?'<button class="btn" data-a="catorcena">Cuánto ganas</button>':''}${b.dias<7||!Object.keys(b.prom).length?`<p class="s">Al menos una semana de gastos. Llevas ${todos('mov').length?b.dias:0} ${b.dias===1?'día':'días'}.</p>`:''}<div class="two">${bot('banco','recibo','Pegar del banco')}${bot('irTicket','ticket','Anotar')}</div></div>`;
  const es=escs(),e=es.find(x=>x.id===eSel)||es[1];eSel=e.id;const su=subsA().filter(p=>mensual(p)),ks=Object.entries(b.prom).sort((x,y)=>(clase(y[0])==='gus')-(clase(x[0])==='gus')||y[1]-x[1]).slice(0,7);
  return atras('dinero','Dinero')+cab('Escenarios de ahorro',m?.monto?`Meta: ${esc(m.n)}, ${peso(+m.monto)}`:'¿Para qué quieres ahorrar?',`<button class="btn" data-a="meta">Meta</button>`)
  +`<div class="dark" id="eg"></div><div class="ch3 cl">${es.map((x,i)=>`<button data-a="escS" data-k="${x.id}" class="${x.id===e.id?'on':''}" aria-pressed="${x.id===e.id}"><i class="dot" style="background:${ESC[i%5]};width:10px;height:10px;border-radius:5px;border:1px solid #25123F"></i> ${esc(x.n)}</button>`).join('')}<button data-a="escN" style="border-style:dashed">Otro</button></div>
  <div class="card pad stack" style="gap:14px"><h2 style="margin:0">Mueve este plan</h2>${ks.map(([k,v])=>`<div><div class="top"><label class="b" for="ec-${esc(k)}">${esc(cat('gasto',k).n)}</label><output class="s" data-v="${v}"></output></div><input class="t" type="range" id="ec-${esc(k)}" min="0" max="100" step="5" value="${e.cortes?.[k]||0}" data-ec="${esc(k)}"></div>`).join('')}<div><div class="top"><label class="b" for="ex">Ingreso extra al mes</label><output class="s" id="exo"></output></div><input class="t" type="range" id="ex" min="0" max="10000" step="250" value="${+e.extra||0}"></div>${su.length?`<div><div class="b" style="margin-bottom:8px">Suscripciones que cancelaría</div><div class="ch3 cl">${su.map(p=>`<button data-a="escSub" data-k="${p.id}" class="${(e.subs||[]).includes(p.id)?'on':''}" aria-pressed="${(e.subs||[]).includes(p.id)}">${esc(p.n)}, ${peso(Math.round(mensual(p)))}</button>`).join('')}</div></div>`:''}</div>
  <button class="btn p" data-a="escUsa">Usar este plan</button>${PLAN[e.id.slice(4)]?'':'<button class="btn d" data-a="escX">Borrar este plan</button>'}<p class="xs">Calculado con tus últimos ${b.dias} días y los pagos que has anotado. Si falta la renta u otro gasto fijo, el ahorro real será menor. Hoy, sin cambiar nada, ${b.libre>=0?`te quedan ${peso(Math.round(b.libre))}`:`te faltan ${peso(Math.round(-b.libre))}`} al mes.</p>`;
};
let eV=null;
function ahPinta(){
  const el=$('#eg');if(!el||!eV)return;const b=base(),es=escs().map(x=>x.id===eV.id?eV:x),c=calc(eV,b),m=aj().meta||{},te=+m.tengo||0,r=es.map(x=>calc(x,b).mes),N=12,fin=[te,b.libre*N+te,...r.map(x=>te+x*N)],hi=Math.max(...fin,+m.monto&&m.monto<Math.max(...fin)*1.6?+m.monto:0,1),lo=Math.min(0,...fin),Y=v=>150-(v-lo)/(hi-lo)*138,X=i=>6+i*318/N;
  el.innerHTML=`<div class="s">${c.mes>=0?'Ahorrarías al mes':'Todavía te faltarían al mes'}</div><div class="num" ${c.mes<0?'style="color:#FFC7A8"':''}>${peso(Math.round(Math.abs(c.mes)))}</div><div class="s">${c.n===null?`${peso(Math.round(c.mes*12))} en un año`:c.n===0?'Ya llegaste a tu meta':c.n===Infinity?'Con este plan no llegas a tu meta':`Llegas a ${esc(m.n)} en ${enMes(c.n).toLowerCase()}, ${c.n===1?'1 mes':c.n+' meses'}`}</div><svg role="img" aria-label="Ahorro acumulado en 12 meses por plan" viewBox="0 0 330 156" style="width:100%;display:block;margin-top:4px">${m.monto&&m.monto<=hi?`<line x1="0" x2="330" y1="${Y(m.monto)}" y2="${Y(m.monto)}" stroke="#F1EAFF" stroke-dasharray="4 5"/><text x="2" y="${Math.max(11,Y(m.monto)-5)}" font-size="11" fill="#F1EAFF">${esc(m.n)}</text>`:''}<line x1="0" x2="330" y1="${Y(0)}" y2="${Y(0)}" stroke="#6B558F"/><line x1="${X(0)}" y1="${Y(te)}" x2="${X(N)}" y2="${Y(te+b.libre*N)}" stroke="#A99FB5" stroke-width="2" stroke-dasharray="2 5"/>${es.map((x,i)=>`<line x1="${X(0)}" y1="${Y(te)}" x2="${X(N)}" y2="${Y(te+r[i]*N)}" stroke="${ESC[i%5]}" stroke-width="${x.id===eV.id?6:2}" stroke-linecap="round"/>`).join('')}</svg><div class="s">En 12 meses. La línea punteada es si no cambias nada.</div>`;
  $$('[data-ec]').forEach(i=>i.previousElementSibling.lastElementChild.textContent=+i.value?`${i.value}% menos, ${peso(Math.round(i.previousElementSibling.lastElementChild.dataset.v*i.value/100))}`:`gastas ${peso(Math.round(i.previousElementSibling.lastElementChild.dataset.v))}`);$('#exo').textContent=peso(+$('#ex').value);
}
H.ahorro=()=>{if(!$('#eg'))return;eV=escs().find(x=>x.id===eSel);const g=()=>{const{id,...x}=eV;poner('esc',x,id)};$$('[data-ec]').forEach(i=>{i.oninput=()=>{eV={...eV,cortes:{...eV.cortes,[i.dataset.ec]:+i.value}};ahPinta()};i.onchange=g});const x=$('#ex');x.oninput=()=>{eV={...eV,extra:+x.value};ahPinta()};x.onchange=g;ahPinta()};
Object.assign(G,{
  meta:()=>formulario({t:'Tu meta',v:aj().meta||{},campos:[['n','¿Para qué?','txt',{ph:'Ej. Fondo de emergencia'}],[['monto','¿Cuánto necesitas?','din'],['tengo','¿Cuánto llevas?','din',{ph:'0'}]]],guardar:o=>{if(!o.n||!o.monto)return 'Escribe para qué y cuánto';cambiarAj({meta:o})}}),
  escS:d=>{eSel=d.k;pinta()},escX:()=>{quitar(eSel);eSel='';pinta()},
  escN:()=>formulario({t:'Nuevo escenario',campos:[['n','Nombre','txt',{ph:'Ej. Sin salidas en enero'}]],guardar:o=>{if(!o.n)return 'Ponle un nombre';eSel=poner('esc',{n:o.n,cortes:{},subs:[],extra:0})}}),
  escSub:d=>{const s=eV.subs||[],{id,...x}={...eV,subs:s.includes(d.k)?s.filter(y=>y!==d.k):[...s,d.k]};poner('esc',x,id);pinta()},
  escUsa:()=>{const b=base(),e=eV,c=calc(e,b),pe=perio(),co=Object.entries(e.cortes||{}).filter(([k,v])=>v&&b.prom[k]),su=subsA().filter(p=>(e.subs||[]).includes(p.id)),ap=Math.floor(Math.max(0,c.mes)*pe.f/10)*10,m=aj().meta;
    if(!co.length&&!su.length&&!ap)return toast('Mueve algo del plan primero');
    hoja(`<span class="tt">Usar plan ${esc(e.n)}</span><div class="card pad stack">${co.length?`<p><b>Límites:</b> ${co.map(([k,v])=>`${esc(cat('gasto',k).n)} ${peso(red(b.prom[k]*(1-v/100)*pe.f))}`).join(', ')} por ${pe.cat?'catorcena':'mes'}.</p>`:''}${su.length?`<p><b>Te recuerdo cancelar:</b> ${su.map(p=>esc(p.n)).join(', ')}.</p>`:''}${ap?`<p><b>Apartar:</b> ${peso(ap)} cada ${pe.cat?'catorcena':'mes'}${m?.n?' para '+esc(m.n):''}.</p>`:'<p>Con este plan todavía no sobra para apartar.</p>'}</div><button class="btn p" data-ok>Empezar</button><button class="btn" data-no>Ahora no</button>`);
    $('[data-no]',dlg).onclick=()=>dlg.close();$('[data-ok]',dlg).onclick=()=>{for(const[k,v]of co)ponP(k,Math.max(0,red(b.prom[k]*(1-v/100)*pe.f)),pe);for(const p of su){if(todos('pend').some(x=>!x.done&&x.n==='Cancelar '+p.n))continue;const f=p.date?mas(p.date,-2):mas(hoy(),1);poner('pend',{n:'Cancelar '+p.n,tipo:'tarea',area:'dinero',date:f<hoy()?hoy():f,repeat:'',imp:true,done:false,fotos:[]})}if(ap)poner('pend',{n:'Apartar para '+(m?.n||'ahorro'),tipo:'ahorro',area:'dinero',date:pe.b,repeat:pe.cat?'catorcenal':'mensual',amount:ap,dia:aD(pe.b).getDate(),done:false,fotos:[]},'ahorro-plan');dlg.close();toast('Plan en marcha');ir('presupuesto')}}
});

/* ---------- Dinero: el tablero ---------- */
V.dinero=()=>{
  const c=cuentas(),cs=todos('cuenta'),tc=cs.filter(x=>x.tipo==='credito'),mv=todos('mov').sort((a,b)=>b.date.localeCompare(a.date)||(b.hora||'').localeCompare(a.hora||'')),pe=perio(),g=suma(gastosEn(pe.a,pe.b),m=>m.amount),s=subsA(),sm=suma(s,mensual),de=detecta().length,pr=presus(),pt=suma(pr,p=>limite(p,pe)),pg=suma(pr,p=>estadoP(p,pe).g),av=avisos().length,b=base(),me=aj().meta,so=todos('mov').filter(m=>m.type==='gasto'&&m.cat==='otros'&&!m.visto).length,cm=todos('comparo').length;
  const T=(h,k,n,v,d,x='')=>`<a class="mo ${k}" href="#${h}" ${x}><span class="b">${n}</span><span><b>${v}</b><i>${d}</i></span></a>`;
  return atras('marea','Marea')+cab('Dinero',c?`${c.dias} ${c.dias===1?'día':'días'} para la próxima catorcena`:'Tu tablero de control',`<button class="ib" data-a="catorcena" aria-label="Editar catorcena">${ic('ajustes')}</button>`)
  +`<div class="mos">${T('gastos','k1','Gastos',peso(Math.round(g)),so?`${so} sin organizar`:pe.n.toLowerCase())}${T('presupuesto','k2','Presupuesto',pr.length?Math.round(pt?pg/pt*100:0)+'%':'–',pr.length?'usado':'ponle límite')}${T('suscripciones','k3','Suscripciones',sm?peso(Math.round(sm)):s.length,de?`${de} por confirmar`:sm?'al mes':'anotadas')}${T('avisos','k4','Avisos',av,av===1?'por ver':'por ver')}${T('ahorro','k5','Ahorro',b.ok?peso(Math.round(Math.max(...escs().map(e=>calc(e,b).mes),0))):'–',b.ok?`al mes, si te lo propones`:'arma un plan')}${T('comparar','k6','Comparar',cm||'–',cm?(cm===1?'servicio':'servicios'):'¿pagas de más?')}</div>`
  +(c?`<button class="card pad" data-a="ve" data-h="marea" style="width:100%"><div class="s">${c.libre<0?'Te faltan en la catorcena':'Libre en la catorcena'}</div><div style="font-size:34px;font-weight:800;letter-spacing:-.03em;${c.libre<0?'color:var(--red)':''}">${peso(Math.abs(Math.round(c.libre)))}</div><div class="s">Entran ${peso(c.ent)}, apartas ${peso(Math.round(c.apa))} y llevas ${peso(Math.round(c.gas))} gastados</div></button>`:`<button class="warn" data-a="catorcena" style="text-align:left"><div class="b">Dime cuándo te pagaron</div><div style="font-size:14px">Con eso calculo cuánto puedes gastar cada catorcena</div></button>`)
  +`<div class="two">${bot('gasto','mas','Gasto')}${bot('ingreso','entra','Ingreso')}</div><div class="card">${liga('dinero','Tarjetas y deudas',cs.length?cs.length+' en total':'Agrega las tuyas',tc.length?'Debes '+peso(suma(tc,x=>x.saldo)):'','tarjetas')}${liga('recibo','Comprobantes','Tickets y capturas','','comprobantes')}</div>`
  +(c&&c.prox.length?`<section><h2>Apartado para esta catorcena</h2><div class="card">${c.prox.map(filaP).join('')}</div></section>`:'')+`<section><h2>Últimos movimientos</h2>${mv.length?`<div class="card">${mv.slice(0,6).map(filaM).join('')}</div>`:vacio('Registra tu primer gasto o ingreso.')}</section>`;
};
H.orbita=(f=>a=>{f(a);const n=campana(),o=$('.oh');if(!o)return;const d=document.createElement('a');d.className='ib cam';d.href='#avisos';d.setAttribute('aria-label',n?`${n} avisos por ver`:'Avisos');d.innerHTML=ic('campana')+(n?`<em>${n}</em>`:'');o.insertBefore(d,o.lastElementChild)})(H.orbita);

(async()=>{
  try{await abrir()}catch(e){$('#v').innerHTML=vacio('Este navegador no deja guardar datos. Si estás en modo privado, abre la app en una ventana normal.');return}
  pinta();nube();let d0=hoy();setInterval(()=>{if(hoy()!==d0){d0=hoy();D.alCambiar()}},6e4);
  try{navigator.storage?.persist?.()}catch(e){}
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
