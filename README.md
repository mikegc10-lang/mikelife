# Mi vida

App personal para el teléfono: tiempo, proyectos, relaciones, dinero y diario en un solo lugar.

- **En línea:** https://mikegc10-lang.github.io/mikelife/
- **Versión actual:** 36 (28 de diciembre de 2026)
- Se instala desde Safari con *Compartir → Agregar a pantalla de inicio*.
- Funciona sin internet. Todo se guarda en el teléfono y se copia a Supabase cuando inicias sesión.

---

## Pestañas

La barra de abajo tiene tres pestañas: **Agenda · Captura · Proyectos**. La app abre en **Captura**.

### Agenda

**Vista del mes (lo primero que ves)**
- Arriba, el mes en grande y, a la derecha, el botón de día/noche y las flechas ‹ ›.
- Debajo, la frase del día completa, a todo lo ancho, con su autor.
- Dos botones de filtro: **Clasificación** a la izquierda y **Proyecto** a la derecha. Cada uno abre una lista; "Todas" o "Todos" quita el filtro.
- El calendario va en un recuadro y solo marca **hitos**:
  - ◆ **Entrega:** la fecha de entrega de un proyecto.
  - ○ **Meta:** el día de la última actividad con fecha de cada meta.
  - ▬ **Evaluación:** pendientes de tipo *Evaluación o entrega*, o con palabras como examen, presentación o entrega.
- Tocar un día abre la vista del día. Abajo sigue la lista de lo que viene.

**Vista del día**
- "‹ Mes" para regresar, el día como título, botón de tamaño (zoom) y botón de día/noche.
- La **semana** del día elegido, de lunes a domingo.
- La fila **Mi día**, con el tipo de día y la entrada a rutinas.
- **Organizador de horas (time blocking):**
  - Es una caja que se desliza con el dedo hacia arriba y hacia abajo.
  - Empieza a las **6 a.m.**, o una hora antes de la primera actividad si hay algo más temprano. La hora se cambia en el botón de tamaño: de 4 a 8 a.m.
  - "**+**" agrega una actividad.
  - "**N por acomodar**" abre una burbuja con lo que no tiene hora. Arrastras una actividad a la hora, o la tocas y luego tocas la hora.
  - El botón del reloj cambia los cortes: cada 15, 30 o 45 minutos, o por hora.
  - Si mantienes presionado un bloque, lo mueves. Si lo tocas, editas nombre, clasificación, color, hora y duración.

**Mi día (hoja con dos páginas)**
1. **Tus días:** eliges una rutina y tocas los días del calendario en que la haces. Un día puede tener varias rutinas, y "Quitar rutinas" las limpia.
2. **Arma tus días:** tiene tres secciones.
   - **Actividades:** hay dos tipos. *Sencilla*: nombre, clasificación y horario. *De proyecto*: además, color y el proyecto al que pertenece. El horario es *cuánto tarda* (botones de 5 a 90 min o un número) o *inicio y fin*, en dos cajas separadas.
   - **Configuraciones:** un conjunto de actividades en orden, con su tiempo esperado (por ejemplo, Mañana = 35 min).
   - **Rutinas:** una o más configuraciones dentro de un horario (por ejemplo, Trabajo de 10 a 22). Muestra la hora de cada actividad, avisa si no cabe en el horario, y tiene tipo de día, color, ícono y repetición semanal (se pone sola en las próximas 4 semanas).

  Todo se puede editar, duplicar y borrar.

### Captura

- Tarjetas para anotar rápido: Recordar, Diario, Dinero, Sueño, Vi a alguien, Aboné, Gasolina y **Frase del día** (con autor, fuente y una idea para hoy).
- Desde las 6 p.m. aparece **Cierra tu día**, con 3 pasos. Cada paso avanza solo cuando terminas:
  1. Lo de hoy: marcar lo hecho o pasarlo a mañana. Cada actividad dice de qué proyecto es.
  2. Dinero de hoy: al marcar "Ya está todo" pasa al diario.
  3. Diario con chequeo: al contestar una pregunta baja a la siguiente.

### Proyectos

1. **Mi Diario** en una tarjeta delgada, con el botón para cerrar el día. Los fueguitos van del 1 a la izquierda al 5 a la derecha: al elegir uno se encienden en orden hasta ese, todos con el color de esa intensidad, y en el 5 cae un rayo sobre la flama.
2. Un rectángulo dividido en dos: **Proyectos** a la izquierda y **De siempre** a la derecha (Amigos, Auto y Análisis del diario).
3. **Tus proyectos:**
   - Todos los proyectos, agrupados por clasificación en orden de prioridad.
   - "Ordenar", o mantener presionado un proyecto, permite cambiar su orden dentro de su grupo.
