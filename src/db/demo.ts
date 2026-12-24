import type { SQLiteDatabase } from 'expo-sqlite';

import { fechaProbableParto } from '../lib/ganado';
import { hoyISO, sumarDias } from '../lib/fechas';

/** Base de la estancia de demostración con datos (ver docs/CREDENCIALES.md). */
export const BASE_DEMO_CON_DATOS = 'ganadocuenta-demo-querencia.db';
/** Base de la estancia de demostración vacía (estados vacíos). */
export const BASE_DEMO_VACIA = 'ganadocuenta-demo-nueva.db';

const MARCA = 'demo_sembrado';
const MARCA_RECLAMOS = 'demo_reclamos';

const POTREROS = [
  { nombre: 'Norte', hectareas: 45, pasto: 'Brachiaria', aguada: 1, notas: 'Atajado lleno hasta mayo.' },
  { nombre: 'La Laguna', hectareas: 30, pasto: 'Pasto natural', aguada: 1, notas: null },
  { nombre: 'El Monte', hectareas: 60, pasto: 'Guinea', aguada: 0, notas: 'Revisar el alambrado del fondo.' },
  { nombre: 'Corral', hectareas: 2, pasto: null, aguada: 1, notas: 'Manga y brete.' },
];
const LOTES = [
  { nombre: 'Vacas de cría', descripcion: 'Madres con servicio de primavera.' },
  { nombre: 'Recría 2026', descripcion: 'Terneros destetados este año.' },
  { nombre: 'Engorde novillos', descripcion: 'Novillos para venta a fin de año.' },
];

/** [identificación, tipo, nombre, sexo, raza, días de edad, castrado, lote, potrero, madre (índice), pesos cada 60 días] */
type FilaDemo = [string, 'caravana' | 'marca', string | null, 'M' | 'H', string, number, 0 | 1, number, number, number | null, number[]];
const ANIMALES: FilaDemo[] = [
  ['BO-1001', 'caravana', 'Pintada', 'H', 'Nelore', 2400, 0, 0, 0, null, [430, 438, 446]],
  ['BO-1002', 'caravana', 'Mora', 'H', 'Nelore', 2100, 0, 0, 0, null, [415, 420, 431]],
  ['BO-1003', 'caravana', null, 'H', 'Brahman', 1900, 0, 0, 0, null, [402, 410]],
  ['BO-1004', 'caravana', 'Estrella', 'H', 'Criollo', 1700, 0, 0, 1, null, [380, 392, 401]],
  ['BO-1005', 'caravana', null, 'H', 'Nelore', 1500, 0, 0, 1, null, [395]],
  ['M-RS 07', 'marca', 'Colorada', 'H', 'Criollo', 2800, 0, 0, 1, null, [410, 405, 412]],
  ['M-RS 09', 'marca', null, 'H', 'Criollo', 2600, 0, 0, 0, null, []],
  ['BO-1006', 'caravana', 'Duquesa', 'H', 'Gyr', 1300, 0, 0, 0, null, [360, 372, 385]],
  ['BO-0900', 'caravana', 'Cacique', 'M', 'Nelore', 2200, 0, 0, 0, null, [690, 702, 715]],
  ['BO-0901', 'caravana', 'Moro', 'M', 'Brahman', 1600, 0, 0, 1, null, [640, 655]],
  ['BO-2001', 'caravana', null, 'M', 'Nelore', 290, 0, 1, 3, 0, [180, 205, 232]],
  ['BO-2002', 'caravana', null, 'H', 'Nelore', 280, 0, 1, 3, 1, [170, 192, 214]],
  ['BO-2003', 'caravana', null, 'M', 'Brahman', 270, 0, 1, 1, 2, [175, 199]],
  ['BO-2004', 'caravana', null, 'H', 'Criollo', 300, 0, 1, 1, 3, [165, 188, 210]],
  ['BO-2005', 'caravana', null, 'M', 'Nelore', 250, 0, 1, 1, 5, [160]],
  ['BO-2006', 'caravana', null, 'H', 'Gyr', 120, 0, 1, 0, 7, [95]],
  ['BO-2007', 'caravana', null, 'M', 'Nelore', 90, 0, 1, 0, 0, []],
  ['BO-1501', 'caravana', null, 'M', 'Nelore', 720, 1, 2, 2, null, [310, 345, 382, 418]],
  ['BO-1502', 'caravana', null, 'M', 'Nelore', 700, 1, 2, 2, null, [300, 338, 371, 405]],
  ['BO-1503', 'caravana', null, 'M', 'Brahman', 690, 1, 2, 2, null, [322, 350, 377]],
  ['BO-1504', 'caravana', null, 'M', 'Criollo', 740, 1, 2, 2, null, [290, 320, 351, 380]],
  ['BO-1505', 'caravana', null, 'M', 'Nelore', 680, 1, 2, 2, null, [305, 342]],
  ['M-RS 15', 'marca', null, 'M', 'Criollo', 760, 1, 2, 2, null, [298, 331, 360]],
  ['BO-1506', 'caravana', null, 'M', 'Nelore', 710, 1, 2, 2, null, [315, 352, 390]],
  ['BO-1601', 'caravana', null, 'H', 'Nelore', 560, 0, 1, 1, null, [260, 290, 318]],
  ['BO-1602', 'caravana', null, 'H', 'Brahman', 600, 0, 1, 1, null, [270, 296]],
];

