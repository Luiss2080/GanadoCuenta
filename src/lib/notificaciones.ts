import * as Notifications from 'expo-notifications';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { aFecha, hoyISO, sumarDias } from './fechas';

/** Avisos locales de vacunas, partos y recordatorios (HU-05). En el navegador no hay avisos: todo sigue en «Alertas». */
const HAY_AVISOS = Platform.OS !== 'web';
const CANAL = 'alertas';

if (HAY_AVISOS) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export type EstadoPermiso = 'concedido' | 'denegado' | 'pendiente' | 'no-disponible';

export async function estadoPermiso(): Promise<EstadoPermiso> {
  if (!HAY_AVISOS) return 'no-disponible';
  try {
    const p = await Notifications.getPermissionsAsync();
    if (p.granted) return 'concedido';
    return p.canAskAgain ? 'pendiente' : 'denegado';
  } catch {
    return 'no-disponible';
  }
}

export async function pedirPermiso(): Promise<EstadoPermiso> {
  if (!HAY_AVISOS) return 'no-disponible';
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CANAL, {
        name: 'Alertas del campo',
        // eslint-disable-next-line import/namespace -- el enum sí se exporta (export *), el linter no lo resuelve
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const p = await Notifications.requestPermissionsAsync();
    return p.granted ? 'concedido' : p.canAskAgain ? 'pendiente' : 'denegado';
  } catch {
    return 'no-disponible';
  }
}

/** RP-05: dar de baja un animal (o cumplir la alerta) cancela su aviso. */
export async function cancelarAviso(avisoId: string): Promise<void> {
  if (!HAY_AVISOS) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(avisoId);
  } catch {
    // el aviso ya no existía
  }
}

/** Días antes de la fecha de la alerta en que llega el aviso (a las 7:00, antes de salir al campo). */
export const DIAS_ANTES_AVISO = 1;

/**
 * Cancela y vuelve a programar los avisos de las alertas pendientes de los próximos 60 días.
 * Se llama al entrar y después de cada cambio. Sin permiso o con avisos apagados solo cancela.
 */
export async function reprogramarAvisos(db: SQLiteDatabase, activos = true): Promise<number> {
  if (!HAY_AVISOS) return 0;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await db.runAsync('UPDATE alertas SET aviso_id = NULL WHERE aviso_id IS NOT NULL');
    if (!activos || (await estadoPermiso()) !== 'concedido') return 0;
    const hoy = hoyISO();
    const filas = await db.getAllAsync<{ id: number; titulo: string; detalle: string | null; fecha: string }>(
      `SELECT al.id, al.titulo, al.detalle, al.fecha FROM alertas al LEFT JOIN animales a ON a.id = al.animal_id
       WHERE al.estado = 'pendiente' AND (a.id IS NULL OR a.estado = 'activo') AND al.fecha > ? AND al.fecha <= ?`,
      hoy, sumarDias(hoy, 60),
    );
    let total = 0;
    for (const f of filas) {
      const dia = aFecha(sumarDias(f.fecha, -DIAS_ANTES_AVISO));
      dia.setHours(7, 0, 0, 0);
      if (dia.getTime() <= Date.now()) continue;
      const id = await Notifications.scheduleNotificationAsync({
        content: { title: `Mañana: ${f.titulo}`, body: f.detalle ?? 'Revisa la lista de alertas de GanadoCuenta.', data: { alerta: f.id } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: dia, channelId: CANAL },
      });
      await db.runAsync('UPDATE alertas SET aviso_id = ? WHERE id = ?', id, f.id);
      total++;
    }
    return total;
  } catch {
    return 0; // los avisos nunca deben romper la app (p. ej. Expo Go sin soporte)
  }
}
