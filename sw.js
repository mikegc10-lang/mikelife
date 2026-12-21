const CACHE='mikelife-7';
const SHELL=['./','./index.html','./estilo.css','./supabase.js','./datos.js','./app.js','./vivo.js','./control.js','./deudas.js','./vida.js','./anotar.js','./auto.js','./auto3d.js','./analiza.js','./mas.js','./agenda.js','./arranque.js','./titulo.woff2','./mono.woff2','./mono5.woff2','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&/^(mikelife|mis-proyectos)/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
/* Primero lo guardado: abre al instante aunque no haya señal. Cada versión nueva cambia CACHE. */
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(r.mode==='navigate'?'./index.html':r,{ignoreSearch:true})).then(h=>h||fetch(r)));
});
