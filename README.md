# Mi vida

App personal para el teléfono. **Órbita** muestra lo urgente, **Dinero** dice cuánto tienes, debes y necesitas, y qué conviene hacer, y **Ticket** registra lo que escribes como hablas. También tiene mes, tarjetas, comprobantes, carro, proyectos y diario.

- Funciona sin internet. Todo se guarda en el teléfono y se copia a Supabase al iniciar sesión.
- `datos.js` guarda y sincroniza, `app.js` son las pantallas de detalle, `vivo.js` es Órbita, la proyección diaria, Ticket y los cálculos, `deudas.js` es la pantalla Dinero, las deudas, el plan de pago y las ideas, `control.js` es gastos, suscripciones, presupuesto, comparador, avisos y ahorro, `estilo.css` el diseño.
- `supabase/migrations` tiene la estructura de la base. La llave que aparece en `datos.js` es la pública; cada renglón solo lo ve su dueño.
- Al publicar un cambio hay que subir el número de `CACHE` en `sw.js` para que el teléfono lo tome.
- La app anterior, Mis Proyectos, está en la rama `mis-proyectos-original`.
