/** Reglas del ganado: categorías, identificación, ganancia de peso, partos, ventas y reparto de costos. */
import { diasEntre, sumarDias } from './fechas';

export type Sexo = 'M' | 'H';
export type Estado = 'activo' | 'vendido' | 'muerto';
export type TipoIdentificacion = 'caravana' | 'marca';
export type Categoria = 'ternero' | 'ternera' | 'torito' | 'vaquillona' | 'novillo' | 'toro' | 'vaca';

export const CATEGORIAS: { valor: Categoria; texto: string; plural: string; sexo: Sexo; ua: number }[] = [
  { valor: 'vaca', texto: 'Vaca', plural: 'Vacas', sexo: 'H', ua: 1 },
  { valor: 'vaquillona', texto: 'Vaquillona', plural: 'Vaquillonas', sexo: 'H', ua: 0.7 },
  { valor: 'ternera', texto: 'Ternera', plural: 'Terneras', sexo: 'H', ua: 0.4 },
  { valor: 'toro', texto: 'Toro', plural: 'Toros', sexo: 'M', ua: 1.3 },
  { valor: 'novillo', texto: 'Novillo', plural: 'Novillos', sexo: 'M', ua: 0.8 },
  { valor: 'torito', texto: 'Torito', plural: 'Toritos', sexo: 'M', ua: 0.7 },
  { valor: 'ternero', texto: 'Ternero', plural: 'Terneros', sexo: 'M', ua: 0.4 },
];

export const textoCategoria = (c: Categoria) => CATEGORIAS.find((x) => x.valor === c)?.texto ?? c;
export const pluralCategoria = (c: Categoria) => CATEGORIAS.find((x) => x.valor === c)?.plural ?? c;

/** Días de gestación de una vaca (promedio bovino) para la fecha probable de parto. */
export const DIAS_GESTACION = 283;

