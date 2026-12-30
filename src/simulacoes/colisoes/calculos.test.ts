import { describe, expect, it } from 'vitest';
import { choque, cinetica, depois, explosao, largura } from './calculos';
describe('colisões', () => {
  it.each([[1, 3, 2, -1, 1], [4, 2, 1, 0, 0.5], [2, 3, 2, 1, 0]])('m %f v %f × m %f v %f, e = %f: a quantidade de movimento se conserva', (a, v, b, w, e) => {
    const [p, q] = depois(a, v, b, w, e);
    expect(a * p + b * q).toBeCloseTo(a * v + b * w);
    expect(q - p).toBeCloseTo(e * (v - w));
  });
  it('elástica com massas iguais troca as velocidades', () => { const [p, q] = depois(2, 3, 2, -1, 1); expect([p, q]).toEqual([-1, 3]); });
  it('só a elástica conserva a energia cinética', () => {
    const k = (e: number) => { const [p, q] = depois(1, 4, 3, -1, e); return cinetica(1, p) + cinetica(3, q); };
    const antes = cinetica(1, 4) + cinetica(3, -1);
    expect(k(1)).toBeCloseTo(antes);
    expect(k(0.5)).toBeLessThan(antes);
    expect(k(0)).toBeLessThan(k(0.5));
  });
  it('na explosão, a soma das quantidades de movimento continua zero', () => {
    const [p, q] = explosao(1, 4, 20);
    expect(p + 4 * q).toBeCloseTo(0);
    expect(cinetica(1, p) + cinetica(4, q)).toBeCloseTo(20);
  });
  it('hora do choque', () => {
    expect(choque(0, 5, 1, 2, 1, 0)).toBeCloseTo((5 - largura(1)) / 2);
    expect(choque(0, 5, 1, 1, 1, 2)).toBeNull();
  });
});
