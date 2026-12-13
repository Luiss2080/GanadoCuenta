# Estado del código

## Ya funciona
- Listado y alta de animal: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con pesajes, sanidad y "último peso (kg)": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Formularios y consultas de esta app: `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Ficha por animal y lote
- [ ] Sanidad y pesajes
- [ ] Partos
- [ ] Costos y ventas
- [ ] Alertas
- [ ] Margen por lote

## Cómo empezar
```bash
npm install
npx expo start
```
