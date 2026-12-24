import type { SQLiteDatabase } from 'expo-sqlite';

export async function obtenerAjuste(db: SQLiteDatabase, clave: string): Promise<string | null> {
  const f = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', clave);
  return f?.valor ?? null;
}

export async function guardarAjuste(db: SQLiteDatabase, clave: string, valor: string): Promise<void> {
  await db.runAsync('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', clave, valor);
}

export type DatosEstancia = { nombre: string; telefono: string; ubicacion: string; avisos: boolean };

export async function datosEstancia(db: SQLiteDatabase, nombrePorDefecto = 'Mi estancia'): Promise<DatosEstancia> {
  const filas = await db.getAllAsync<{ clave: string; valor: string }>("SELECT clave, valor FROM ajustes WHERE clave LIKE 'estancia_%'");
  const m = Object.fromEntries(filas.map((f) => [f.clave, f.valor]));
  return {
    nombre: m.estancia_nombre || nombrePorDefecto,
    telefono: m.estancia_telefono ?? '',
    ubicacion: m.estancia_ubicacion ?? '',
    avisos: m.estancia_avisos !== '0',
  };
}

export async function guardarDatosEstancia(db: SQLiteDatabase, d: DatosEstancia): Promise<void> {
  await db.withTransactionAsync(async () => {
    await guardarAjuste(db, 'estancia_nombre', d.nombre.trim());
    await guardarAjuste(db, 'estancia_telefono', d.telefono.trim());
    await guardarAjuste(db, 'estancia_ubicacion', d.ubicacion.trim());
    await guardarAjuste(db, 'estancia_avisos', d.avisos ? '1' : '0');
  });
}
