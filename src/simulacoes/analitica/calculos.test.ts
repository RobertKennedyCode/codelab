import { describe, expect, it } from 'vitest';
import { angulo, distancia, encontros, geral, inclinacao, intercepto, posicao, retaPor } from './calculos';

const p = (x: number, y: number) => ({ x, y });
describe('geometria analítica', () => {
  it('reta por dois pontos', () => {
    const r = retaPor(p(0, 1), p(2, 5));
    expect(r).toEqual({ a: 2, b: -1, c: 1 });
    expect([inclinacao(r), intercepto(r)]).toEqual([2, 1]);
    expect(retaPor(p(2, 5), p(0, 1))).toEqual(r);
    expect(retaPor(p(3, -1), p(3, 4))).toEqual({ a: 1, b: 0, c: -3 });
    expect(retaPor(p(-1, 2), p(4, 2))).toEqual({ a: 0, b: 1, c: -2 });
  });
  it('ângulos', () => {
    expect(angulo(retaPor(p(0, 0), p(1, 1)))).toBeCloseTo(45);
    expect(angulo(retaPor(p(0, 0), p(1, -1)))).toBeCloseTo(135);
    expect(angulo(retaPor(p(0, 0), p(0, 1)))).toBe(90);
    expect(angulo(retaPor(p(0, 0), p(1, 0)))).toBe(0);
  });
  it('posição e pontos de encontro', () => {
    const o = p(0, 0);
    const casos = [retaPor(p(-4, 0), p(4, 0)), retaPor(p(-1, 5), p(3, 5)), retaPor(p(0, 6), p(1, 6)), retaPor(p(-1, 7), p(3, 4))];
    expect(casos.map((r) => posicao(r, o, 5))).toEqual(['secante', 'tangente', 'exterior', 'tangente']);
    expect(encontros(casos[3], o, 5)[0]).toEqual({ x: 3, y: 4 });
    for (const q of encontros(retaPor(p(-2, 1), p(3, 4)), p(1, 1), 3)) {
      expect(Math.hypot(q.x - 1, q.y - 1)).toBeCloseTo(3);
      expect(distancia(retaPor(p(-2, 1), p(3, 4)), q)).toBeCloseTo(0);
    }
  });
  it('equação geral', () => {
    expect(geral(p(2, -3), 4)).toEqual({ D: -4, E: 6, F: -3 });
    expect(geral(p(0, 0), 3)).toEqual({ D: 0, E: 0, F: -9 });
  });
});
