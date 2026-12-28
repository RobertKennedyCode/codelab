import { describe, expect, it } from 'vitest';
import { angulosDe, METAS, oitoAngulos, palitos, PARES, situacao } from './calculos';

describe('paralelas cortadas por uma transversal', () => {
  it('relaciona os pares de ângulos', () => {
    const a = oitoAngulos(70);
    const v = (i: number) => a[i - 1];
    for (const par of ['correspondentes', 'alternos', 'opostos'] as const) expect(v(PARES[par][0])).toBe(v(PARES[par][1]));
    expect(v(PARES.colaterais[0]) + v(PARES.colaterais[1])).toBe(180);
  });
  it('sem paralelismo os correspondentes deixam de ser iguais', () => {
    const a = oitoAngulos(70, 10);
    expect(a[1]).not.toBe(a[5]);
  });
});

describe('triângulos', () => {
  it('aplica a condição de existência', () => {
    expect([situacao(3, 4, 5), situacao(3, 4, 7), situacao(3, 4, 8), situacao(9, 2, 3)]).toEqual(['triangulo', 'deitado', 'nao-fecha', 'nao-fecha']);
  });
  it('fecha os palitos no mesmo ponto', () => {
    for (const [a, b, c] of [[5, 3, 4], [6, 6, 6], [8, 5, 4]]) {
      const [x, y] = palitos(a, b, c).map((g) => (g * Math.PI) / 180);
      expect(b * Math.cos(x)).toBeCloseTo(a + c * Math.cos(y), 9);
      expect(b * Math.sin(x)).toBeCloseTo(c * Math.sin(y), 9);
    }
  });
  it('a soma dos ângulos é 180', () => {
    for (const x of [200, 330, 500, 777]) expect(angulosDe([{ x: 200, y: 380 }, { x: 800, y: 360 }, { x, y: 100 }]).reduce((s, v) => s + v, 0)).toBe(180);
  });
  it('os desafios têm solução na grade de 20', () => {
    expect(METAS.angulo5(50)).toBe(true);
    expect(METAS.equilatero(6, 6, 6)).toBe(true);
    expect(METAS.deitado(9, 4, 5)).toBe(true);
    expect(METAS.retangulo([{ x: 300, y: 380 }, { x: 600, y: 380 }, { x: 300, y: 140 }])).toBe(true);
    expect(METAS.obtuso([{ x: 300, y: 380 }, { x: 500, y: 380 }, { x: 700, y: 240 }])).toBe(true);
  });
});
