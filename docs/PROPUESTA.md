# GanadoCuenta: propuesta comercial

**Propuesta de valor:** Costo y ganancia por animal o lote, con alertas sanitarias y de partos.

**Cliente objetivo:** Ganaderos.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Ficha por animal y lote
- [ ] Cada arete es único y pertenece a un lote.

### P-02 Sanidad y pesajes
- [ ] Veo historial de vacunas y ganancia de peso.

### P-03 Partos
- [ ] Registro servicio, fecha probable y parto.

### P-04 Costos y ventas
- [ ] Cada costo y venta se asigna a animal o lote.

### P-05 Alertas
- [ ] Se avisa de vacunas y partos próximos.

### P-06 Margen por lote
- [ ] Margen igual a ventas menos costos del lote.

## Servidor
Ninguna función planificada requiere servidor.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que ganaderos tengan este problema y paguen por resolverlo.
