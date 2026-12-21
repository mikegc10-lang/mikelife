const CACHE='mikelife-8';
const SHELL=['./','./index.html','./estilo.css','./supabase.js','./datos.js','./app.js','./vivo.js','./control.js','./deudas.js','./vida.js','./anotar.js','./auto.js','./auto3d.js','./analiza.js','./mas.js','./agenda.js','./arranque.js','./titulo.woff2','./mono.woff2','./mono5.woff2','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&/^(mikelife|mis-proyectos)/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
/* Primero lo guardado: abre al instante aunque no haya señal. Si algo falla, nunca deja la pantalla de error. */
const SIN='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mi vida</title><body style="font:17px -apple-system,system-ui,sans-serif;background:#0F3B2E;color:#E4F6EC;padding:64px 28px"><h2>No pude abrir la app</h2><p>Parece que no hay internet en este momento. Tus datos siguen guardados en el teléfono.</p><button onclick="location.reload()" style="font:inherit;font-weight:700;margin-top:16px;padding:14px 24px;border:0;border-radius:24px;background:#C9B3FF;color:#22113B">Intentar de nuevo</button>';
const guardado=async u=>(await (await caches.open(CACHE)).match(u,{ignoreSearch:true}))||caches.match(u,{ignoreSearch:true});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate')return e.respondWith((async()=>{
    const h=await guardado('./index.html');if(h)return h;
    try{const n=await fetch(new URL('./index.html',location).href,{cache:'reload'});if(n.ok)(await caches.open(CACHE)).put('./index.html',n.clone());return n}
    catch(x){return new Response(SIN,{headers:{'Content-Type':'text/html; charset=utf-8'}})}})());
  e.respondWith((async()=>{const h=await guardado(r);if(h)return h;try{return await fetch(r)}catch(x){return new Response('',{status:504})}})());
});
