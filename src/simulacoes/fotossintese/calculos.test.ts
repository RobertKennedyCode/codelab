import { describe, expect, it } from 'vitest';
import { efeitoTemperatura, fotossintese, limitante, luzDoDia, respiracao, saldo, saldoDoDia } from './calculos';

describe('fotossíntese', () => {
  it('sem luz ou sem CO₂ não há fotossíntese; o máximo é 100', () => {
    expect(fotossintese({ luz: 0, co2: 0.04, t: 25 })).toBe(0);
    expect(fotossintese({ luz: 50, co2: 0, t: 25 })).toBe(0);
    expect(fotossintese({ luz: 100, co2: 0.12, t: 30 })).toBeCloseTo(100);
  });
  it('a temperatura tem um ponto ótimo', () => {
    expect(efeitoTemperatura(30)).toBeCloseTo(1);
    for (const t of [5, 20, 29, 31, 40, 44]) expect(efeitoTemperatura(t)).toBeLessThan(1);
    expect(efeitoTemperatura(46)).toBe(0);
  });
  it('a luz satura', () => {
    const f = (luz: number) => fotossintese({ luz, co2: 0.04, t: 25 });
    expect(f(20) - f(10)).toBeGreaterThan(3 * (f(100) - f(90)));
  });
  it('à noite só há respiração; ao meio-dia o saldo é positivo', () => {
    expect(luzDoDia(2, 100)).toBe(0);
    expect(saldo(2, 100, 25)).toBeCloseTo(-respiracao(25));
    expect(saldo(12, 100, 25)).toBeGreaterThan(0);
  });
  it('no sol a planta cresce; em sombra forte perde matéria', () => {
    expect(saldoDoDia(100, 25)).toBeGreaterThan(0);
    expect(saldoDoDia(5, 25)).toBeLessThan(0);
  });
  it('fator limitante', () => {
    expect(limitante({ luz: 5, co2: 0.1, t: 30 })).toBe('luz');
    expect(limitante({ luz: 95, co2: 0.02, t: 30 })).toBe('co2');
    expect(limitante({ luz: 95, co2: 0.11, t: 8 })).toBe('t');
  });
});
