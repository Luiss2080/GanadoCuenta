# Plan de pruebas — GanadoCuenta

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Ficha por animal y lote

**Pruebas unitarias sugeridas**
- Caso correcto: queda su ficha con historial.
- Caso borde: Un arete repetido se rechaza.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, doy de alta un arete en un lote | Queda su ficha con historial |
| CP-01b | Forzar el caso borde | Un arete repetido se rechaza |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Sanidad y pesajes

**Pruebas unitarias sugeridas**
- Caso correcto: veo historial y ganancia diaria.
- Caso borde: Con un solo pesaje no se calcula ganancia.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, registro vacuna o peso | Veo historial y ganancia diaria |
| CP-02b | Forzar el caso borde | Con un solo pesaje no se calcula ganancia |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Partos

**Pruebas unitarias sugeridas**
- Caso correcto: calcula la fecha probable y luego el parto.
- Caso borde: Solo aplica a hembras.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, registro el servicio | Calcula la fecha probable y luego el parto |
| CP-03b | Forzar el caso borde | Solo aplica a hembras |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Costos y ventas

**Pruebas unitarias sugeridas**
- Caso correcto: se suma al animal o lote.
- Caso borde: Un animal vendido no se vende otra vez.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, asigno un costo o venta | Se suma al animal o lote |
| CP-04b | Forzar el caso borde | Un animal vendido no se vende otra vez |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Alertas

**Pruebas unitarias sugeridas**
- Caso correcto: recibo el aviso.
- Caso borde: Dar de baja un animal cancela sus avisos.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, se acerca una fecha | Recibo el aviso |
| CP-05b | Forzar el caso borde | Dar de baja un animal cancela sus avisos |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

### HU-06 Margen por lote

**Pruebas unitarias sugeridas**
- Caso correcto: margen es ventas menos costos.
- Caso borde: El costo del lote se reparte sin contarse dos veces.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-06a | Con datos cargados, abro el lote | Margen es ventas menos costos |
| CP-06b | Forzar el caso borde | El costo del lote se reparte sin contarse dos veces |
| CP-06c | Cerrar y abrir la app después de CP-06a | El resultado se conserva |
| CP-06d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [x] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [x] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [x] Respaldo y restauración probados.
- [x] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
