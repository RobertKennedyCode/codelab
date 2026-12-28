import { describe, expect, it } from 'vitest';
import { caminho, casos, irredutivel, lancar, somas, total } from './calculos';

describe('contagem e probabilidade', () => {
  it('multiplica as opções', () => {
    expect(total([4, 3, 2])).toBe(24);
    const folhas = Array.from({ length: 24 }, (_, i) => caminho([4, 3, 2], i).join());
    expect(new Set(folhas).size).toBe(24);
  });
  it('a soma das probabilidades é 1', () => {
    for (const e of ['moedas', 'dados'] as const)
      expect([...somas(e).values()].reduce((a, b) => a + b, 0)).toBe(casos(e));
  });
  it('7 é a soma mais provável com dois dados', () => {
    expect(somas('dados').get(7)).toBe(6);
    expect(irredutivel(6, 36)).toEqual([1, 6]);
    expect(somas('moedas').get(1)).toBe(2);
  });
  it('lança dentro do intervalo', () => {
    expect(lancar('dados', 3, () => 0.99)).toEqual([12, 12, 12]);
    expect(lancar('moedas', 2, () => 0)).toEqual([2, 2]);
  });
});
