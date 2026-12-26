import { describe, expect, it } from 'vitest';
import { angulos, area, encaixar, escreverPar, mesmosVertices, perimetro, semelhantes, transformar, type Par } from './calculos';

const retangulo: Par[] = [[1, 1], [4, 1], [4, 5], [1, 5]];

describe('plano cartesiano', () => {
  it('escreve e encaixa pares ordenados', () => {
    expect(escreverPar([3, 5])).toBe('(3, 5)');
    expect(escreverPar([1.5, 2])).toBe('(1,5; 2)');
    expect(encaixar([2.6, -3])).toEqual([3, 0]);
    expect(encaixar([99, 99])).toEqual([14, 10]);
  });

  it('distingue (3, 5) de (5, 3)', () => {
    expect(mesmosVertices([[3, 5]], [[5, 3]])).toBe(false);
    expect(mesmosVertices(retangulo, [...retangulo].reverse())).toBe(true);
  });

  it('mede perímetro, área e ângulos', () => {
    expect(perimetro(retangulo)).toBe(14);
    expect(area(retangulo)).toBe(12);
    angulos(retangulo).forEach((g) => expect(g).toBeCloseTo(90));
  });

  it('reconhece o vértice para dentro em qualquer sentido', () => {
    const seta: Par[] = [[0, 0], [2, 1], [4, 0], [2, 4]];
    expect(angulos(seta)[1]).toBeGreaterThan(180);
    expect(angulos(seta).reduce((s, g) => s + g, 0)).toBeCloseTo(360);
    expect(angulos([...seta].reverse())[2]).toBeGreaterThan(180);
  });

  it('ampliar ou reduzir os dois eixos conserva a forma', () => {
    for (const k of [0.5, 2, 3]) {
      const nova = transformar(retangulo, k);
      expect(semelhantes(retangulo, nova)).toBe(true);
      expect(perimetro(nova)).toBeCloseTo(14 * k);
      expect(area(nova)).toBeCloseTo(12 * k * k);
    }
  });

  it('esticar um eixo só deforma', () => {
    expect(semelhantes(retangulo, transformar(retangulo, 2, 1))).toBe(false);
    expect(semelhantes(retangulo, transformar(retangulo, 1, 2))).toBe(false);
  });
});
