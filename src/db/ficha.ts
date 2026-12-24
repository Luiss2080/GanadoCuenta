import type { SQLiteDatabase } from 'expo-sqlite';

import { listarCrias, obtenerAnimal } from './animales';
import { listarPesajes, listarSanidad } from './campo';
import { costosDelAnimal, ventaDelAnimal } from './dinero';
import { eventosHistorial } from './historial';
import { listarServiciosDe } from './reproduccion';

/** Todo lo que muestra la ficha de un animal en una sola carga. */
export async function cargarFicha(db: SQLiteDatabase, id: number, verDinero: boolean) {
  const animal = await obtenerAnimal(db, id);
  if (!animal) return null;
  const [pesajes, sanidad, servicios, crias, historial, costos, venta, alertas] = await Promise.all([
    listarPesajes(db, id),
    listarSanidad(db, id),
    animal.sexo === 'H' ? listarServiciosDe(db, id) : Promise.resolve([]),
    animal.sexo === 'H' ? listarCrias(db, id) : Promise.resolve([]),
    eventosHistorial(db, id, verDinero),
    verDinero ? costosDelAnimal(db, id) : Promise.resolve([]),
    verDinero ? ventaDelAnimal(db, id) : Promise.resolve(null),
    db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM alertas WHERE animal_id = ? AND estado = 'pendiente'", id),
  ]);
  return { animal, pesajes, sanidad, servicios, crias, historial, costos, venta, alertasPendientes: alertas?.n ?? 0 };
}

export type DatosFicha = NonNullable<Awaited<ReturnType<typeof cargarFicha>>>;
