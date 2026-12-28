import { describe, expect, it } from 'vitest';
import { compostos, log, meiasVidasAte, resta, simples, tempoPara } from './calculos';

describe('exponencial e logaritmo', () => {
  it('no primeiro período os juros são iguais; depois os compostos passam', () => {
    expect(simples(1000, 0.02, 1)).toBeCloseTo(compostos(1000, 0.02, 1));
    expect(simples(1000, 0.02, 12)).toBeCloseTo(1240);
    expect(compostos(1000, 0.02, 12)).toBeCloseTo(1268.24, 2);
  });
  it('o tempo para dobrar bate com a definição', () => {
    for (const i of [0.01, 0.02, 0.1]) expect(compostos(1, i, tempoPara(2, i))).toBeCloseTo(2);
    expect(tempoPara(2, 0.02)).toBeCloseTo(35, 1);
  });
  it('logaritmo desfaz a exponencial', () => {
    for (const b of [0.5, 2, 3]) for (const x of [-2, 0, 1.5]) expect(log(b, b ** x)).toBeCloseTo(x);
    expect(log(2, 8)).toBeCloseTo(3);
  });
  it('meia-vida', () => {
    expect([0, 1, 2, 3].map(resta)).toEqual([1, 0.5, 0.25, 0.125]);
    expect(meiasVidasAte(1 / 8)).toBeCloseTo(3);
  });
});
