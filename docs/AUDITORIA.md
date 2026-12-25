# Auditoría — GanadoCuenta 0.1.0

Fecha: 24/12/2026. Verificación final: `npx tsc --noEmit` 0 errores, `npx expo lint` 0 problemas, `npm test` 9 suites / 48 pruebas en verde, ningún `.ts/.tsx` de `app/` o `src/` pasa de 300 líneas.

## Hallazgos y decisiones
- La base vieja (lista, alta y detalle genéricos de `src/config.ts`) se reemplazó por el dominio completo; la migración 2 agrega columnas sin perder los datos de la 1 (`agregarColumna` revisa `PRAGMA table_info`).
- Cada regla de la propuesta está en `src/lib/ganado.ts` (pura, con pruebas) y se aplica también en la base (`ErrorRegla`, índice único de ventas, `CHECK` de costos).
- Las textos usan «tú» y las pantallas no tienen emojis: solo Ionicons y FontAwesome6.
- Las imágenes son provisionales (Codex sin cupo hasta el 26/12/2026).
- La ruta de PANTALLAS.md (`app/ficha-animal-y-lote.tsx`, etc.) se cambió por rutas cortas (`/animal/[id]`, `/pesaje`, `/partos`…) dentro del grupo con sesión; la tabla dice dónde quedó cada una.

## Cumplimiento de documentos

