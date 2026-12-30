import { describe, expect, it } from 'vitest';
import { campo, coulomb, linha, linhas } from './calculos';
const A = { x0: 0, x1: 7.2, y0: 0, y1: 5 };
describe('campo elétrico', () => {
  it('cai com o quadrado da distância; o potencial, com a distância', () => {
    const c = [{ x: 0, y: 0, q: 1 }];
    expect(campo(c, 1, 0).e / campo(c, 2, 0).e).toBeCloseTo(4);
    expect(campo(c, 1, 0).v / campo(c, 2, 0).v).toBeCloseTo(2);
    expect(campo(c, 1, 0).e).toBeCloseTo(8.99);
  });
  it('é zero no meio de duas cargas iguais, e o potencial não', () => {
    const m = campo([{ x: -1, y: 0, q: 2 }, { x: 1, y: 0, q: 2 }], 0, 0);
    expect(m.e).toBeCloseTo(0);
    expect(m.v).toBeGreaterThan(0);
  });
  it('no dipolo, o potencial é zero no meio, e o campo não', () => {
    const m = campo([{ x: -1, y: 0, q: 1 }, { x: 1, y: 0, q: -1 }], 0, 0);
    expect(m.v).toBeCloseTo(0);
    expect(m.ex).toBeGreaterThan(0);
  });
  it('a linha sai da positiva e chega à negativa', () => {
    const cargas = [{ x: 2, y: 2.5, q: 1 }, { x: 5, y: 2.5, q: -1 }];
    const f = linha(cargas, 2.14, 2.5, 1, A).at(-1)!;
    expect(Math.hypot(f.x - 5, f.y - 2.5)).toBeLessThan(0.2);
    expect(linhas(cargas, A)).toHaveLength(8);
  });
  it('lei de Coulomb', () => { expect(coulomb(1, 1, 1)).toBeCloseTo(0.00899); expect(coulomb(2, 3, 0.5) / coulomb(1, 1, 1)).toBeCloseTo(24); });
});
