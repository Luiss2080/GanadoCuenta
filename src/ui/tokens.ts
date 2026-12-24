/**
 * Tokens de diseño de GanadoCuenta con las medidas de CrucePass: radios 24 / 18 / 999,
 * sombra suave 0 4 16 al 7 % y degradados de marca (verde pasto #65A30D) para íconos y botones.
 * Los mismos valores están en tailwind.config.js.
 */
export const colores = {
  profundo: '#1F3A0B',
  oscuro: '#3F6212',
  secundario: '#4D7C0F',
  primario: '#65A30D',
  claro: '#A3E635',
  acento: '#D97706',
  acentoOscuro: '#92400E',
  exito: '#10B981',
  exitoOscuro: '#047857',
  aviso: '#F59E0B',
  avisoOscuro: '#92400E',
  peligro: '#DC2626',
  fondo: '#F6F9EF',
  tinta: '#14210B',
  gris: '#5E6B55',
  linea: '#E2E8D8',
  blanco: '#FFFFFF',
  marcaClaro: '#ECFCCB',
  marcaSuave: '#F7FEE7',
  bordeMarca: '#D9F99D',
} as const;

export const radios = {
  tarjeta: 24,
  boton: 18,
  campo: 16,
  icono: 14,
  pildora: 999,
} as const;

export const espacios = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
} as const;

/** Sombra de las hojas y tarjetas: 0 4 16 tinta al 7 %. */
export const sombra = {
  shadowColor: '#14210B',
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

/** Degradados de marca (de arriba a la izquierda a abajo a la derecha). */
export const degradados = {
  icono: [colores.primario, colores.secundario] as const,
  iconoOscuro: [colores.secundario, colores.profundo] as const,
  boton: [colores.profundo, colores.oscuro, colores.primario] as const,
  acento: ['#F59E0B', '#B45309'] as const,
  exito: ['#34D399', '#059669'] as const,
  peligro: ['#F87171', '#DC2626'] as const,
  barra: ['#1F3A0B', '#142707'] as const,
  cabecera: ['rgba(31,58,11,0.97)', 'rgba(63,98,18,0.80)', 'rgba(101,163,13,0.05)'] as const,
};

export const tipografia = {
  titulo: { fontSize: 22, fontWeight: '800' as const },
  seccion: { fontSize: 17, fontWeight: '800' as const },
  cuerpo: { fontSize: 14, fontWeight: '400' as const },
  nota: { fontSize: 12, fontWeight: '400' as const },
};
