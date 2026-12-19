'use strict';
/* Anotar: arriba lo claro, donde eliges; abajo lo oscuro, lo que ya quedó. */
let aT='gasto',aF={};
const AT=[['gasto','dinero','Gasté'],['ingreso','entra','Me pagaron'],['abono','deuda','Aboné'],['gas','carro','Gasolina'],['pend','campana','Recordar'],['dia','diario','Mi día'],['gente','gente','Vi a alguien'],['frase','chat','Con una frase']];
const CI={comida:'comida',super:'bolsa',gasolina:'carro',taller:'llave',transporte:'bus',casa:'casa',servicios:'foco',salud:'cruz',ropa:'ropa',ocio:'estrella',subs:'subs',deudas:'deuda',sueldo:'trabajo',comisiones:'estrella',freelance:'proyectos',regalo:'regalo'};
Object.assign(P,{comida:'<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M16 21V3c3 1 4 5 3 9h-3"/>',bolsa:'<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',bus:'<rect x="5" y="4" width="14" height="13" rx="2"/><path d="M5 11h14M8 17v3M16 17v3"/>',casa:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',foco:'<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4z"/>',cruz:'<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>',ropa:'<path d="M8 4l-5 4 2 4 2-1v9h10v-9l2 1 2-4-5-4c-1 3-7 3-8 0z"/>',regalo:'<rect x="4" y="10" width="16" height="10"/><path d="M4 10h16M12 7v13M12 7C9 2 5 6 12 7c7-1 3-5 0 0z"/>',gente:P.gente});
const usoC=ty=>{const n={};for(const m of todos('mov'))if(m.type===ty&&m.date>mas(hoy(),-60))n[m.cat]=(n[m.cat]||0)+1;return cats(ty).filter(c=>!['pago-tarjeta','ahorro','deudas'].includes(c.k)).sort((a,b)=>(n[b.k]||0)-(n[a.k]||0))};
function lineasDia(f){
  const li=[],pon=(h,n,v,s,at,q,ico)=>li.push({h:h||'',n,v,s,at,q,ico});
  for(const m of todos('mov'))if(m.date===f)pon(m.hora,m.note||cat(m.type,m.cat).n,(m.type==='ingreso'?'+':'')+peso(m.amount),[m.note&&cat(m.type,m.cat).n,...datosMov(m)].filter(Boolean).slice(0,2).join(' · '),`data-a="${m.paga?'mov':'mov'}" data-k="${m.id}"`,['qMov',m.id],m.type==='ingreso'?'entra':CI[m.cat]||'dinero');
  for(const t of todos('tiempo'))if(t.date===f)pon(t.hora,uno(t.proy)?.n||'Proyecto',t.h+' h','Tiempo de proyecto',`data-a="tiempo" data-k="${t.id}"`,['qReg',t.id],'reloj');
  for(const k of todos('km'))if(k.date===f)pon(k.hora,'Tablero del auto',kms(k.km)+' km','',`data-a="kmE" data-k="${k.id}"`,['qReg',k.id],'carro');
  for(const e of todos('encuentro'))if(e.date===f)pon('',(e.con||[]).map(i=>uno(i)?.n).filter(Boolean).join(', ')||'Convivencia',TS[e.tipo]?.[2]||'',e.nota||'',`data-a="conE" data-k="${e.id}"`,['qReg',e.id],'gente');
  for(const p of todos('pend'))if(p.creado===f)pon('',p.n,p.amount?peso(p.amount):'',p.done?'Hecho':'Para recordar'+(p.date?': '+corta(p.date).toLowerCase():''),`data-a="abrir" data-r="${p.id}"`,['qReg',p.id],'campana');
  li.sort((a,b)=>b.h.localeCompare(a.h));const d=uno('diario-'+f);if(d&&(d.mood||d.text||d.sueno||d.audios?.length||d.fotos?.length))pon('','Mi día',d.mood?MOOD[d.mood][0]:'',[d.sueno&&`dormí ${d.sueno} h`,d.text&&d.text.replace(/\s+/g,' ').slice(0,60)].filter(Boolean).join(' · '),`data-a="verDia" data-d="${f}"`,null,'diario');
  return li;
}
const chF=(k,v,op)=>`<div class="ch3 cl" role="group">${op.map(([a,l])=>`<button type="button" data-a="aSet" data-k="${k}" data-v="${esc(a)}" class="${String(v)===String(a)?'on':''}" aria-pressed="${String(v)===String(a)}">${esc(l)}</button>`).join('')}</div>`;
function aForm(){
  const h=hoy();
  if(aT==='gasto'||aT==='ingreso'){const l=usoC(aT),c=aF.cat||l[0].k,cs=todos('cuenta').filter(x=>aT==='gasto'||x.tipo!=='credito'),cu=aF.cuenta??defCta(),v=aF.mas?l:l.slice(0,7);
    return `<label class="mon"><span>$</span><input id="am" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(aF.m||'')}" aria-label="${aT==='gasto'?'Cuánto gastaste':'Cuánto te pagaron'}"></label><div class="cas">${v.map(x=>`<button type="button" data-a="aSet" data-k="cat" data-v="${esc(x.k)}" class="${x.k===c?'on':''}" aria-pressed="${x.k===c}">${ic(CI[x.k]||'estrella','currentColor',24)}<span${x.n.length>11?' style="font-size:11px;letter-spacing:-.02em"':''}>${esc(x.n)}</span></button>`).join('')}${l.length>7&&!aF.mas?`<button type="button" data-a="aSet" data-k="mas" data-v="1">${ic('mas','currentColor',24)}<span>Más</span></button>`:''}</div><input class="nt" id="an" autocomplete="off" placeholder="¿En qué? Si quieres" value="${esc(aF.n||'')}" aria-label="Nota">${cs.length>1?chF('cuenta',cu,cs.map(x=>[x.id,x.n])):''}${chF('f',aF.f||h,[[h,'Hoy'],[mas(h,-1),'Ayer'],[mas(h,-2),'Antier']])}<p class="xs" id="ap" aria-live="polite"></p>`}
  if(aT==='pend'){const f=aF.f===undefined?h:aF.f,ar=aF.ar||['planes'];return `<textarea id="an" rows="2" placeholder="¿Qué quieres recordar?" aria-label="Qué quieres recordar">${esc(aF.n||'')}</textarea><div class="lb">¿Cuándo?</div>${chF('f',f,[[h,'Hoy'],[mas(h,1),'Mañana'],[mas(h,7),'En una semana'],['','Sin fecha']])}<div class="lb">¿De qué parte de tu vida?</div><div class="ch3 cl">${areas().map(a=>`<button type="button" data-a="aAr" data-v="${a.k}" class="${ar.includes(a.k)?'on':''}" aria-pressed="${ar.includes(a.k)}">${esc(a.n)}</button>`).join('')}</div><button type="button" class="b" style="min-height:40px;color:var(--acc)" data-a="aPendF">Con monto, repetición y más</button>`}
  if(aT==='dia')return `<div class="stack">${editor(h,uno('diario-'+h)||{})}</div>`;
  if(aT==='frase')return `<form id="tf"><input id="te" value="${esc(tTx)}" autocomplete="off" enterkeyhint="done" placeholder="95 café" aria-label="Escríbelo con tus palabras"><button>Guardar</button></form><div id="pz" aria-live="polite"></div><div class="modo" role="group" aria-label="Guardar como">${MODOS.map(([k,l])=>`<button data-a="modo" data-k="${k}">${l}</button>`).join('')}</div>`;
  return '';
}
V.anotar=x=>{
  if(x==='frase')aT='frase';const h=hoy(),f=tF||h,li=lineasDia(f),g=suma(todos('mov').filter(m=>m.date===f&&m.type==='gasto'),m=>m.amount),bt=['gasto','ingreso','pend'].includes(aT);
  return `<section class="yang"><h1>¿Qué pasó?</h1><div class="tips">${AT.map(([k,i,l])=>`<button data-a="aTipo" data-k="${k}" class="${aT===k?'on':''}" aria-pressed="${aT===k}">${ic(i,'currentColor',22)}<span>${l}</span></button>`).join('')}</div>${aForm()}</section>
  <div class="yy"><svg aria-hidden="true" viewBox="0 0 390 110" preserveAspectRatio="none"><path d="M0 110V52C60 -8 150 -8 195 52C240 112 330 112 390 52V110Z" fill="#17131F"/></svg><i class="p1"></i><i class="p2"></i>${bt?`<button class="ok" data-a="aOk">${ic('ok','currentColor',26)}Guardar</button>`:''}</div>
  <section class="yin"><div class="top"><div><h2>${corta(f)}</h2><div class="xs">${li.length?`${li.length} ${li.length===1?'cosa anotada':'cosas anotadas'}${g?`, gastaste ${peso(g)}`:''}`:'Nada anotado todavía'}</div></div><div style="display:flex;gap:6px"><button class="ib" data-a="tDia" data-n="-1" aria-label="Día anterior">${ic('izq')}</button>${f<h?`<button class="ib" data-a="tDia" data-n="1" aria-label="Día siguiente">${ic('der')}</button>`:''}</div></div>
  ${li.map(l=>`<div class="reg"><button class="g" ${l.at}>${ic(l.ico,'#C9B3FF',24)}<span class="g"><span class="b">${esc(l.n)}</span>${l.s?`<span class="xs">${esc(l.s)}</span>`:''}</span><span class="b">${l.v}</span></button>${l.q?`<button class="qx" data-a="${l.q[0]}" data-k="${l.q[1]}" aria-label="Quitar ${esc(l.n)}">×</button>`:''}</div>`).join('')}<a class="cop" href="#cambios" style="align-self:flex-start">${ic('vuelta','currentColor',18)}Historial y deshacer</a></section>`;
};
V.ticket=()=>V.anotar('frase');
function aPista(){const e=$('#ap');if(!e)return;const v=num($('#am').value),c=aF.cat||usoC(aT)[0].k;if(!v){e.textContent='';return}const m={type:aT,amount:v,cat:c,note:cap((aF.n||'').trim()),date:aF.f||hoy(),hora:ahora()};e.textContent=datosMov(m,1).slice(0,2).join(' · ')}
H.anotar=H.ticket=()=>{
  if(aT==='frase'){tkPinta();const i=$('#te');if(i)i.oninput=()=>{tTx=i.value;tkPinta()}}
  const m=$('#am'),n=$('#an');if(m)m.oninput=()=>{aF.m=m.value;aPista()};if(n)n.oninput=()=>{aF.n=n.value;aPista()};aPista();for(const x of[m,n])if(x&&x.tagName==='INPUT')x.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();G.aOk()}};
};
Object.assign(G,{
  aTipo:d=>{if(d.k==='abono')return G.abonarA();if(d.k==='gas')return fCarga();if(d.k==='gente')return fConv();aT=d.k;aF={};if(location.hash==='#ticket')return ir('anotar');pinta()},
  aSet:d=>{aF[d.k]=d.v;if(d.k==='cat'&&d.v==='gasolina'&&!num(aF.m||''))return fCarga();pinta()},aAr:d=>{const a=aF.ar||['planes'];aF.ar=a.includes(d.v)?a.filter(x=>x!==d.v):[...a,d.v];pinta()},aPendF:()=>fPend(null,{n:aF.n||'',date:aF.f===undefined?hoy():aF.f,areas:aF.ar||['planes'],creado:hoy()}),
  aOk:()=>{
    const h=hoy();if(aT==='pend'){const n=(aF.n||'').trim();if(!n)return toast('Escribe qué quieres recordar');const ar=aF.ar?.length?aF.ar:['planes'];poner('pend',{n:cap(n),tipo:'tarea',area:ar.find(a=>a!=='dinero')||ar[0],areas:ar,date:aF.f===undefined?h:aF.f,repeat:'',amount:'',done:false,fotos:[],creado:h});toast('Ya gira en tu Órbita')}
    else{const v=num(aF.m||'');if(!v){$('#am').focus();return toast('¿Cuánto fue?')}const c=aF.cat||usoC(aT)[0].k;guardarMov({type:aT,amount:v,cat:c,area:cat(aT,c).ar||'dinero',note:cap((aF.n||'').trim()),date:aF.f||h,hora:!aF.f||aF.f===h?ahora():'',cuenta:aF.cuenta??defCta(),fotos:[]});toast(`Guardado: ${peso(v)} en ${cat(aT,c).n}`)}
    aF={};tF='';pinta()},
  qMov:d=>{const n=uno(d.k)?.note;quitaMov(d.k);toast('Quité '+(n||'ese movimiento'));pinta()},qReg:d=>{const r=uno(d.k);quitar(d.k);if(D.m.get(d.k).tipo==='km')cambiarAj({km:lecturas().pop()?.k||''});toast('Quité '+(r.n||'ese registro'));pinta()}
});
