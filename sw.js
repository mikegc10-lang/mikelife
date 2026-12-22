const VER='10',CACHE='mikelife-'+VER;
const SHELL=['./', './index.html', './auto3d.js', './titulo.woff2', './mono.woff2', './mono5.woff2', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './estilo.css?v=10', './supabase.js?v=10', './datos.js?v=10', './app.js?v=10', './vivo.js?v=10', './control.js?v=10', './deudas.js?v=10', './vida.js?v=10', './anotar.js?v=10', './auto.js?v=10', './analiza.js?v=10', './mas.js?v=10', './agenda.js?v=10', './arranque.js?v=10'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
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
  e.respondWith((async()=>{const h=await caches.match(r);if(h)return h;try{const n=await fetch(r);if(n.ok&&u.search)(await caches.open(CACHE)).put(r,n.clone());return n}catch(x){return new Response('',{status:504})}})());
});
