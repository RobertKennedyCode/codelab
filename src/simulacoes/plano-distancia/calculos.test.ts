import { describe, expect, it } from 'vitest';
import { classificar, distancia, escreverDistancia, escreverPar, pontoMedio, prender } from './calculos';

describe('distância no plano', () => {
  it('distância e ponto médio, também com negativos', () => {
    expect(distancia([-2, -1], [1, 3])).toBe(5);
    expect(escreverDistancia([-2, -1], [1, 3])).toBe('5');
    expect(escreverDistancia([0, 0], [2, 3])).toBe('√13 ≈ 3,61');
    expect(pontoMedio([-4, 2], [6, -3])).toEqual([1, -0.5]);
    expect(escreverPar([1, -0.5])).toBe('(1; −0,5)');
  });
  it('mantém os pontos no plano, em inteiros', () => expect(prender([9.7, -6.4])).toEqual([8, -6]));
  it('classifica triângulos', () => {
    expect(classificar([0, 0], [4, 0], [0, 3])).toEqual({ triangulo: true, lados: 'escaleno', retangulo: true });
    expect(classificar([0, 0], [4, 0], [2, 5]).lados).toBe('isósceles');
    expect(classificar([0, 0], [3, 0], [0, 3])).toEqual({ triangulo: true, lados: 'isósceles', retangulo: true });
    expect(classificar([0, 0], [1, 1], [2, 2]).triangulo).toBe(false);
  });
});
