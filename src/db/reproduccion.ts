import type { SQLiteDatabase } from 'expo-sqlite';

import { fechaProbableParto, MENSAJE_ARETE_REPETIDO, MENSAJE_SOLO_HEMBRAS, normalizarIdentificacion, validarServicio, type Sexo } from '../lib/ganado';
import { cancelarAviso } from '../lib/notificaciones';
import { crearAlertaDe } from './alertas';
import { ErrorRegla, identificacionOcupada, obtenerAnimal, registrarEvento } from './animales';
import type { Servicio } from './tipos';

const SELECT = `SELECT r.*, a.arete, a.nombre FROM reproduccion r JOIN animales a ON a.id = r.animal_id`;

export function listarServiciosDe(db: SQLiteDatabase, animalId: number): Promise<Servicio[]> {
  return db.getAllAsync<Servicio>(`${SELECT} WHERE r.animal_id = ? ORDER BY r.servicio DESC`, animalId);
}

/** HU-03: preñeces pendientes con parto probable entre dos fechas (calendario de partos). */
export function partosEntre(db: SQLiteDatabase, desde: string, hasta: string): Promise<Servicio[]> {
  return db.getAllAsync<Servicio>(
    `${SELECT} WHERE ((r.resultado = 'pendiente' AND r.probable BETWEEN ? AND ?) OR (r.parto BETWEEN ? AND ?)) AND a.estado <> 'vendido' ORDER BY COALESCE(r.parto, r.probable)`,
    desde, hasta, desde, hasta,
  );
}

/** Preñeces pendientes con la fecha probable ya pasada (hay que revisar a la vaca). */
export function partosAtrasados(db: SQLiteDatabase, hoy: string): Promise<Servicio[]> {
  return db.getAllAsync<Servicio>(`${SELECT} WHERE r.resultado = 'pendiente' AND r.probable < ? AND a.estado = 'activo' ORDER BY r.probable`, hoy);
}

export async function obtenerServicio(db: SQLiteDatabase, id: number): Promise<Servicio | null> {
  return db.getFirstAsync<Servicio>(`${SELECT} WHERE r.id = ?`, id);
}

/** HU-03 + RP-03: registra el servicio de una hembra, calcula la fecha probable y deja la alerta del parto. */
export async function registrarServicio(
  db: SQLiteDatabase,
  animalId: number,
  d: { servicio: string; metodo: 'natural' | 'inseminacion'; toro: string | null; nota: string | null },
): Promise<string> {
  const a = await obtenerAnimal(db, animalId);
  if (!a) throw new ErrorRegla('El animal ya no existe.');
  const error = validarServicio(a);
  if (error) throw new ErrorRegla(error);
  const abierta = await db.getFirstAsync("SELECT id FROM reproduccion WHERE animal_id = ? AND resultado = 'pendiente'", animalId);
  if (abierta) throw new ErrorRegla('Esa hembra ya tiene un servicio sin parto registrado. Cierra ese primero.');
  const probable = fechaProbableParto(d.servicio);
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      'INSERT INTO reproduccion (animal_id, servicio, metodo, toro, probable, nota) VALUES (?, ?, ?, ?, ?, ?)',
      animalId, d.servicio, d.metodo, d.toro, probable, d.nota,
    );
    await registrarEvento(db, { animal_id: animalId, tipo: 'servicio', fecha: d.servicio, nota: d.metodo === 'inseminacion' ? 'Inseminación' : d.toro ? `Toro ${d.toro}` : 'Servicio natural' });
    await crearAlertaDe(db, { animal_id: animalId, tipo: 'parto', fecha: probable, titulo: `Parto probable de ${a.arete}`, detalle: 'Revisa a la vaca y ten lista la cría.', origen: 'reproduccion', origen_id: r.lastInsertRowId });
  });
  return probable;
}

async function cerrarAlerta(db: SQLiteDatabase, servicioId: number, estado: 'hecha' | 'cancelada') {
  const f = await db.getFirstAsync<{ aviso_id: string | null }>("SELECT aviso_id FROM alertas WHERE origen = 'reproduccion' AND origen_id = ?", servicioId);
  if (f?.aviso_id) await cancelarAviso(f.aviso_id);
  await db.runAsync("UPDATE alertas SET estado = ?, aviso_id = NULL WHERE origen = 'reproduccion' AND origen_id = ?", estado, servicioId);
}

/** HU-03: registra el parto y da de alta a la cría (nacimiento) en el mismo potrero y lote que la madre. */
export async function registrarParto(
  db: SQLiteDatabase,
  servicioId: number,
  d: { fecha: string; cria: { arete: string; sexo: Sexo; peso: number | null } | null; nota: string | null },
): Promise<number | null> {
  const s = await obtenerServicio(db, servicioId);
  if (!s) throw new ErrorRegla('El servicio ya no existe.');
  if (s.resultado !== 'pendiente') throw new ErrorRegla('Ese servicio ya está cerrado.');
  const madre = await obtenerAnimal(db, s.animal_id);
  if (!madre || madre.sexo !== 'H') throw new ErrorRegla(MENSAJE_SOLO_HEMBRAS);
  if (d.cria && (await identificacionOcupada(db, d.cria.arete))) throw new ErrorRegla(MENSAJE_ARETE_REPETIDO);
  let criaId: number | null = null;
  await db.withTransactionAsync(async () => {
    if (d.cria) {
      const r = await db.runAsync(
        `INSERT INTO animales (arete, ident_tipo, sexo, raza, nacimiento, lote_id, potrero_id, madre_id, origen, alta, estado)
         VALUES (?, 'caravana', ?, ?, ?, ?, ?, ?, 'nacido', ?, 'activo')`,
        normalizarIdentificacion(d.cria.arete), d.cria.sexo, madre.raza, d.fecha, madre.lote_id, madre.potrero_id, madre.id, d.fecha,
      );
      criaId = r.lastInsertRowId;
      await registrarEvento(db, { animal_id: criaId, tipo: 'nacimiento', fecha: d.fecha, nota: `Hija/o de ${madre.arete}` });
      if (d.cria.peso) await db.runAsync("INSERT INTO pesajes (animal_id, fecha, peso_kg, nota) VALUES (?, ?, ?, 'Peso al nacer')", criaId, d.fecha, d.cria.peso);
    }
    await db.runAsync("UPDATE reproduccion SET parto = ?, resultado = 'parida', cria_id = ?, nota = COALESCE(?, nota) WHERE id = ?", d.fecha, criaId, d.nota, servicioId);
    await registrarEvento(db, { animal_id: madre.id, tipo: 'parto', fecha: d.fecha, nota: d.cria ? `Cría ${normalizarIdentificacion(d.cria.arete)}` : 'Cría sin registrar' });
    await cerrarAlerta(db, servicioId, 'hecha');
  });
  return criaId;
}

/** El tacto dio vacía o hubo aborto: se cierra el servicio y se cancela la alerta del parto. */
export async function cerrarSinParto(db: SQLiteDatabase, servicioId: number, resultado: 'vacia' | 'aborto', fecha: string): Promise<void> {
  const s = await obtenerServicio(db, servicioId);
  if (!s || s.resultado !== 'pendiente') throw new ErrorRegla('Ese servicio ya está cerrado.');
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE reproduccion SET resultado = ? WHERE id = ?', resultado, servicioId);
    await registrarEvento(db, { animal_id: s.animal_id, tipo: resultado === 'vacia' ? 'tacto' : 'aborto', fecha, nota: resultado === 'vacia' ? 'Tacto: vacía' : 'Aborto' });
    await cerrarAlerta(db, servicioId, 'cancelada');
  });
}
