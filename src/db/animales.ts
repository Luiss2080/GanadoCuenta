import type { SQLiteDatabase } from 'expo-sqlite';

import { categoria, MENSAJE_ARETE_REPETIDO, normalizarIdentificacion, type Estado, type Sexo, type TipoIdentificacion } from '../lib/ganado';
import { hoyISO } from '../lib/fechas';
import { cancelarAviso } from '../lib/notificaciones';
import type { Animal } from './tipos';

/** Columnas de la ficha: nombres de lote, potrero y madre, partos y último peso, todo en una consulta. */
const SELECT = `SELECT a.id, a.arete, a.ident_tipo, a.nombre, a.sexo, a.raza, a.color, a.nacimiento, a.estado, a.castrado,
  a.lote_id, l.nombre AS lote, a.potrero_id, p.nombre AS potrero, a.madre_id, m.arete AS madre, a.origen, a.notas, a.alta, a.baja,
  (SELECT COUNT(*) FROM reproduccion r WHERE r.animal_id = a.id AND r.resultado = 'parida') AS partos,
  (SELECT ps.peso_kg FROM pesajes ps WHERE ps.animal_id = a.id ORDER BY ps.fecha DESC, ps.id DESC LIMIT 1) AS ultimo_peso,
  (SELECT MAX(ps.fecha) FROM pesajes ps WHERE ps.animal_id = a.id) AS ultimo_pesaje
  FROM animales a LEFT JOIN lotes l ON l.id = a.lote_id LEFT JOIN potreros p ON p.id = a.potrero_id LEFT JOIN animales m ON m.id = a.madre_id`;

type FilaSinCategoria = Omit<Animal, 'categoria'>;
const conCategoria = (hoy: string) => (f: FilaSinCategoria): Animal => ({ ...f, categoria: categoria(f, hoy) });

export type FiltroAnimales = { estado?: Estado | 'todos'; loteId?: number | null; potreroId?: number | null; texto?: string };

