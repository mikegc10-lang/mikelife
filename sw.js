const VER='12',CACHE='mikelife-'+VER;
const SHELL=['./auto3d.js?h=3370daa9', './titulo.woff2?h=bfdc8b35', './mono.woff2?h=1a0430d4', './mono5.woff2?h=f425382c', './manifest.webmanifest?h=268357a1', './icon-180.png?h=9898d7c5', './icon-192.png?h=d1131c5e', './icon-512.png?h=07884232', './estilo.css?h=6ef6ea67', './supabase.js?h=8001c92b', './datos.js?h=65b7e443', './app.js?h=71bc7aa0', './vivo.js?h=3c6d3aeb', './control.js?h=7beab002', './deudas.js?h=9689245e', './vida.js?h=67bcc30c', './anotar.js?h=4a99caff', './auto.js?h=268790a3', './analiza.js?h=a15699eb', './mas.js?h=01a169c9', './agenda.js?h=237feb83', './arranque.js?h=057dad99'];
/* Solo baja lo que cambió (cada archivo lleva su huella), uno por uno y con reintentos: sirve con internet lento. */
const baja=async(u,n=3)=>{for(let i=0;i<n;i++){try{const r=await fetch(u,{cache:'no-store'});if(r.ok)return r}catch(x){}await new Promise(o=>setTimeout(o,1500*(i+1)))}throw new Error('sin red: '+u)};
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);
  for(const u of SHELL){if(await c.match(u))continue;const v=await caches.match(u);await c.put(u,v||await baja(u))}
  await c.put('./index.html',await baja('./index.html'));self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&/^(mikelife|mis-proyectos)/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='ya')self.skipWaiting()});
const SIN='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mi vida</title><body style="font:17px -apple-system,system-ui,sans-serif;background:#0F3B2E;color:#E4F6EC;padding:64px 28px"><h2>No pude abrir la app</h2><p>Parece que no hay internet. Tus datos siguen guardados en el teléfono.</p><button onclick="location.reload()" style="font:inherit;font-weight:700;margin-top:16px;padding:14px 24px;border:0;border-radius:24px;background:#C9B3FF;color:#22113B">Intentar de nuevo</button>';
const html=()=>({headers:{'Content-Type':'text/html; charset=utf-8'}});
/* La página siempre se pide nueva (si hay señal en 4 s); los archivos llevan su versión en el nombre. */
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate')return e.respondWith((async()=>{
    const c=await caches.open(CACHE),red=fetch(new URL('./index.html',location).href,{cache:'no-store'}).then(n=>{if(n.ok)c.put('./index.html',n.clone());return n});
    try{return await Promise.race([red,new Promise((_,no)=>setTimeout(no,4000))])}catch(x){const h=await c.match('./index.html')||await caches.match('./index.html',{ignoreSearch:true});if(h)return h;try{return await red}catch(y){return new Response(SIN,html())}}})());
  e.respondWith((async()=>{const h=await caches.match(r)||(!u.search&&await caches.match(r,{ignoreSearch:true}));if(h)return h;try{const n=await fetch(r);if(n.ok&&u.search)(await caches.open(CACHE)).put(r,n.clone());return n}catch(x){return new Response('',{status:504})}})());
});
