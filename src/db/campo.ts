import type { SQLiteDatabase } from 'expo-sqlite';

import { prorratear } from '../lib/ganado';
import { ErrorRegla } from './animales';
import { crearAlertaDe } from './alertas';
import type { FilaPesaje, FilaSanidad } from './tipos';

/** Tipos de aplicación sanitaria. */
export const TIPOS_SANIDAD = [
  { valor: 'vacuna', texto: 'Vacuna', icono: 'shield-checkmark' },
  { valor: 'antiparasitario', texto: 'Antiparasitario', icono: 'bug' },
  { valor: 'vitamina', texto: 'Vitaminas', icono: 'flask' },
  { valor: 'tratamiento', texto: 'Tratamiento', icono: 'medkit' },
  { valor: 'analisis', texto: 'Análisis', icono: 'clipboard' },
] as const;
export type TipoSanidad = (typeof TIPOS_SANIDAD)[number]['valor'];
export const textoSanidad = (t: string) => TIPOS_SANIDAD.find((x) => x.valor === t)?.texto ?? t;

export function listarPesajes(db: SQLiteDatabase, animalId: number): Promise<FilaPesaje[]> {
  return db.getAllAsync<FilaPesaje>('SELECT id, animal_id, fecha, peso_kg, nota FROM pesajes WHERE animal_id = ? ORDER BY fecha DESC, id DESC', animalId);
}

/** HU-02: carga de pesajes de uno o varios animales (carga por lote) en una sola transacción. */
export async function registrarPesajes(db: SQLiteDatabase, fecha: string, pesos: { animal_id: number; kg: number }[], nota: string | null): Promise<number> {
  if (!pesos.length) throw new ErrorRegla('Escribe al menos un peso.');
  await db.withTransactionAsync(async () => {
    for (const p of pesos) {
      const a = await db.getFirstAsync<{ estado: string }>('SELECT estado FROM animales WHERE id = ?', p.animal_id);
      if (a?.estado !== 'activo') throw new ErrorRegla('Uno de los animales ya no está en el campo.');
      await db.runAsync('INSERT INTO pesajes (animal_id, fecha, peso_kg, nota) VALUES (?, ?, ?, ?)', p.animal_id, fecha, p.kg, nota);
    }
  });
  return pesos.length;
}

export async function borrarPesaje(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM pesajes WHERE id = ?', id);
}

export function listarSanidad(db: SQLiteDatabase, animalId: number): Promise<FilaSanidad[]> {
  return db.getAllAsync<FilaSanidad>('SELECT id, animal_id, tipo, producto, dosis, fecha, proxima, costo, nota FROM sanidad WHERE animal_id = ? ORDER BY fecha DESC, id DESC', animalId);
}

export type DatosSanidad = { tipo: TipoSanidad; producto: string; dosis: string | null; fecha: string; proxima: string | null; costo: number; nota: string | null };

/**
 * HU-02: aplica una vacuna o tratamiento a uno o varios animales (carga por lote).
 * Si hay próxima fecha, crea la alerta de cada animal (HU-05). El costo total se reparte en centavos
 * y se guarda una sola vez en costos (en el lote si se aplicó a todo el lote, si no en cada animal): RP-06.
 */
export async function aplicarSanidad(db: SQLiteDatabase, animales: number[], d: DatosSanidad, loteId: number | null = null): Promise<number> {
  if (!animales.length) throw new ErrorRegla('Elige al menos un animal.');
  const partes = prorratear(d.costo, animales.length);
  await db.withTransactionAsync(async () => {
    for (let i = 0; i < animales.length; i++) {
      const id = animales[i];
      const a = await db.getFirstAsync<{ arete: string; estado: string }>('SELECT arete, estado FROM animales WHERE id = ?', id);
      if (!a || a.estado !== 'activo') throw new ErrorRegla('Uno de los animales ya no está en el campo.');
      const r = await db.runAsync(
        'INSERT INTO sanidad (animal_id, tipo, producto, dosis, fecha, proxima, costo, nota) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        id, d.tipo, d.producto, d.dosis, d.fecha, d.proxima, partes[i] ?? 0, d.nota,
      );
      if (d.proxima) {
        await crearAlertaDe(db, { animal_id: id, tipo: 'vacuna', fecha: d.proxima, titulo: `${textoSanidad(d.tipo)}: ${d.producto}`, detalle: `Refuerzo para ${a.arete}`, origen: 'sanidad', origen_id: r.lastInsertRowId });
      }
      if (d.costo > 0 && !loteId) {
        await db.runAsync("INSERT INTO costos (animal_id, fecha, categoria, concepto, monto) VALUES (?, ?, 'sanidad', ?, ?)", id, d.fecha, d.producto, partes[i] ?? 0);
      }
    }
    if (d.costo > 0 && loteId) {
      await db.runAsync("INSERT INTO costos (lote_id, fecha, categoria, concepto, monto) VALUES (?, ?, 'sanidad', ?, ?)", loteId, d.fecha, `${textoSanidad(d.tipo)}: ${d.producto}`, d.costo);
    }
  });
  return animales.length;
}

/** Borra una aplicación y su alerta pendiente. */
export async function borrarSanidad(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM alertas WHERE origen = 'sanidad' AND origen_id = ?", id);
    await db.runAsync('DELETE FROM sanidad WHERE id = ?', id);
  });
}

/** Productos usados antes, para sugerirlos al escribir. */
export async function productosUsados(db: SQLiteDatabase): Promise<string[]> {
  const f = await db.getAllAsync<{ producto: string }>('SELECT producto FROM sanidad WHERE producto IS NOT NULL GROUP BY producto ORDER BY COUNT(*) DESC LIMIT 8');
  return f.map((x) => x.producto);
}
