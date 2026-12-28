import { describe, expect, it } from 'vitest';
import { area, circunferencia, litros, metrosCubicos, nivel } from './calculos';

describe('áreas e capacidade', () => {
  const m = { base: 6, altura: 4, menor: 2 };
  it('calcula as áreas', () => {
    expect([area('retangulo', m), area('paralelogramo', m), area('triangulo', m), area('trapezio', m), area('losango', m)]).toEqual([24, 24, 12, 16, 12]);
    expect(area('circulo', { ...m, base: 3 })).toBeCloseTo(28.27, 2);
    expect(circunferencia(5)).toBeCloseTo(31.42, 2);
  });
  it('1 dm³ é 1 litro e 1000 litros são 1 m³', () => {
    expect(litros(1, 1, 1)).toBe(1);
    expect(metrosCubicos(litros(10, 10, 10))).toBe(1);
    expect(nivel(6, 5, 60)).toBe(2);
  });
});
