import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../ui/tokens';
import { Pulsa } from '../ui';
import { Text } from '../ui/Texto';

/** Contador grande con − y + para contar animales en el campo con una mano. */
export function ContadorCategoria({ texto, esperado, valor, onCambiar }: { texto: string; esperado: number; valor: number; onCambiar: (n: number) => void }) {
  const dif = valor - esperado;
  return (
    <View className="flex-row items-center gap-[10px] py-[8px]">
      <View className="flex-1 min-w-[0px]">
        <Text className="text-[15.5px] font-extrabold text-tinta dark:text-noche-tinta">{texto}</Text>
        <Text className="text-[12.5px] text-gris dark:text-noche-gris">
          Registrados: {esperado}
          {dif !== 0 ? ` · ${dif > 0 ? `sobran ${dif}` : `faltan ${-dif}`}` : valor ? ' · coincide' : ''}
        </Text>
      </View>
      <Pulsa onPress={() => onCambiar(Math.max(0, valor - 1))} accessibilityLabel={`Restar ${texto}`} className="w-[44px] h-[44px] rounded-[22px] bg-marca-claro dark:bg-noche-realce items-center justify-center">
        <Ionicons name="remove" size={22} color={colores.oscuro} />
      </Pulsa>
      <Text className="w-[44px] text-center text-[22px] font-black text-tinta dark:text-noche-tinta" accessibilityLabel={`${texto}: ${valor}`}>
        {valor}
      </Text>
      <Pulsa onPress={() => onCambiar(valor + 1)} accessibilityLabel={`Sumar ${texto}`} className="w-[44px] h-[44px] rounded-[22px] bg-secundario items-center justify-center">
        <Ionicons name="add" size={22} color={colores.blanco} />
      </Pulsa>
    </View>
  );
}
