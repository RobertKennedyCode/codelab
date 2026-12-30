import { describe, expect, it } from 'vitest';
import { curva, descer, em, energias } from './calculos';
const U = [{ x: 0, y: 6 }, { x: 3, y: 2 }, { x: 6, y: 0.5 }, { x: 9, y: 2 }, { x: 12, y: 6 }];
const total = (e: ReturnType<typeof em>) => { const q = energias(60, 9.8, e); return q.cinetica + q.potencial + q.termica; };
describe('pista de energia', () => {
  it('a curva passa pelos pontos e a inclinação confere', () => {
    const f = curva(U);
    for (const p of U) expect(f(p.x).y).toBeCloseTo(p.y, 6);
    for (const x of [1.3, 4.7, 7.7, 10.1]) expect(f(x).inclinacao).toBeCloseTo((f(x + 1e-4).y - f(x - 1e-4).y) / 2e-4, 4);
  });
  it.each([0, 0.05, 0.2])('com atrito %f, a energia total não muda', (mu) => {
    const l = descer(curva(U), 0.5, 12, 9.8, mu, 20);
    for (const t of [0, 1, 5, 19]) expect(total(em(l, t)) / total(l[0])).toBeCloseTo(1, 2);
  });
  it('sem atrito, volta à altura de onde saiu, seja qual for a gravidade', () => {
    for (const g of [1.6, 9.8]) { const l = descer(curva(U), 1, 12, g, 0, 30); expect(Math.max(...l.slice(100).map((e) => e.y))).toBeCloseTo(l[0].y, 1); }
  });
  it('no fundo, v = √(2g·Δh)', () => {
    const f = curva(U); const l = descer(f, 1, 12, 9.8, 0, 10);
    const fundo = l.reduce((a, b) => (b.y < a.y ? b : a));
    expect(Math.abs(fundo.v)).toBeCloseTo(Math.sqrt(2 * 9.8 * (l[0].y - fundo.y)), 1);
  });
  it('com atrito, para no fundo e a energia vira calor', () => {
    const l = descer(curva(U), 1, 12, 9.8, 0.2, 60).at(-1)!;
    expect(l.v).toBe(0);
    expect(l.calor).toBeGreaterThan(9.8 * 3);
  });
  it('não passa de um morro mais alto que a saída', () => {
    const f = curva([{ x: 0, y: 4 }, { x: 3, y: 1 }, { x: 6, y: 5 }, { x: 9, y: 1 }, { x: 12, y: 3 }]);
    expect(Math.max(...descer(f, 0.2, 12, 9.8, 0, 30).map((e) => e.x))).toBeLessThan(6);
  });
});
