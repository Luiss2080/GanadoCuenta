import type { Estado } from '../../lib/ganado';
import { Chip, type TonoChip } from '../ui';

const TEXTO: Record<Estado, string> = { activo: 'En el campo', vendido: 'Vendido', muerto: 'Muerto' };
const TONO: Record<Estado, TonoChip> = { activo: 'exito', vendido: 'info', muerto: 'neutro' };
const ICONO = { activo: 'leaf', vendido: 'cash', muerto: 'remove-circle' } as const;

/** Estado del animal (en el campo, vendido o muerto). */
export function ChipEstado({ estado }: { estado: Estado }) {
  return <Chip texto={TEXTO[estado]} tono={TONO[estado]} icono={ICONO[estado]} />;
}
