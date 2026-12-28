import { describe, expect, it } from 'vitest';
import { PASSOS_CRIVO, PRIMOS, arrumar, classificar, divisores, ehPrimo, multiplos, retangulos } from './calculos';

describe('múltiplos, divisores e primos', () => {
  it('acha divisores e primos', () => {
    expect(divisores(12)).toEqual([1, 2, 3, 4, 6, 12]);
    expect(Array.from({ length: 36 }, (_, i) => i + 1).filter(ehPrimo)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]);
    expect([classificar(1), classificar(13), classificar(9)]).toEqual(['nem primo nem composto', 'primo', 'composto']);
  });
  it('arruma peças e conta retângulos', () => {
    expect(arrumar(13, 4)).toEqual({ linhas: 3, sobra: 1 });
    expect(retangulos(13)).toEqual([[1, 13]]);
    expect(retangulos(36)).toEqual([[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]]);
  });
  it('lista múltiplos', () => {
    expect(multiplos(6, 30)).toEqual([6, 12, 18, 24, 30]);
    expect(multiplos(6, 100).every((m) => m % 3 === 0 && m % 2 === 0)).toBe(true);
  });
});

describe('crivo', () => {
  it('sobram os 25 primos até 100', () => {
    const riscados = new Set(PASSOS_CRIVO.filter((r) => r.por > 0).map((r) => r.n));
    expect(Array.from({ length: 100 }, (_, i) => i + 1).filter((n) => !riscados.has(n))).toEqual(PRIMOS);
    expect(PRIMOS).toHaveLength(25);
  });
  it('cada número é riscado uma vez, por um divisor dele', () => {
    const l = PASSOS_CRIVO.filter((r) => r.por > 1);
    expect(new Set(l.map((r) => r.n)).size).toBe(l.length);
    for (const { n, por } of l) { expect(n % por).toBe(0); expect(n).toBeGreaterThan(por); }
  });
});
