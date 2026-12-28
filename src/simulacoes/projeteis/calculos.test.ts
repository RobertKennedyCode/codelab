import { describe, expect, it } from 'vitest';
import { alcance, alturaMaxima, em, tempoDeQueda, tempoDeVoo } from './calculos';

describe('projéteis', () => {
  it('o voo termina no chão, no alcance calculado', () => {
    for (const a of [15, 45, 70]) {
      const p = em(20, a, 9.8, tempoDeVoo(20, a, 9.8));
      expect(p.y).toBeCloseTo(0);
      expect(p.x).toBeCloseTo(alcance(20, a, 9.8));
    }
    expect(alcance(20, 45, 9.8)).toBeCloseTo(40.8, 1);
  });
  it('45° dá o maior alcance e ângulos complementares empatam', () => {
    const a = Array.from({ length: 71 }, (_, i) => alcance(20, 10 + i, 9.8));
    expect(a.indexOf(Math.max(...a)) + 10).toBe(45);
    expect(alcance(25, 30, 9.8)).toBeCloseTo(alcance(25, 60, 9.8));
  });
  it('no ponto mais alto a velocidade vertical é zero', () => {
    const p = em(20, 60, 9.8, tempoDeVoo(20, 60, 9.8) / 2);
    expect(p.vy).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(alturaMaxima(20, 60, 9.8));
  });
  it('a queda de 45 m dura cerca de 3 s', () => expect(tempoDeQueda(45, 9.8)).toBeCloseTo(3.03, 2));
});
