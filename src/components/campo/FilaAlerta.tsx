import type { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { GrupoAlerta } from '../../db/alertas';
import { fechaCorta, relativo } from '../../lib/fechas';
import { Chip, OpcionHoja } from '../ui';

const ICONO: Record<GrupoAlerta['tipo'], keyof typeof Ionicons.glyphMap> = { vacuna: 'shield-checkmark', parto: 'heart', pesaje: 'scale', manual: 'alarm' };
const VARIANTE = { vacuna: 'marca', parto: 'acento', pesaje: 'oscuro', manual: 'oscuro' } as const;

/** Fila de una alerta (o grupo de alertas iguales) con lo que falta para la fecha. */
export function FilaAlerta({ g, hoy, onPress }: { g: GrupoAlerta; hoy: string; onPress: () => void }) {
  const vencida = g.fecha < hoy;
  const animales = g.animales.length > 1 ? `${g.animales.length} animales` : g.animales[0]?.arete;
  return (
    <OpcionHoja
      icono={ICONO[g.tipo]}
      variante={vencida ? 'peligro' : VARIANTE[g.tipo]}
      texto={g.titulo}
      detalle={[fechaCorta(g.fecha), animales].filter(Boolean).join(' · ')}
      onPress={onPress}
      derecha={
        <View>
          <Chip texto={vencida ? 'Atrasada' : relativo(g.fecha, hoy)} tono={vencida ? 'peligro' : g.fecha === hoy ? 'aviso' : 'info'} />
        </View>
      }
    />
  );
}
