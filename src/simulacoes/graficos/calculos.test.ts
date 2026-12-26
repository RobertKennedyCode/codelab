import { describe, expect, it } from 'vitest';
import { inteiro, maiores, razaoAparente, topoDoEixo, total } from './calculos';

describe('gráficos', () => {
  it('soma, limita e acha as maiores frequências', () => {
    expect(total([12, 8, 15, 5])).toBe(40);
    expect([inteiro(-3), inteiro(99), inteiro(NaN), inteiro(7.6)]).toEqual([0, 50, 0, 8]);
    expect(maiores([3, 9, 9, 1])).toEqual([1, 2]);
  });
  it('escolhe o topo do eixo sem cortar dados', () => {
    for (let v = 0; v <= 50; v++) {
      const { topo, passo } = topoDoEixo(v);
      expect(topo).toBeGreaterThanOrEqual(v);
      expect(topo % passo).toBe(0);
    }
  });
  it('mostra o exagero do eixo cortado', () => {
    expect(razaoAparente(44, 42, 0)).toBeCloseTo(1.048, 2);
    expect(razaoAparente(44, 42, 40)).toBe(2);
  });
});
