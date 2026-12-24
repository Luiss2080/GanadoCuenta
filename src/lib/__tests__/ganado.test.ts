import {
  cargaPorHectarea,
  categoria,
  compararConteo,
  contarPorCategoria,
  costoDelAnimal,
  fechaProbableParto,
  gananciaDiaria,
  identificacionRepetida,
  margenLote,
  normalizarIdentificacion,
  prorratear,
  unidadesAnimales,
  validarServicio,
  validarVenta,
} from '../ganado';

const HOY = '2026-12-24';

describe('categoría', () => {
  it('ternero o ternera antes del año', () => {
    expect(categoria({ sexo: 'M', nacimiento: '2026-06-01' }, HOY)).toBe('ternero');
    expect(categoria({ sexo: 'H', nacimiento: '2026-06-01' }, HOY)).toBe('ternera');
  });
  it('hembra: vaquillona hasta parir o cumplir 30 meses', () => {
    expect(categoria({ sexo: 'H', nacimiento: '2025-06-01' }, HOY)).toBe('vaquillona');
    expect(categoria({ sexo: 'H', nacimiento: '2025-06-01', partos: 1 }, HOY)).toBe('vaca');
    expect(categoria({ sexo: 'H', nacimiento: '2023-01-01' }, HOY)).toBe('vaca');
  });
  it('macho: novillo si está castrado, torito o toro según edad', () => {
    expect(categoria({ sexo: 'M', nacimiento: '2025-06-01', castrado: 1 }, HOY)).toBe('novillo');
    expect(categoria({ sexo: 'M', nacimiento: '2025-06-01' }, HOY)).toBe('torito');
    expect(categoria({ sexo: 'M', nacimiento: '2022-06-01' }, HOY)).toBe('toro');
  });
  it('cuenta por categoría y calcula la carga del potrero', () => {
    const c = contarPorCategoria(['vaca', 'vaca', 'ternero']);
    expect(c.vaca).toBe(2);
    expect(c.toro).toBe(0);
    expect(unidadesAnimales(['vaca', 'vaca', 'ternero'])).toBe(2.4);
    expect(cargaPorHectarea(2.4, 4)).toBe(0.6);
    expect(cargaPorHectarea(2.4, 0)).toBeNull();
  });
});

describe('RP-01 identificación única', () => {
  it('normaliza y detecta repetidas', () => {
    expect(normalizarIdentificacion('  bo 0012 - a ')).toBe('BO 0012-A');
    const existentes = [{ id: 1, arete: 'BO-0012' }];
    expect(identificacionRepetida('bo-0012', existentes)).toBe(true);
    expect(identificacionRepetida('BO-0012', existentes, 1)).toBe(false);
    expect(identificacionRepetida('BO-0013', existentes)).toBe(false);
  });
});

describe('RP-02 ganancia diaria', () => {
  it('no se calcula con un solo pesaje', () => {
    expect(gananciaDiaria([{ fecha: '2026-01-01', peso_kg: 200 }])).toBeNull();
  });
  it('kg por día entre el primero y el último', () => {
    const g = gananciaDiaria([
      { fecha: '2026-03-01', peso_kg: 260 },
      { fecha: '2026-01-01', peso_kg: 200 },
    ]);
    expect(g?.dias).toBe(59);
    expect(g?.kg).toBe(60);
    expect(g?.kgDia).toBeCloseTo(1.017, 3);
  });
});

describe('RP-03 y RP-04', () => {
  it('servicio solo en hembras activas y fecha probable a 283 días', () => {
    expect(validarServicio({ sexo: 'M', estado: 'activo' })).toMatch(/hembras/);
    expect(validarServicio({ sexo: 'H', estado: 'activo' })).toBeNull();
    expect(fechaProbableParto('2026-01-10')).toBe('2026-10-20');
  });
  it('un animal vendido no se vende otra vez', () => {
    expect(validarVenta({ estado: 'vendido' })).toMatch(/otra vez/);
    expect(validarVenta({ estado: 'activo' })).toBeNull();
  });
});

describe('RP-06 reparto y margen', () => {
  it('reparte en centavos sin perder ni duplicar', () => {
    const partes = prorratear(100, 3);
    expect(partes).toEqual([33.34, 33.33, 33.33]);
    expect(partes.reduce((s, x) => s + x, 0)).toBeCloseTo(100, 2);
    expect(prorratear(50, 0)).toEqual([]);
  });
  it('margen = ventas − costos del lote − costos de los animales', () => {
    const m = margenLote({ ventas: [5000, 4800], costosLote: [1200], costosAnimales: [300, 150], animales: 2 });
    expect(m).toEqual({ ventas: 9800, costos: 1650, margen: 8150, porAnimal: 4075 });
    expect(costoDelAnimal([300], [1200], 2)).toBe(900);
  });
});

describe('conteo por categoría', () => {
  it('muestra las diferencias con lo registrado', () => {
    const esperado = contarPorCategoria(['vaca', 'vaca', 'ternero']);
    const d = compararConteo(esperado, { vaca: 1, ternero: 1, toro: 1 });
    expect(d.find((x) => x.categoria === 'vaca')?.diferencia).toBe(-1);
    expect(d.find((x) => x.categoria === 'toro')?.diferencia).toBe(1);
    expect(d.some((x) => x.categoria === 'novillo')).toBe(false);
  });
});
