import { describe, expect, it } from 'vitest';
import { contar, frequencia, grupos, historico, MAXIMO, sacola, serie } from './calculos';

const amplitude = (v: number[]) => Math.max(...v) - Math.min(...v);

describe('frequência relativa', () => {
  it('conta sucessos e repete a mesma série com a mesma semente', () => {
    const s = serie(0.5, 100, 9);
    expect(serie(0.5, 100, 9)).toEqual(s);
    expect(historico(s, 100).at(-1)).toBe(contar(s) / 100);
    expect(frequencia(s, 0)).toBe(0);
  });
  it('chega perto da probabilidade com muitas tentativas', () => {
    expect(frequencia(serie(0.62, 20000, 3))).toBeCloseTo(0.62, 2);
  });
  it('os grupos se espalham menos quando repetem mais', () => {
    expect(amplitude(grupos(0.5, 1000, 1))).toBeLessThan(amplitude(grupos(0.5, 10, 1)));
  });
  it('a sacola misteriosa pode ser descoberta com o máximo de retiradas', () => {
    const vistos = new Set<number>();
    for (let semente = 1; semente <= 30; semente++) {
      const v = sacola(semente);
      vistos.add(v);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(9);
      expect(Math.abs(frequencia(serie(v / 10, MAXIMO, semente)) * 10 - v)).toBeLessThan(1);
    }
    expect(vistos.size).toBeGreaterThan(4);
  });
});
