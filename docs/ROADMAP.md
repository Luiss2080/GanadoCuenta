# Roadmap de GanadoCuenta

> Costo y ganancia por animal o lote, con alertas sanitarias y de partos.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Costo y ganancia por animal o lote, con alertas sanitarias y de partos.
- **Usuario:** Ganaderos.
- **Duración estimada:** 31 días (45 tareas, ~186 horas).
- **Servidor:** no se necesita.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 8 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 7 | 4 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 7 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando doy de alta un arete en un lote, queda su ficha con historial; cuando registro vacuna o peso, veo historial y ganancia diaria; cuando registro el servicio, calcula la fecha probable y luego el parto.

### Hito 3 — Diferenciador
**Demo:** Cuando asigno un costo o venta, se suma al animal o lote; cuando se acerca una fecha, recibo el aviso; cuando abro el lote, margen es ventas menos costos.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Ficha por animal y lote; HU-02 Sanidad y pesajes; HU-03 Partos.
- **Depende de:** fase 1.
- **Duración:** 8 días, 48.5 horas.
- **Entregables:**
  - Ficha por animal y lote: Lista por lote y ficha
  - Sanidad y pesajes: Historial y carga por lote
  - Partos: Calendario de partos
- **Criterio de salida:**
  - HU-01: queda su ficha con historial.
  - HU-02: veo historial y ganancia diaria.
  - HU-03: calcula la fecha probable y luego el parto.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Costos y ventas; HU-05 Alertas; HU-06 Margen por lote.
- **Depende de:** fase 2.
- **Duración:** 7 días, 41.5 horas.
- **Entregables:**
  - Costos y ventas: Movimientos del lote
  - Alertas: Lista de alertas
  - Margen por lote: Resumen y CSV
- **Criterio de salida:**
  - HU-04: se suma al animal o lote.
  - HU-05: recibo el aviso.
  - HU-06: margen es ventas menos costos.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
