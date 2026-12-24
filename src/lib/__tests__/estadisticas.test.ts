import { contarPorMes, sumarPorMes, tasaPrenez, ultimosMeses } from '../estadisticas';

describe('estadísticas', () => {
  it('arma los últimos meses cruzando el año', () => {
    expect(ultimosMeses('2026-02-10', 3)).toEqual(['2025-12', '2026-01', '2026-02']);
  });
  it('cuenta y suma por mes', () => {
    const b = contarPorMes(['2026-01-05', '2026-02-01', '2026-02-20', '2025-01-01'], '2026-02-10', 2);
    expect(b.map((x) => x.valor)).toEqual([1, 2]);
    expect(sumarPorMes([{ fecha: '2026-02-01', monto: 100.4 }, { fecha: '2026-02-03', monto: 50 }], '2026-02-10', 1)[0].valor).toBe(150);
  });
  it('tasa de preñez', () => {
    expect(tasaPrenez(['parida', 'vacia', 'pendiente', 'aborto'])).toBe(50);
    expect(tasaPrenez([])).toBe(0);
  });
});
