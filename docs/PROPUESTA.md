# Especificación de la propuesta — GanadoCuenta

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Costo y ganancia por animal o lote, con alertas sanitarias y de partos.

**Cliente objetivo:** Ganaderos. **Usuario principal:** ganadero.

**Problema (por validar):** hoy no pueden identificar cada animal; ni seguir salud y engorde; ni anticipar los nacimientos, o lo hacen a mano.

## 2. Alcance
### Incluido
- Ficha por animal y lote
- Sanidad y pesajes
- Partos
- Costos y ventas
- Alertas
- Margen por lote

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Un arete repetido se rechaza.
- **RP-02** Con un solo pesaje no se calcula ganancia.
- **RP-03** Solo aplica a hembras.
- **RP-04** Un animal vendido no se vende otra vez.
- **RP-05** Dar de baja un animal cancela sus avisos.
- **RP-06** El costo del lote se reparte sin contarse dos veces.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Ficha por animal y lote
**Como** ganadero **quiero** ficha por animal y lote **para** identificar cada animal.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando doy de alta un arete en un lote, entonces queda su ficha con historial.
- [ ] Caso borde: Un arete repetido se rechaza.

### HU-02 — Sanidad y pesajes
**Como** ganadero **quiero** sanidad y pesajes **para** seguir salud y engorde.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando registro vacuna o peso, entonces veo historial y ganancia diaria.
- [ ] Caso borde: Con un solo pesaje no se calcula ganancia.

### HU-03 — Partos
**Como** ganadero **quiero** partos **para** anticipar los nacimientos.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando registro el servicio, entonces calcula la fecha probable y luego el parto.
- [ ] Caso borde: Solo aplica a hembras.

### HU-04 — Costos y ventas
**Como** ganadero **quiero** costos y ventas **para** saber si se gana.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando asigno un costo o venta, entonces se suma al animal o lote.
- [ ] Caso borde: Un animal vendido no se vende otra vez.

### HU-05 — Alertas
**Como** ganadero **quiero** alertas **para** no olvidar vacunas ni partos.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando se acerca una fecha, entonces recibo el aviso.
- [ ] Caso borde: Dar de baja un animal cancela sus avisos.

### HU-06 — Margen por lote
**Como** ganadero **quiero** margen por lote **para** decidir qué lote repetir.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando abro el lote, entonces margen es ventas menos costos.
- [ ] Caso borde: El costo del lote se reparte sin contarse dos veces.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Lista por lote y ficha |
| HU-02 | Historial y carga por lote |
| HU-03 | Calendario de partos |
| HU-04 | Movimientos del lote |
| HU-05 | Lista de alertas |
| HU-06 | Resumen y CSV |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `lotes(nombre), animales(arete unico, lote_id, sexo, nacimiento)` |
| HU-02 | `sanidad(animal_id, producto, fecha, proxima), pesajes(animal_id, kg, fecha)` |
| HU-03 | `reproduccion(animal_id, servicio, probable, parto)` |
| HU-04 | `costos(lote_id, animal_id, monto), ventas(animal_id, monto, fecha)` |
| HU-05 | `alertas(animal_id, tipo, fecha, aviso_id)` |
| HU-06 | `consulta de costos y ventas` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [ ] Todas las historias aceptadas.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
