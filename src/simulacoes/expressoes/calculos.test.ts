import { describe, expect, it } from 'vitest';
import { entre, EXPRESSOES, solucoes } from './calculos';

describe('expressões', () => {
  const por = (id: string) => EXPRESSOES.find((e) => e.id === id)!;
  it('calcula o valor numérico, inclusive com negativos', () => {
    expect(por('quadratica').valor(-2, 0)).toBe(12);
    expect(por('duas').valor(4, -3)).toBe(18);
    expect(por('soma2').valor(2, 3)).toBe(25);
    expect(por('quadrados').valor(2, 3)).toBe(13);
  });
  it('respeita a propriedade distributiva', () => {
    for (let x = -5; x <= 5; x++) expect(por('distribui').valor(x, 0)).toBe(6 * x - 5);
  });
  it('escreve negativos entre parênteses', () => {
    expect(por('linear').substituir(entre(-4), '')).toBe('2 · (−4) + 3');
  });
  it('acha as duas soluções de ax² = b', () => {
    expect(solucoes(2, 50)).toEqual([-5, 5]);
    expect(solucoes(3, 0)).toEqual([0]);
    expect(solucoes(1, -4)).toEqual([]);
  });
});
