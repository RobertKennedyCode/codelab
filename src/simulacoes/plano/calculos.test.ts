import { describe, expect, it } from 'vitest';
import { anguloCritico, forcas, tempoAte } from './calculos';

describe('plano inclinado', () => {
  it('sem atrito, a aceleração é g·sen θ e não depende da massa', () => {
    for (const m of [1, 5, 20]) expect(forcas({ m, ang: 30, mu: 0, f: 0 }).aceleracao).toBeCloseTo(-4.9);
  });
  it('fica parado até o ângulo crítico', () => {
    const c = anguloCritico(0.5);
    expect(c).toBeCloseTo(26.57, 2);
    expect(forcas({ m: 3, ang: c - 0.1, mu: 0.5, f: 0 }).parado).toBe(true);
    expect(forcas({ m: 3, ang: c + 0.1, mu: 0.5, f: 0 }).aceleracao).toBeLessThan(0);
  });
  it('parado, as forças se equilibram; em movimento, F = m·a', () => {
    for (const f of [0, 10, 25, 40, 60]) {
      const x = forcas({ m: 4, ang: 25, mu: 0.4, f });
      expect(f - x.px + x.atrito).toBeCloseTo(4 * x.aceleracao);
      expect(Math.abs(x.atrito)).toBeLessThanOrEqual(x.maximo + 1e-9);
      if (!x.parado) expect(Math.sign(x.atrito)).toBe(-Math.sign(x.aceleracao));
    }
  });
  it('tempo de descida', () => expect(tempoAte(4.9, -4.9)).toBeCloseTo(Math.SQRT2));
});
