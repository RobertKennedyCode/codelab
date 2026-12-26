import { describe, expect, it } from 'vitest';
import { area, efeito, limitarLado, perimetro, tabela } from './calculos';

describe('perímetro e área do quadrado', () => {
  it('calcula', () => {
    expect([perimetro(3), area(3)]).toEqual([12, 9]);
    expect([perimetro(10), area(10)]).toEqual([40, 100]);
  });

  it('o perímetro acompanha o lado; a área, o quadrado do fator', () => {
    expect(efeito(2)).toEqual({ perimetro: 2, area: 4 });
    expect(efeito(3)).toEqual({ perimetro: 3, area: 9 });
    expect(efeito(0.5)).toEqual({ perimetro: 0.5, area: 0.25 });
  });

  it('só o perímetro tem razão constante com o lado', () => {
    const t = tabela(10);
    expect(new Set(t.map((l) => l.perimetroPorLado))).toEqual(new Set([4]));
    expect(t.map((l) => l.areaPorLado)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('mantém o lado inteiro entre 1 e 10', () => {
    expect([limitarLado(-3), limitarLado(4.4), limitarLado(99)]).toEqual([1, 4, 10]);
  });
});
