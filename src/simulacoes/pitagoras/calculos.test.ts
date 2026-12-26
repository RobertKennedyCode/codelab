import { describe, expect, it } from 'vitest';
import { area, escreverHipotenusa, hipotenusa, limitarCateto, triangulos } from './calculos';

describe('Pitágoras', () => {
  it('calcula a hipotenusa', () => {
    expect(hipotenusa(3, 4)).toBe(5);
    expect(escreverHipotenusa(3, 4)).toBe('= 5');
    expect(escreverHipotenusa(1, 1)).toBe('≈ 1,41');
  });
  it('limita os catetos', () => expect([limitarCateto(0), limitarCateto(20)]).toEqual([1, 8]));
  it('o quadrado do meio tem área c² no começo', () => {
    const [p, q, r, s] = triangulos(3, 4, 0);
    expect(area([p[1], q[2], r[2], s[2]])).toBe(25);
  });
  it('os triângulos mantêm a área e terminam dentro do quadrado', () => {
    for (const t of [0, 0.5, 1])
      for (const tri of triangulos(3, 5, t)) {
        expect(area(tri)).toBeCloseTo(7.5);
        for (const v of tri) expect(v.x >= 0 && v.x <= 8 && v.y >= 0 && v.y <= 8).toBe(true);
      }
  });
  it('no fim sobram os quadrados a² e b²: os triângulos formam dois retângulos', () => {
    const [p, q, r, s] = triangulos(3, 5, 1);
    const xs = (tris: typeof p) => [Math.min(...tris.map((v) => v.x)), Math.max(...tris.map((v) => v.x))];
    const ys = (tris: typeof p) => [Math.min(...tris.map((v) => v.y)), Math.max(...tris.map((v) => v.y))];
    expect([xs([...q, ...s]), ys([...q, ...s])]).toEqual([[3, 8], [0, 3]]);
    expect([xs([...p, ...r]), ys([...p, ...r])]).toEqual([[0, 3], [3, 8]]);
  });
});
