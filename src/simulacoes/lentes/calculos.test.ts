import { describe, expect, it } from 'vitest';
import { imagem, vergencia } from './calculos';

describe('lentes e espelhos', () => {
  it('objeto em 2f: imagem real, invertida e do mesmo tamanho', () => {
    for (const t of ['convergente', 'concavo'] as const) { const i = imagem(t, 10, 20); expect(i.d).toBeCloseTo(20); expect(i.aumento).toBeCloseTo(-1); expect([i.real, i.direita]).toEqual([true, false]); }
  });
  it('lupa: imagem virtual, direita e maior', () => {
    const i = imagem('convergente', 10, 5);
    expect([i.d, i.aumento]).toEqual([-10, 2]);
    expect([i.real, i.direita]).toEqual([false, true]);
  });
  it('no foco não se forma imagem', () => expect(imagem('convergente', 10, 10).d).toBe(Infinity));
  it('divergente e convexo: sempre virtual, direita e menor', () => {
    for (const t of ['divergente', 'convexo'] as const) for (let p = 1; p < 60; p++) { const i = imagem(t, 10, p); expect(i.real).toBe(false); expect(i.aumento).toBeGreaterThan(0); expect(i.aumento).toBeLessThan(1); }
  });
  it('espelho plano e vergência', () => {
    expect(imagem('plano', 10, 12).d).toBeCloseTo(-12);
    expect(imagem('plano', 10, 12).aumento).toBeCloseTo(1);
    expect(vergencia(50)).toBe(2);
  });
});
