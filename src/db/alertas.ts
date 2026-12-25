import type { SQLiteDatabase } from 'expo-sqlite';

import { sumarDias } from '../lib/fechas';
import { cancelarAviso } from '../lib/notificaciones';
import type { Alerta } from './tipos';

type NuevaAlerta = { animal_id: number | null; tipo: Alerta['tipo']; fecha: string; titulo: string; detalle?: string | null; origen?: string | null; origen_id?: number | null };

/** Crea una alerta (sin transacción propia: se usa dentro de otras). Si ya existe para ese origen, la actualiza. */
export async function crearAlertaDe(db: SQLiteDatabase, a: NuevaAlerta): Promise<void> {
  if (a.origen && a.origen_id != null) {
    const previa = await db.getFirstAsync<{ id: number }>('SELECT id FROM alertas WHERE origen = ? AND origen_id = ?', a.origen, a.origen_id);
    if (previa) {
      await db.runAsync("UPDATE alertas SET fecha = ?, titulo = ?, detalle = ?, estado = 'pendiente' WHERE id = ?", a.fecha, a.titulo, a.detalle ?? null, previa.id);
      return;
    }
  }
  await db.runAsync(
    'INSERT INTO alertas (animal_id, tipo, fecha, titulo, detalle, origen, origen_id, creada) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    a.animal_id, a.tipo, a.fecha, a.titulo, a.detalle ?? null, a.origen ?? null, a.origen_id ?? null, new Date().toISOString(),
  );
}

/** Recordatorio propio (por ejemplo «Revisar la aguada del potrero Norte»). */
export async function crearAlertaManual(db: SQLiteDatabase, a: { titulo: string; fecha: string; detalle: string | null; animal_id: number | null }): Promise<void> {
  await crearAlertaDe(db, { ...a, tipo: 'manual' });
}

/** Grupo de alertas iguales (la misma vacuna para varios animales del lote el mismo día). */
export type GrupoAlerta = { clave: string; ids: number[]; tipo: Alerta['tipo']; fecha: string; titulo: string; detalle: string | null; animales: { id: number; arete: string }[] };

/**
 * HU-05: alertas pendientes hasta `hasta` (incluye vencidas), sin las de animales dados de baja (RP-05).
 * Las iguales del mismo día se agrupan para no llenar la lista.
 */
export async function listarAlertas(db: SQLiteDatabase, hasta: string, estado: Alerta['estado'] = 'pendiente'): Promise<GrupoAlerta[]> {
  const filas = await db.getAllAsync<Alerta>(
    `SELECT al.*, a.arete FROM alertas al LEFT JOIN animales a ON a.id = al.animal_id
     WHERE al.estado = ? AND (? = 'cancelada' OR a.id IS NULL OR a.estado = 'activo') AND (? <> 'pendiente' OR al.fecha <= ?)
     ORDER BY al.fecha ${estado === 'pendiente' ? 'ASC' : 'DESC'}, al.id LIMIT 600`,
    estado, estado, estado, hasta,
  );
  const grupos = new Map<string, GrupoAlerta>();
  for (const f of filas) {
    const clave = `${f.tipo}|${f.fecha}|${f.titulo}`;
    const g = grupos.get(clave) ?? { clave, ids: [], tipo: f.tipo, fecha: f.fecha, titulo: f.titulo, detalle: f.detalle, animales: [] };
    g.ids.push(f.id);
    if (f.animal_id && f.arete) g.animales.push({ id: f.animal_id, arete: f.arete });
    grupos.set(clave, g);
  }
  return [...grupos.values()];
}

/** Cuenta los grupos de alertas (igual que `listarAlertas`), no cada animal, para que Inicio y Alertas coincidan. */
export async function contarAlertas(db: SQLiteDatabase, hoy: string, dias = 7): Promise<{ vencidas: number; proximas: number }> {
  const f = await db.getFirstAsync<{ vencidas: number; proximas: number }>(
    `SELECT COUNT(DISTINCT CASE WHEN al.fecha < ? THEN al.tipo || '|' || al.fecha || '|' || al.titulo END) AS vencidas,
            COUNT(DISTINCT CASE WHEN al.fecha >= ? AND al.fecha <= ? THEN al.tipo || '|' || al.fecha || '|' || al.titulo END) AS proximas
     FROM alertas al LEFT JOIN animales a ON a.id = al.animal_id WHERE al.estado = 'pendiente' AND (a.id IS NULL OR a.estado = 'activo')`,
    hoy, hoy, sumarDias(hoy, dias),
  );
  return { vencidas: f?.vencidas ?? 0, proximas: f?.proximas ?? 0 };
}

async function cambiar(db: SQLiteDatabase, ids: number[], sql: string, ...args: (string | number)[]) {
  const lugares = ids.map(() => '?').join(', ');
  const avisos = await db.getAllAsync<{ aviso_id: string | null }>(`SELECT aviso_id FROM alertas WHERE id IN (${lugares})`, ...ids);
  for (const a of avisos) if (a.aviso_id) await cancelarAviso(a.aviso_id);
  await db.runAsync(`UPDATE alertas SET ${sql}, aviso_id = NULL WHERE id IN (${lugares})`, ...args, ...ids);
}

export const marcarHechas = (db: SQLiteDatabase, ids: number[]) => cambiar(db, ids, "estado = 'hecha'");
export const descartarAlertas = (db: SQLiteDatabase, ids: number[]) => cambiar(db, ids, "estado = 'cancelada'");
export const reabrirAlertas = (db: SQLiteDatabase, ids: number[]) => cambiar(db, ids, "estado = 'pendiente'");
/** Pospone a una fecha nueva (por ejemplo, la lluvia no dejó encerrar el rodeo). */
export const posponerAlertas = (db: SQLiteDatabase, ids: number[], fecha: string) => cambiar(db, ids, "fecha = ?, estado = 'pendiente'", fecha);
