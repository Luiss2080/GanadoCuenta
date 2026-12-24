import type { SQLiteDatabase } from 'expo-sqlite';

import { ErrorRegla } from './animales';
import type { Lote, Potrero } from './tipos';

const YA_EXISTE = /UNIQUE/i;

/** Lotes con cuántos animales tienen (en total y en el campo). */
export function listarLotes(db: SQLiteDatabase): Promise<Lote[]> {
  return db.getAllAsync<Lote>(
    `SELECT l.*, COUNT(a.id) AS animales, COALESCE(SUM(a.estado = 'activo'), 0) AS activos
     FROM lotes l LEFT JOIN animales a ON a.lote_id = l.id GROUP BY l.id ORDER BY l.cerrado, l.nombre COLLATE NOCASE`,
  );
}

export async function obtenerLote(db: SQLiteDatabase, id: number): Promise<Lote | null> {
  return (await listarLotes(db)).find((l) => l.id === id) ?? null;
}

async function conNombreUnico<T>(fn: () => Promise<T>, que: string): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (YA_EXISTE.test(String((e as Error)?.message ?? e))) throw new ErrorRegla(`Ya hay ${que} con ese nombre.`);
    throw e;
  }
}

export async function guardarLote(db: SQLiteDatabase, l: { id?: number; nombre: string; descripcion: string | null; cerrado?: boolean }): Promise<number> {
  return conNombreUnico(async () => {
    if (l.id) {
      await db.runAsync('UPDATE lotes SET nombre = ?, descripcion = ?, cerrado = ? WHERE id = ?', l.nombre.trim(), l.descripcion, l.cerrado ? 1 : 0, l.id);
      return l.id;
    }
    return (await db.runAsync('INSERT INTO lotes (nombre, descripcion, creado) VALUES (?, ?, ?)', l.nombre.trim(), l.descripcion, new Date().toISOString())).lastInsertRowId;
  }, 'un lote');
}

/** Borra el lote: sus animales quedan sin lote y sus costos propios se borran (ON DELETE). */
export async function borrarLote(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM lotes WHERE id = ?', id);
}

/** Potreros con cuántos animales activos hay en cada uno. */
export function listarPotreros(db: SQLiteDatabase): Promise<Potrero[]> {
  return db.getAllAsync<Potrero>(
    `SELECT p.*, COUNT(a.id) AS animales FROM potreros p LEFT JOIN animales a ON a.potrero_id = p.id AND a.estado = 'activo'
     GROUP BY p.id ORDER BY p.nombre COLLATE NOCASE`,
  );
}

export async function obtenerPotrero(db: SQLiteDatabase, id: number): Promise<Potrero | null> {
  return (await listarPotreros(db)).find((p) => p.id === id) ?? null;
}

export async function guardarPotrero(
  db: SQLiteDatabase,
  p: { id?: number; nombre: string; hectareas: number | null; pasto: string | null; aguada: boolean; notas: string | null },
): Promise<number> {
  return conNombreUnico(async () => {
    if (p.id) {
      await db.runAsync('UPDATE potreros SET nombre = ?, hectareas = ?, pasto = ?, aguada = ?, notas = ? WHERE id = ?', p.nombre.trim(), p.hectareas, p.pasto, p.aguada ? 1 : 0, p.notas, p.id);
      return p.id;
    }
    return (await db.runAsync('INSERT INTO potreros (nombre, hectareas, pasto, aguada, notas) VALUES (?, ?, ?, ?, ?)', p.nombre.trim(), p.hectareas, p.pasto, p.aguada ? 1 : 0, p.notas)).lastInsertRowId;
  }, 'un potrero');
}

export async function borrarPotrero(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM potreros WHERE id = ?', id);
}
