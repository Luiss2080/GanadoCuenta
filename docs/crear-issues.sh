#!/usr/bin/env bash
# Crea los issues del plan de GanadoCuenta. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Ficha por animal y lote" --body "Fase 2: Núcleo de la propuesta. Criterio: Cada arete es único y pertenece a un lote. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Sanidad y pesajes" --body "Fase 2: Núcleo de la propuesta. Criterio: Veo historial de vacunas y ganancia de peso. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Partos" --body "Fase 2: Núcleo de la propuesta. Criterio: Registro servicio, fecha probable y parto. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Costos y ventas" --body "Fase 3: Diferenciador. Criterio: Cada costo y venta se asigna a animal o lote. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Alertas" --body "Fase 3: Diferenciador. Criterio: Se avisa de vacunas y partos próximos. Ver docs/PLANNING.md."
gh issue create --title "[F3-T3] Margen por lote" --body "Fase 3: Diferenciador. Criterio: Margen igual a ventas menos costos del lote. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
