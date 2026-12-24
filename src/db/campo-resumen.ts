import type { SQLiteDatabase } from 'expo-sqlite';

import { cargaPorHectarea, contarPorCategoria, unidadesAnimales, type Categoria } from '../lib/ganado';
import { listarAnimales } from './animales';
import { listarLotes, listarPotreros } from './lotes';
import type { Lote, Potrero } from './tipos';

export type PotreroResumen = Potrero & { ua: number; carga: number | null; porCategoria: Record<Categoria, number> };

/** Potreros con unidades animales y carga por hectárea, y lotes con sus animales. */
export async function resumenCampo(db: SQLiteDatabase): Promise<{ potreros: PotreroResumen[]; lotes: Lote[]; sinPotrero: number }> {
  const [potreros, lotes, animales] = await Promise.all([listarPotreros(db), listarLotes(db), listarAnimales(db)]);
  const resumen = potreros.map((p) => {
    const cats = animales.filter((a) => a.potrero_id === p.id).map((a) => a.categoria);
    const ua = unidadesAnimales(cats);
    return { ...p, ua, carga: cargaPorHectarea(ua, p.hectareas), porCategoria: contarPorCategoria(cats) };
  });
  return { potreros: resumen, lotes, sinPotrero: animales.filter((a) => !a.potrero_id).length };
}
