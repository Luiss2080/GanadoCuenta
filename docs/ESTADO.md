# Estado del código

Versión 0.1.0 · 24/12/2026 · app completa y sin señal (Expo SDK 58 + expo-router + expo-sqlite + NativeWind).

## Ya funciona
- **Cuentas:** dueño, capataz y peón con permisos por rol, contraseña cifrada, código de recuperación y límite de intentos. Acceso rápido de prueba (solo en desarrollo) y redes en el login.
- **Animales (HU-01):** alta y edición con caravana o marca (no se repite, RP-01), categoría calculada, ficha con historial, favoritos, búsqueda y filtros.
- **Campo:** potreros con carga UA/ha, lotes, movimientos, conteo por categoría con diferencias.
- **Sanidad y pesajes (HU-02):** por animal o por lote, ganancia diaria (RP-02), alerta del refuerzo.
- **Partos (HU-03):** servicio solo en hembras (RP-03), parto probable a 283 días, calendario, alta de la cría.
- **Costos y ventas (HU-04):** costo en el lote o en el animal (RP-06), venta repartida por peso, sin vender dos veces (RP-04), anulación.
- **Alertas (HU-05):** refuerzos, partos y recordatorios; baja por muerte o venta cancela avisos (RP-05); notificaciones locales.
- **Margen por lote (HU-06):** ventas − costos, comparación entre lotes y CSV.
- Inicio con existencias, estadísticas con gráficos, historial con filtros, notificaciones, ayuda y reclamos, preferencias (tema y tamaño de texto), respaldo y restauración, bienvenida en 3 pasos.

## Pendiente
- Imágenes definitivas de Codex (las actuales son provisionales; ver [IMAGENES-CODEX.md](IMAGENES-CODEX.md)).
- Verificación en un teléfono Android real, APK y piloto con clientes.

## Cómo empezar
```bash
npm install
npm run web      # http://localhost:8095
```
Cuentas de prueba: [CREDENCIALES.md](CREDENCIALES.md) · Auditoría: [AUDITORIA.md](AUDITORIA.md)
