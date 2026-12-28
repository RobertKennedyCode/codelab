import { describe, expect, it } from 'vitest';
import { EXPRESSOES, pecas, quantidade, regraEscrita, REGRAS, type Padrao } from './calculos';

const padroes = Object.keys(REGRAS) as Padrao[];
const contar = (p: Padrao, e: number, n: number) => {
  const lista = pecas(p, n);
  const grupos = lista.map((x, i) => EXPRESSOES[p][e].grupo(i, x, lista.length));
  return [0, 1, 2].map((g) => grupos.filter((x) => x === g).length);
};

describe('padrões', () => {
  it('desenha exatamente a quantidade da regra', () => {
    for (const p of padroes) for (let n = 1; n <= 8; n++) expect(pecas(p, n)).toHaveLength(quantidade(p, n));
    expect([quantidade('quadrados', 10), quantidade('mesas', 5)]).toEqual([31, 12]);
  });
  it('não repete peças', () => {
    for (const p of padroes) {
      const chaves = pecas(p, 8).map((k) => `${k.x1},${k.y1},${k.x2},${k.y2}`);
      expect(new Set(chaves).size).toBe(chaves.length);
    }
  });
  it('agrupa como cada expressão diz', () => {
    expect(contar('quadrados', 2, 5)).toEqual([10, 6, 0]);
    expect(contar('triangulos', 2, 5)).toEqual([5, 6, 0]);
    expect(contar('mesas', 0, 5)).toEqual([2, 10, 0]);
    expect(contar('mesas', 1, 5)).toEqual([6, 6, 0]);
    expect(contar('mesas', 2, 5)[0]).toBe(4);
    expect(contar('cruz', 2, 5)).toEqual([11, 10, 0]);
    expect(contar('quadrados', 1, 5)[0]).toBe(4);
  });
  it('escreve a regra', () => {
    expect([regraEscrita(3, 1), regraEscrita(1, -2), regraEscrita(4, 0), regraEscrita(0, 5)]).toEqual(['3n + 1', 'n − 2', '4n', '5']);
  });
});
