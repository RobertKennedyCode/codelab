import { describe, expect, it } from 'vitest';
import { associar, chuveiro, corrente, equivalente } from './calculos';

describe('resistores', () => {
  it('resistência equivalente', () => {
    expect(equivalente('serie', [10, 20, 30])).toBe(60);
    expect(equivalente('paralelo', [30, 30, 30])).toBeCloseTo(10);
    expect(equivalente('mista', [10, 20, 20])).toBe(20);
  });
  it('as leis de Kirchhoff e a potência fecham', () => {
    const rs = [10, 20, 30];
    for (const t of ['serie', 'paralelo', 'mista'] as const) {
      const c = associar(t, rs, 12);
      const [a, b, d] = c.ramos;
      expect(c.ramos.reduce((s, x) => s + x.p, 0)).toBeCloseTo(c.potencia);
      if (t === 'serie') { expect(a.u + b.u + d.u).toBeCloseTo(12); expect(a.i).toBeCloseTo(d.i); }
      if (t === 'paralelo') expect(a.i + b.i + d.i).toBeCloseTo(c.total);
      if (t === 'mista') { expect(a.u + b.u).toBeCloseTo(12); expect(b.i + d.i).toBeCloseTo(a.i); }
    }
  });
  it('só o resistor é ôhmico', () => {
    expect(corrente('resistor', 12) / corrente('resistor', 6)).toBeCloseTo(2);
    expect(corrente('lampada', 12) / corrente('lampada', 6)).toBeLessThan(1.6);
  });
  it('chuveiro: menos resistência, mais potência', () => {
    expect(chuveiro(220, 11)).toEqual({ p: 4400, i: 20 });
    expect(chuveiro(220, 8).p).toBeGreaterThan(chuveiro(220, 11).p);
  });
});
