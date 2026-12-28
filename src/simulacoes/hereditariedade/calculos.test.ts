import { describe, expect, it } from 'vitest';
import { caracteristica, contarDominantes, escrever, proporcoes, quadro, sortear } from './calculos';

describe('hereditariedade', () => {
  it('cruzar dois puros diferentes dá só híbridos', () => {
    expect(quadro(2, 0)).toEqual([1, 1, 1, 1]);
  });
  it('F1 × F1 dá 1 : 2 : 1 nos genótipos e 3 : 1 nos fenótipos', () => {
    const p = proporcoes(1, 1);
    expect([p.AA, p.Aa, p.aa, p.dominante]).toEqual([0.25, 0.5, 0.25, 0.75]);
  });
  it('cruzamento-teste Aa × aa dá metade recessiva', () => {
    expect(proporcoes(1, 0).recessivo).toBe(0.5);
    expect(proporcoes(2, 1).recessivo).toBe(0);
  });
  it('escreve o genótipo', () => {
    const c = caracteristica('cor');
    expect([escrever(c, 2), escrever(c, 1), escrever(c, 0)]).toEqual(['VV', 'Vv', 'vv']);
  });
  it('o sorteio se repete com a mesma semente e tende a 3 : 1 com muitos', () => {
    expect(sortear(1, 1, 30, 5)).toEqual(sortear(1, 1, 30, 5));
    expect(contarDominantes(sortear(1, 1, 8000, 7)) / 8000).toBeCloseTo(0.75, 1);
    // Aumentar a amostra não muda os descendentes já sorteados.
    expect(sortear(1, 1, 10, 3)).toEqual(sortear(1, 1, 50, 3).slice(0, 10));
  });
});
