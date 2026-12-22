'use strict';window.VER='11';
(async()=>{
  try{await abrir()}catch(e){$('#v').innerHTML=vacio('Este navegador no deja guardar datos. Si estás en modo privado, abre la app en una ventana normal.');return}
  J.no=1;migraDeudas();planesListos();J.no=0;pinta();nube();let d0=hoy();setInterval(()=>{if(hoy()!==d0){d0=hoy();D.alCambiar()}},6e4);
  try{navigator.storage?.persist?.()}catch(e){}
  if('serviceWorker'in navigator){const habia=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{const u=()=>r.update().catch(()=>{});addEventListener('visibilitychange',()=>{if(!document.hidden)u()});setInterval(u,30*6e4)}).catch(()=>{});let ya_=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!habia||ya_)return;ya_=1;const ir_=()=>{const a=document.activeElement;if(dlg.open||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))||tE&&tras.f)return setTimeout(ir_,4000);location.reload()};ir_()})}
})();
