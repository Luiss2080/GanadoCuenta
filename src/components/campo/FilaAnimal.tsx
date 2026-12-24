import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Animal } from '../../db/tipos';
import { formatearPeso } from '../../lib/format';
import { textoCategoria } from '../../lib/ganado';
import { colores } from '../../ui/tokens';
import { useTema } from '../../ui/tema';
import { Pulsa } from '../ui';
import { Text } from '../ui/Texto';
import { ChipEstado } from './ChipEstado';
import { Miniatura } from './Miniatura';

type Props = { a: Animal; onPress: () => void; onLongPress?: () => void; favorito?: boolean; derecha?: React.ReactNode };

/** Fila de un animal: ilustración de su categoría, caravana o marca, lote y potrero, último peso y estado. */
export function FilaAnimal({ a, onPress, onLongPress, favorito, derecha }: Props) {
  const { c } = useTema();
  const lugar = [a.potrero ? `Potrero ${a.potrero}` : null, a.lote].filter(Boolean).join(' · ');
  return (
    <Pulsa
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={350}
      accessibilityLabel={`${a.ident_tipo === 'marca' ? 'Marca' : 'Caravana'} ${a.arete}, ${textoCategoria(a.categoria)}${lugar ? `, ${lugar}` : ''}`}
      className="py-[12px]"
    >
      <View className="flex-row items-center gap-[12px]">
        <Miniatura categoria={a.categoria} tamano={54} />
        <View className="flex-1 min-w-[0px] gap-[3px]">
          <View className="flex-row items-center gap-[6px]">
            <Ionicons name={a.ident_tipo === 'marca' ? 'flame' : 'pricetag'} size={14} color={c.marca} />
            <Text className="shrink text-[16px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
              {a.arete}
              {a.nombre ? <Text className="text-[14px] font-semibold text-gris dark:text-noche-gris"> · {a.nombre}</Text> : null}
            </Text>
            {favorito ? <Ionicons name="star" size={15} color={colores.acento} accessibilityLabel="Favorito" /> : null}
          </View>
          <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
            {[textoCategoria(a.categoria), a.raza, lugar].filter(Boolean).join(' · ')}
          </Text>
          <View className="flex-row items-center gap-[6px] flex-wrap mt-[2px]">
            {a.estado !== 'activo' ? <ChipEstado estado={a.estado} /> : null}
            <Text className="text-[12px] text-gris dark:text-noche-gris">{a.ultimo_peso ? `Último peso ${formatearPeso(a.ultimo_peso)}` : 'Sin pesajes'}</Text>
          </View>
        </View>
        {derecha ?? <Ionicons name="chevron-forward" size={20} color={c.gris} />}
      </View>
    </Pulsa>
  );
}