/** Siembra la estancia de demostración una sola vez (personas, lugares y productos inventados). */
export async function sembrarDatosDemo(db: SQLiteDatabase): Promise<void> {
  if (await db.getFirstAsync('SELECT valor FROM ajustes WHERE clave = ?', MARCA)) return;
  const hoy = hoyISO();
  const d = (n: number) => sumarDias(hoy, n);
  const ahora = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    const pot: number[] = [];
    for (const p of POTREROS) pot.push((await db.runAsync('INSERT INTO potreros (nombre, hectareas, pasto, aguada, notas) VALUES (?, ?, ?, ?, ?)', p.nombre, p.hectareas, p.pasto, p.aguada, p.notas)).lastInsertRowId);
    const lot: number[] = [];
    for (const l of LOTES) lot.push((await db.runAsync('INSERT INTO lotes (nombre, descripcion, creado) VALUES (?, ?, ?)', l.nombre, l.descripcion, ahora)).lastInsertRowId);
    const ids: number[] = [];
    for (const [arete, tipo, nombre, sexo, raza, edad, castrado, lote, potrero, madre, pesos] of ANIMALES) {
      const nacido = madre !== null;
      const alta = nacido ? d(-edad) : d(-400);
      const id = (await db.runAsync(
        `INSERT INTO animales (arete, ident_tipo, nombre, sexo, raza, nacimiento, castrado, lote_id, potrero_id, madre_id, origen, alta, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'activo')`,
        arete, tipo, nombre, sexo, raza, d(-edad), castrado, lot[lote], pot[potrero], nacido ? ids[madre] : null, nacido ? 'nacido' : lote === 2 ? 'comprado' : 'propio', alta,
      )).lastInsertRowId;
      ids.push(id);
      await db.runAsync('INSERT INTO eventos (animal_id, tipo, fecha, nota) VALUES (?, ?, ?, ?)', id, nacido ? 'nacimiento' : lote === 2 ? 'compra' : 'alta', alta, nacido ? 'Nacido en la estancia' : null);
      for (let i = 0; i < pesos.length; i++) await db.runAsync('INSERT INTO pesajes (animal_id, fecha, peso_kg) VALUES (?, ?, ?)', id, d(-60 * (pesos.length - 1 - i) - 3), pesos[i]);
    }
    // Campaña de aftosa del semestre pasado con refuerzo que se acerca, y antiparasitario a la recría.
    for (let i = 0; i < ids.length; i++) {
      const r = await db.runAsync("INSERT INTO sanidad (animal_id, tipo, producto, dosis, fecha, proxima, costo) VALUES (?, 'vacuna', 'Aftosa bivalente', '2 ml', ?, ?, 4.5)", ids[i], d(-176), d(4));
      await db.runAsync("INSERT INTO alertas (animal_id, tipo, fecha, titulo, detalle, origen, origen_id, creada) VALUES (?, 'vacuna', ?, 'Vacuna: Aftosa bivalente', ?, 'sanidad', ?, ?)", ids[i], d(4), `Refuerzo para ${ANIMALES[i][0]}`, r.lastInsertRowId, ahora);
    }
    for (const i of [10, 11, 12, 13, 14, 24, 25]) {
      const r = await db.runAsync("INSERT INTO sanidad (animal_id, tipo, producto, dosis, fecha, proxima, costo) VALUES (?, 'antiparasitario', 'Ivermectina 1 %', '5 ml', ?, ?, 6)", ids[i], d(-88), d(-2));
      await db.runAsync("INSERT INTO alertas (animal_id, tipo, fecha, titulo, detalle, origen, origen_id, creada) VALUES (?, 'vacuna', ?, 'Antiparasitario: Ivermectina 1 %', ?, 'sanidad', ?, ?)", ids[i], d(-2), `Refuerzo para ${ANIMALES[i][0]}`, r.lastInsertRowId, ahora);
    }
    await db.runAsync("INSERT INTO sanidad (animal_id, tipo, producto, fecha, nota) VALUES (?, 'tratamiento', 'Antibiótico de larga acción', ?, 'Cojera en la mano derecha')", ids[3], d(-12));
    // Servicios: partos que se vienen, uno atrasado, uno parido (la cría BO-2006) y uno vacío.
    const servicios: [number, number, string, string | null][] = [
      [0, -270, 'pendiente', 'Cacique'], [1, -250, 'pendiente', 'Cacique'], [2, -279, 'pendiente', 'Moro'], [5, -290, 'pendiente', 'Moro'],
      [3, -200, 'pendiente', null], [7, -403, 'parida', 'Cacique'], [4, -150, 'vacia', 'Moro'],
    ];
    for (const [i, dias, resultado, toro] of servicios) {
      const servicio = d(dias);
      const probable = fechaProbableParto(servicio);
      const r = await db.runAsync(
        'INSERT INTO reproduccion (animal_id, servicio, metodo, toro, probable, parto, resultado, cria_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        ids[i], servicio, toro ? 'natural' : 'inseminacion', toro, probable, resultado === 'parida' ? d(-120) : null, resultado, resultado === 'parida' ? ids[15] : null,
      );
      await db.runAsync("INSERT INTO eventos (animal_id, tipo, fecha, nota) VALUES (?, 'servicio', ?, ?)", ids[i], servicio, toro ? `Toro ${toro}` : 'Inseminación');
      if (resultado === 'pendiente') {
        await db.runAsync("INSERT INTO alertas (animal_id, tipo, fecha, titulo, detalle, origen, origen_id, creada) VALUES (?, 'parto', ?, ?, 'Revisa a la vaca y ten lista la cría.', 'reproduccion', ?, ?)", ids[i], probable, `Parto probable de ${ANIMALES[i][0]}`, r.lastInsertRowId, ahora);
      }
    }
    // Movimientos, una muerte, ventas y costos.
    await db.runAsync("INSERT INTO eventos (animal_id, tipo, fecha, desde, hacia, nota) VALUES (?, 'movimiento', ?, 'Potrero La Laguna', 'Potrero El Monte', 'Rotación por falta de pasto')", ids[17], d(-40));
    await db.runAsync("INSERT INTO eventos (animal_id, tipo, fecha, desde, hacia) VALUES (?, 'movimiento', ?, 'Potrero Norte', 'Potrero Corral')", ids[10], d(-9));
    const muerto = (await db.runAsync("INSERT INTO animales (arete, sexo, raza, nacimiento, lote_id, potrero_id, origen, alta, baja, estado) VALUES ('BO-2008', 'M', 'Nelore', ?, ?, ?, 'nacido', ?, ?, 'muerto')", d(-200), lot[1], pot[1], d(-200), d(-25))).lastInsertRowId;
    await db.runAsync("INSERT INTO eventos (animal_id, tipo, fecha, causa, nota) VALUES (?, 'muerte', ?, 'Picadura de víbora', 'Encontrado en el bajo de La Laguna')", muerto, d(-25));
    for (const [arete, peso, monto, dias] of [['BO-1490', 452, 7200, -35], ['BO-1491', 470, 7450, -35], ['BO-1492', 438, 6980, -70]] as const) {
      const id = (await db.runAsync("INSERT INTO animales (arete, sexo, raza, nacimiento, castrado, lote_id, potrero_id, origen, alta, baja, estado) VALUES (?, 'M', 'Nelore', ?, 1, ?, ?, 'comprado', ?, ?, 'vendido')", arete, d(-800), lot[2], pot[2], d(-400), d(dias))).lastInsertRowId;
      await db.runAsync("INSERT INTO ventas (animal_id, fecha, comprador, monto, peso_kg, lote_id) VALUES (?, ?, 'Acopiador Hugo Méndez', ?, ?, ?)", id, d(dias), monto, peso, lot[2]);
      await db.runAsync("INSERT INTO eventos (animal_id, tipo, fecha, nota) VALUES (?, 'venta', ?, 'Vendido a Acopiador Hugo Méndez')", id, d(dias));
      await db.runAsync("INSERT INTO costos (animal_id, fecha, categoria, concepto, monto) VALUES (?, ?, 'compra', 'Compra en remate', 3900)", id, d(-400));
    }
    for (const [lote, dias, cat, concepto, monto] of [
      [2, -400, 'compra', 'Compra de 7 novillos en remate', 27300], [2, -120, 'alimento', 'Sal mineral 10 bolsas', 1850], [2, -60, 'flete', 'Camión al frigorífico', 1200],
      [0, -90, 'mano_obra', 'Jornales del tacto', 600], [1, -100, 'alimento', 'Balanceado para destete', 2400], [1, -30, 'pastura', 'Semilla para el potrero Norte', 950],
    ] as const) {
      await db.runAsync('INSERT INTO costos (lote_id, fecha, categoria, concepto, monto) VALUES (?, ?, ?, ?, ?)', lot[lote], d(dias), cat, concepto, monto);
    }
    await db.runAsync("INSERT INTO alertas (tipo, fecha, titulo, detalle, creada) VALUES ('manual', ?, 'Pesar la recría', 'Encerrar en el corral a primera hora.', ?)", d(6), ahora);
    await db.runAsync("INSERT INTO alertas (tipo, fecha, titulo, detalle, creada) VALUES ('manual', ?, 'Revisar la aguada de El Monte', NULL, ?)", d(1), ahora);
    // Conteo del potrero Norte con una diferencia (faltó una vaca).
    const conteo = (await db.runAsync("INSERT INTO conteos (fecha, potrero_id, nota, hecho_por) VALUES (?, ?, 'Faltó la vaca BO-1003, estaba en el monte', 'Mateo Rojas')", d(-5), pot[0])).lastInsertRowId;
    for (const [cat, esperado, contado] of [['vaca', 5, 4], ['toro', 1, 1], ['ternera', 1, 1], ['ternero', 1, 1]] as const) {
      await db.runAsync('INSERT INTO conteo_detalle (conteo_id, categoria, esperado, contado) VALUES (?, ?, ?, ?)', conteo, cat, esperado, contado);
    }
    await db.runAsync("INSERT INTO ajustes (clave, valor) VALUES ('estancia_nombre', 'Estancia La Querencia'), ('estancia_telefono', '71234567'), ('estancia_ubicacion', 'Camino a San Javier, km 18'), (?, ?)", MARCA, hoy);
  });
}

