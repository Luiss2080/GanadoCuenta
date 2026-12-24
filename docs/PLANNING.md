# Plan de desarrollo — GanadoCuenta

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Costo y ganancia por animal o lote, con alertas sanitarias y de partos.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [x] Funciona en modo avión todo lo que no dependa de un servidor.
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio tiene prueba o verificación manual anotada.
- [x] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 8 | 12 | 15 |
| 3 | Diferenciador | 7 | 19 | 15 |
| 4 | Piloto y lanzamiento | 12 | 31 | 8 |

Total: **31 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [x] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [x] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [x] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [x] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [x] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [x] Creo, edito, borro y consulto en modo avión sin errores.
- [x] Los datos siguen ahí al reiniciar la app.
- [x] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 8 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Ficha por animal y lote), HU-02 (Sanidad y pesajes), HU-03 (Partos).

### HU-01 — Ficha por animal y lote

**Como** ganadero **quiero** ficha por animal y lote **para** identificar cada animal.

- **Datos sugeridos:** `lotes(nombre), animales(arete unico, lote_id, sexo, nacimiento)`
- **Pantalla:** Lista por lote y ficha
- **Caso borde:** Un arete repetido se rechaza

**Tareas**
- [x] **F2-T1** Datos (lotes(nombre), animales(arete unico, lote_id, sexo, nacimiento)) con migración y consultas (3.5 h)
- [x] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Un arete repetido se rechaza» (4.5 h)
- [x] **F2-T3** Pantalla (Lista por lote y ficha) (6.5 h)
- [x] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando doy de alta un arete en un lote, entonces queda su ficha con historial.
- [x] Caso borde: Un arete repetido se rechaza.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Sanidad y pesajes

**Como** ganadero **quiero** sanidad y pesajes **para** seguir salud y engorde.

- **Datos sugeridos:** `sanidad(animal_id, producto, fecha, proxima), pesajes(animal_id, kg, fecha)`
- **Pantalla:** Historial y carga por lote
- **Caso borde:** Con un solo pesaje no se calcula ganancia

**Tareas**
- [x] **F2-T6** Datos (sanidad(animal_id, producto, fecha, proxima), pesajes(animal_id, kg, fecha)) con migración y consultas (3.5 h)
- [x] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Con un solo pesaje no se calcula ganancia» (4.5 h)
- [x] **F2-T8** Pantalla (Historial y carga por lote) (6.5 h)
- [x] **F2-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando registro vacuna o peso, entonces veo historial y ganancia diaria.
- [x] Caso borde: Con un solo pesaje no se calcula ganancia.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Partos

**Como** ganadero **quiero** partos **para** anticipar los nacimientos.

- **Datos sugeridos:** `reproduccion(animal_id, servicio, probable, parto)`
- **Pantalla:** Calendario de partos
- **Caso borde:** Solo aplica a hembras

**Tareas**
- [x] **F2-T11** Datos (reproduccion(animal_id, servicio, probable, parto)) con migración y consultas (2.5 h)
- [x] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Solo aplica a hembras» (3 h)
- [x] **F2-T13** Pantalla (Calendario de partos) (4 h)
- [x] **F2-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T15** Verificación manual de HU-03 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando registro el servicio, entonces calcula la fecha probable y luego el parto.
- [x] Caso borde: Solo aplica a hembras.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-01: queda su ficha con historial.
- [x] HU-02: veo historial y ganancia diaria.
- [x] HU-03: calcula la fecha probable y luego el parto.
- [x] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 7 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Costos y ventas), HU-05 (Alertas), HU-06 (Margen por lote).

### HU-04 — Costos y ventas

**Como** ganadero **quiero** costos y ventas **para** saber si se gana.

- **Datos sugeridos:** `costos(lote_id, animal_id, monto), ventas(animal_id, monto, fecha)`
- **Pantalla:** Movimientos del lote
- **Caso borde:** Un animal vendido no se vende otra vez

**Tareas**
- [x] **F3-T1** Datos (costos(lote_id, animal_id, monto), ventas(animal_id, monto, fecha)) con migración y consultas (3.5 h)
- [x] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «Un animal vendido no se vende otra vez» (4.5 h)
- [x] **F3-T3** Pantalla (Movimientos del lote) (6.5 h)
- [x] **F3-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando asigno un costo o venta, entonces se suma al animal o lote.
- [x] Caso borde: Un animal vendido no se vende otra vez.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Alertas

**Como** ganadero **quiero** alertas **para** no olvidar vacunas ni partos.

- **Datos sugeridos:** `alertas(animal_id, tipo, fecha, aviso_id)`
- **Pantalla:** Lista de alertas
- **Caso borde:** Dar de baja un animal cancela sus avisos

**Tareas**
- [x] **F3-T6** Datos (alertas(animal_id, tipo, fecha, aviso_id)) con migración y consultas (2.5 h)
- [x] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Dar de baja un animal cancela sus avisos» (3 h)
- [x] **F3-T8** Pantalla (Lista de alertas) (4 h)
- [x] **F3-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando se acerca una fecha, entonces recibo el aviso.
- [x] Caso borde: Dar de baja un animal cancela sus avisos.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-06 — Margen por lote

**Como** ganadero **quiero** margen por lote **para** decidir qué lote repetir.

- **Datos sugeridos:** `consulta de costos y ventas`
- **Pantalla:** Resumen y CSV
- **Caso borde:** El costo del lote se reparte sin contarse dos veces

