/**
 * Tokens de diseño de GanadoCuenta (fórmula CrucePass) para NativeWind.
 * Son los mismos valores de src/ui/tokens.ts: cambiar un color es tocar los dos archivos.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  // Tema oscuro por clase: la persona elige Claro / Oscuro / Sistema en Preferencias (colorScheme.set() de NativeWind).
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        profundo: '#1F3A0B',
        oscuro: '#3F6212',
        secundario: '#4D7C0F',
        primario: '#65A30D',
        claro: '#A3E635',
        acento: { DEFAULT: '#D97706', oscuro: '#92400E' },
        exito: { DEFAULT: '#10B981', oscuro: '#047857' },
        aviso: { DEFAULT: '#F59E0B', oscuro: '#92400E' },
        peligro: { DEFAULT: '#DC2626', claro: '#FEE2E2' },
        fondo: '#F6F9EF',
        tinta: '#14210B',
        gris: { DEFAULT: '#5E6B55', claro: '#94A38A' },
        linea: '#E2E8D8',
        'marca-claro': '#ECFCCB',
        'marca-suave': '#F7FEE7',
        'borde-marca': '#D9F99D',
        // Paleta oscura (variantes dark:). Los mismos valores están en src/ui/tema.ts para los estilos en línea.
        noche: {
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
          'peligro-claro': '#3B1A1E',
          exito: '#123A30',
          'exito-texto': '#6EE7B7',
          aviso: '#3A2E10',
          'aviso-texto': '#FCD34D',
        },
      },
      borderRadius: {
        tarjeta: '24px',
        boton: '18px',
        campo: '16px',
        icono: '14px',
        pildora: '999px',
      },
      boxShadow: {
        // Sombra de hojas y tarjetas de CrucePass: 0 4 16 tinta al 7 %.
        hoja: '0 4px 16px rgba(20, 33, 11, 0.07)',
        flotante: '0 6px 16px rgba(20, 33, 11, 0.25)',
      },
      spacing: { xs: '4px', s: '8px', m: '12px', l: '16px', xl: '20px', xxl: '24px' },
    },
  },
  plugins: [],
};
