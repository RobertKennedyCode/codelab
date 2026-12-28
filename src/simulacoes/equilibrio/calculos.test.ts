import { describe, expect, it } from 'vitest';
import { equilibrio, evoluir, K, PARTIDA, perturbar, Q, sentido, velocidades } from './calculos';

describe('equilíbrio químico', () => {
  it('K cresce com a temperatura, pois a reação direta é endotérmica', () => {
    expect(K(25)).toBeCloseTo(0.0046);
    expect(K(60)).toBeGreaterThan(10 * K(25) * 0.9);
    expect(K(0)).toBeLessThan(K(25));
    // Usado no desafio: no controle de 5 em 5 graus, K só passa de 0,1 em 75 °C.
    expect([K(70) > 0.1, K(75) > 0.1]).toEqual([false, true]);
  });
  it('partindo só de reagente ou só de produto, chega ao mesmo equilíbrio', () => {
    const k = K(25);
    const [x, y] = [evoluir({ a: 0.05, b: 0 }, k, 30).at(-1)!, evoluir({ a: 0, b: 0.1 }, k, 30).at(-1)!];
    expect(x.b).toBeCloseTo(y.b, 4);
    expect(x.b).toBeCloseTo(equilibrio({ a: 0.05, b: 0 }, k).b, 4);
    expect(Q(x)).toBeCloseTo(k, 4);
    const v = velocidades(x, k);
    expect(v.direta).toBeCloseTo(v.inversa, 4);
  });
  it('os átomos se conservam', () => { for (const m of evoluir({ a: 0.03, b: 0.04 }, K(60), 10)) expect(m.a + m.b / 2).toBeCloseTo(0.05); });
  it('Le Chatelier', () => {
    expect((['aquecer', 'esfriar', 'comprimir', 'expandir', 'por', 'tirar'] as const).map(sentido)).toEqual(['direita', 'esquerda', 'esquerda', 'direita', 'esquerda', 'direita']);
  });
  it('ao comprimir, a cor escurece de repente e depois clareia só em parte', () => {
    const p = perturbar('comprimir');
    const fim = equilibrio(p.mistura, K(p.t));
    expect(fim.b).toBeLessThan(p.mistura.b);
    expect(fim.b).toBeGreaterThan(PARTIDA.b);
  });
});
