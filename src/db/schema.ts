import type { SQLiteDatabase } from 'expo-sqlite';

/** Una migración es SQL o una función (para pasos que deben revisar antes qué existe). */
export type Migracion = string | ((db: SQLiteDatabase) => Promise<void>);

/** Agrega una columna solo si todavía no está (ALTER TABLE ADD COLUMN no admite IF NOT EXISTS). */
export async function agregarColumna(db: SQLiteDatabase, tabla: string, columna: string, definicion: string): Promise<void> {
  const columnas = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${tabla})`);
  if (!columnas.some((c) => c.name === columna)) await db.execAsync(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${definicion}`);
}

const COLUMNAS_NUEVAS: [string, string, string][] = [
  // HU-01: lote, potrero, tipo de identificación (caravana o marca), madre y datos de la ficha.
  ['animales', 'lote_id', 'INTEGER REFERENCES lotes(id) ON DELETE SET NULL'],
  ['animales', 'potrero_id', 'INTEGER REFERENCES potreros(id) ON DELETE SET NULL'],
  ['animales', 'ident_tipo', "TEXT NOT NULL DEFAULT 'caravana'"],
  ['animales', 'nombre', 'TEXT'],
  ['animales', 'color', 'TEXT'],
  ['animales', 'castrado', 'INTEGER NOT NULL DEFAULT 0'],
  ['animales', 'madre_id', 'INTEGER REFERENCES animales(id) ON DELETE SET NULL'],
  ['animales', 'origen', "TEXT NOT NULL DEFAULT 'propio'"],
  ['animales', 'notas', 'TEXT'],
  ['animales', 'alta', 'TEXT'],
  ['animales', 'baja', 'TEXT'],
  // HU-02: nota del pesaje; dosis, costo y nota de la aplicación sanitaria.
  ['pesajes', 'nota', 'TEXT'],
  ['sanidad', 'dosis', 'TEXT'],
  ['sanidad', 'costo', 'REAL NOT NULL DEFAULT 0'],
  ['sanidad', 'nota', 'TEXT'],
  // Movimientos: de dónde a dónde (potrero o lote) y causa de muerte o baja.
  ['eventos', 'desde', 'TEXT'],
  ['eventos', 'hacia', 'TEXT'],
  ['eventos', 'causa', 'TEXT'],
  // HU-04: peso de venta y lote al que pertenecía al venderse.
  ['ventas', 'peso_kg', 'REAL'],
  ['ventas', 'lote_id', 'INTEGER'],
];

const TABLAS_NUEVAS = `CREATE TABLE IF NOT EXISTS lotes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL UNIQUE COLLATE NOCASE, descripcion TEXT, creado TEXT NOT NULL, cerrado INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS potreros (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL UNIQUE COLLATE NOCASE, hectareas REAL CHECK (hectareas IS NULL OR hectareas > 0), pasto TEXT, aguada INTEGER NOT NULL DEFAULT 0, notas TEXT);
CREATE TABLE IF NOT EXISTS reproduccion (id INTEGER PRIMARY KEY AUTOINCREMENT, animal_id INTEGER NOT NULL REFERENCES animales(id) ON DELETE CASCADE, servicio TEXT NOT NULL, metodo TEXT NOT NULL DEFAULT 'natural', toro TEXT, probable TEXT NOT NULL, parto TEXT, resultado TEXT NOT NULL DEFAULT 'pendiente', cria_id INTEGER REFERENCES animales(id) ON DELETE SET NULL, nota TEXT);
CREATE TABLE IF NOT EXISTS costos (id INTEGER PRIMARY KEY AUTOINCREMENT, lote_id INTEGER REFERENCES lotes(id) ON DELETE CASCADE, animal_id INTEGER REFERENCES animales(id) ON DELETE CASCADE, fecha TEXT NOT NULL, categoria TEXT NOT NULL, concepto TEXT, monto REAL NOT NULL CHECK (monto >= 0), CHECK ((lote_id IS NULL) <> (animal_id IS NULL)));
CREATE TABLE IF NOT EXISTS alertas (id INTEGER PRIMARY KEY AUTOINCREMENT, animal_id INTEGER REFERENCES animales(id) ON DELETE CASCADE, tipo TEXT NOT NULL, fecha TEXT NOT NULL, titulo TEXT NOT NULL, detalle TEXT, estado TEXT NOT NULL DEFAULT 'pendiente', origen TEXT, origen_id INTEGER, aviso_id TEXT, creada TEXT NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS idx_alertas_origen ON alertas(origen, origen_id) WHERE origen IS NOT NULL;
CREATE TABLE IF NOT EXISTS conteos (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, potrero_id INTEGER REFERENCES potreros(id) ON DELETE SET NULL, nota TEXT, hecho_por TEXT);
CREATE TABLE IF NOT EXISTS conteo_detalle (conteo_id INTEGER NOT NULL REFERENCES conteos(id) ON DELETE CASCADE, categoria TEXT NOT NULL, esperado INTEGER NOT NULL, contado INTEGER NOT NULL CHECK (contado >= 0), PRIMARY KEY (conteo_id, categoria));
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos (id INTEGER PRIMARY KEY AUTOINCREMENT, clave TEXT NOT NULL UNIQUE, para TEXT NOT NULL, tipo TEXT NOT NULL, titulo TEXT NOT NULL, mensaje TEXT NOT NULL, ruta TEXT, creado TEXT NOT NULL, leido INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS favoritos (cuenta_id INTEGER NOT NULL, animal_id INTEGER NOT NULL REFERENCES animales(id) ON DELETE CASCADE, creado TEXT NOT NULL, PRIMARY KEY (cuenta_id, animal_id));
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, cuenta_id INTEGER NOT NULL, autor TEXT NOT NULL, dueno_id INTEGER, categoria TEXT NOT NULL, asunto TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', respuesta TEXT, creado TEXT NOT NULL, actualizado TEXT NOT NULL);`;

