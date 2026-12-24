import type { SQLiteDatabase } from 'expo-sqlite';

import { gananciaDiaria } from '../lib/ganado';
import { listarAnimales } from './animales';

/** Todo lo que necesitan los gráficos de Estadísticas en una sola carga. */
export async function datosEstadisticas(db: SQLiteDatabase) {
  const [animales, eventos, ventas, costos, servicios, pesajes, porLote] = await Promise.all([
    listarAnimales(db),
    db.getAllAsync<{ tipo: string; fecha: string }>("SELECT tipo, fecha FROM eventos WHERE tipo IN ('nacimiento', 'muerte', 'venta', 'compra')"),
    db.getAllAsync<{ fecha: string; monto: number }>('SELECT fecha, monto FROM ventas'),
    db.getAllAsync<{ fecha: string; monto: number }>('SELECT fecha, monto FROM costos'),
    db.getAllAsync<{ resultado: string }>('SELECT resultado FROM reproduccion'),
    db.getAllAsync<{ animal_id: number; fecha: string; peso_kg: number }>("SELECT p.animal_id, p.fecha, p.peso_kg FROM pesajes p JOIN animales a ON a.id = p.animal_id WHERE a.estado = 'activo'"),
    db.getAllAsync<{ lote: string; promedio: number; n: number }>(
      `SELECT l.nombre AS lote, AVG(u.peso) AS promedio, COUNT(*) AS n FROM lotes l JOIN animales a ON a.lote_id = l.id AND a.estado = 'activo'
       JOIN (SELECT animal_id, peso_kg AS peso, MAX(fecha) FROM pesajes GROUP BY animal_id) u ON u.animal_id = a.id GROUP BY l.id ORDER BY l.nombre`,
    ),
  ]);
  const porAnimal = new Map<number, { fecha: string; peso_kg: number }[]>();
  for (const p of pesajes) porAnimal.set(p.animal_id, [...(porAnimal.get(p.animal_id) ?? []), p]);
  const ganancias = [...porAnimal.values()].map((ps) => gananciaDiaria(ps)?.kgDia).filter((g): g is number => g != null);
  const gananciaPromedio = ganancias.length ? Math.round((ganancias.reduce((s, g) => s + g, 0) / ganancias.length) * 1000) / 1000 : null;
  return { animales, eventos, ventas, costos, servicios: servicios.map((s) => s.resultado), porLote, gananciaPromedio };
}

export type DatosEstadisticas = Awaited<ReturnType<typeof datosEstadisticas>>;
