# Especificación — GanadoCuenta

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Costo y ganancia por animal o lote, con alertas sanitarias y de partos.

**Cliente objetivo:** Ganaderos. **Usuario principal:** ganadero.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Identificar cada animal.
- Seguir salud y engorde.
- Anticipar los nacimientos.
- Saber si se gana.
- No olvidar vacunas ni partos.
- Decidir qué lote repetir.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Ficha por animal y lote.
- Sanidad y pesajes.
- Partos.
- Costos y ventas.
- Alertas.
- Margen por lote.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Un arete repetido se rechaza.
- **RP-02** Con un solo pesaje no se calcula ganancia.
- **RP-03** Solo aplica a hembras.
- **RP-04** Un animal vendido no se vende otra vez.
- **RP-05** Dar de baja un animal cancela sus avisos.
- **RP-06** El costo del lote se reparte sin contarse dos veces.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Ficha por animal y lote

**Como** ganadero **quiero** ficha por animal y lote **para** identificar cada animal.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando doy de alta un arete en un lote, entonces queda su ficha con historial.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Un arete repetido se rechaza».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Sanidad y pesajes

**Como** ganadero **quiero** sanidad y pesajes **para** seguir salud y engorde.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro vacuna o peso, entonces veo historial y ganancia diaria.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Con un solo pesaje no se calcula ganancia».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Partos

**Como** ganadero **quiero** partos **para** anticipar los nacimientos.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro el servicio, entonces calcula la fecha probable y luego el parto.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Solo aplica a hembras».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Costos y ventas

**Como** ganadero **quiero** costos y ventas **para** saber si se gana.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando asigno un costo o venta, entonces se suma al animal o lote.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Un animal vendido no se vende otra vez».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Alertas

**Como** ganadero **quiero** alertas **para** no olvidar vacunas ni partos.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando se acerca una fecha, entonces recibo el aviso.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Dar de baja un animal cancela sus avisos».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-06 — Margen por lote

**Como** ganadero **quiero** margen por lote **para** decidir qué lote repetir.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro el lote, entonces margen es ventas menos costos.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-06, entonces la app lo impide o lo avisa: «El costo del lote se reparte sin contarse dos veces».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Lista por lote y ficha.
- HU-02: Historial y carga por lote.
- HU-03: Calendario de partos.
- HU-04: Movimientos del lote.
- HU-05: Lista de alertas.
- HU-06: Resumen y CSV.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `animales`, `pesajes`, `sanidad`, `eventos`, `ventas`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Un arete repetido se rechaza.
- Con un solo pesaje no se calcula ganancia.
- Solo aplica a hembras.
- Un animal vendido no se vende otra vez.
- Dar de baja un animal cancela sus avisos.
- El costo del lote se reparte sin contarse dos veces.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-sharing | Compartir archivos |
| expo-notifications | Avisos locales |
| expo-file-system | Leer y escribir archivos |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **animales**: tabla con arete, especie, sexo, raza, nacimiento, estado.
- **pesajes**: tabla con animal id, fecha, peso kg.
- **sanidad**: tabla con animal id, tipo, producto, fecha, proxima.
- **eventos**: tabla con animal id, tipo, fecha, nota.
- **ventas**: tabla con animal id, fecha, comprador, monto.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Un arete repetido se rechaza. |
| RP-02 | Con un solo pesaje no se calcula ganancia. |
| RP-03 | Solo aplica a hembras. |
| RP-04 | Un animal vendido no se vende otra vez. |
| RP-05 | Dar de baja un animal cancela sus avisos. |
| RP-06 | El costo del lote se reparte sin contarse dos veces. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Lista por lote y ficha | lotes(nombre), animales(arete unico, lote_id, sexo, nacimiento) |
| HU-02 | RP-02 | Historial y carga por lote | sanidad(animal_id, producto, fecha, proxima), pesajes(animal_id, kg, fecha) |
| HU-03 | RP-03 | Calendario de partos | reproduccion(animal_id, servicio, probable, parto) |
| HU-04 | RP-04 | Movimientos del lote | costos(lote_id, animal_id, monto), ventas(animal_id, monto, fecha) |
| HU-05 | RP-05 | Lista de alertas | alertas(animal_id, tipo, fecha, aviso_id) |
| HU-06 | RP-06 | Resumen y CSV | consulta de costos y ventas |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
