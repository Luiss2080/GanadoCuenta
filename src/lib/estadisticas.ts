/** Cálculos de los gráficos de Estadísticas (lógica pura). */
import { nombreMes } from './fechas';

export type Barra = { clave: string; etiqueta: string; valor: number; parte?: number };

/** Claves «AAAA-MM» de los últimos `meses` meses, del más viejo al actual. */
export function ultimosMeses(hoy: string, meses: number): string[] {
  const [a, m] = hoy.split('-').map(Number);
  return Array.from({ length: meses }, (_, i) => {
    const total = a * 12 + (m - 1) - (meses - 1 - i);
    return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
  });
}

const etiquetaMes = (clave: string) => nombreMes(Number(clave.slice(5)) - 1).slice(0, 3).replace(/^./, (c) => c.toUpperCase());

/** Cuántas fechas caen en cada uno de los últimos meses (barras). */
export function contarPorMes(fechas: string[], hoy: string, meses: number): Barra[] {
  const claves = ultimosMeses(hoy, meses);
  const cuenta = new Map(claves.map((k) => [k, 0]));
  for (const f of fechas) {
    const k = f.slice(0, 7);
    if (cuenta.has(k)) cuenta.set(k, cuenta.get(k)! + 1);
  }
  return claves.map((k) => ({ clave: k, etiqueta: etiquetaMes(k), valor: cuenta.get(k)! }));
}

/** Suma de montos por mes (ingresos o costos). */
export function sumarPorMes(filas: { fecha: string; monto: number }[], hoy: string, meses: number): Barra[] {
  const claves = ultimosMeses(hoy, meses);
  const suma = new Map(claves.map((k) => [k, 0]));
  for (const f of filas) {
    const k = f.fecha.slice(0, 7);
    if (suma.has(k)) suma.set(k, suma.get(k)! + f.monto);
  }
  return claves.map((k) => ({ clave: k, etiqueta: etiquetaMes(k), valor: Math.round(suma.get(k)!) }));
}

/** Porcentaje de preñez: servicios con parto (o pendientes) sobre los cerrados o en curso. */
export function tasaPrenez(resultados: string[]): number {
  if (!resultados.length) return 0;
  const buenos = resultados.filter((r) => r === 'parida' || r === 'pendiente').length;
  return Math.round((buenos / resultados.length) * 100);
}
