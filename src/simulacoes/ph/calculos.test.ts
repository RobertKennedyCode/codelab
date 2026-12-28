import { describe, expect, it } from 'vitest';
import { classificar, corDoIndicador, hidrogenio, KW, ph, SUBSTANCIAS, titular } from './calculos';

describe('pH', () => {
  it('ácido, base e água', () => {
    expect(ph(0.1)).toBeCloseTo(1);
    expect(ph(-0.1)).toBeCloseTo(13);
    expect(ph(0)).toBeCloseTo(7);
  });
  it('vale [H⁺][OH⁻] = Kw e a neutralidade de cargas', () => {
    for (const c of [0.1, 1e-6, 1e-9, 0, -1e-8, -0.01]) {
      const h = hidrogenio(c);
      expect((h - KW / h - c) / Math.max(1e-7, Math.abs(c))).toBeCloseTo(0, 6);
    }
  });
  it('diluir 10 vezes sobe 1 no pH, mas nunca passa de 7', () => {
    expect(ph(1e-3) - ph(1e-2)).toBeCloseTo(1, 3);
    expect(ph(1e-8)).toBeCloseTo(6.98, 2);
    expect(ph(1e-12)).toBeLessThan(7);
  });
  it('a titulação passa por 7 com volumes iguais', () => {
    expect(titular(0.1, 50, 0.1, 50)).toBeCloseTo(7);
    expect(titular(0.1, 50, 0.1, 49)).toBeCloseTo(3, 0);
    expect(titular(0.1, 50, 0.1, 51)).toBeCloseTo(11, 0);
    expect(titular(0.1, 50, 0.1, 0)).toBeCloseTo(1);
  });
  it('classifica e colore tudo', () => {
    expect(['limao', 'agua', 'mar'].map((i) => classificar(SUBSTANCIAS.find((s) => s.id === i)!.ph))).toEqual(['ácida', 'neutra', 'básica']);
    for (let v = 0; v <= 14; v += 0.1) expect(corDoIndicador(v)).toMatch(/^rgb\(\d+ \d+ \d+\)$/);
  });
});
