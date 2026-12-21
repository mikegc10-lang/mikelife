# Mi vida

App personal para el teléfono. **Hoy** (antes Órbita) muestra proyectos, planes y recordatorios del día; los pagos solo entran cuando urgen. **Dinero** dice cuánto tienes, debes y necesitas. **Anotar** registra todo y permite deshacer. También hay mes, proyectos por días, amigos, auto en 3D, diario y datos para analizar.

- Funciona sin internet. Todo se guarda en el teléfono y se copia a Supabase al iniciar sesión.
- `datos.js` guarda, sincroniza y lleva el historial para deshacer; `app.js` pantallas base; `vivo.js` cálculos y lectura de frases; `control.js` gastos, suscripciones, presupuesto y avisos; `deudas.js` Dinero y deudas; `vida.js` Órbita, Proyectos y Amigos; `anotar.js` Anotar; `auto.js` Auto; `analiza.js` explorador y descargas; `mas.js` registro, detalle de gastos, frases y modo noche; `arranque.js` inicia todo.
- `auto3d.js` se genera desde `fuente/auto3d.src.js` con three y esbuild. Es un modelo propio, no el oficial de SEAT.
- `supabase/migrations` tiene la estructura de la base. La llave que aparece en `datos.js` es la pública; cada renglón solo lo ve su dueño.
- Al publicar un cambio hay que subir el número de `CACHE` en `sw.js` para que el teléfono lo tome.
- La app anterior, Mis Proyectos, está en la rama `mis-proyectos-original`.
- Antes de cada publicación corre `python3 version.py`: sube la versión de los archivos para que el teléfono baje la nueva.
