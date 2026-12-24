import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { PotreroResumen } from '../../db/campo-resumen';
import { colores } from '../../ui/tokens';
import { useTema } from '../../ui/tema';
import { Chip, IconoMarca, Pulsa } from '../ui';
import { Text } from '../ui/Texto';

/** Carga por hectárea: hasta 1 UA/ha va bien en pasto natural; más de 1,5 es mucha. */
export function tonoCarga(carga: number | null) {
  if (carga === null) return 'neutro' as const;
  return carga > 1.5 ? ('peligro' as const) : carga > 1 ? ('aviso' as const) : ('exito' as const);
}

/** Fila de un potrero con hectáreas, animales, unidades animales y carga. */
export function FilaPotrero({ p, onPress }: { p: PotreroResumen; onPress: () => void }) {
  const { c } = useTema();
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`Potrero ${p.nombre}, ${p.animales} animales`} className="py-[12px]">
      <View className="flex-row items-center gap-[12px]">
        <IconoMarca icono="leaf" tamano={48} variante={p.animales ? 'marca' : 'oscuro'} />
        <View className="flex-1 min-w-[0px] gap-[3px]">
          <View className="flex-row items-center gap-[6px]">
            <Text className="shrink text-[16px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
              {p.nombre}
            </Text>
            {p.aguada ? <Ionicons name="water" size={15} color={colores.secundario} accessibilityLabel="Con aguada" /> : null}
          </View>
          <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
            {[p.hectareas ? `${String(p.hectareas).replace('.', ',')} ha` : 'Sin superficie', p.pasto, `${p.animales} ${p.animales === 1 ? 'animal' : 'animales'}`].filter(Boolean).join(' · ')}
          </Text>
          <View className="flex-row flex-wrap gap-[6px] mt-[2px]">
            <Chip texto={`${String(p.ua).replace('.', ',')} UA`} tono="info" icono="paw" />
            {p.carga !== null ? <Chip texto={`${String(p.carga).replace('.', ',')} UA/ha`} tono={tonoCarga(p.carga)} icono="speedometer" /> : null}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.gris} />
      </View>
    </Pulsa>
  );
}
