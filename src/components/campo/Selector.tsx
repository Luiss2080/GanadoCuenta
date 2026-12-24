import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { colores } from '../../ui/tokens';
import { useTema } from '../../ui/tema';
import { Buscador, HojaBase, OpcionHoja, Separador } from '../ui';
import { Text } from '../ui/Texto';

export type OpcionSelector = { valor: number; texto: string; detalle?: string };

type Props = {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  opciones: OpcionSelector[];
  valor: number | null;
  onCambiar: (v: number | null) => void;
  /** Texto de la opción «ninguno» (si se permite dejarlo vacío). */
  vacio?: string;
  error?: string;
  placeholder?: string;
};

const sinTildes = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Campo en píldora que abre una hoja inferior para elegir (lote, potrero, madre…), con buscador si hay muchas opciones. */
export function Selector({ etiqueta, icono, opciones, valor, onCambiar, vacio, error, placeholder = 'Elegir' }: Props) {
  const { c } = useTema();
  const [abierto, setAbierto] = useState(false);
  const [q, setQ] = useState('');
  const elegida = opciones.find((o) => o.valor === valor);
  const lista = useMemo(() => opciones.filter((o) => !q.trim() || sinTildes(`${o.texto} ${o.detalle ?? ''}`).includes(sinTildes(q.trim()))), [opciones, q]);

  function elegir(v: number | null) {
    onCambiar(v);
    setAbierto(false);
    setQ('');
  }

  return (
    <View style={{ gap: 6 }}>
      <Text className="text-[13px] font-bold text-tinta dark:text-noche-tinta ml-[4px]">{etiqueta}</Text>
      <Pressable
        onPress={() => setAbierto(true)}
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${elegida?.texto ?? vacio ?? placeholder}`}
        className={`flex-row items-center h-[52px] px-[16px] rounded-pildora border-[1.5px] bg-white dark:bg-noche-suave ${error ? 'border-peligro' : 'border-linea dark:border-noche-linea'}`}
      >
        <Ionicons name={icono} size={20} color={colores.secundario} />
        <Text className={`flex-1 ml-[10px] text-[15px] ${elegida ? 'text-tinta dark:text-noche-tinta' : 'text-gris dark:text-noche-gris'}`} numberOfLines={1}>
          {elegida ? elegida.texto : vacio ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={c.gris} />
      </Pressable>
      {error ? <Text className="text-peligro dark:text-noche-peligro text-[12.5px] font-semibold ml-[12px]">{error}</Text> : null}
      <HojaBase visible={abierto} titulo={etiqueta} onCerrar={() => setAbierto(false)}>
        {opciones.length > 7 ? (
          <View className="mb-[8px]">
            <Buscador valor={q} onCambiar={setQ} placeholder="Buscar" />
          </View>
        ) : null}
        <ScrollView style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled">
          {vacio ? <OpcionHoja icono="remove-circle-outline" texto={vacio} onPress={() => elegir(null)} marcada={valor === null} variante="oscuro" /> : null}
          {lista.map((o, i) => (
            <View key={o.valor}>
              {i > 0 || vacio ? <Separador /> : null}
              <OpcionHoja icono={icono} texto={o.texto} detalle={o.detalle} onPress={() => elegir(o.valor)} marcada={o.valor === valor} />
            </View>
          ))}
          {lista.length === 0 ? <Text className="text-center text-gris dark:text-noche-gris py-[16px]">Nada coincide con «{q}».</Text> : null}
        </ScrollView>
      </HojaBase>
    </View>
  );
}
