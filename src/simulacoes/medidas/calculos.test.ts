import { describe, expect, it } from 'vitest';
import { coposPara, cubinhos, emCapacidade, emMassa, inclinacao, PESOS, somar } from './calculos';

describe('medidas', () => {
  it('converte e escreve em português', () => {
    expect([emMassa(750), emMassa(1250), emCapacidade(200), emCapacidade(1500)]).toEqual(['750 g', '1,25 kg', '200 mL', '1,5 L']);
  });
  it('a balança só fica em equilíbrio com massas iguais', () => {
    expect(inclinacao(350, somar([200, 100, 50]))).toBe(0);
    expect(inclinacao(350, 300)).toBeLessThan(0);
    expect(inclinacao(350, 400)).toBeGreaterThan(0);
    expect(PESOS.every((p) => p % 50 === 0)).toBe(true);
  });
  it('conta cubinhos e copos', () => {
    expect(cubinhos(10, 10, 10)).toBe(1000);
    expect(coposPara(1000, 200)).toBe(5);
    expect(coposPara(1100, 200)).toBe(6);
  });
});
