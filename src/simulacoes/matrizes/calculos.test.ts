import { describe, expect, it } from 'vitest';
import { aplicar, area, det, FIGURA, iguais, multiplicar, pronta, PRONTAS, type Pronta } from './calculos';

const todas = Object.keys(PRONTAS) as Pronta[];
describe('matrizes', () => {
  it('giro e reflexões', () => {
    expect(aplicar(pronta('giro'), [1, 0])).toEqual([0, 1]);
    expect(aplicar(pronta('reflexoY'), [2, 3])).toEqual([-2, 3]);
    expect(iguais(multiplicar(pronta('giro'), pronta('giro')), [-1, 0, 0, -1])).toBe(true);
  });
  it('|det| é o fator de área', () => { for (const p of todas) expect(area(FIGURA.map((v) => aplicar(pronta(p), v)))).toBeCloseTo(Math.abs(det(pronta(p))) * area(FIGURA)); });
  it('o produto compõe as transformações, e a ordem importa', () => {
    for (const p of todas) for (const q of todas) expect(aplicar(multiplicar(pronta(p), pronta(q)), [2, 3])).toEqual(aplicar(pronta(p), aplicar(pronta(q), [2, 3])).map((v) => v + 0));
    const [p, q] = [pronta('giro'), pronta('reflexoX')];
    expect(iguais(multiplicar(p, q), multiplicar(q, p))).toBe(false);
    expect(iguais(multiplicar(p, pronta('dobro')), multiplicar(pronta('dobro'), p))).toBe(true);
  });
});
