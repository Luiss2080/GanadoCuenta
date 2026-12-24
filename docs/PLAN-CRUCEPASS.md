# Plan para llegar a la calidad de CrucePass

GanadoCuenta copia la estructura de las apps terminadas (VetCarnet como base más cercana, CuentaClara, PasanakuYa, AccesoQR, AutoCuenta) y la adapta al campo.

| Pieza de CrucePass | En GanadoCuenta | Dónde |
| --- | --- | --- |
| Sistema de diseño con tokens y degradados | Paleta verde campo (#3F6212 / #65A30D / #A3E635) con acento ámbar | `src/ui/tokens.ts`, `tailwind.config.js` |
| Modo oscuro y tamaño de texto | Paleta `noche`, preferencias Claro/Oscuro/Sistema | `src/ui/tema.ts`, `app/(app)/preferencias.tsx` |
| Componentes reutilizables | Hoja, EncabezadoApp, Campo, Chips, HojaBase, Deslizable, Toast, Contador, Aparece, Pulsa | `src/components/ui` |
| Gráficos animados | Barras, dona y anillo | `src/components/graficos` |
| Barra inferior con botón central | Inicio, Animales, Registrar, Campo, Ajustes | `app/(app)/(tabs)/_layout.tsx` |
| Login con acceso rápido y redes | Cuentas demo y FontAwesome6 (WhatsApp, Facebook, Instagram, TikTok, X) | `app/login.tsx`, `src/config/redes.ts` |
| Imágenes de marca | Prompts con la fórmula CrucePass (provisionales hasta tener cupo de Codex) | `docs/IMAGENES-CODEX.md`, `src/ui/imagenes.ts` |
| Responsive | Rejilla de 2 columnas en tablet (820 px), FilaCampos | `src/ui/responsivo.ts`, `src/components/ui/Rejilla.tsx` |

Variaciones propias: trabajo por lote en la manga (`ElegirAnimales`), contador grande para conteos, carga UA/ha por potrero y margen por lote.
