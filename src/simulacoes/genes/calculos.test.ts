import { describe, expect, it } from 'vitest';
import { genotipos, historia, selecao } from './calculos';

const dp = (l: number[]) => { const m = l.reduce((a, b) => a + b) / l.length; return Math.sqrt(l.reduce((s, x) => s + (x - m) ** 2, 0) / l.length); };
const finais = (n: number, s: number, g = 20) => Array.from({ length: 200 }, (_, i) => historia(0.5, n, s, g, i * 7919 + 1).at(-1)!);
describe('genética de populações', () => {
  it('Hardy-Weinberg soma 1 e conserva a frequência', () => {
    const g = genotipos(0.7);
    expect(g.AA + g.Aa + g.aa).toBeCloseTo(1);
    expect(g.AA + g.Aa / 2).toBeCloseTo(0.7);
    expect(g.Aa).toBeCloseTo(0.42);
  });
  it('a seleção contra aa aumenta A; sem seleção, nada muda', () => {
    expect(selecao(0.5, 0)).toBe(0.5);
    expect(selecao(0.5, 1)).toBeCloseTo(2 / 3);
  });
  it('a deriva é maior na população pequena e não tem direção', () => {
    const [peq, gr] = [finais(10, 0), finais(500, 0)];
    expect(dp(peq)).toBeGreaterThan(3 * dp(gr));
    // Teoria: variância = pq[1 − (1 − 1/2N)^t].
    expect(dp(peq)).toBeCloseTo(Math.sqrt(0.25 * (1 - (1 - 1 / 20) ** 20)), 1);
    expect(gr.reduce((a, b) => a + b) / 200).toBeCloseTo(0.5, 1);
  });
  it('alelo perdido não volta', () => {
    const h = historia(0.5, 5, 0, 200, 3);
    const i = h.findIndex((p) => p === 0 || p === 1);
    expect(i).toBeGreaterThan(0);
    expect(new Set(h.slice(i)).size).toBe(1);
  });
});
