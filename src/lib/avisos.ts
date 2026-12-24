import { fechaCorta, relativo } from './fechas';

/** Avisos dentro de la app (la campana del inicio). Se arman a partir del estado de la base. */
export type TipoAviso = 'vacuna' | 'parto' | 'manual' | 'pesaje' | 'reclamo' | 'conteo';

export interface NuevoAviso {
  /** Única: el mismo hecho nunca genera dos avisos. */
  clave: string;
  /** 'estancia' (todo el equipo) o `cuenta:<id>`. */
  para: string;
  tipo: TipoAviso;
  titulo: string;
  mensaje: string;
  ruta: string | null;
}

export const PARA_ESTANCIA = 'estancia';

type AlertaAviso = { tipo: string; fecha: string; titulo: string; animales: number; primerId: number | null };
type ReclamoAviso = { id: number; asunto: string; estado: string; actualizado: string; cuenta_id: number };

/** HU-05: alertas que vencen mañana o antes (una por grupo y por estado: próxima o vencida). */
export function avisosDeAlertas(alertas: AlertaAviso[], hoy: string): NuevoAviso[] {
  return alertas.map((a) => {
    const vencida = a.fecha < hoy;
    const tipo: TipoAviso = a.tipo === 'vacuna' || a.tipo === 'parto' || a.tipo === 'pesaje' ? a.tipo : 'manual';
    const cuantos = a.animales > 1 ? ` · ${a.animales} animales` : '';
    return {
      clave: `alerta-${vencida ? 'vencida' : 'proxima'}:${a.tipo}:${a.fecha}:${a.titulo}`,
      para: PARA_ESTANCIA,
      tipo,
      titulo: vencida ? `Atrasado: ${a.titulo}` : `${relativo(a.fecha, hoy)}: ${a.titulo}`,
      mensaje: `${fechaCorta(a.fecha)}${cuantos}`,
      ruta: a.animales === 1 && a.primerId ? `/animal/${a.primerId}` : '/alertas',
    };
  });
}

export const TEXTO_RECLAMO: Record<string, string> = { abierto: 'Recibido', revision: 'En revisión', resuelto: 'Resuelto' };

/** Reclamos: uno nuevo avisa a la estancia; el cambio de estado avisa a quien lo hizo. */
export function avisosDeReclamos(reclamos: ReclamoAviso[]): NuevoAviso[] {
  return reclamos.map((r) =>
    r.estado === 'abierto'
      ? { clave: `reclamo-nuevo:${r.id}`, para: PARA_ESTANCIA, tipo: 'reclamo' as const, titulo: 'Reclamo o sugerencia nueva', mensaje: r.asunto, ruta: `/reclamo/${r.id}` }
      : { clave: `reclamo-${r.estado}:${r.id}:${r.actualizado}`, para: `cuenta:${r.cuenta_id}`, tipo: 'reclamo' as const, titulo: `Tu reclamo: ${TEXTO_RECLAMO[r.estado] ?? r.estado}`, mensaje: r.asunto, ruta: `/reclamo/${r.id}` },
  );
}
