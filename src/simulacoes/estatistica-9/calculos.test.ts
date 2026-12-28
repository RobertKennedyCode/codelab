import { describe, expect, it } from 'vitest';
import { aMais, amostra, amplitude, chance, media, mediana, moda, POPULACAO, razaoAparente, simplificar, sortearPar, TRANSPORTE } from './calculos';

describe('estatística e probabilidade', () => {
  it('o eixo cortado exagera a diferença', () => {
    expect(razaoAparente(52, 48, 46)).toBe(3);
    expect(razaoAparente(52, 48, 0)).toBeCloseTo(52 / 48);
    expect(aMais(52, 48)).toBeCloseTo(8.33, 2);
  });
  it('com e sem reposição', () => {
    const u = { vermelhas: 3, azuis: 2 };
    expect(simplificar(chance(u, ['v', 'v'], false))).toBe('3/10');
    expect(simplificar(chance(u, ['v', 'v'], true))).toBe('9/25');
    for (const repor of [true, false]) {
      const total = (['v', 'a'] as const).flatMap((x) => (['v', 'a'] as const).map((y) => chance(u, [x, y], repor))).reduce((s, [n, d]) => s + n / d, 0);
      expect(total).toBeCloseTo(1);
    }
    expect(simplificar(chance({ vermelhas: 1, azuis: 2 }, ['v', 'v'], false))).toBe('0');
  });
  it('sem reposição a mesma bola não sai duas vezes', () => {
    for (let i = 0; i < 20; i++) expect(sortearPar({ vermelhas: 1, azuis: 1 }, false, () => i / 20)).not.toEqual(['v', 'v']);
  });
  it('medidas de tendência central', () => {
    expect(media([2, 4, 9])).toBe(5);
    expect(mediana([9, 2, 4, 5])).toBe(4.5);
    expect(moda([1, 2, 2, 3, 3])).toEqual([2, 3]);
    expect(moda([1, 2, 3])).toEqual([]);
    expect(amplitude([4, 10, 6])).toBe(6);
  });
  it('população e amostra', () => {
    expect(POPULACAO).toHaveLength(200);
    expect(media(POPULACAO)).toBeCloseTo(7, 1);
    expect(TRANSPORTE.reduce((s, [, n]) => s + n, 0)).toBe(200);
    expect(amostra(200).sort()).toEqual([...POPULACAO].sort());
  });
});
