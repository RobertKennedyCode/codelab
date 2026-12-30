import { describe, expect, it } from 'vitest';
import { arvore, cantor, caos, dimensao, koch, quantos, razao, sierpinski, tapete } from './calculos';
describe('fractais', () => {
  it('Koch: 4 vezes mais lados e perímetro × 4/3', () => {
    const comp = (n: number) => { const p = [...koch(n, { x: 0, y: 0 }, { x: 9, y: 0 }), { x: 9, y: 0 }]; return p.slice(1).reduce((s, q, i) => s + Math.hypot(q.x - p[i].x, q.y - p[i].y), 0); };
    for (const n of [0, 1, 3]) { expect(koch(n, { x: 0, y: 0 }, { x: 1, y: 0 })).toHaveLength(4 ** n); expect(comp(n)).toBeCloseTo(9 * razao('koch') ** n); }
    expect(quantos('koch', 2)).toBe(48);
  });
  it('a área e o comprimento que sobram seguem a razão', () => {
    for (const n of [0, 1, 4]) {
      expect(sierpinski(n, 0, 0, 1).reduce((s, [, , l]) => s + l * l, 0)).toBeCloseTo(0.75 ** n);
      expect(tapete(Math.min(n, 3), 0, 0, 1).reduce((s, [, , l]) => s + l * l, 0)).toBeCloseTo((8 / 9) ** Math.min(n, 3));
      expect(cantor(n, 0, 1).reduce((s, [, l]) => s + l, 0)).toBeCloseTo((2 / 3) ** n);
      expect(sierpinski(n, 0, 0, 1)).toHaveLength(quantos('sierpinski', n));
    }
  });
  it('dimensões conhecidas', () => { expect(dimensao('koch')).toBeCloseTo(1.2619, 4); expect(dimensao('sierpinski')).toBeCloseTo(1.585, 3); expect(dimensao('cantor')).toBeCloseTo(0.6309, 4); });
  it('árvore: 2^(n+1) − 1 galhos', () => expect(arvore(5, 30, 0.7, { x: 0, y: 0 }, 1)).toHaveLength(63));
  it('o jogo do caos não entra no buraco do meio', () => {
    const v = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }];
    for (const p of caos(v, 0.5, 3000, 2)) expect(p.x < 0.4999 && p.y < 0.4999 && p.x + p.y > 0.5001).toBe(false);
  });
});
