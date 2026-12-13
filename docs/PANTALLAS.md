# Pantallas — GanadoCuenta

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/ficha-animal-y-lote.tsx  (HU-01, propuesta)
├── app/sanidad-y-pesajes.tsx  (HU-02, propuesta)
├── app/partos.tsx  (HU-03, propuesta)
├── app/costos-y-ventas.tsx  (HU-04, propuesta)
├── app/alertas.tsx  (HU-05, propuesta)
└── app/margen-lote.tsx  (HU-06, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Ficha por animal y lote — `app/ficha-animal-y-lote.tsx`

**Qué muestra:** Lista por lote y ficha.

**Objetivo:** identificar cada animal.

```
┌──────────────────────────────┐
│ ← Ficha por animal y lote    │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** doy de alta un arete en un lote → queda su ficha con historial.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un arete repetido se rechaza.» |

### HU-02 Sanidad y pesajes — `app/sanidad-y-pesajes.tsx`

**Qué muestra:** Historial y carga por lote.

**Objetivo:** seguir salud y engorde.

```
┌──────────────────────────────┐
│ ← Sanidad y pesajes          │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro vacuna o peso → veo historial y ganancia diaria.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Con un solo pesaje no se calcula ganancia.» |

### HU-03 Partos — `app/partos.tsx`

**Qué muestra:** Calendario de partos.

**Objetivo:** anticipar los nacimientos.

```
┌──────────────────────────────┐
│ ← Partos                     │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro el servicio → calcula la fecha probable y luego el parto.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Solo aplica a hembras.» |

### HU-04 Costos y ventas — `app/costos-y-ventas.tsx`

**Qué muestra:** Movimientos del lote.

**Objetivo:** saber si se gana.

```
┌──────────────────────────────┐
│ ← Costos y ventas            │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** asigno un costo o venta → se suma al animal o lote.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un animal vendido no se vende otra vez.» |

### HU-05 Alertas — `app/alertas.tsx`

**Qué muestra:** Lista de alertas.

**Objetivo:** no olvidar vacunas ni partos.

```
┌──────────────────────────────┐
│ ← Alertas                    │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** se acerca una fecha → recibo el aviso.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Dar de baja un animal cancela sus avisos.» |

### HU-06 Margen por lote — `app/margen-lote.tsx`

**Qué muestra:** Resumen y CSV.

**Objetivo:** decidir qué lote repetir.

```
┌──────────────────────────────┐
│ ← Margen por lote            │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro el lote → margen es ventas menos costos.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «El costo del lote se reparte sin contarse dos veces.» |

