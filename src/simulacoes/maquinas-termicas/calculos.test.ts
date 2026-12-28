import { describe, expect, it } from 'vitest';
import { co2Liberado, energiaPerdida, energiaUtil, MAQUINAS, massaNecessaria, quatroTempos } from './calculos';

describe('máquinas térmicas', () => {
  it('a energia se divide em útil e desperdiçada, e nenhuma máquina aproveita tudo', () => {
    for (const id of Object.keys(MAQUINAS) as Array<keyof typeof MAQUINAS>) {
      expect(energiaUtil(id) + energiaPerdida(id)).toBeCloseTo(100);
      expect(MAQUINAS[id].rendimento).toBeLessThan(0.65);
    }
    expect(energiaUtil('watt')).toBeGreaterThan(energiaUtil('newcomen'));
  });
  it('compara combustíveis para a mesma energia', () => {
    expect(massaNecessaria('etanol', 430)).toBeGreaterThan(massaNecessaria('gasolina', 430));
    expect(co2Liberado('gn', 100)).toBeLessThan(co2Liberado('carvao', 100));
    expect(co2Liberado('hidrogenio', 100)).toBe(0);
  });
  it('percorre os quatro tempos', () => {
    expect([0.5, 1.5, 2.5, 3.5].map((t) => quatroTempos(t).fase)).toEqual([0, 1, 2, 3]);
    expect(quatroTempos(0).descida).toBeCloseTo(0);
    expect(quatroTempos(1).descida).toBeCloseTo(1);
    expect(quatroTempos(2).descida).toBeCloseTo(0);
    expect(quatroTempos(4.5).fase).toBe(0);
  });
});
