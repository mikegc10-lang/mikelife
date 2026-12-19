'use strict';
/* Guarda todo en el teléfono (IndexedDB) y lo copia a Supabase cuando hay internet. */
const SB_URL='https://iahcjlriccfjnefcxaql.supabase.co',SB_KEY='sb_publishable_hK53bh0t8B6KBD4G2F-eLw_2UQ1KO9d';
const sb=window.supabase?window.supabase.createClient(SB_URL,SB_KEY,{auth:{storageKey:'mikelife-auth'}}):null;
const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,12);
const D={m:new Map(),db:null,user:null,estado:'local',error:'',alCambiar:()=>{}};
const rq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=(s,modo='readonly')=>D.db.transaction(s,modo).objectStore(s);
async function abrir(){
  const r=indexedDB.open('mikelife',1);
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('reg',{keyPath:'id'});d.createObjectStore('files',{keyPath:'id'});d.createObjectStore('meta')};
  D.db=await rq(r);
  for(const x of await rq(tx('reg').getAll()))D.m.set(x.id,x);
  J.lista=await rq(tx('meta').get('cambios'))||[];
  if(D.m.size&&!await rq(tx('meta').get('antes-v5')))await rq(tx('meta','readwrite').put([...D.m.values()],'antes-v5'));
}
const meta=k=>rq(tx('meta').get(k)),setMeta=(k,v)=>rq(tx('meta','readwrite').put(v,k));
const uno=id=>{const r=D.m.get(id);return r&&!r.borrado?{...r.datos,id}:null};
const todos=tipo=>{const o=[];for(const r of D.m.values())if(r.tipo===tipo&&!r.borrado)o.push({...r.datos,id:r.id});return o};
/* Historial: cada cambio se puede deshacer */
const J={lote:null,lista:[],no:0};
const NOJ=new Set(['visto','nosub']);
function anotaJ(r){
  if(J.no||NOJ.has(r.tipo))return;const v=D.m.get(r.id);
  if(!J.lote){J.lote={id:uid(),t:Date.now(),ant:{},des:{}};setTimeout(cierraJ,0)}
  if(!(r.id in J.lote.ant))J.lote.ant[r.id]=v?{...v}:null;J.lote.des[r.id]={e:r.editado,s:r.datos?.saldo};
}
function cierraJ(){
  const l=J.lote;J.lote=null;if(!l)return;const ids=Object.keys(l.ant),u=J.lista[J.lista.length-1],r=D.m.get(ids[0]);
  l.n=nombreJ(l);
  if(ids.length===1&&u&&['diario','nota','ajustes'].includes(r?.tipo)&&Object.keys(u.ant).join()===ids[0]&&l.t-u.t<12e4){u.des=l.des;u.t=l.t}else J.lista.push(l);
  J.lista=J.lista.slice(-60);setMeta('cambios',J.lista).catch(()=>{});if(!l.dicho&&l.ver)avisaJ(l);
}
function nombreJ(l){
  const NT={mov:'Movimiento',pend:'Pendiente',cuenta:'Cuenta o deuda',proyecto:'Proyecto',persona:'Persona',encuentro:'Contacto',tiempo:'Tiempo',km:'Kilómetros',diario:'Diario',ajustes:'Ajustes',presu:'Límite',comp:'Comprobante',comparo:'Comparación',esc:'Plan de ahorro',dia:'Tipo de día',area:'Área',cat:'Categoría',nota:'Nota',ysi:'Idea',semana:'Plan social'},ks=Object.keys(l.ant),o=['mov','pend','proyecto','persona','encuentro','cuenta'];
  const k=ks.sort((a,b)=>{const p=x=>{const i=o.indexOf(D.m.get(x)?.tipo);return i<0?9:i};return p(a)-p(b)})[0],r=D.m.get(k),q=r?.datos||{},ant=l.ant[k];
  l.ver=['mov','pend','proyecto','persona','encuentro','cuenta','tiempo','km'].includes(r?.tipo);
  return{q:(NT[r?.tipo]||'Cambio')+(q.n||q.note?': '+(q.n||q.note):''),v:r?.borrado?'Borraste':!ant||ant.borrado?'Agregaste':q.done&&!ant.datos.done?'Marcaste hecho':'Cambiaste',m:q.amount||'',k:ks.length};
}
function deshacer(id){
  const i=J.lista.findIndex(x=>x.id===id),l=J.lista[i];if(!l)return false;J.no=1;
  for(const k in l.ant){const a=l.ant[k],c=D.m.get(k),d=l.des[k];if(!c)continue;
    if(a&&c.tipo==='cuenta'&&c.editado!==d.e&&!c.borrado&&d.s!==undefined){const s=Math.round(((+c.datos.saldo||0)+(+a.datos.saldo||0)-(+d.s||0))*100)/100;escribir({...c,datos:{...c.datos,saldo:s},editado:Math.max(Date.now(),c.editado+1),sucio:1})}
    else escribir({...(a||{...c,borrado:true}),editado:Math.max(Date.now(),c.editado+1),sucio:1})}
  J.no=0;J.lista.splice(i,1);setMeta('cambios',J.lista).catch(()=>{});return true;
}
function escribir(r){
  anotaJ(r);D.m.set(r.id,r);
  rq(tx('reg','readwrite').put(r)).catch(()=>toast('No se pudo guardar. Revisa el espacio del teléfono.'));
  clearTimeout(escribir.t);escribir.t=setTimeout(sync,1500);
}
function poner(tipo,datos,id=uid()){
  const d={...datos};delete d.id;const v=D.m.get(id);
  escribir({id,tipo,datos:d,borrado:false,editado:Math.max(Date.now(),(v?.editado||0)+1),sucio:1});return id;
}
const cambiar=(id,c)=>{const r=D.m.get(id);if(r)poner(r.tipo,{...r.datos,...c},id)};
function quitar(id){const r=D.m.get(id);if(r)escribir({...r,borrado:true,editado:Math.max(Date.now(),r.editado+1),sucio:1})}
function revivir(id){const r=D.m.get(id);if(r)escribir({...r,borrado:false,editado:r.editado+1,sucio:1})}

