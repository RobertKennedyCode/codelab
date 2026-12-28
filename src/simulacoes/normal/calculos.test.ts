import { describe, expect, it } from 'vitest';
import { acumulada, binomial, caminho, densidade, entre, escoreZ, FILEIRAS, resumo, sorteio } from './calculos';

describe('distribuição normal', () => {
  it('regra 68-95-99,7', () => {
    expect(entre(160, 180, 170, 10)).toBeCloseTo(0.6827, 4);
    expect(entre(150, 190, 170, 10)).toBeCloseTo(0.9545, 4);
    expect(entre(140, 200, 170, 10)).toBeCloseTo(0.9973, 4);
    expect(acumulada(1.96)).toBeCloseTo(0.975, 3);
    expect(acumulada(-1)).toBeCloseTo(1 - acumulada(1));
  });
  it('escore z', () => expect([escoreZ(8, 6, 1), escoreZ(8, 7, 2)]).toEqual([2, 0.5]));
  it('a binomial soma 1 e se aproxima da normal', () => {
    expect(Array.from({ length: 11 }, (_, k) => binomial(10, k)).reduce((a, b) => a + b)).toBeCloseTo(1);
    expect(binomial(10, 5)).toBeCloseTo(252 / 1024);
    expect(binomial(10, 5)).toBeCloseTo(densidade(5, 5, Math.sqrt(2.5)), 1);
  });
  it('mil bolinhas ficam perto da teoria', () => {
    const r = sorteio(42);
    const s = resumo(Array.from({ length: 1000 }, () => caminho(r).reduce<number>((a, b) => a + b, 0)));
    expect(s.media).toBeCloseTo(FILEIRAS / 2, 0);
    expect(Math.abs(s.dp - Math.sqrt(2.5))).toBeLessThan(0.12);
  });
});
