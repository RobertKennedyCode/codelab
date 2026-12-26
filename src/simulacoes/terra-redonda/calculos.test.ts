import { describe, expect, it } from 'vitest';
import { achatamentoDaSombra, anguloEntre, circunferencia, escondido, horizonte } from './calculos';

describe('Terra redonda', () => {
  it('o horizonte de uma pessoa na praia fica a uns 5 km e cresce com a altura', () => {
    expect(horizonte(2)).toBeCloseTo(5.05, 1);
    expect(horizonte(100)).toBeCloseTo(35.7, 0);
  });
  it('nada se esconde antes do horizonte; depois, cada vez mais', () => {
    expect(escondido(4, 2)).toBe(0);
    expect(escondido(15, 2)).toBeCloseTo(7.8, 0);
    expect(escondido(25, 2)).toBeGreaterThan(escondido(15, 2));
    expect(escondido(15, 40)).toBeLessThan(escondido(15, 2));
  });
  it('o cálculo de Eratóstenes dá cerca de 40 mil km', () => {
    expect(circunferencia(800, 7.2)).toBeCloseTo(40000);
    expect(anguloEntre(800)).toBeCloseTo(7.2, 0);
  });
  it('só a esfera faz sombra redonda em qualquer posição', () => {
    for (const a of [0, 45, 80]) expect(achatamentoDaSombra('esfera', a)).toBe(1);
    expect(achatamentoDaSombra('disco', 0)).toBe(1);
    expect(achatamentoDaSombra('disco', 80)).toBeLessThan(0.2);
  });
});
