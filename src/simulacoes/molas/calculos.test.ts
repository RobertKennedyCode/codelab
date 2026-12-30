import { describe, expect, it } from 'vitest';
import { alongamento, energiaDaMola, equivalente, oscilar, periodo } from './calculos';
describe('molas', () => {
  it('lei de Hooke e associações', () => {
    expect(alongamento(0.5, 49)).toBeCloseTo(0.1);
    expect(equivalente(100, 'serie')).toBe(50);
    expect(equivalente(100, 'paralelo')).toBe(200);
  });
  it('período: 4 vezes a massa dobra; não depende da amplitude', () => {
    expect(periodo(2, 50) / periodo(0.5, 50)).toBeCloseTo(2);
    for (const a of [0.05, 0.15]) expect(oscilar(periodo(1, 40), a, 1, 40, 0).x).toBeCloseTo(a);
  });
  it('sem atrito a energia se conserva; com atrito ela só cai, e v é a derivada de x', () => {
    const E = (t: number, b: number) => { const { x, v } = oscilar(t, 0.1, 1, 40, b); return energiaDaMola(40, x) + (v * v) / 2; };
    for (let t = 0; t < 5; t += 0.1) { expect(E(t, 0)).toBeCloseTo(E(0, 0)); expect(E(t + 0.1, 0.5)).toBeLessThanOrEqual(E(t, 0.5) + 1e-9); }
    expect((oscilar(1.0001, 0.1, 1, 40, 0.5).x - oscilar(0.9999, 0.1, 1, 40, 0.5).x) / 0.0002).toBeCloseTo(oscilar(1, 0.1, 1, 40, 0.5).v, 4);
  });
});
