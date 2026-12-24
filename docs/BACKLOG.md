# Backlog de issues — GanadoCuenta

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 8 | 15 | 48.5 |
| Fase 3 — Diferenciador | 7 | 15 | 41.5 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **45 tareas**, ~186 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas | Estado |
|---|---|---|---|---|---| --- |
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 | Hecho |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 | Pendiente |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 | Hecho |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 | Hecho |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 | Hecho |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 | Hecho |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 | Hecho |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas | Estado |
|---|---|---|---|---|---| --- |
| `F2-T1` | Ficha por animal y lote: datos (lotes(nombre), animales(arete unico, lote_id, sexo, nacimiento)) con migración y consultas | HU-01 | datos | Alta | 3.5 | Hecho |
| `F2-T2` | Ficha por animal y lote: reglas en src/lib/ con pruebas, incluido el caso «Un arete repetido se rechaza» | HU-01 | lógica | Alta | 4.5 | Hecho |
| `F2-T3` | Ficha por animal y lote: pantalla (Lista por lote y ficha) | HU-01 | ui | Alta | 6.5 | Hecho |
| `F2-T4` | Ficha por animal y lote: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2 | Hecho |
| `F2-T5` | Ficha por animal y lote: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2 | Pendiente |
| `F2-T6` | Sanidad y pesajes: datos (sanidad(animal_id, producto, fecha, proxima), pesajes(animal_id, kg, fecha)) con migración y consultas | HU-02 | datos | Alta | 3.5 | Hecho |
| `F2-T7` | Sanidad y pesajes: reglas en src/lib/ con pruebas, incluido el caso «Con un solo pesaje no se calcula ganancia» | HU-02 | lógica | Alta | 4.5 | Hecho |
| `F2-T8` | Sanidad y pesajes: pantalla (Historial y carga por lote) | HU-02 | ui | Alta | 6.5 | Hecho |
| `F2-T9` | Sanidad y pesajes: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 2 | Hecho |
| `F2-T10` | Sanidad y pesajes: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 2 | Pendiente |
| `F2-T11` | Partos: datos (reproduccion(animal_id, servicio, probable, parto)) con migración y consultas | HU-03 | datos | Alta | 2.5 | Hecho |
| `F2-T12` | Partos: reglas en src/lib/ con pruebas, incluido el caso «Solo aplica a hembras» | HU-03 | lógica | Alta | 3 | Hecho |
| `F2-T13` | Partos: pantalla (Calendario de partos) | HU-03 | ui | Alta | 4 | Hecho |
| `F2-T14` | Partos: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 1 | Hecho |
| `F2-T15` | Partos: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 1 | Pendiente |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas | Estado |
|---|---|---|---|---|---| --- |
| `F3-T1` | Costos y ventas: datos (costos(lote_id, animal_id, monto), ventas(animal_id, monto, fecha)) con migración y consultas | HU-04 | datos | Alta | 3.5 | Hecho |
| `F3-T2` | Costos y ventas: reglas en src/lib/ con pruebas, incluido el caso «Un animal vendido no se vende otra vez» | HU-04 | lógica | Alta | 4.5 | Hecho |
| `F3-T3` | Costos y ventas: pantalla (Movimientos del lote) | HU-04 | ui | Alta | 6.5 | Hecho |
| `F3-T4` | Costos y ventas: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 2 | Hecho |
| `F3-T5` | Costos y ventas: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 2 | Pendiente |
| `F3-T6` | Alertas: datos (alertas(animal_id, tipo, fecha, aviso_id)) con migración y consultas | HU-05 | datos | Alta | 2.5 | Hecho |
| `F3-T7` | Alertas: reglas en src/lib/ con pruebas, incluido el caso «Dar de baja un animal cancela sus avisos» | HU-05 | lógica | Alta | 3 | Hecho |
| `F3-T8` | Alertas: pantalla (Lista de alertas) | HU-05 | ui | Alta | 4 | Hecho |
| `F3-T9` | Alertas: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 1 | Hecho |
| `F3-T10` | Alertas: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 1 | Pendiente |
| `F3-T11` | Margen por lote: datos (consulta de costos y ventas) con migración y consultas | HU-06 | datos | Alta | 2.5 | Hecho |
| `F3-T12` | Margen por lote: reglas en src/lib/ con pruebas, incluido el caso «El costo del lote se reparte sin contarse dos veces» | HU-06 | lógica | Alta | 3 | Hecho |
| `F3-T13` | Margen por lote: pantalla (Resumen y CSV) | HU-06 | ui | Alta | 4 | Hecho |
| `F3-T14` | Margen por lote: estados vacíos, carga y errores con mensajes en español | HU-06 | ui | Media | 1 | Hecho |
| `F3-T15` | Margen por lote: verificación manual de HU-06 en un teléfono y CHANGELOG | HU-06 | pruebas | Media | 1 | Pendiente |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas | Estado |
|---|---|---|---|---|---| --- |
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 | Hecho |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 | Hecho |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 | Pendiente |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 | Pendiente |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 | Pendiente |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 | Pendiente |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 | Hecho |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 | Pendiente |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Ficha por animal y lote | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Sanidad y pesajes | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Partos | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15 |
| HU-04 | Costos y ventas | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Alertas | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
| HU-06 | Margen por lote | F3-T11, F3-T12, F3-T13, F3-T14, F3-T15 |
