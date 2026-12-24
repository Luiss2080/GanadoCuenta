import type { SQLiteDatabase } from 'expo-sqlite';

import { compararConteo, contarPorCategoria, type Categoria, type DiferenciaConteo } from '../lib/ganado';
import { listarAnimales } from './animales';

export type Conteo = { id: number; fecha: string; potrero_id: number | null; potrero: string | null; nota: string | null; hecho_por: string | null; contado: number; esperado: number };

/** Lo que la app espera encontrar en el potrero (o en todo el campo), por categoría. */
export async function esperadoEn(db: SQLiteDatabase, potreroId: number | null): Promise<Record<Categoria, number>> {
  const animales = await listarAnimales(db, { potreroId: potreroId ?? undefined });
  return contarPorCategoria(animales.map((a) => a.categoria));
}

/** Guarda un conteo hecho en el campo con lo esperado en ese momento, categoría por categoría. */
export async function guardarConteo(
  db: SQLiteDatabase,
  d: { fecha: string; potrero_id: number | null; contado: Partial<Record<Categoria, number>>; nota: string | null; hecho_por: string },
): Promise<{ id: number; diferencias: DiferenciaConteo[] }> {
  const esperado = await esperadoEn(db, d.potrero_id);
  const diferencias = compararConteo(esperado, d.contado);
  let id = 0;
  await db.withTransactionAsync(async () => {
    id = (await db.runAsync('INSERT INTO conteos (fecha, potrero_id, nota, hecho_por) VALUES (?, ?, ?, ?)', d.fecha, d.potrero_id, d.nota, d.hecho_por)).lastInsertRowId;
    for (const x of diferencias) {
      await db.runAsync('INSERT INTO conteo_detalle (conteo_id, categoria, esperado, contado) VALUES (?, ?, ?, ?)', id, x.categoria, x.esperado, x.contado);
    }
  });
  return { id, diferencias };
}

export function listarConteos(db: SQLiteDatabase, potreroId?: number | null): Promise<Conteo[]> {
  return db.getAllAsync<Conteo>(
    `SELECT c.id, c.fecha, c.potrero_id, p.nombre AS potrero, c.nota, c.hecho_por,
       COALESCE(SUM(d.contado), 0) AS contado, COALESCE(SUM(d.esperado), 0) AS esperado
     FROM conteos c LEFT JOIN potreros p ON p.id = c.potrero_id LEFT JOIN conteo_detalle d ON d.conteo_id = c.id
     WHERE (? IS NULL OR c.potrero_id = ?) GROUP BY c.id ORDER BY c.fecha DESC, c.id DESC LIMIT 100`,
    potreroId ?? null, potreroId ?? null,
  );
}

export async function detalleConteo(db: SQLiteDatabase, id: number): Promise<DiferenciaConteo[]> {
  const filas = await db.getAllAsync<{ categoria: Categoria; esperado: number; contado: number }>('SELECT categoria, esperado, contado FROM conteo_detalle WHERE conteo_id = ?', id);
  return filas.map((f) => ({ ...f, diferencia: f.contado - f.esperado }));
}

export async function borrarConteo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM conteos WHERE id = ?', id);
}
