import { describe, expect, it } from 'vitest';
import { comuns, divisores, encaixa, mdc, mmc, multiplos, piso } from './calculos';

describe('mmc e mdc', () => {
  it('calcula mdc e mmc', () => {
    expect([mdc(24, 36), mdc(7, 9), mmc(4, 6), mmc(9, 10)]).toEqual([12, 1, 12, 90]);
    for (let a = 2; a <= 10; a++)
      for (let b = 2; b <= 10; b++) {
        expect(mdc(a, b) * mmc(a, b)).toBe(a * b);
        expect(mmc(a, b)).toBeLessThanOrEqual(90);
      }
  });
  it('lista divisores e múltiplos', () => {
    expect(divisores(12)).toEqual([1, 2, 3, 4, 6, 12]);
    expect(comuns(24, 36)).toEqual([1, 2, 3, 4, 6, 12]);
    expect(multiplos(6, 20)).toEqual([6, 12, 18]);
  });
  it('cobre o piso', () => {
    expect(piso(24, 18, 6)).toEqual({ colunas: 4, linhas: 3, sobraA: 0, sobraB: 0 });
    expect(piso(24, 18, 5)).toEqual({ colunas: 4, linhas: 3, sobraA: 4, sobraB: 3 });
    expect([encaixa(24, 18, 6), encaixa(24, 18, 4)]).toEqual([true, false]);
  });
  it('torna os desafios possíveis', () => {
    expect(mmc(4, 5)).toBe(20);
    expect([mdc(30, 42), mdc(36, 48)]).toEqual([6, 12]);
  });
});