/** Lista de animales con filtros por estado, lote, potrero y texto (caravana, marca, nombre o raza). */
export async function listarAnimales(db: SQLiteDatabase, f: FiltroAnimales = {}, hoy = hoyISO()): Promise<Animal[]> {
  const donde: string[] = [];
  const args: (string | number)[] = [];
  const estado = f.estado ?? 'activo';
  if (estado !== 'todos') {
    donde.push('a.estado = ?');
    args.push(estado);
  }
  if (f.loteId) {
    donde.push('a.lote_id = ?');
    args.push(f.loteId);
  }
  if (f.potreroId) {
    donde.push('a.potrero_id = ?');
    args.push(f.potreroId);
  }
  const t = f.texto?.trim();
  if (t) {
    donde.push("(a.arete LIKE ? ESCAPE '\\' OR a.nombre LIKE ? ESCAPE '\\' OR a.raza LIKE ? ESCAPE '\\')");
    const p = `%${t.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    args.push(p, p, p);
  }
  const filas = await db.getAllAsync<FilaSinCategoria>(`${SELECT} ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''} ORDER BY a.arete COLLATE NOCASE`, ...args);
  return filas.map(conCategoria(hoy));
}

export async function obtenerAnimal(db: SQLiteDatabase, id: number, hoy = hoyISO()): Promise<Animal | null> {
  const f = await db.getFirstAsync<FilaSinCategoria>(`${SELECT} WHERE a.id = ?`, id);
  return f ? conCategoria(hoy)(f) : null;
}

/** RP-01: ¿ya hay otro animal con esa caravana o marca? (se compara normalizada). */
export async function identificacionOcupada(db: SQLiteDatabase, arete: string, propioId?: number): Promise<boolean> {
  const f = await db.getFirstAsync('SELECT id FROM animales WHERE arete = ? AND id <> ?', normalizarIdentificacion(arete), propioId ?? -1);
  return !!f;
}

export type DatosAnimal = {
  arete: string;
  ident_tipo: TipoIdentificacion;
  nombre: string | null;
  sexo: Sexo;
  raza: string | null;
  color: string | null;
  nacimiento: string | null;
  castrado: boolean;
  lote_id: number | null;
  potrero_id: number | null;
  madre_id: number | null;
  origen: 'propio' | 'nacido' | 'comprado';
  notas: string | null;
};

export class ErrorRegla extends Error {}

/** Registra un evento del animal (alta, nacimiento, movimiento, venta, muerte, nota…). */
export async function registrarEvento(
  db: SQLiteDatabase,
  e: { animal_id: number; tipo: string; fecha: string; nota?: string | null; desde?: string | null; hacia?: string | null; causa?: string | null },
): Promise<void> {
  await db.runAsync(
    'INSERT INTO eventos (animal_id, tipo, fecha, nota, desde, hacia, causa) VALUES (?, ?, ?, ?, ?, ?, ?)',
    e.animal_id, e.tipo, e.fecha, e.nota ?? null, e.desde ?? null, e.hacia ?? null, e.causa ?? null,
  );
}

/** HU-01: alta de un animal con su evento de entrada al rodeo, en una transacción. */
export async function crearAnimal(db: SQLiteDatabase, d: DatosAnimal, fecha = hoyISO()): Promise<number> {
  if (await identificacionOcupada(db, d.arete)) throw new ErrorRegla(MENSAJE_ARETE_REPETIDO);
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      `INSERT INTO animales (arete, ident_tipo, nombre, sexo, raza, color, nacimiento, castrado, lote_id, potrero_id, madre_id, origen, notas, alta, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'activo')`,
      normalizarIdentificacion(d.arete), d.ident_tipo, d.nombre, d.sexo, d.raza, d.color, d.nacimiento, d.castrado ? 1 : 0,
      d.lote_id, d.potrero_id, d.madre_id, d.origen, d.notas, fecha,
    );
    id = r.lastInsertRowId;
    const tipo = d.origen === 'nacido' ? 'nacimiento' : d.origen === 'comprado' ? 'compra' : 'alta';
    await registrarEvento(db, { animal_id: id, tipo, fecha: d.origen === 'nacido' && d.nacimiento ? d.nacimiento : fecha });
  });
  return id;
}

/** F1-T4: edita la ficha. Si cambió el potrero o el lote, queda el movimiento en el historial. */
export async function editarAnimal(db: SQLiteDatabase, id: number, d: DatosAnimal, fecha = hoyISO()): Promise<void> {
  if (await identificacionOcupada(db, d.arete, id)) throw new ErrorRegla(MENSAJE_ARETE_REPETIDO);
  const antes = await obtenerAnimal(db, id);
  if (!antes) throw new ErrorRegla('El animal ya no existe.');
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE animales SET arete = ?, ident_tipo = ?, nombre = ?, sexo = ?, raza = ?, color = ?, nacimiento = ?, castrado = ?,
       lote_id = ?, potrero_id = ?, madre_id = ?, origen = ?, notas = ? WHERE id = ?`,
      normalizarIdentificacion(d.arete), d.ident_tipo, d.nombre, d.sexo, d.raza, d.color, d.nacimiento, d.castrado ? 1 : 0,
      d.lote_id, d.potrero_id, d.madre_id, d.origen, d.notas, id,
    );
    if (!antes.castrado && d.castrado && d.sexo === 'M') await registrarEvento(db, { animal_id: id, tipo: 'castracion', fecha });
  });
  if (antes.potrero_id !== d.potrero_id || antes.lote_id !== d.lote_id) {
    const despues = await obtenerAnimal(db, id);
    await db.withTransactionAsync(() => eventoMovimiento(db, id, antes, despues!, fecha, null));
  }
}

async function eventoMovimiento(db: SQLiteDatabase, id: number, antes: Animal, despues: Animal, fecha: string, nota: string | null) {
  const partes: [string | null, string | null][] = [];
  if (antes.potrero_id !== despues.potrero_id) partes.push([antes.potrero ? `Potrero ${antes.potrero}` : 'Sin potrero', despues.potrero ? `Potrero ${despues.potrero}` : 'Sin potrero']);
  if (antes.lote_id !== despues.lote_id) partes.push([antes.lote ? `Lote ${antes.lote}` : 'Sin lote', despues.lote ? `Lote ${despues.lote}` : 'Sin lote']);
  if (!partes.length) return;
  await registrarEvento(db, { animal_id: id, tipo: 'movimiento', fecha, nota, desde: partes.map((p) => p[0]).join(' · '), hacia: partes.map((p) => p[1]).join(' · ') });
}

