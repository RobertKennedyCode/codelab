import { describe, expect, it } from 'vitest';
import { composto, etapas, mesesParaDobrar, simples, sinal, TAXA, variacaoTotal } from './calculos';

describe('percentuais sucessivos', () => {
  it('aumentar e descontar a mesma taxa não volta ao começo', () => {
    expect(etapas(200, [20, -20])).toEqual([200, 240, 192]);
    expect(variacaoTotal([20, -20])).toBe(-4);
  });
  it('a ordem não muda o resultado, e as taxas não se somam', () => {
    expect(variacaoTotal([-20, 10])).toBe(variacaoTotal([10, -20]));
    expect(variacaoTotal([-10, -20])).toBe(-28);
  });
  it('juros compostos crescem mais que simples', () => {
    expect(composto(1000, 10, 2)).toBe(1210);
    expect(simples(1000, 10, 2)).toBe(1200);
    expect(mesesParaDobrar(10)).toBe(8);
  });
  it('escreve o sinal', () => expect([sinal(5), sinal(-5), sinal(0)]).toEqual(['+5%', '−5%', '0%']));
  it('os desafios têm solução com as taxas disponíveis', () => {
    const taxas = Array.from({ length: 21 }, (_, i) => TAXA.min + i * TAXA.passo);
    const pares = taxas.flatMap((a) => taxas.map((b) => [a, b]));
    expect(pares.some((p) => etapas(200, p)[2] === 162)).toBe(true);
    expect(taxas.some((t) => variacaoTotal([25, t]) === 0)).toBe(true);
    expect(pares.some(([a, b]) => a < 0 && b < 0 && variacaoTotal([a, b]) === -28)).toBe(true);
    expect(taxas.some((t) => t > 0 && variacaoTotal([t, t]) === 44)).toBe(true);
  });
});
