import { fechaConDia } from './fechas';

/** Un hecho del historial del rodeo: evento del animal, pesaje, aplicación sanitaria o venta. */
export interface EventoHistorial {
  id: string;
  tipo: 'nacimiento' | 'muerte' | 'venta' | 'movimiento' | 'pesaje' | 'sanidad' | 'reproduccion' | 'otro';
  fecha: string;
  titulo: string;
  detalle: string;
  arete: string;
  animalId: number;
  monto?: number;
}

export type FiltroHistorial = 'todo' | 'nacimiento' | 'muerte' | 'venta' | 'movimiento' | 'pesaje' | 'sanidad' | 'reproduccion';

/** Tipo de evento guardado → grupo del filtro. */
export function tipoDeEvento(tipo: string): EventoHistorial['tipo'] {
  if (tipo === 'nacimiento' || tipo === 'muerte' || tipo === 'venta' || tipo === 'movimiento') return tipo;
  if (tipo === 'servicio' || tipo === 'parto' || tipo === 'tacto' || tipo === 'aborto') return 'reproduccion';
  return 'otro';
}

export const TEXTO_EVENTO: Record<string, string> = {
  alta: 'Alta en el rodeo',
  compra: 'Compra',
  nacimiento: 'Nacimiento',
  muerte: 'Muerte',
  venta: 'Venta',
  movimiento: 'Movimiento',
  castracion: 'Castración',
  servicio: 'Servicio',
  parto: 'Parto',
  tacto: 'Tacto',
  aborto: 'Aborto',
  nota: 'Nota',
};

const sinTildes = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Filtra por tipo y por texto (caravana, producto o detalle, sin importar tildes) y ordena por fecha. */
export function filtrarHistorial(eventos: EventoHistorial[], filtro: FiltroHistorial, busqueda: string, orden: 'reciente' | 'antiguo' = 'reciente'): EventoHistorial[] {
  const q = sinTildes(busqueda.trim());
  const lista = eventos.filter((e) => (filtro === 'todo' || e.tipo === filtro) && (!q || sinTildes(`${e.titulo} ${e.detalle} ${e.arete}`).includes(q)));
  return lista.sort((a, b) => (orden === 'reciente' ? b.fecha.localeCompare(a.fecha) : a.fecha.localeCompare(b.fecha)) || a.id.localeCompare(b.id));
}

/** Agrupa una lista ya ordenada por fecha con un título por día («Hoy», «Ayer» o la fecha con el día). */
export function agruparPorFecha<T extends { fecha: string }>(lista: T[], hoy: string, ayer: string): { titulo: string; fecha: string; items: T[] }[] {
  const grupos: { titulo: string; fecha: string; items: T[] }[] = [];
  for (const item of lista) {
    const fecha = item.fecha.slice(0, 10);
    let g = grupos[grupos.length - 1];
    if (!g || g.fecha !== fecha) {
      const titulo = fecha === hoy ? 'Hoy' : fecha === ayer ? 'Ayer' : fechaConDia(fecha).replace(/^./, (c) => c.toUpperCase());
      g = { titulo, fecha, items: [] };
      grupos.push(g);
    }
    g.items.push(item);
  }
  return grupos;
}

/** Texto plano para compartir el historial filtrado. */
export function textoHistorial(eventos: EventoHistorial[], titulo: string): string {
  const lineas = eventos.map((e) => `${e.fecha} · ${e.arete} · ${e.titulo}${e.detalle ? ` (${e.detalle})` : ''}`);
  return [titulo, '', ...lineas].join('\n');
}