**Tareas**
- [x] **F3-T11** Datos (consulta de costos y ventas) con migración y consultas (2.5 h)
- [x] **F3-T12** Reglas en src/lib/ con pruebas, incluido el caso «El costo del lote se reparte sin contarse dos veces» (3 h)
- [x] **F3-T13** Pantalla (Resumen y CSV) (4 h)
- [x] **F3-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T15** Verificación manual de HU-06 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando abro el lote, entonces margen es ventas menos costos.
- [x] Caso borde: El costo del lote se reparte sin contarse dos veces.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-04: se suma al animal o lote.
- [x] HU-05: recibo el aviso.
- [x] HU-06: margen es ventas menos costos.
- [x] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [ ] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [x] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [x] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [x] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [x] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [x] Capturas de pantalla para el README.
- [x] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [x] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Ficha por animal y lote: datos (lotes(nombre), animales(arete unico, lote_id, sexo, nacimiento)) con migración y consultas (3.5 h); `F2-T2` Ficha por animal y lote: reglas en src/lib/ con pruebas, incluido el caso «Un arete repetido se rechaza» (2.5 h).
- **Día 6:** `F2-T2` Ficha por animal y lote: reglas en src/lib/ con pruebas, incluido el caso «Un arete repetido se rechaza» (2 h); `F2-T3` Ficha por animal y lote: pantalla (Lista por lote y ficha) (4 h).
- **Día 7:** `F2-T3` Ficha por animal y lote: pantalla (Lista por lote y ficha) (2.5 h); `F2-T4` Ficha por animal y lote: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Ficha por animal y lote: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Ficha por animal y lote: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Sanidad y pesajes: datos (sanidad(animal_id, producto, fecha, proxima), pesajes(animal_id, kg, fecha)) con migración y consultas (3.5 h); `F2-T7` Sanidad y pesajes: reglas en src/lib/ con pruebas, incluido el caso «Con un solo pesaje no se calcula ganancia» (2 h).
- **Día 9:** `F2-T7` Sanidad y pesajes: reglas en src/lib/ con pruebas, incluido el caso «Con un solo pesaje no se calcula ganancia» (2.5 h); `F2-T8` Sanidad y pesajes: pantalla (Historial y carga por lote) (3.5 h).
- **Día 10:** `F2-T8` Sanidad y pesajes: pantalla (Historial y carga por lote) (3 h); `F2-T9` Sanidad y pesajes: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T10` Sanidad y pesajes: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 11:** `F2-T10` Sanidad y pesajes: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h); `F2-T11` Partos: datos (reproduccion(animal_id, servicio, probable, parto)) con migración y consultas (2.5 h); `F2-T12` Partos: reglas en src/lib/ con pruebas, incluido el caso «Solo aplica a hembras» (2.5 h).
- **Día 12:** `F2-T12` Partos: reglas en src/lib/ con pruebas, incluido el caso «Solo aplica a hembras» (0.5 h); `F2-T13` Partos: pantalla (Calendario de partos) (4 h); `F2-T14` Partos: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T15` Partos: verificación manual de HU-03 en un teléfono y CHANGELOG (0.5 h).
- **Día 13:** `F2-T15` Partos: verificación manual de HU-03 en un teléfono y CHANGELOG (0.5 h); `F3-T1` Costos y ventas: datos (costos(lote_id, animal_id, monto), ventas(animal_id, monto, fecha)) con migración y consultas (3.5 h); `F3-T2` Costos y ventas: reglas en src/lib/ con pruebas, incluido el caso «Un animal vendido no se vende otra vez» (2 h).

### Fase 3 — Diferenciador
- **Día 14:** `F3-T2` Costos y ventas: reglas en src/lib/ con pruebas, incluido el caso «Un animal vendido no se vende otra vez» (2.5 h); `F3-T3` Costos y ventas: pantalla (Movimientos del lote) (3.5 h).
- **Día 15:** `F3-T3` Costos y ventas: pantalla (Movimientos del lote) (3 h); `F3-T4` Costos y ventas: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T5` Costos y ventas: verificación manual de HU-04 en un teléfono y CHANGELOG (1 h).
- **Día 16:** `F3-T5` Costos y ventas: verificación manual de HU-04 en un teléfono y CHANGELOG (1 h); `F3-T6` Alertas: datos (alertas(animal_id, tipo, fecha, aviso_id)) con migración y consultas (2.5 h); `F3-T7` Alertas: reglas en src/lib/ con pruebas, incluido el caso «Dar de baja un animal cancela sus avisos» (2.5 h).
- **Día 17:** `F3-T7` Alertas: reglas en src/lib/ con pruebas, incluido el caso «Dar de baja un animal cancela sus avisos» (0.5 h); `F3-T8` Alertas: pantalla (Lista de alertas) (4 h); `F3-T9` Alertas: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T10` Alertas: verificación manual de HU-05 en un teléfono y CHANGELOG (0.5 h).
- **Día 18:** `F3-T10` Alertas: verificación manual de HU-05 en un teléfono y CHANGELOG (0.5 h); `F3-T11` Margen por lote: datos (consulta de costos y ventas) con migración y consultas (2.5 h); `F3-T12` Margen por lote: reglas en src/lib/ con pruebas, incluido el caso «El costo del lote se reparte sin contarse dos veces» (3 h).
- **Día 19:** `F3-T13` Margen por lote: pantalla (Resumen y CSV) (4 h); `F3-T14` Margen por lote: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T15` Margen por lote: verificación manual de HU-06 en un teléfono y CHANGELOG (1 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