| Documento · ítem | Estado | Dónde en el código |
| --- | --- | --- |
| SPEC RB-01 campos obligatorios | Hecho | `src/lib/validacion.ts` (error junto a cada campo) |
| SPEC RB-02 montos ≥ 0 en Bs | Hecho | `monto()` en `src/lib/validacion.ts` |
| SPEC RB-03 fechas ISO, vista local | Hecho | `src/lib/fechas.ts`, `CampoFecha` |
| SPEC RB-04 confirmar al borrar o anular | Hecho | `dialogos.confirmar` en ficha, lote, potrero, ventas, muerte, conteos |
| SPEC RB-05 totales calculados | Hecho | `margenDelLote`, `contarPorCategoria`, `datosEstadisticas` |
| RP-01 arete/marca no se repite | Hecho | `normalizarIdentificacion`, `identificacionOcupada`, `app/(app)/animal-form.tsx` |
| RP-02 un pesaje no da ganancia | Hecho | `gananciaDiaria` + `MENSAJE_UN_PESAJE`, `src/components/animal/ResumenAnimal.tsx` |
| RP-03 servicio y parto solo hembras | Hecho | `validarServicio`, `src/db/reproduccion.ts`, `app/(app)/servicio.tsx` |
| RP-04 no se vende dos veces | Hecho | `validarVenta`, índice `idx_ventas_unica`, `app/(app)/venta.tsx` |
| RP-05 baja cancela avisos | Hecho | `cancelarAlertasDe` en `src/db/animales.ts` (muerte y venta) |
| RP-06 costo sin doble conteo | Hecho | `CHECK` en `costos`, `prorratear`, `margenLote`, `app/(app)/costo.tsx` |
| HU-01 ficha por animal y lote | Hecho | `app/(app)/(tabs)/animales.tsx`, `app/(app)/animal/[id].tsx`, `animal-form.tsx` |
| HU-02 sanidad y pesajes por lote | Hecho | `app/(app)/pesaje.tsx`, `sanidad.tsx`, `ElegirAnimales` |
| HU-03 partos con fecha probable | Hecho | `app/(app)/partos.tsx`, `servicio.tsx`, `parto.tsx` |
| HU-04 costos y ventas | Hecho | `app/(app)/costo.tsx`, `venta.tsx`, `ventas.tsx` |
| HU-05 alertas y avisos | Hecho | `app/(app)/alertas.tsx`, `src/lib/notificaciones.ts` |
| HU-06 margen por lote y CSV | Hecho | `app/(app)/lote/[id].tsx`, `lotes.tsx`, `csvDelLote` |
| Variación: potreros y carga UA/ha | Hecho | `app/(app)/(tabs)/campo.tsx`, `potrero/[id].tsx`, `potrero-form.tsx` |
| Variación: movimientos | Hecho | `app/(app)/mover.tsx`, `moverAnimales` |
| Variación: nacimientos y muertes | Hecho | `parto.tsx` (alta de la cría), `muerte.tsx` |
| Variación: conteo por categoría | Hecho | `app/(app)/conteo.tsx`, `conteos.tsx`, `src/db/conteos.ts` |
| Variación: sin señal | Hecho | SQLite local, sin red; notificaciones locales |
| BACKLOG F1-T3 migración sola | Hecho | `src/db/schema.ts` (idempotente, en cola por archivo) |
| BACKLOG F1-T4 / F1-T5 editar y borrar | Hecho | `animal-form.tsx?id=`, `borrarAnimal` con cascada |
| BACKLOG F4-T1 datos de ejemplo | Hecho | `src/db/demo.ts` (Estancia La Querencia) |
| BACKLOG F4-T2 respaldo y restauración | Hecho | `app/(app)/respaldo.tsx`, `src/lib/respaldo.ts` (expo-document-picker) |
| BACKLOG F4-T7 íconos y nombre | Parcial | `app.json` listo; imágenes provisionales |
| BACKLOG F4-T3..T6, T8 APK y piloto | Pendiente | Requiere teléfono real y clientes |
| Verificación manual en teléfono (F2-T5…F3-T15) | Pendiente | Probado en web (8095) en celular y tablet |
| PRUEBAS listas con 1.000 registros | Hecho | `useTanda` + `VerMas` (`src/lib/listas.ts`) |
| PRUEBAS actualizar sin perder datos | Hecho | Migración 2 con `agregarColumna` |
| PANTALLAS estados vacío/carga/error | Hecho | `Aviso` con ilustración, `Cargando`, `EsqueletoLista` en cada lista |
| PANTALLAS mensajes estándar | Hecho | «Guardado correctamente.», «No se pudo guardar. Inténtalo de nuevo.» |
| DATOS tablas lotes, animales, pesajes, sanidad, reproduccion, costos, ventas, alertas | Hecho | `src/db/schema.ts` |
| BRIEF login: acceso rápido y redes | Hecho | `app/login.tsx`, `CuentasDemo`, `src/config/redes.ts` («Muy pronto» si no hay URL) |
| BRIEF preferencias, intentos de login | Hecho | `preferencias.tsx`, `src/lib/intentos.ts` |
| BRIEF notificaciones, estadísticas, historial, favoritos | Hecho | `notificaciones.tsx`, `estadisticas.tsx`, `historial.tsx`, `favoritos.tsx` |
| BRIEF ayuda/FAQ/reclamos, perfil, equipo | Hecho | `ayuda.tsx`, `reclamos.tsx`, `perfil.tsx`, `equipo.tsx` |
| BRIEF bienvenida en 3 pasos | Hecho | `app/bienvenida.tsx` |
| BRIEF hojas inferiores, deslizar, deshacer, animaciones, tirar para recargar | Hecho | `HojaBase`, `Deslizable`, toasts con «Deshacer», `Aparece`/`Pulsa`/`Contador`, `RefreshControl` |
| BRIEF responsive celular y tablet | Hecho | `Rejilla`, `FilaCampos`, `useDisposicion` |
| Imágenes Codex | Provisional | `assets/images/*`, prompts en `docs/IMAGENES-CODEX.md` |

## Revisión final BRIEF7

Revisión en pantalla contra CrucePass (celular 412×915 y tablet 820×1180, claro y oscuro) con el dueño y el peón.

| Hallazgo | Nivel | Arreglo |
|---|---|---|
| Inicio decía «Atrasadas 8 · 7 días 29» y Alertas mostraba 2 y 4: Inicio contaba cada animal | Alto | `contarAlertas` cuenta los grupos, igual que la lista |
| El gráfico de márgenes salía todo en cero cuando ningún lote deja ganancia | Medio | Aviso claro en su lugar; el detalle sigue abajo |
| Etiquetas de barras cortadas con punto («Vacas de.») | Bajo | Puntos suspensivos |
| «Partos 30 días» se cortaba en la tarjeta de Inicio | Medio | «Por parir» |
| Acciones de sección («Animales», «Ver todas») en marrón oscuro sobre fondo oscuro | Medio | `dark:text-noche-aviso-texto` |

Acción real comprobada: pesaje de BO-1003 como peón (último peso 410 → 418 kg). Permisos: el peón que abre por URL
márgenes, ventas, equipo o costos ve «Esta sección no es para tu rol». Sin errores de consola (los avisos de
fuentes del primer arranque fueron por la compilación en frío del servidor).
