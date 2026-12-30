import { describe, expect, it } from 'vitest';
import { ideal, parcelas, somar, type Forma } from './calculos';
const S = (f: Forma, k: number, x: number) => parcelas(f, k).reduce((s, { n, a }) => s + a * Math.sin(n * x), 0);
describe('soma de ondas', () => {
  it.each(['quadrada', 'triangular', 'serra'] as Forma[])('%s: com muitas parcelas, a soma chega à onda', (f) => {
    for (const x of [0.5, 1.2, 2, 4, 5.5]) expect(Math.abs(S(f, 400, x) - ideal(f, x))).toBeLessThan(0.01);
    const erro = (k: number) => { let e = 0; for (let x = 0.05; x < 6.28; x += 0.05) e += (S(f, k, x) - ideal(f, x)) ** 2; return e; };
    expect(erro(8)).toBeLessThan(erro(3));
    expect(erro(3)).toBeLessThan(erro(1));
  });
  it('somar harmônicos', () => { expect(somar([1, 0, 0.5], Math.PI / 2)).toBeCloseTo(0.5); expect(somar([1], Math.PI)).toBeCloseTo(0); });
});