4. **Tus pasos · Avances:** cada proyecto muestra un camino dividido por metas que se llena con tu avance, el % grande y un marcador en la meta donde vas.

**Dentro de cada proyecto**
- Arriba, *Abrir [app]* y *Editar* en la misma línea.
- Después: datos, **misión** y el **trayecto de metas**. Las metas se pliegan o se abren, y la app recuerda cómo las dejaste.
- **Nueva meta:** *Guardar* o *Planear con Claude*. Claude propone actividades y tú autorizas cuáles se agregan y se programan.

**Actividades de varios días:** si un paso dice "por 3 días" (o tiene `dias`), se muestra como *Revisar X · Proyecto · día 1/3*. Al marcarlo hecho pasa al día 2 de mañana, y solo se cierra en el último día.

**Amigos:** burbujas con foto, apodo o iniciales. El aro de color indica qué tan alejados están. Al tocar una burbuja se abre su perfil.

---

## Clasificaciones

Las usan actividades y proyectos. 1 es la de mayor prioridad (no es urgencia).

| # | Clasificación | Incluye |
|---|---|---|
| 1 | Salud y energía | Ejercicio, sueño, alimentación, médicos, descanso mental |
| 2 | Trabajo y desarrollo | Trabajo, proyectos, aprendizaje profesional, gestión de dinero |
| 3 | Relaciones y entorno | Familia, amigos, networking, mantenimiento del hogar y pertenencias |
| 4 | Crecimiento y ocio | Hobbies, proyectos personales sin fines de lucro, tiempo libre sin culpa |
| 5 | Logística | Tareas operativas de 15 min o menos: responder mensajes, organizar la semana |

El orden de prioridad se cambia en **Ajustes → Tus clasificaciones**. Si una actividad no tiene color propio, usa el de su clasificación.

---

## Diario

- **Fueguitos animados:** naranja es lo peor; azul intenso con aura eléctrica es lo mejor.
- **Chequeo de hoy:**
  - Cuerpo: energía, movimiento, agua y comida.
  - Mente: estrés y lo que te dio vueltas.
  - Emociones: las que sentiste y algo que agradeces.
  - Aprendizaje: lo que aprendiste y minutos de lectura.
- **Análisis:** promedio, racha, línea de ánimo, día de la semana, turno contra descanso, sueño, chequeo y hallazgos.

---

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Carga todo; los archivos llevan su huella `?h=` |
| `arranque.js` | Inicia la app y el service worker; guarda `window.VER` |
| `datos.js` | Guarda en IndexedDB, sincroniza con Supabase y lleva el historial para deshacer |
| `app.js` | Pantallas base, formularios, hojas, fueguitos, clasificaciones, Mes y diario |
| `agenda.js` | Agenda (mes y día), organizador de horas, Mi día (actividades, configuraciones, rutinas) |
| `vida.js` | Proyectos, metas, avances, Claude, amigos y perfiles, análisis del diario, cierre del día |
| `anotar.js` | Captura |
| `mas.js` | Frases, registro, ajustes, modo noche |
| `vivo.js`, `control.js`, `deudas.js`, `analiza.js`, `auto.js` | Cálculos, gastos, deudas, explorador de datos, auto |
| `auto3d.js` | Se genera desde `fuente/auto3d.src.js` con three y esbuild (modelo propio, no el oficial de SEAT) |
| `estilo.css` | Todos los estilos |
| `sw.js` | Lo genera `version.py`. La página se pide primero a la red y, si tarda más de 4 s, sale de la copia guardada. El resto se toma de la copia; solo baja lo que cambió, uno por uno y con reintentos |
| `supabase/migrations` | Estructura de la base. La llave de `datos.js` es la pública; cada renglón solo lo ve su dueño |

### Tipos de dato que se guardan

`pend`, `proyecto` (con `tasks`, `cls`, `orden`, `mision`), `mov`, `diario`, `dia` (`tipo`, `cfgs`, `proys`), `actividad`, `conjunto` (configuración), `plantilla` (rutina), `persona`, `encuentro`, `ajustes` (`prioCls`, `ini0`, `zoom`, `gran`…).

---

## Publicar un cambio

```bash
python3 version.py        # sube la versión y la huella de cada archivo y regenera sw.js
git add -A && git commit -m "..." && git push origin HEAD:main
```

GitHub Pages publica en uno o dos minutos. En el teléfono hay que cerrar y abrir la app (con buena señal la primera vez) o usar **Ajustes → Buscar actualización**.

La app anterior, Mis Proyectos, está en la rama `mis-proyectos-original`.
