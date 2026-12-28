import { describe, expect, it } from 'vitest';
import { diluir, preparar, solubilidade, soluto } from './calculos';

describe('soluções', () => {
  it('concentração comum e em mol/L', () => {
    const p = preparar(soluto('sal'), 58.44, 1000);
    expect(p.molar).toBeCloseTo(1);
    expect(p.comum).toBeCloseTo(58.44);
    expect(p.fundo).toBe(0);
  });
  it('o excesso fica no fundo e a concentração para de subir', () => {
    const [a, b] = [80, 100].map((g) => preparar(soluto('sal'), g, 200));
    expect(a.maximo).toBe(72);
    expect([a.fundo, b.fundo]).toEqual([8, 28]);
    expect(a.comum).toBe(b.comum);
  });
  it('a diluição conserva o soluto', () => {
    expect(diluir(2, 50, 200)).toBe(0.5);
    expect(diluir(1.5, 40, 300) * 300).toBeCloseTo(60);
  });
  it('curvas de solubilidade', () => {
    expect(solubilidade('kno3', 20)).toBeCloseTo(31.6);
    expect(solubilidade('kno3', 25)).toBeCloseTo(38.7);
    expect(solubilidade('kno3', 80)).toBeCloseTo(169);
    expect(solubilidade('nacl', 80) - solubilidade('nacl', 0)).toBeLessThan(3);
  });
});
