# Uso: python3 version.py  -> sube la versión en index.html y sw.js
import re
h=open('index.html').read();w=open('sw.js').read()
v=int(re.search(r"VER='(\d+)'",w).group(1))+1 if "VER='" in w else 9
import hashlib
hs=lambda f:hashlib.sha1(open(f,'rb').read()).hexdigest()[:8]
a=open('arranque.js').read();a=re.sub(r"window.VER='\d+';",'',a);open('arranque.js','w').write(a.replace("'use strict';",f"'use strict';window.VER='{v}';",1))
h=re.sub(r'(src|href)="([a-z0-9]+\.(?:js|css))(?:\?[vh]=[0-9a-z]+)?"',lambda m:f'{m.group(1)}="{m.group(2)}?h={hs(m.group(2))}"',h)
open('index.html','w').write(h)
files=re.findall(r'(?:src|href)="([a-z0-9]+\.(?:js|css)\?h=[0-9a-f]+)"',h)
fijos=['./'+f+'?h='+hs(f) for f in ['auto3d.js','titulo.woff2','mono.woff2','mono5.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']]
sw=f"""const VER='{v}',CACHE='mikelife-'+VER;
const SHELL={fijos+['./'+f for f in files]!r};
/* Solo baja lo que cambió (cada archivo lleva su huella), uno por uno y con reintentos: sirve con internet lento. */
const baja=async(u,n=3)=>{{for(let i=0;i<n;i++){{try{{const r=await fetch(u,{{cache:'no-store'}});if(r.ok)return r}}catch(x){{}}await new Promise(o=>setTimeout(o,1500*(i+1)))}}throw new Error('sin red: '+u)}};
self.addEventListener('install',e=>e.waitUntil((async()=>{{const c=await caches.open(CACHE);
  for(const u of SHELL){{if(await c.match(u))continue;const v=await caches.match(u);await c.put(u,v||await baja(u))}}
  await c.put('./index.html',await baja('./index.html'));self.skipWaiting()}})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&/^(mikelife|mis-proyectos)/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{{if(e.data==='ya')self.skipWaiting()}});
const SIN='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mi vida</title><body style="font:17px -apple-system,system-ui,sans-serif;background:#0F3B2E;color:#E4F6EC;padding:64px 28px"><h2>No pude abrir la app</h2><p>Parece que no hay internet. Tus datos siguen guardados en el teléfono.</p><button onclick="location.reload()" style="font:inherit;font-weight:700;margin-top:16px;padding:14px 24px;border:0;border-radius:24px;background:#C9B3FF;color:#22113B">Intentar de nuevo</button>';
const html=()=>({{headers:{{'Content-Type':'text/html; charset=utf-8'}}}});
/* La página siempre se pide nueva (si hay señal en 4 s); los archivos llevan su versión en el nombre. */
self.addEventListener('fetch',e=>{{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate')return e.respondWith((async()=>{{
    const c=await caches.open(CACHE),red=fetch(new URL('./index.html',location).href,{{cache:'no-store'}}).then(n=>{{if(n.ok)c.put('./index.html',n.clone());return n}});
    try{{return await Promise.race([red,new Promise((_,no)=>setTimeout(no,4000))])}}catch(x){{const h=await c.match('./index.html')||await caches.match('./index.html',{{ignoreSearch:true}});if(h)return h;try{{return await red}}catch(y){{return new Response(SIN,html())}}}}}})());
  e.respondWith((async()=>{{const h=await caches.match(r)||(!u.search&&await caches.match(r,{{ignoreSearch:true}}));if(h)return h;try{{const n=await fetch(r);if(n.ok&&u.search)(await caches.open(CACHE)).put(r,n.clone());return n}}catch(x){{return new Response('',{{status:504}})}}}})());
}});
"""
open('sw.js','w').write(sw);print('versión',v)
