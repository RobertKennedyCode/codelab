import { describe, expect, it } from 'vitest';
import { AMBIENTE, aproximar, aquecer, equilibrio, MATERIAIS, quedaDaCera, temperaturaNaGarrafa } from './calculos';

describe('calor', () => {
  it('a mesma energia esquenta menos quem tem maior calor específico', () => {
    expect(aquecer('agua', 200, 60)).toBeLessThan(aquecer('areia', 200, 60));
    expect(aquecer('areia', 200, 60)).toBeLessThan(aquecer('ferro', 200, 60));
    expect(aquecer('agua', 400, 60) - AMBIENTE).toBeCloseTo((aquecer('agua', 200, 60) - AMBIENTE) / 2);
    expect(aquecer('agua', 100, 9999)).toBe(100);
  });
  it('o calor vai do quente para o frio até o equilíbrio, conservando energia', () => {
    const c = MATERIAIS.agua.c;
    const tf = equilibrio(100, c, 80, 300, c, 20);
    expect(tf).toBeCloseTo(35);
    expect(100 * c * (80 - tf)).toBeCloseTo(300 * c * (tf - 20));
    expect(aproximar(80, tf, 0)).toBe(80);
    expect(aproximar(80, tf, 100)).toBeCloseTo(tf);
  });
  it('bons condutores derretem a cera antes', () => {
    expect(quedaDaCera('cobre', 1)).toBeLessThan(quedaDaCera('aluminio', 1));
    expect(quedaDaCera('aluminio', 1)).toBeLessThan(quedaDaCera('vidro', 1));
    expect(quedaDaCera('vidro', 1)).toBeLessThan(quedaDaCera('madeira', 1));
  });
  it('garrafa térmica: cada proteção ajuda e nenhuma zera a perda', () => {
    const nada = { vacuo: false, espelhada: false, tampa: false };
    const tudo = { vacuo: true, espelhada: true, tampa: true };
    for (const k of ['vacuo', 'espelhada', 'tampa'] as const) expect(temperaturaNaGarrafa({ ...nada, [k]: true }, 6)).toBeGreaterThan(temperaturaNaGarrafa(nada, 6));
    expect(temperaturaNaGarrafa(tudo, 6)).toBeGreaterThan(65);
    expect(temperaturaNaGarrafa(tudo, 6)).toBeLessThan(90);
  });
});
