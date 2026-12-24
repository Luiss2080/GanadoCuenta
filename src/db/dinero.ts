import type { SQLiteDatabase } from 'expo-sqlite';

import { aCSV } from '../lib/csv';
import { margenLote, prorratear, textoCategoria, validarVenta, type Margen } from '../lib/ganado';
import { ErrorRegla, cancelarAlertasDe, listarAnimales, obtenerAnimal, registrarEvento } from './animales';
import type { Costo, Venta } from './tipos';

/** Categorías de costo (sin marcas: el producto se escribe en el concepto). */
export const CATEGORIAS_COSTO = [
  { valor: 'compra', texto: 'Compra de animales', icono: 'cart' },
  { valor: 'alimento', texto: 'Alimento y sal', icono: 'nutrition' },
  { valor: 'sanidad', texto: 'Sanidad', icono: 'medkit' },
  { valor: 'mano_obra', texto: 'Mano de obra', icono: 'people' },
  { valor: 'flete', texto: 'Flete', icono: 'bus' },
  { valor: 'pastura', texto: 'Pasturas', icono: 'leaf' },
  { valor: 'otro', texto: 'Otro', icono: 'ellipsis-horizontal-circle' },
] as const;
export const textoCostoCategoria = (c: string) => CATEGORIAS_COSTO.find((x) => x.valor === c)?.texto ?? c;

/** HU-04: registra un costo en UN solo lugar (el lote o el animal), así nunca se cuenta dos veces (RP-06). */
export async function registrarCosto(
  db: SQLiteDatabase,
  c: { lote_id: number | null; animal_id: number | null; fecha: string; categoria: string; concepto: string | null; monto: number },
): Promise<void> {
  if ((c.lote_id === null) === (c.animal_id === null)) throw new ErrorRegla('Elige un lote o un animal (solo uno).');
  if (!(c.monto > 0)) throw new ErrorRegla('El monto debe ser mayor que cero.');
  await db.runAsync('INSERT INTO costos (lote_id, animal_id, fecha, categoria, concepto, monto) VALUES (?, ?, ?, ?, ?, ?)', c.lote_id, c.animal_id, c.fecha, c.categoria, c.concepto, c.monto);
}

export async function borrarCosto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM costos WHERE id = ?', id);
}

/** Costos del lote y de sus animales (movimientos del lote). */
export function costosDelLote(db: SQLiteDatabase, loteId: number): Promise<Costo[]> {
  return db.getAllAsync<Costo>(
    `SELECT c.*, a.arete FROM costos c LEFT JOIN animales a ON a.id = c.animal_id
     WHERE c.lote_id = ? OR a.lote_id = ? ORDER BY c.fecha DESC, c.id DESC`,
    loteId, loteId,
  );
}

export function costosDelAnimal(db: SQLiteDatabase, animalId: number): Promise<Costo[]> {
  return db.getAllAsync<Costo>('SELECT c.*, NULL AS arete FROM costos c WHERE c.animal_id = ? ORDER BY c.fecha DESC', animalId);
}

export function ventasDelLote(db: SQLiteDatabase, loteId: number): Promise<Venta[]> {
  return db.getAllAsync<Venta>('SELECT v.*, a.arete FROM ventas v JOIN animales a ON a.id = v.animal_id WHERE a.lote_id = ? ORDER BY v.fecha DESC', loteId);
}

export function ventaDelAnimal(db: SQLiteDatabase, animalId: number): Promise<Venta | null> {
  return db.getFirstAsync<Venta>('SELECT v.*, a.arete FROM ventas v JOIN animales a ON a.id = v.animal_id WHERE v.animal_id = ?', animalId);
}

export function ultimasVentas(db: SQLiteDatabase, limite = 30): Promise<Venta[]> {
  return db.getAllAsync<Venta>('SELECT v.*, a.arete FROM ventas v JOIN animales a ON a.id = v.animal_id ORDER BY v.fecha DESC, v.id DESC LIMIT ?', limite);
}

/**
 * HU-04 + RP-04: vende uno o varios animales por un monto total, repartido en centavos entre ellos
 * (o en proporción al peso si se pesaron todos). Cada uno queda vendido y sus alertas canceladas (RP-05).
 */
