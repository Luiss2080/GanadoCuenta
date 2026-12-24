import type { SQLiteDatabase } from 'expo-sqlite';

import { formatearPeso } from '../lib/format';
import { TEXTO_EVENTO, tipoDeEvento, type EventoHistorial } from '../lib/historial';
import { textoSanidad } from './campo';

/** Eventos, pesajes, sanidad y ventas en una sola lista. `animalId` la limita a un animal. */
export async function eventosHistorial(db: SQLiteDatabase, animalId: number | null = null, verDinero = true): Promise<EventoHistorial[]> {
  const a = animalId;
  const [eventos, pesajes, sanidad, ventas] = await Promise.all([
    db.getAllAsync<{ id: number; tipo: string; fecha: string; nota: string | null; desde: string | null; hacia: string | null; causa: string | null; arete: string; animal_id: number }>(
      `SELECT e.id, e.tipo, e.fecha, e.nota, e.desde, e.hacia, e.causa, an.arete, e.animal_id FROM eventos e JOIN animales an ON an.id = e.animal_id
       WHERE (? IS NULL OR e.animal_id = ?) AND e.tipo <> 'venta' ORDER BY e.fecha DESC LIMIT 1500`,
      a, a,
    ),
    db.getAllAsync<{ id: number; fecha: string; peso_kg: number; nota: string | null; arete: string; animal_id: number }>(
      'SELECT p.id, p.fecha, p.peso_kg, p.nota, an.arete, p.animal_id FROM pesajes p JOIN animales an ON an.id = p.animal_id WHERE (? IS NULL OR p.animal_id = ?) ORDER BY p.fecha DESC LIMIT 1500',
      a, a,
    ),
    db.getAllAsync<{ id: number; tipo: string; producto: string | null; dosis: string | null; fecha: string; arete: string; animal_id: number }>(
      'SELECT s.id, s.tipo, s.producto, s.dosis, s.fecha, an.arete, s.animal_id FROM sanidad s JOIN animales an ON an.id = s.animal_id WHERE (? IS NULL OR s.animal_id = ?) ORDER BY s.fecha DESC LIMIT 1500',
      a, a,
    ),
    db.getAllAsync<{ id: number; fecha: string; comprador: string | null; monto: number; peso_kg: number | null; arete: string; animal_id: number }>(
      'SELECT v.id, v.fecha, v.comprador, v.monto, v.peso_kg, an.arete, v.animal_id FROM ventas v JOIN animales an ON an.id = v.animal_id WHERE (? IS NULL OR v.animal_id = ?)',
      a, a,
    ),
  ]);
  return [
    ...eventos.map<EventoHistorial>((x) => ({
      id: `e${x.id}`,
      tipo: tipoDeEvento(x.tipo),
      fecha: x.fecha,
      titulo: TEXTO_EVENTO[x.tipo] ?? x.tipo,
      detalle: [x.desde && x.hacia ? `${x.desde} → ${x.hacia}` : null, x.causa, x.nota].filter(Boolean).join(' · '),
      arete: x.arete,
      animalId: x.animal_id,
    })),
    ...pesajes.map<EventoHistorial>((x) => ({ id: `p${x.id}`, tipo: 'pesaje', fecha: x.fecha, titulo: `Pesaje: ${formatearPeso(x.peso_kg)}`, detalle: x.nota ?? '', arete: x.arete, animalId: x.animal_id })),
    ...sanidad.map<EventoHistorial>((x) => ({
      id: `s${x.id}`,
      tipo: 'sanidad',
      fecha: x.fecha,
      titulo: `${textoSanidad(x.tipo)}: ${x.producto ?? ''}`.trim(),
      detalle: x.dosis ? `Dosis ${x.dosis}` : '',
      arete: x.arete,
      animalId: x.animal_id,
    })),
    ...ventas.map<EventoHistorial>((x) => ({
      id: `v${x.id}`,
      tipo: 'venta',
      fecha: x.fecha,
      titulo: 'Venta',
      detalle: [x.comprador, x.peso_kg ? formatearPeso(x.peso_kg) : null].filter(Boolean).join(' · '),
      arete: x.arete,
      animalId: x.animal_id,
      monto: verDinero ? x.monto : undefined,
    })),
  ];
}
