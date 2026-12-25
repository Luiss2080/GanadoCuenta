/**
 * Tema claro / oscuro. Las clases usan variantes `dark:` (paleta `noche` de tailwind.config.js); lo que va en
 * estilos en línea (fondo de las hojas, color de íconos y gráficos, la pila de navegación) toma los colores de `useTema()`.
 */
import { colorScheme, useColorScheme } from 'nativewind';
import { Appearance } from 'react-native';

import type { ModoTema } from '../lib/preferencias';
import { colores } from './tokens';

export type { ModoTema };

export const MODOS_TEMA: { valor: ModoTema; texto: string; icono: 'sunny' | 'moon' | 'phone-portrait' }[] = [
  { valor: 'claro', texto: 'Claro', icono: 'sunny' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'moon' },
  { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait' },
];

export const PALETAS = {
  claro: {
    fondo: colores.fondo,
    superficie: colores.blanco,
    suave: colores.marcaSuave,
    realce: colores.marcaClaro,
    borde: colores.bordeMarca,
    tinta: colores.tinta,
    gris: colores.gris,
    linea: colores.linea,
    marca: colores.oscuro,
    peligro: colores.peligro,
  },
  oscuro: {
    fondo: '#0B1406',
    superficie: '#14220C',
    suave: '#1B2E10',
    realce: '#243D15',
    borde: '#33561D',
    tinta: '#EEF6E6',
    gris: '#A8B99B',
    linea: '#24391A',
    marca: '#BEF264',
    peligro: '#FCA5A5',
  },
} as const;

export type Paleta = { [K in keyof (typeof PALETAS)['claro']]: string };

/** Valor que se pasa a NativeWind para cada modo elegido. */
export const esquemaDe = (modo: ModoTema) => (modo === 'claro' ? 'light' : modo === 'oscuro' ? 'dark' : 'system');

let modoActual: ModoTema = 'sistema';
let escuchando = false;

/** «Sistema» se resuelve a claro u oscuro: con darkMode 'class' las clases dark: necesitan un valor explícito. */
const resolver = (modo: ModoTema): 'light' | 'dark' => {
  const e = esquemaDe(modo);
  return e === 'system' ? (Appearance.getColorScheme() === 'dark' ? 'dark' : 'light') : e;
};

/** Aplica el modo a toda la app (clases dark: y useTema) y sigue los cambios del sistema. */
export function aplicarTema(modo: ModoTema): void {
  modoActual = modo;
  if (!escuchando) {
    escuchando = true;
    Appearance.addChangeListener(() => modoActual === 'sistema' && aplicarTema('sistema'));
  }
  try {
    colorScheme.set(resolver(modo));
  } catch (e) {
    console.error(e);
  }
}

/** Paleta del tema que se ve ahora. */
export function useTema(): { oscuro: boolean; c: Paleta } {
  const { colorScheme: actual } = useColorScheme();
  const oscuro = actual === 'dark';
  return { oscuro, c: oscuro ? PALETAS.oscuro : PALETAS.claro };
}
