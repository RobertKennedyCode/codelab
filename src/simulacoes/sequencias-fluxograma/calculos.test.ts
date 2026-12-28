import { describe, expect, it } from 'vitest';
import { ALVOS, FORMULAS, formulaServe, PADROES, reproduz, termos } from './calculos';

describe('sequências e fluxogramas', () => {
  it('cada figura tem exatamente uma fórmula', () => {
    for (const p of PADROES) expect(FORMULAS.filter((f) => formulaServe(p, f.id)), p.id).toHaveLength(1);
  });
  it('não repete quadradinhos', () => {
    for (const p of PADROES) for (let n = 1; n <= 6; n++) {
      const c = p.celulas(n).map(String);
      expect(new Set(c).size).toBe(c.length);
    }
  });
  it('gera os termos recursivos', () => {
    expect(termos(ALVOS[0], 4)).toEqual([3, 7, 11, 15]);
    expect(termos(ALVOS[2], 4)).toEqual([1, 3, 7, 15]);
    expect(termos(ALVOS[4], 4)).toEqual([2, 5, 14, 41]);
  });
  it('reconhece uma regra equivalente', () => {
    expect(reproduz({ inicio: 3, op1: '+', k1: 1, op2: '+', k2: 3 }, ALVOS[0])).toBe(true);
    expect(reproduz({ inicio: 3, op1: '+', k1: 5, op2: 'nada', k2: 1 }, ALVOS[0])).toBe(false);
  });
});
