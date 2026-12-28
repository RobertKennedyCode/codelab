import { describe, expect, it } from 'vitest';
import { comprimento, diametrosEm, distancia, limitarRaio, medir, METAS, naCircunferencia, OBJETOS } from './calculos';

describe('circunferência', () => {
  it('todo ponto está à mesma distância do centro', () => {
    for (let a = 0; a < 360; a += 15) {
      const p = naCircunferencia(10, 20, 7, a);
      expect(distancia(10, 20, p.x, p.y)).toBeCloseTo(7, 9);
    }
  });
  it('a razão entre comprimento e diâmetro é pi', () => {
    for (const { d } of OBJETOS) expect(medir(d).razao).toBeCloseTo(Math.PI, 1);
    expect(comprimento(10)).toBeCloseTo(31.4159, 4);
    expect(diametrosEm(comprimento(2), 2)).toEqual({ inteiros: 3, sobra: expect.closeTo(0.14159, 4) });
  });
  it('cada meta do compasso tem exatamente um raio possível', () => {
    const raios = Array.from({ length: 9 }, (_, i) => 1 + i / 2);
    expect(raios.map(limitarRaio)).toEqual(raios);
    for (const meta of Object.values(METAS)) expect(raios.filter(meta)).toHaveLength(1);
  });
});
