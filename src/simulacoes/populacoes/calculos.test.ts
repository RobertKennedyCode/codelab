import { describe, expect, it } from 'vitest';
import { EQUILIBRIO, exponencial, logistico, serie, TAXAS, type Par } from './calculos';

describe('populações', () => {
  it('o logístico começa como o exponencial e para na capacidade de suporte', () => {
    expect(logistico(10, 0.5, 200, 0)).toBeCloseTo(10);
    expect(logistico(2, 0.5, 1e6, 3) / exponencial(2, 0.5, 3)).toBeCloseTo(1, 3);
    expect(logistico(10, 0.5, 200, 60)).toBeCloseTo(200);
    expect(logistico(300, 0.5, 200, 60)).toBeCloseTo(200);
  });
  it('no equilíbrio nada muda', () => {
    const f = serie([EQUILIBRIO.presas, EQUILIBRIO.predadores], 40).at(-1)!;
    expect(f[0]).toBeCloseTo(50, 6);
    expect(f[1]).toBeCloseTo(20, 6);
  });
  it('o ciclo se repete: a quantidade conservada do modelo não muda', () => {
    const v = ([x, y]: Par) => TAXAS.d * x - TAXAS.c * Math.log(x) + TAXAS.b * y - TAXAS.a * Math.log(y);
    const s = serie([80, 10], 60);
    for (const p of s) expect(v(p)).toBeCloseTo(v(s[0]), 5);
  });
  it('sem predadores as presas crescem sem freio; sem presas os predadores somem', () => {
    expect(serie([10, 0], 5).at(-1)![0]).toBeCloseTo(exponencial(10, TAXAS.a, 5), 2);
    expect(serie([0, 20], 20).at(-1)![1]).toBeLessThan(0.01);
  });
  it('retirar predadores aumenta a média de presas', () => {
    const media = (r: number) => { const s = serie([50, 20], 60, r); return s.reduce((t, p) => t + p[0], 0) / s.length; };
    expect(media(0.3)).toBeGreaterThan(media(0) + 10);
  });
});
