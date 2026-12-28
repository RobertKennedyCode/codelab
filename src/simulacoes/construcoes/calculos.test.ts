import { describe, expect, it } from 'vitest';
import { anguloCentral, cruzamentos, dist, distSemirreta, equidistante, polar, vertices } from './calculos';

describe('construções', () => {
  const a = { x: 100, y: 200 };
  const b = { x: 340, y: 260 };
  it('os cruzamentos ficam à mesma distância de A e de B', () => {
    for (const p of cruzamentos(a, b, 200)) expect(dist(p, a)).toBeCloseTo(dist(p, b));
    expect(cruzamentos(a, b, 100)).toEqual([]);
  });
  it('a bissetriz equidista dos lados', () => {
    const o = { x: 0, y: 0 };
    const p = polar(o, 100, 35);
    expect(distSemirreta(p, o, 0)).toBeCloseTo(distSemirreta(p, o, 70));
  });
  it('no hexágono o lado é igual ao raio', () => {
    const v = vertices({ x: 0, y: 0 }, 120, 6);
    expect(anguloCentral(6)).toBe(60);
    expect(dist(v[0], v[1])).toBeCloseTo(120);
  });
  it('acha o ponto equidistante de três casas', () => {
    const c = { x: 260, y: 440 };
    const p = equidistante(a, b, c);
    expect(dist(p, a)).toBeCloseTo(dist(p, c));
    expect(dist(p, a)).toBeCloseTo(dist(p, b));
  });
});

describe('desafios alcançáveis pelo teclado (passos de 10 unidades)', () => {
  const grade = (x0: number, y0: number) => {
    const g = [];
    for (let x = x0 - 600; x <= x0 + 600; x += 10) for (let y = y0 - 600; y <= y0 + 600; y += 10) if (x >= 150 && x <= 850 && y >= 20 && y <= 580) g.push({ x, y });
    return g;
  };
  it('o poço', () => {
    const casas = [{ x: 260, y: 180 }, { x: 680, y: 220 }, { x: 420, y: 500 }];
    expect(grade(200, 500).some((p) => { const d = casas.map((c) => dist(p, c)); return Math.max(...d) - Math.min(...d) <= 12; })).toBe(true);
  });
  it('o ponto da mediatriz a 5 cm de A', () => {
    const a = { x: 340, y: 340 };
    const b = { x: 620, y: 300 };
    expect(grade(700, 140).some((p) => Math.abs(dist(p, a) - dist(p, b)) <= 10 && Math.abs(dist(p, a) - 200) <= 12)).toBe(true);
  });
  it('o ponto da bissetriz', () => {
    const o = { x: 230, y: 470 };
    expect(grade(560, 400).some((p) => dist(p, o) >= 160 && Math.abs(distSemirreta(p, o, 0) - distSemirreta(p, o, 70)) <= 10)).toBe(true);
  });
});