/** Mueve uno o varios animales a otro potrero y/o lote; cada uno guarda su movimiento. */
export async function moverAnimales(
  db: SQLiteDatabase,
  ids: number[],
  destino: { potrero_id?: number | null; lote_id?: number | null },
  fecha: string,
  nota: string | null,
): Promise<number> {
  let movidos = 0;
  for (const id of ids) {
    const antes = await obtenerAnimal(db, id);
    if (!antes || antes.estado !== 'activo') continue;
    const potrero = destino.potrero_id !== undefined ? destino.potrero_id : antes.potrero_id;
    const lote = destino.lote_id !== undefined ? destino.lote_id : antes.lote_id;
    if (potrero === antes.potrero_id && lote === antes.lote_id) continue;
    await db.withTransactionAsync(async () => {
      await db.runAsync('UPDATE animales SET potrero_id = ?, lote_id = ? WHERE id = ?', potrero, lote, id);
      const despues = (await obtenerAnimal(db, id))!;
      await eventoMovimiento(db, id, antes, despues, fecha, nota);
    });
    movidos++;
  }
  return movidos;
}

/** RP-05: al dar de baja un animal se cancelan sus alertas pendientes y sus avisos programados. */
export async function cancelarAlertasDe(db: SQLiteDatabase, animalId: number): Promise<number> {
  const filas = await db.getAllAsync<{ aviso_id: string | null }>("SELECT aviso_id FROM alertas WHERE animal_id = ? AND estado = 'pendiente'", animalId);
  for (const f of filas) if (f.aviso_id) await cancelarAviso(f.aviso_id);
  await db.runAsync("UPDATE alertas SET estado = 'cancelada', aviso_id = NULL WHERE animal_id = ? AND estado = 'pendiente'", animalId);
  return filas.length;
}

/** Registra la muerte (baja) del animal: cambia su estado, deja el evento con la causa y cancela sus alertas. */
export async function registrarMuerte(db: SQLiteDatabase, id: number, d: { fecha: string; causa: string; nota: string | null }): Promise<number> {
  const a = await obtenerAnimal(db, id);
  if (!a) throw new ErrorRegla('El animal ya no existe.');
  if (a.estado !== 'activo') throw new ErrorRegla('Ese animal ya no está en el campo.');
  let canceladas = 0;
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE animales SET estado = 'muerto', baja = ? WHERE id = ?", d.fecha, id);
    await registrarEvento(db, { animal_id: id, tipo: 'muerte', fecha: d.fecha, causa: d.causa, nota: d.nota });
    canceladas = await cancelarAlertasDe(db, id);
  });
  return canceladas;
}

/** F1-T5: borra el animal y todo lo suyo (pesajes, sanidad, eventos, ventas, costos y alertas por ON DELETE CASCADE). */
export async function borrarAnimal(db: SQLiteDatabase, id: number): Promise<void> {
  await cancelarAlertasDe(db, id);
  await db.runAsync('DELETE FROM animales WHERE id = ?', id);
}

/** Madres posibles para un ternero: hembras del rodeo (activas). */
export async function listarHembras(db: SQLiteDatabase): Promise<{ id: number; arete: string; nombre: string | null }[]> {
  return db.getAllAsync("SELECT id, arete, nombre FROM animales WHERE sexo = 'H' AND estado = 'activo' ORDER BY arete COLLATE NOCASE");
}

/** Crías registradas de una madre. */
export async function listarCrias(db: SQLiteDatabase, madreId: number): Promise<{ id: number; arete: string; sexo: Sexo; nacimiento: string | null }[]> {
  return db.getAllAsync('SELECT id, arete, sexo, nacimiento FROM animales WHERE madre_id = ? ORDER BY nacimiento DESC', madreId);
}