const INDICES = `CREATE INDEX IF NOT EXISTS idx_animales_lote ON animales(lote_id);
CREATE INDEX IF NOT EXISTS idx_animales_potrero ON animales(potrero_id);
CREATE INDEX IF NOT EXISTS idx_animales_estado ON animales(estado);
CREATE INDEX IF NOT EXISTS idx_pesajes_animal ON pesajes(animal_id, fecha);
CREATE INDEX IF NOT EXISTS idx_sanidad_animal ON sanidad(animal_id);
CREATE INDEX IF NOT EXISTS idx_sanidad_proxima ON sanidad(proxima);
CREATE INDEX IF NOT EXISTS idx_eventos_animal ON eventos(animal_id, fecha);
CREATE INDEX IF NOT EXISTS idx_eventos_fecha ON eventos(fecha);
CREATE UNIQUE INDEX IF NOT EXISTS idx_ventas_unica ON ventas(animal_id);
CREATE INDEX IF NOT EXISTS idx_reproduccion_animal ON reproduccion(animal_id);
CREATE INDEX IF NOT EXISTS idx_reproduccion_probable ON reproduccion(probable);
CREATE INDEX IF NOT EXISTS idx_costos_lote ON costos(lote_id);
CREATE INDEX IF NOT EXISTS idx_costos_animal ON costos(animal_id);
CREATE INDEX IF NOT EXISTS idx_alertas_fecha ON alertas(estado, fecha);
CREATE INDEX IF NOT EXISTS idx_avisos_para ON avisos(para, leido);
CREATE INDEX IF NOT EXISTS idx_reclamos_cuenta ON reclamos(cuenta_id);`;

// Cada elemento es una migración. Para cambiar el esquema, AGREGA uno nuevo al final;
// nunca edites uno ya publicado. Desde la 2, todas son idempotentes (se pueden repetir sin error).
export const MIGRACIONES: Migracion[] = [
  `CREATE TABLE animales (id INTEGER PRIMARY KEY AUTOINCREMENT, arete TEXT NOT NULL UNIQUE, especie TEXT NOT NULL DEFAULT 'bovino', sexo TEXT NOT NULL, raza TEXT, nacimiento TEXT, estado TEXT NOT NULL DEFAULT 'activo');
CREATE TABLE pesajes (id INTEGER PRIMARY KEY AUTOINCREMENT, animal_id INTEGER NOT NULL REFERENCES animales(id) ON DELETE CASCADE, fecha TEXT NOT NULL, peso_kg REAL NOT NULL);
CREATE TABLE sanidad (id INTEGER PRIMARY KEY AUTOINCREMENT, animal_id INTEGER NOT NULL REFERENCES animales(id) ON DELETE CASCADE, tipo TEXT NOT NULL, producto TEXT, fecha TEXT NOT NULL, proxima TEXT);
CREATE TABLE eventos (id INTEGER PRIMARY KEY AUTOINCREMENT, animal_id INTEGER NOT NULL REFERENCES animales(id) ON DELETE CASCADE, tipo TEXT NOT NULL, fecha TEXT NOT NULL, nota TEXT);
CREATE TABLE ventas (id INTEGER PRIMARY KEY AUTOINCREMENT, animal_id INTEGER NOT NULL REFERENCES animales(id) ON DELETE CASCADE, fecha TEXT NOT NULL, comprador TEXT, monto REAL NOT NULL);`,
  // 2 (HU-01 a HU-06): lotes, potreros, reproducción, costos, alertas, conteos y tablas de la app.
  async (db) => {
    await db.execAsync(TABLAS_NUEVAS);
    for (const [t, c, d] of COLUMNAS_NUEVAS) await agregarColumna(db, t, c, d);
    await db.execAsync(INDICES);
  },
];

export const TABLAS = ['lotes', 'potreros', 'animales', 'pesajes', 'sanidad', 'eventos', 'ventas', 'reproduccion', 'costos', 'alertas', 'conteos', 'conteo_detalle', 'ajustes', 'avisos', 'favoritos', 'reclamos'] as const;
