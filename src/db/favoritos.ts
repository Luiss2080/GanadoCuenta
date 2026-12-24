import type { SQLiteDatabase } from 'expo-sqlite';

/** Animales marcados con estrella por una cuenta (cada persona tiene las suyas). */
export async function idsFavoritos(db: SQLiteDatabase, cuentaId: number): Promise<Set<number>> {
  const filas = await db.getAllAsync<{ animal_id: number }>('SELECT animal_id FROM favoritos WHERE cuenta_id = ?', cuentaId);
  return new Set(filas.map((f) => f.animal_id));
}

export async function esFavorito(db: SQLiteDatabase, cuentaId: number, animalId: number): Promise<boolean> {
  return !!(await db.getFirstAsync('SELECT 1 AS si FROM favoritos WHERE cuenta_id = ? AND animal_id = ?', cuentaId, animalId));
}

/** Marca o desmarca; devuelve el estado nuevo. */
export async function alternarFavorito(db: SQLiteDatabase, cuentaId: number, animalId: number): Promise<boolean> {
  if (await esFavorito(db, cuentaId, animalId)) {
    await db.runAsync('DELETE FROM favoritos WHERE cuenta_id = ? AND animal_id = ?', cuentaId, animalId);
    return false;
  }
  await db.runAsync('INSERT OR IGNORE INTO favoritos (cuenta_id, animal_id, creado) VALUES (?, ?, ?)', cuentaId, animalId, new Date().toISOString());
  return true;
}
