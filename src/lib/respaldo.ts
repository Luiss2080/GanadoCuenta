import { cantidad } from './format';

/** Formato del respaldo: un JSON con todas las tablas de la estancia (F4-T2). El orden respeta las referencias. */
export const TABLAS_RESPALDO = ['lotes', 'potreros', 'animales', 'pesajes', 'sanidad', 'eventos', 'ventas', 'reproduccion', 'costos', 'alertas', 'conteos', 'conteo_detalle', 'ajustes'] as const;
/** Tablas propias de cada teléfono: si un respaldo no las trae, se restauran vacías. */
export const TABLAS_OPCIONALES = ['avisos', 'favoritos', 'reclamos'] as const;
export type TablaRespaldo = (typeof TABLAS_RESPALDO)[number] | (typeof TABLAS_OPCIONALES)[number];
export const TODAS_LAS_TABLAS: readonly TablaRespaldo[] = [...TABLAS_RESPALDO, ...TABLAS_OPCIONALES];
export type Fila = Record<string, string | number | null>;

export interface Respaldo {
  app: 'GanadoCuenta';
  version: number;
  creado: string;
  tablas: Record<TablaRespaldo, Fila[]>;
}

export const VERSION_RESPALDO = 1;

export function armarRespaldo(tablas: Record<TablaRespaldo, Fila[]>, ahora = new Date()): Respaldo {
  return { app: 'GanadoCuenta', version: VERSION_RESPALDO, creado: ahora.toISOString(), tablas };
}

/** Lee el texto de un archivo de respaldo y explica qué está mal si no sirve. */
export function leerRespaldo(texto: string): { respaldo: Respaldo } | { error: string } {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return { error: 'El archivo no es un respaldo de GanadoCuenta (no es JSON).' };
  }
  const r = datos as Partial<Respaldo>;
  if (!r || r.app !== 'GanadoCuenta' || typeof r.tablas !== 'object' || r.tablas === null) return { error: 'El archivo no es un respaldo de GanadoCuenta.' };
  if (typeof r.version !== 'number' || r.version > VERSION_RESPALDO) return { error: 'El respaldo es de una versión más nueva de la app.' };
  for (const t of TABLAS_RESPALDO) {
    const filas = (r.tablas as Record<string, unknown>)[t];
    if (!Array.isArray(filas)) return { error: `Al respaldo le falta la tabla «${t}».` };
    if (filas.some((f) => typeof f !== 'object' || f === null || Array.isArray(f))) return { error: `La tabla «${t}» tiene filas dañadas.` };
  }
  const tablas = { ...(r.tablas as Record<string, unknown>) };
  for (const t of TABLAS_OPCIONALES) {
    const filas = tablas[t];
    if (filas === undefined) tablas[t] = [];
    else if (!Array.isArray(filas) || filas.some((f) => typeof f !== 'object' || f === null || Array.isArray(f))) return { error: `La tabla «${t}» tiene filas dañadas.` };
  }
  return { respaldo: { ...(r as Respaldo), tablas: tablas as Respaldo['tablas'] } };
}

export function nombreArchivoRespaldo(ahora = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `ganadocuenta-respaldo-${ahora.getFullYear()}-${p(ahora.getMonth() + 1)}-${p(ahora.getDate())}.json`;
}

export function resumenRespaldo(r: Respaldo): string {
  const t = r.tablas;
  return `${cantidad(t.animales.length, 'animal', 'animales')}, ${cantidad(t.potreros.length, 'potrero')}, ${cantidad(t.lotes.length, 'lote')}, ${cantidad(t.pesajes.length, 'pesaje')}, ${cantidad(t.sanidad.length, 'aplicación sanitaria', 'aplicaciones sanitarias')} y ${cantidad(t.ventas.length, 'venta')}`;
}
