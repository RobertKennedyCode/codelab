import { describe, expect, it } from 'vitest';
import { ATOMOS, equacao, MASSA, REACOES, reagir, reagirMassas } from './calculos';

describe('estequiometria', () => {
  it('as equações estão balanceadas, em átomos e em massa', () => {
    for (const r of REACOES) {
      const conta = (l: typeof r.produtos) => (['H', 'O', 'N', 'C'] as const).map((a) => l.reduce((s, [c, e]) => s + c * (ATOMOS[e][a] ?? 0), 0));
      expect(conta(r.reagentes), r.id).toEqual(conta(r.produtos));
      const m = (l: typeof r.produtos) => l.reduce((s, [c, e]) => s + c * MASSA[e], 0);
      expect(m(r.reagentes)).toBe(m(r.produtos));
    }
    expect(equacao(REACOES[2])).toBe('CH₄ + 2 O₂ → CO₂ + 2 H₂O');
  });
  it('acha o limitante e as sobras', () => {
    expect(reagir(REACOES[0], [6, 5], true)).toEqual({ vezes: 3, sobras: [0, 2], produtos: [6], limitante: 0 });
    expect(reagir(REACOES[1], [4, 6], true)).toEqual({ vezes: 2, sobras: [2, 0], produtos: [4], limitante: 1 });
    expect(reagir(REACOES[0], [4, 2], true).limitante).toBe(-1);
    expect(reagir(REACOES[0], [1, 3], true).vezes).toBe(0);
  });
  it('a massa se conserva', () => {
    expect(reagirMassas(REACOES[0], [4, 32]).produtos[0]).toBeCloseTo(36);
    for (const r of REACOES) for (const g of [[10, 50], [28, 6], [16, 20]] as Array<[number, number]>) {
      const x = reagirMassas(r, g);
      expect([...x.sobras, ...x.produtos].reduce((a, b) => a + b, 0)).toBeCloseTo(g[0] + g[1]);
    }
  });
});
