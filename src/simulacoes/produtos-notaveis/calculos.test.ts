import { describe, expect, it } from 'vitest';
import { acertouRaizes, avaliar, deRaizes, EQUACOES, expandir, fatorLinear, trinomio } from './calculos';

describe('produtos notáveis', () => {
  it('as identidades valem para muitos valores', () => {
    for (let a = 1; a < 9; a++)
      for (let b = 1; b < a; b++) {
        expect((a + b) ** 2).toBe(a * a + 2 * a * b + b * b);
        expect((a - b) ** 2).toBe(a * a - 2 * a * b + b * b);
        expect((a + b) * (a - b)).toBe(a * a - b * b);
      }
  });
  it('expande e volta', () => {
    expect(expandir(2, 3)).toEqual({ b: 5, c: 6 });
    expect(trinomio(5, 6)).toBe('x² + 5x + 6');
    expect(trinomio(-1, -6)).toBe('x² − x − 6');
    expect(trinomio(0, -9)).toBe('x² − 9');
    expect(fatorLinear(-3)).toBe('(x + 3)');
    expect(fatorLinear(0)).toBe('x');
  });
  it('as raízes anulam a equação', () => {
    for (const [p, q] of EQUACOES) {
      const { b, c } = deRaizes(p, q);
      expect([avaliar(b, c, p), avaliar(b, c, q)]).toEqual([0, 0]);
      expect(acertouRaizes([p, q], q, p)).toBe(true);
      expect(Math.max(Math.abs(p), Math.abs(q))).toBeLessThanOrEqual(6);
    }
  });
});