/* Archivos */
const urls=new Map();
async function guardarArchivo(blob){
  const id=uid(),buf=await blob.arrayBuffer();
  await rq(tx('files','readwrite').put({id,buf,type:blob.type||'application/octet-stream',up:0}));
  clearTimeout(escribir.t);escribir.t=setTimeout(sync,1500);return id;
}
async function urlArchivo(id){
  if(urls.has(id))return urls.get(id);
  let f=await rq(tx('files').get(id));
  if(!f&&D.user&&navigator.onLine){
    const{data}=await sb.storage.from('archivos').download(D.user.id+'/'+id);
    if(data){f={id,buf:await data.arrayBuffer(),type:data.type,up:1};await rq(tx('files','readwrite').put(f))}
  }
  if(!f)return null;
  const u=URL.createObjectURL(new Blob([f.buf],{type:f.type}));urls.set(id,u);return u;
}
async function achicar(file){
  if(!/^image\//.test(file.type))throw Error('no es imagen');
  const u=URL.createObjectURL(file);
  try{
    const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
    const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
    return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/jpeg',.82));
  }finally{URL.revokeObjectURL(u)}
}

/* Nube */
let corriendo=false,otra=false;
async function sync(){
  if(!sb||!D.user||!D.db)return;
  if(!navigator.onLine){pon('espera');return}
  if(corriendo){otra=true;return}
  corriendo=true;pon('subiendo');let cambio=false;
  try{
    const yo=D.user.id;
    const ks=await rq(tx('files').getAllKeys());
    for(const k of ks){const f=await rq(tx('files').get(k));if(f.up)continue;
      const{error}=await sb.storage.from('archivos').upload(yo+'/'+k,new Blob([f.buf],{type:f.type}),{upsert:true,contentType:f.type});
      if(error)throw error;f.up=1;await rq(tx('files','readwrite').put(f))}
    const suc=[...D.m.values()].filter(r=>r.sucio);
    for(let i=0;i<suc.length;i+=200){
      const parte=suc.slice(i,i+200);
      const{error}=await sb.from('registros').upsert(parte.map(r=>({user_id:yo,id:r.id,tipo:r.tipo,datos:r.datos,borrado:r.borrado,editado:r.editado})),{onConflict:'user_id,id'});
      if(error)throw error;
      for(const r of parte){const a=D.m.get(r.id);if(a.editado===r.editado){const n={...a,sucio:0};D.m.set(r.id,n);await rq(tx('reg','readwrite').put(n))}}
    }
    let cur=await meta('cursor-'+yo)||'1970-01-01T00:00:00Z';
    for(;;){
      const{data,error}=await sb.from('registros').select('id,tipo,datos,borrado,editado,recibido').gt('recibido',cur).order('recibido').limit(500);
      if(error)throw error;
      for(const x of data){const a=D.m.get(x.id);if(a&&a.editado>=x.editado)continue;
        const n={id:x.id,tipo:x.tipo,datos:x.datos,borrado:x.borrado,editado:x.editado,sucio:0};D.m.set(x.id,n);await rq(tx('reg','readwrite').put(n));cambio=true}
      if(data.length){cur=data[data.length-1].recibido;await setMeta('cursor-'+yo,cur)}
      if(data.length<500)break;
    }
    D.error='';pon('listo');
  }catch(e){D.error=String(e?.message||e);pon(navigator.onLine?'error':'espera')}
  corriendo=false;if(cambio)D.alCambiar();
  if(otra){otra=false;setTimeout(sync,300)}
}
function pon(e){D.estado=e;const x=document.getElementById('nube');if(x)x.textContent=textoNube()}
const textoNube=()=>!D.user?'Solo en este teléfono':{subiendo:'Guardando en la nube…',listo:'Todo guardado en la nube',espera:'Sin internet. Se sube al volver la conexión',error:'No se pudo subir: '+D.error,local:'Conectando…'}[D.estado];
function nube(){
  if(!sb)return;
  sb.auth.onAuthStateChange((ev,s)=>{const antes=D.user?.id;D.user=s?.user||null;if(D.user&&antes!==D.user.id)setTimeout(sync,0);if(antes!==D.user?.id)setTimeout(()=>D.alCambiar(),0)});
  addEventListener('online',sync);addEventListener('offline',()=>pon('espera'));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
}