export async function venderAnimales(
  db: SQLiteDatabase,
  ids: number[],
  d: { fecha: string; comprador: string; montoTotal: number; pesos: Record<number, number | null> },
): Promise<void> {
  if (!ids.length) throw new ErrorRegla('Elige al menos un animal.');
  for (const id of ids) {
    const a = await obtenerAnimal(db, id);
    if (!a) throw new ErrorRegla('Uno de los animales ya no existe.');
    const error = validarVenta(a);
    if (error) throw new ErrorRegla(`${a.arete}: ${error}`);
  }
  const pesos = ids.map((id) => d.pesos[id] ?? null);
  const todosPesados = pesos.every((p) => p && p > 0);
  let partes = prorratear(d.montoTotal, ids.length);
  if (todosPesados) {
    const total = pesos.reduce((s, p) => s! + p!, 0)!;
    const cent = Math.round(d.montoTotal * 100);
    const base = pesos.map((p) => Math.floor((cent * p!) / total));
    let resto = cent - base.reduce((s, x) => s + x, 0);
    for (let i = 0; resto > 0; i = (i + 1) % base.length, resto--) base[i]++;
    partes = base.map((c) => c / 100);
  }
  await db.withTransactionAsync(async () => {
    for (let i = 0; i < ids.length; i++) {
      const a = (await obtenerAnimal(db, ids[i]))!;
      await db.runAsync('INSERT INTO ventas (animal_id, fecha, comprador, monto, peso_kg, lote_id) VALUES (?, ?, ?, ?, ?, ?)', a.id, d.fecha, d.comprador, partes[i], pesos[i], a.lote_id);
      await db.runAsync("UPDATE animales SET estado = 'vendido', baja = ? WHERE id = ?", d.fecha, a.id);
      if (pesos[i]) await db.runAsync("INSERT INTO pesajes (animal_id, fecha, peso_kg, nota) VALUES (?, ?, ?, 'Peso de venta')", a.id, d.fecha, pesos[i]);
      await registrarEvento(db, { animal_id: a.id, tipo: 'venta', fecha: d.fecha, nota: `Vendido a ${d.comprador}` });
      await cancelarAlertasDe(db, a.id);
    }
  });
}

/** Anula una venta cargada por error: el animal vuelve al campo. */
export async function anularVenta(db: SQLiteDatabase, ventaId: number, fecha: string): Promise<void> {
  const v = await db.getFirstAsync<{ animal_id: number }>('SELECT animal_id FROM ventas WHERE id = ?', ventaId);
  if (!v) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM ventas WHERE id = ?', ventaId);
    await db.runAsync("UPDATE animales SET estado = 'activo', baja = NULL WHERE id = ?", v.animal_id);
    await registrarEvento(db, { animal_id: v.animal_id, tipo: 'nota', fecha, nota: 'Venta anulada' });
  });
}

export type ResumenLote = Margen & { costosLote: number; costosAnimales: number; animales: number; vendidos: number };

/** HU-06: margen del lote = ventas − costos (del lote + de sus animales), cada costo contado una vez. */
export async function margenDelLote(db: SQLiteDatabase, loteId: number): Promise<ResumenLote> {
  const [ventas, costosL, costosA, n] = await Promise.all([
    db.getAllAsync<{ monto: number }>('SELECT v.monto FROM ventas v JOIN animales a ON a.id = v.animal_id WHERE a.lote_id = ?', loteId),
    db.getAllAsync<{ monto: number }>('SELECT monto FROM costos WHERE lote_id = ?', loteId),
    db.getAllAsync<{ monto: number }>('SELECT c.monto FROM costos c JOIN animales a ON a.id = c.animal_id WHERE a.lote_id = ?', loteId),
    db.getFirstAsync<{ n: number; vendidos: number }>("SELECT COUNT(*) AS n, COALESCE(SUM(estado = 'vendido'), 0) AS vendidos FROM animales WHERE lote_id = ?", loteId),
  ]);
  const m = margenLote({ ventas: ventas.map((v) => v.monto), costosLote: costosL.map((c) => c.monto), costosAnimales: costosA.map((c) => c.monto), animales: n?.n ?? 0 });
  const suma = (xs: { monto: number }[]) => Math.round(xs.reduce((s, x) => s + x.monto, 0) * 100) / 100;
  return { ...m, costosLote: suma(costosL), costosAnimales: suma(costosA), animales: n?.n ?? 0, vendidos: n?.vendidos ?? 0 };
}

/** HU-06: CSV del lote, una fila por animal con su costo propio, su parte del costo del lote, la venta y el margen. */
export async function csvDelLote(db: SQLiteDatabase, loteId: number): Promise<string> {
  const animales = await listarAnimales(db, { loteId, estado: 'todos' });
  const costosL = await db.getAllAsync<{ monto: number }>('SELECT monto FROM costos WHERE lote_id = ?', loteId);
  const repartos = costosL.map((c) => prorratear(c.monto, animales.length));
  const filas = [];
  for (let i = 0; i < animales.length; i++) {
    const a = animales[i];
    const propio = (await db.getFirstAsync<{ s: number }>('SELECT COALESCE(SUM(monto), 0) AS s FROM costos WHERE animal_id = ?', a.id))?.s ?? 0;
    const parte = Math.round(repartos.reduce((s, r) => s + (r[i] ?? 0), 0) * 100) / 100;
    const venta = (await db.getFirstAsync<{ monto: number }>('SELECT monto FROM ventas WHERE animal_id = ?', a.id))?.monto ?? 0;
    filas.push([a.arete, textoCategoria(a.categoria), a.estado, a.ultimo_peso ?? '', propio.toFixed(2), parte.toFixed(2), venta.toFixed(2), (venta - propio - parte).toFixed(2)]);
  }
  return aCSV(['Identificación', 'Categoría', 'Estado', 'Último peso (kg)', 'Costo propio (Bs)', 'Parte del lote (Bs)', 'Venta (Bs)', 'Margen (Bs)'], filas);
}
