import type { SQLiteDatabase } from 'expo-sqlite';

import { datosEstancia } from '../../db/ajustes';
import { contarAlertas, listarAlertas } from '../../db/alertas';
import { listarAnimales } from '../../db/animales';
import { contarNoLeidos, destinatarios, sincronizarAvisos } from '../../db/avisos';
import { idsFavoritos } from '../../db/favoritos';
import { partosEntre } from '../../db/reproduccion';
import { sumarDias } from '../../lib/fechas';
import { contarPorCategoria } from '../../lib/ganado';
import { preferenciasActuales } from '../../lib/preferencias';
import type { Sesion } from '../../lib/sesion';

/** Junta todo lo que muestra la pantalla de inicio en una sola carga. */
export async function cargarInicio(db: SQLiteDatabase, hoy: string, sesion: Sesion | null) {
  if (preferenciasActuales().avisosApp) await sincronizarAvisos(db, hoy).catch(() => undefined);
  const [estancia, animales, alertas, cuenta, partos, noLeidos, favoritos] = await Promise.all([
    datosEstancia(db),
    listarAnimales(db, {}, hoy),
    listarAlertas(db, sumarDias(hoy, 7)),
    contarAlertas(db, hoy),
    partosEntre(db, sumarDias(hoy, -15), sumarDias(hoy, 30)),
    sesion ? contarNoLeidos(db, destinatarios(sesion)) : Promise.resolve(0),
    sesion ? idsFavoritos(db, sesion.cuentaId) : Promise.resolve(new Set<number>()),
  ]);
  return {
    estancia,
    animales,
    porCategoria: contarPorCategoria(animales.map((a) => a.categoria)),
    alertas,
    cuenta,
    partos: partos.filter((p) => p.resultado === 'pendiente'),
    noLeidos,
    favoritos: animales.filter((a) => favoritos.has(a.id)),
  };
}

export type DatosInicio = Awaited<ReturnType<typeof cargarInicio>>;
