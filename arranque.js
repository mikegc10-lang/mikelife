'use strict';
(async()=>{
  try{await abrir()}catch(e){$('#v').innerHTML=vacio('Este navegador no deja guardar datos. Si estás en modo privado, abre la app en una ventana normal.');return}
  J.no=1;migraDeudas();planesListos();J.no=0;pinta();nube();let d0=hoy();setInterval(()=>{if(hoy()!==d0){d0=hoy();D.alCambiar()}},6e4);
  try{navigator.storage?.persist?.()}catch(e){}
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