/** Meses cumplidos entre el nacimiento y hoy (null si no se sabe). */
export function mesesDeEdad(nacimiento: string | null | undefined, hoy: string): number | null {
  if (!nacimiento) return null;
  const [a1, m1, d1] = nacimiento.split('-').map(Number);
  const [a2, m2, d2] = hoy.split('-').map(Number);
  const meses = (a2 - a1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  return Math.max(0, meses);
}

/**
 * Categoría del animal según sexo, edad, castración y partos:
 * menos de 12 meses → ternero/ternera; hembra con parto o 30 meses → vaca, si no vaquillona;
 * macho castrado → novillo; entero menor de 24 meses → torito, si no toro.
 */
export function categoria(a: { sexo: Sexo; nacimiento: string | null; castrado?: number | boolean; partos?: number }, hoy: string): Categoria {
  const meses = mesesDeEdad(a.nacimiento, hoy);
  const partos = a.partos ?? 0;
  if (a.sexo === 'H') {
    if (partos > 0) return 'vaca';
    if (meses === null) return 'vaquillona';
    if (meses < 12) return 'ternera';
    return meses >= 30 ? 'vaca' : 'vaquillona';
  }
  if (meses !== null && meses < 12) return 'ternero';
  if (a.castrado) return 'novillo';
  if (meses === null) return 'toro';
  return meses < 24 ? 'torito' : 'toro';
}

/** Cuenta animales por categoría (todas las categorías aparecen, con 0 si no hay). */
export function contarPorCategoria(cats: Categoria[]): Record<Categoria, number> {
  const base = Object.fromEntries(CATEGORIAS.map((c) => [c.valor, 0])) as Record<Categoria, number>;
  for (const c of cats) base[c] += 1;
  return base;
}

/** Unidades animales (UA) de un grupo: sirve para la carga por hectárea del potrero. */
export function unidadesAnimales(cats: Categoria[]): number {
  const ua = cats.reduce((s, c) => s + (CATEGORIAS.find((x) => x.valor === c)?.ua ?? 1), 0);
  return Math.round(ua * 10) / 10;
}

/** Carga del potrero en UA por hectárea (null sin superficie). */
export function cargaPorHectarea(ua: number, hectareas: number | null | undefined): number | null {
  if (!hectareas || hectareas <= 0) return null;
  return Math.round((ua / hectareas) * 100) / 100;
}

/** Caravana o marca normalizada para comparar: mayúsculas, sin espacios repetidos ni guiones sueltos. */
export function normalizarIdentificacion(texto: string): string {
  return texto.trim().toUpperCase().replace(/\s+/g, ' ').replace(/\s*-\s*/g, '-');
}

export const MENSAJE_ARETE_REPETIDO = 'Ya hay un animal con esa caravana o marca. Revisa el número.';

/** RP-01: la identificación no puede repetirse (se compara normalizada). */
export function identificacionRepetida(nueva: string, existentes: { id: number; arete: string }[], propioId?: number): boolean {
  const n = normalizarIdentificacion(nueva);
  return existentes.some((e) => e.id !== propioId && normalizarIdentificacion(e.arete) === n);
}

export type Pesaje = { fecha: string; peso_kg: number };
export type Ganancia = { kgDia: number; kg: number; dias: number; desde: string; hasta: string };

export const MENSAJE_UN_PESAJE = 'Con un solo pesaje no se calcula ganancia. Registra otro peso más adelante.';

/**
 * RP-02: ganancia diaria de peso entre el primer y el último pesaje (en kg por día).
 * Con menos de dos pesajes en fechas distintas devuelve null.
 */
export function gananciaDiaria(pesajes: Pesaje[]): Ganancia | null {
  if (pesajes.length < 2) return null;
  const orden = [...pesajes].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const primero = orden[0];
  const ultimo = orden[orden.length - 1];
  const dias = diasEntre(primero.fecha, ultimo.fecha);
  if (dias <= 0) return null;
  const kg = Math.round((ultimo.peso_kg - primero.peso_kg) * 10) / 10;
  return { kgDia: Math.round((kg / dias) * 1000) / 1000, kg, dias, desde: primero.fecha, hasta: ultimo.fecha };
}

/** Ganancia entre los dos últimos pesajes (para ver cómo va ahora). */
export function gananciaReciente(pesajes: Pesaje[]): Ganancia | null {
  const orden = [...pesajes].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return gananciaDiaria(orden.slice(-2));
}

export const MENSAJE_SOLO_HEMBRAS = 'El servicio y el parto solo aplican a hembras.';

/** RP-03: servicio y parto solo para hembras activas. Devuelve el error o null. */
export function validarServicio(a: { sexo: Sexo; estado: Estado }): string | null {
  if (a.sexo !== 'H') return MENSAJE_SOLO_HEMBRAS;
  if (a.estado !== 'activo') return 'Ese animal ya no está en el campo.';
  return null;
}

/** Fecha probable de parto: servicio + 283 días. */
export const fechaProbableParto = (servicio: string) => sumarDias(servicio, DIAS_GESTACION);

/** Días que faltan para el parto (negativo si ya pasó la fecha probable). */
export const diasParaParto = (probable: string, hoy: string) => diasEntre(hoy, probable);

export const MENSAJE_YA_VENDIDO = 'Ese animal ya se vendió: no se puede vender otra vez.';

/** RP-04: solo se vende un animal activo. */
export function validarVenta(a: { estado: Estado }): string | null {
  if (a.estado === 'vendido') return MENSAJE_YA_VENDIDO;
  if (a.estado === 'muerto') return 'Ese animal figura como muerto: no se puede vender.';
  return null;
}

/**
 * RP-06: reparte un costo del lote entre sus animales en centavos, sin perder ni duplicar nada:
 * la suma de las partes es exactamente el total.
 */
export function prorratear(total: number, partes: number): number[] {
  if (partes <= 0) return [];
  const centavos = Math.round(total * 100);
  const base = Math.floor(centavos / partes);
  const resto = centavos - base * partes;
  return Array.from({ length: partes }, (_, i) => (base + (i < resto ? 1 : 0)) / 100);
}

export type Margen = { ventas: number; costos: number; margen: number; porAnimal: number | null };

/**
 * HU-06: margen del lote = ventas − (costos del lote + costos de cada animal).
 * Cada costo se guarda una sola vez (en el lote o en el animal), así nunca se suma dos veces.
 */
export function margenLote(d: { ventas: number[]; costosLote: number[]; costosAnimales: number[]; animales: number }): Margen {
  const suma = (xs: number[]) => Math.round(xs.reduce((s, x) => s + x, 0) * 100) / 100;
  const ventas = suma(d.ventas);
  const costos = suma([...d.costosLote, ...d.costosAnimales]);
  const margen = Math.round((ventas - costos) * 100) / 100;
  return { ventas, costos, margen, porAnimal: d.animales > 0 ? Math.round((margen / d.animales) * 100) / 100 : null };
}

/** Costo total de un animal: sus costos propios más su parte de los costos del lote. */
export function costoDelAnimal(propios: number[], costosLote: number[], animalesDelLote: number, indice = 0): number {
  const parte = costosLote.reduce((s, c) => s + (prorratear(c, animalesDelLote)[indice] ?? 0), 0);
  return Math.round((propios.reduce((s, c) => s + c, 0) + parte) * 100) / 100;
}

export type DiferenciaConteo = { categoria: Categoria; esperado: number; contado: number; diferencia: number };

/** Compara el conteo hecho en el campo con lo que dice la app (solo categorías con algo). */
export function compararConteo(esperado: Record<Categoria, number>, contado: Partial<Record<Categoria, number>>): DiferenciaConteo[] {
  return CATEGORIAS.map(({ valor }) => {
    const e = esperado[valor] ?? 0;
    const c = contado[valor] ?? 0;
    return { categoria: valor, esperado: e, contado: c, diferencia: c - e };
  }).filter((d) => d.esperado > 0 || d.contado > 0);
}
