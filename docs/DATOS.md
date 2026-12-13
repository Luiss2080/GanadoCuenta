# Modelo de datos — GanadoCuenta

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `animales`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| arete | TEXT | Texto |
| especie | TEXT | Texto |
| sexo | TEXT | Texto |
| raza | TEXT | Texto |
| nacimiento | TEXT | Fecha en formato ISO 8601 |
| estado | TEXT | Texto |

### `pesajes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| animal_id | INTEGER | Referencia a la tabla relacionada |
| fecha | TEXT | Fecha en formato ISO 8601 |
| peso_kg | TEXT | Texto |

### `sanidad`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| animal_id | INTEGER | Referencia a la tabla relacionada |
| tipo | TEXT | Texto |
| producto | TEXT | Texto |
| fecha | TEXT | Fecha en formato ISO 8601 |
| proxima | TEXT | Fecha en formato ISO 8601 |

### `eventos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| animal_id | INTEGER | Referencia a la tabla relacionada |
| tipo | TEXT | Texto |
| fecha | TEXT | Fecha en formato ISO 8601 |
| nota | TEXT | Texto |

### `ventas`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| animal_id | INTEGER | Referencia a la tabla relacionada |
| fecha | TEXT | Fecha en formato ISO 8601 |
| comprador | TEXT | Texto |
| monto | REAL | Importe en Bs, mayor o igual a 0 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Ficha por animal y lote

Tabla nueva `lotes`:

```sql
CREATE TABLE lotes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT
);
```

- `nombre`: texto.

Columnas nuevas en `animales`:

```sql
ALTER TABLE animales ADD COLUMN lote_id INTEGER;
```

- `lote_id`: referencia a la tabla relacionada.

Regla a respetar: Un arete repetido se rechaza.

### HU-02 Sanidad y pesajes

La tabla `sanidad` ya tiene los campos necesarios (animal_id, producto, fecha, proxima).

Columnas nuevas en `pesajes`:

```sql
ALTER TABLE pesajes ADD COLUMN kg REAL;
```

- `kg`: número.

Regla a respetar: Con un solo pesaje no se calcula ganancia.

### HU-03 Partos

Tabla nueva `reproduccion`:

```sql
CREATE TABLE reproduccion (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  animal_id INTEGER,
  servicio TEXT,
  probable TEXT,
  parto TEXT
);
```

- `animal_id`: referencia a la tabla relacionada.
- `servicio`: fecha en formato iso 8601.
- `probable`: fecha en formato iso 8601.
- `parto`: fecha en formato iso 8601.

Regla a respetar: Solo aplica a hembras.

### HU-04 Costos y ventas

Tabla nueva `costos`:

```sql
CREATE TABLE costos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lote_id INTEGER,
  animal_id INTEGER,
  monto REAL
);
```

- `lote_id`: referencia a la tabla relacionada.
- `animal_id`: referencia a la tabla relacionada.
- `monto`: importe en bs, mayor o igual a 0.

La tabla `ventas` ya tiene los campos necesarios (animal_id, monto, fecha).

Regla a respetar: Un animal vendido no se vende otra vez.

### HU-05 Alertas

Tabla nueva `alertas`:

```sql
CREATE TABLE alertas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  animal_id INTEGER,
  tipo TEXT,
  fecha TEXT,
  aviso_id INTEGER
);
```

- `animal_id`: referencia a la tabla relacionada.
- `tipo`: texto.
- `fecha`: fecha en formato iso 8601.
- `aviso_id`: referencia a la tabla relacionada.

Regla a respetar: Dar de baja un animal cancela sus avisos.

### HU-06 Margen por lote

No agrega tablas: se resuelve con una consulta de costos y ventas.

## 3. Integridad y validaciones
- RP-01: Un arete repetido se rechaza. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Con un solo pesaje no se calcula ganancia. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Solo aplica a hembras. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Un animal vendido no se vende otra vez. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Dar de baja un animal cancela sus avisos. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-06: El costo del lote se reparte sin contarse dos veces. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
