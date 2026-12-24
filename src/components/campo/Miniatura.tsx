import { Image, View } from 'react-native';

import type { Categoria } from '../../lib/ganado';
import { imagenCategoria, imagenSanidad } from '../../ui/imagenes';
import { useTema } from '../../ui/tema';

type Props = { categoria?: Categoria; sanidad?: string; tamano?: number; fondo?: string };

/** Ilustración del catálogo (categoría de ganado o tipo de sanidad) dentro de un círculo verde claro. */
export function Miniatura({ categoria, sanidad, tamano = 52, fondo }: Props) {
  const { c } = useTema();
  const fuente = sanidad ? imagenSanidad(sanidad) : imagenCategoria(categoria ?? 'vaca');
  return (
    <View
      className="items-center justify-center overflow-hidden border border-borde-marca dark:border-noche-borde"
      style={{ width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: fondo ?? c.suave }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Image source={fuente} style={{ width: tamano * 0.86, height: tamano * 0.86 }} resizeMode="contain" />
    </View>
  );
}
