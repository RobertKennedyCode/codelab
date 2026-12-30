import { describe, expect, it } from 'vitest';
import { estadoHemacia, estadoVegetal, hemacia, meio, RUPTURA, tubo, vegetal } from './calculos';
describe('osmose', () => {
  it('no soro fisiológico nada muda', () => { expect(hemacia(0.9)).toBeCloseTo(1); expect(vegetal(0.9)).toBeCloseTo(1); expect(meio(0.9)).toBe('isotônico'); });
  it('água pura estoura a hemácia, mas não a célula vegetal', () => {
    expect(hemacia(0)).toBeGreaterThan(RUPTURA);
    expect(estadoHemacia(0)).toContain('estoura');
    expect(estadoHemacia(0.6)).toBe('incha');
    expect(vegetal(0)).toBeCloseTo(1.1);
    expect(estadoVegetal(0)).toContain('túrgida');
  });
  it('quanto mais sal fora, menor a célula', () => { for (let c = 0.1; c < 3; c += 0.1) { expect(hemacia(c + 0.1)).toBeLessThanOrEqual(hemacia(c)); expect(vegetal(c + 0.1)).toBeLessThanOrEqual(vegetal(c)); } });
  it('no tubo a água conserva o volume, o sal não atravessa e as concentrações se igualam', () => {
    const f = tubo(1, 3, 60);
    expect(f.v1 + f.v2).toBeCloseTo(2);
    expect(f.c1).toBeCloseTo(f.c2);
    expect(f.v2).toBeGreaterThan(1);
    const m = tubo(1, 3, 1);
    expect(m.c1 * m.v1).toBeCloseTo(1);
  });
});
