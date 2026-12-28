import { describe, expect, it } from 'vitest';
import { angulo, aplicar, coincide, FIGURA, girarEm, lado, quadrilatero } from './calculos';

describe('transformações e congruência', () => {
  it('quatro giros e duas reflexões devolvem a figura', () => {
    expect(coincide(aplicar(FIGURA, ['girar', 'girar', 'girar', 'girar']), FIGURA)).toBe(true);
    expect(coincide(aplicar(FIGURA, ['refletirX', 'refletirX']), FIGURA)).toBe(true);
  });
  it('duas reflexões em eixos perpendiculares equivalem a um giro de 180°', () => {
    expect(aplicar(FIGURA, ['refletirX', 'refletirY'])).toEqual(aplicar(FIGURA, ['girar', 'girar']));
  });
  it('a ordem importa', () => {
    expect(coincide(aplicar(FIGURA, ['direita', 'refletirY']), aplicar(FIGURA, ['refletirY', 'direita']))).toBe(false);
  });
  it('o giro de 180° em torno do meio da diagonal leva ABC em CDA', () => {
    const [a, b, c, d] = quadrilatero(2, 4);
    const m: [number, number] = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    const destino = girarEm(b, m, 180);
    expect(destino[0]).toBeCloseTo(d[0]);
    expect(destino[1]).toBeCloseTo(d[1]);
    expect(lado(a, b)).toBeCloseTo(lado(c, d));
    expect(angulo(a, b, c)).toBeCloseTo(angulo(c, d, a));
  });
});
