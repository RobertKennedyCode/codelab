import { describe, expect, it } from 'vitest';
import { formula, REGRAS, RELACOES, valor } from './calculos';

describe('funções', () => {
  it('escreve a fórmula', () => {
    expect(formula('afim', 2, -3)).toBe('y = 2x − 3');
    expect(formula('afim', -1, 0)).toBe('y = −x');
    expect(formula('quadrado', 1, 2)).toBe('y = x² + 2');
    expect(formula('afim', 0, 4)).toBe('y = 4');
  });
  it('as regras da máquina batem com o texto', () => {
    expect(REGRAS.map((r) => r.f(3))).toEqual([7, 7, 7, 10, 15, 6]);
  });
  it('o teste da reta vertical separa as funções', () => {
    const xs = Array.from({ length: 49 }, (_, i) => -6 + i / 4);
    for (const r of Object.values(RELACOES)) {
      const maximo = Math.max(...xs.map((x) => r.ys(x).length));
      expect(maximo <= 1, r.nome).toBe(r.funcao);
    }
  });
  it('os desafios de gráfico têm solução', () => {
    expect([valor('afim', 2, -1, 0), valor('afim', 2, -1, 3)]).toEqual([-1, 5]);
    expect([valor('afim', -1, 4, 4), valor('afim', -1, 4, 0)]).toEqual([0, 4]);
    expect([valor('quadrado', 1, -4, 2), valor('quadrado', 1, -4, -2)]).toEqual([0, 0]);
  });
});
