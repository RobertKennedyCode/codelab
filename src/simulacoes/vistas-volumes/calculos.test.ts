import { describe, expect, it } from 'vitest';
import { BASES, cubos, frontal, gradeVazia, lateral, mesmasVistas, superior, volumeCilindro } from './calculos';

describe('vistas e volumes', () => {
  const g = gradeVazia();
  g[3][0] = 3;
  g[0][0] = 1;
  g[1][2] = 2;
  it('três vistas', () => {
    expect(frontal(g)).toEqual([3, 0, 2, 0]);
    expect(lateral(g)).toEqual([3, 0, 2, 1]);
    expect(superior(g)[3][0]).toBe(true);
    expect(cubos(g)).toBe(6);
  });
  it('sólidos diferentes podem ter as mesmas vistas', () => {
    const a = gradeVazia();
    a[0] = [2, 2, 0, 0];
    a[1] = [2, 2, 0, 0];
    const b = a.map((l) => [...l]);
    b[0][0] = 1;
    expect(mesmasVistas(a, b)).toBe(true);
    expect(cubos(a)).not.toBe(cubos(b));
  });
  it('área das bases confere com a fórmula do polígono', () => {
    for (const base of Object.values(BASES)) {
      const p = base.pontos(6, 4);
      const area = Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2;
      expect(area).toBe(base.area(6, 4));
    }
  });
  it('cilindro: a folha enrolada de dois jeitos não guarda o mesmo', () => {
    // Folha de 30 × 20: volta de 30 (r ≈ 4,8) ou de 20 (r ≈ 3,2).
    expect(volumeCilindro(30 / 6.28, 20)).toBeGreaterThan(volumeCilindro(20 / 6.28, 30));
    expect(volumeCilindro(2, 5)).toBeCloseTo(62.8, 9);
  });
});
