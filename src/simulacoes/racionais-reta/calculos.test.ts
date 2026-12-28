import { describe, expect, it } from 'vitest';
import { comparar, decimal, dividir, escrever, misto, multiplicar, operar, racional, saltos, somar, subtrair } from './calculos';

describe('racionais', () => {
  it('opera com frações exatas', () => {
    expect(somar([1, 2], [1, 4])).toEqual([3, 4]);
    expect(subtrair([1, 2], [5, 4])).toEqual([-3, 4]);
    expect(multiplicar([-3, 1], [1, 2])).toEqual([-3, 2]);
    expect(dividir([3, 2], [-1, 4])).toEqual([-6, 1]);
    expect(racional(0, -5)).toEqual([0, 1]);
    expect(operar('soma', [-3, 4], [3, 4])).toEqual([0, 1]);
  });
  it('compara negativos', () => {
    expect(comparar([-3, 4], [-1, 2])).toBe(-1);
    expect(comparar([2, 4], [1, 2])).toBe(0);
  });
  it('escreve fração, misto e decimal', () => {
    expect([escrever([-7, 4]), misto([-7, 4]), decimal([-7, 4])]).toEqual(['−7/4', '−1 e 3/4', '−1,75']);
    expect([misto([3, 4]), misto([2, 1])]).toEqual(['', '']);
  });
  it('monta os saltos', () => {
    expect(saltos('vezes', [-3, 1], [1, 2])).toEqual([[0, -0.5], [-0.5, -1], [-1, -1.5]]);
    expect(saltos('divisao', [3, 2], [1, 2])).toHaveLength(3);
    expect(saltos('divisao', [1, 1], [2, 5]).at(-1)).toEqual([0.8, 1]);
    expect(saltos('divisao', [-1, 1], [1, 4]).at(-1)).toEqual([-0.75, -1]);
    for (const op of ['soma', 'subtracao'] as const) expect(saltos(op, [1, 2], [3, 4])[0][1]).toBeCloseTo(operar(op, [1, 2], [3, 4])[0] / 4);
  });
  it('torna os desafios possíveis', () => {
    expect(racional(-70, 40)).toEqual([-7, 4]);
    expect(somar([1, 2], [-2, 1])).toEqual([-3, 2]);
    expect(multiplicar([3, 1], [-1, 2])).toEqual([-3, 2]);
  });
});
