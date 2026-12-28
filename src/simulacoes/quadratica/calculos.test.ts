import { describe, expect, it } from 'vitest';
import { area, deCanonica, delta, raizes, vertice, y } from './calculos';

describe('função quadrática', () => {
  it('raízes e delta', () => {
    expect(raizes({ a: 1, b: -5, c: 6 })).toEqual([2, 3]);
    expect(raizes({ a: 1, b: -4, c: 4 })).toEqual([2]);
    expect(raizes({ a: 1, b: 0, c: 1 })).toEqual([]);
    expect(raizes({ a: -1, b: 1, c: 6 })).toEqual([-2, 3]);
    expect(delta({ a: 1, b: -5, c: 6 })).toBe(1);
  });
  it('o vértice é o extremo e fica no meio das raízes', () => {
    const q = { a: -2, b: 4, c: 6 };
    const v = vertice(q);
    const [m, n] = raizes(q);
    expect(v.x).toBeCloseTo((m + n) / 2);
    expect(y(q, v.x)).toBeCloseTo(v.y);
    expect(y(q, v.x + 0.1)).toBeLessThan(v.y);
  });
  it('forma canônica', () => {
    const q = deCanonica(0.5, 3, -2);
    expect(vertice(q)).toEqual({ x: 3, y: -2 });
    for (const x of [-1, 0, 4]) expect(y(q, x)).toBeCloseTo(0.5 * (x - 3) ** 2 - 2);
  });
  it('o quadrado é o retângulo de maior área', () => {
    const l = Array.from({ length: 21 }, (_, i) => area(40, i));
    expect(l.indexOf(Math.max(...l))).toBe(10);
    expect(area(40, 10)).toBe(100);
  });
});
