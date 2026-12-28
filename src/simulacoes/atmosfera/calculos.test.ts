import { describe, expect, it } from 'vitest';
import { AR_SECO, co2NoAno, CO2_HOJE, ozonio, retencao, temperatura, uvb, type Acao } from './calculos';

describe('atmosfera', () => {
  it('a composição do ar seco soma cerca de 100%', () => {
    expect(AR_SECO.reduce((t, g) => t + g.pct, 0)).toBeCloseTo(100, 1);
  });
  it('o efeito estufa natural aquece e o excesso de gases aquece mais', () => {
    expect(temperatura(280, false)).toBe(-18);
    expect(temperatura(280)).toBeGreaterThan(13);
    expect(temperatura(560) - temperatura(280)).toBeCloseTo(3);
    expect(retencao(560)).toBeGreaterThan(retencao(280));
    expect(retencao(560, false)).toBe(0);
  });
  it('as ações reduzem o CO₂ e só juntas o estabilizam', () => {
    const todas = new Set<Acao>(['energia', 'florestas', 'transporte', 'consumo']);
    expect(co2NoAno(2025, todas)).toBe(CO2_HOJE);
    expect(co2NoAno(2100, new Set())).toBeGreaterThan(600);
    for (const a of todas) expect(co2NoAno(2100, new Set([...todas].filter((x) => x !== a)))).toBeGreaterThan(co2NoAno(2100, todas));
    expect(co2NoAno(2100, todas)).toBeLessThanOrEqual(CO2_HOJE);
  });
  it('o Protocolo de Montreal permite a recuperação do ozônio', () => {
    expect(ozonio(1970, true)).toBe(100);
    expect(ozonio(1995, true)).toBeCloseTo(94);
    expect(ozonio(2040, true)).toBe(100);
    expect(ozonio(2065, false)).toBeCloseTo(33, 0);
    expect(uvb(ozonio(2065, false))).toBeGreaterThan(3);
  });
});
