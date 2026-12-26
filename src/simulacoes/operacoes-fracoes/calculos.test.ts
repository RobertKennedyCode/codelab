import { describe, expect, it } from 'vitest';
import { DENOMINADORES, deQuantidade, igualar, maiorOuIgual, simplificar, somar, subtrair } from './calculos';

const f = (n: number, d: number) => ({ n, d });

describe('operações com frações', () => {
  it('iguala os pedaços antes de juntar ou tirar', () => {
    expect(igualar(f(1, 2), f(1, 3))).toEqual([f(3, 6), f(2, 6)]);
    expect(somar(f(1, 2), f(1, 3))).toEqual(f(5, 6));
    expect(somar(f(3, 4), f(5, 6))).toEqual(f(19, 12));
    expect(subtrair(f(3, 4), f(1, 6))).toEqual(f(7, 12));
    expect(simplificar(somar(f(1, 6), f(1, 3)))).toEqual(f(1, 2));
    expect(simplificar(subtrair(f(1, 2), f(2, 4)))).toEqual(f(0, 1));
  });
  it('confere com decimais em todos os denominadores', () => {
    for (const a of DENOMINADORES)
      for (const b of DENOMINADORES) {
        const s = somar(f(1, a), f(1, b));
        expect(s.n / s.d).toBeCloseTo(1 / a + 1 / b);
        expect(maiorOuIgual(f(1, a), f(1, b))).toBe(a <= b);
      }
  });
  it('calcula a fração de uma quantidade', () => {
    expect(deQuantidade(f(3, 4), 24)).toBe(18);
    expect(deQuantidade(f(2, 3), 18)).toBe(12);
  });
});