const RECLAMOS_DEMO = [
  { autor: 'peon', categoria: 'app', asunto: 'No encuentro dónde pesar a todo el lote', detalle: 'Quería cargar los pesos de la recría de una vez.', estado: 'resuelto', respuesta: 'En «Pesajes» elige el lote arriba y escribe el peso de cada uno en la lista.', dias: -10 },
  { autor: 'capataz', categoria: 'campo', asunto: 'Agregar el potrero nuevo del bajo', detalle: 'Se alambró el bajo y hay que cargarlo como potrero.', estado: 'revision', respuesta: 'Lo vemos con el dueño esta semana.', dias: -3 },
  { autor: 'peon', categoria: 'otro', asunto: 'Letra más grande en la manga', detalle: 'Con el sol no se lee bien.', estado: 'abierto', dias: -1 },
];

export async function sembrarReclamosDemo(db: SQLiteDatabase, cuentas: { capataz: number | null; peon: number | null }): Promise<void> {
  if (cuentas.capataz === null || cuentas.peon === null) return;
  if (await db.getFirstAsync('SELECT valor FROM ajustes WHERE clave = ?', MARCA_RECLAMOS)) return;
  const ahora = Date.now();
  await db.withTransactionAsync(async () => {
    for (const r of RECLAMOS_DEMO) {
      const creado = new Date(ahora + r.dias * 86_400_000).toISOString();
      const actualizado = r.estado === 'abierto' ? creado : new Date(ahora + (r.dias + 1) * 86_400_000).toISOString();
      const peon = r.autor === 'peon';
      await db.runAsync(
        'INSERT INTO reclamos (cuenta_id, autor, dueno_id, categoria, asunto, detalle, estado, respuesta, creado, actualizado) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?)',
        peon ? cuentas.peon! : cuentas.capataz!, peon ? 'Mateo Rojas' : 'Julio Cuéllar', r.categoria, r.asunto, r.detalle, r.estado, r.respuesta ?? null, creado, actualizado,
      );
    }
    await db.runAsync('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)', MARCA_RECLAMOS, hoyISO());
  });
}
