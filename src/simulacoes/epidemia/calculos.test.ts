import { describe, expect, it } from 'vitest';
import { contar, DIAS, protecao, simular, sir, TOTAL } from './calculos';
const base = { contagio: 0.6, doente: 10, vacina: 0, casa: 0, semente: 1 };
const pegaram = (r: Partial<typeof base>) => [1, 2, 3, 4, 5].reduce((s, semente) => s + simular({ ...base, ...r, semente }).filter((p) => p.pegou < Infinity).length, 0) / 5;
describe('epidemia', () => {
  it('ninguém some, e vacinado não adoece', () => {
    const g = simular({ ...base, vacina: 0.4 });
    for (const t of [0, 20, 60, DIAS]) expect(Object.values(contar(g, t)).reduce((a, b) => a + b)).toBe(TOTAL);
    expect(g.some((p) => p.vacinada && p.pegou < Infinity)).toBe(false);
  });
  it('sem cuidado se espalha; vacina, isolamento e menos contágio reduzem', () => {
    const livre = pegaram({});
    expect(livre).toBeGreaterThan(TOTAL * 0.6);
    expect(pegaram({ vacina: 0.7 })).toBeLessThan(livre * 0.3);
    expect(pegaram({ casa: 0.9 })).toBeLessThan(livre * 0.7);
    expect(pegaram({ contagio: 0.05 })).toBeLessThan(livre * 0.7);
  });
  it('SIR: soma 1, proteção coletiva e pico', () => {
    for (const { s, i, r } of sir(3, 10, 0.2)) expect(s + i + r).toBeCloseTo(1);
    expect(protecao(4)).toBe(0.75);
    const pico = (v: number) => Math.max(...sir(4, 10, v).map((d) => d.i));
    expect(pico(0.76)).toBeCloseTo(0.001, 5);
    expect(pico(0.3)).toBeLessThan(pico(0));
  });
});
