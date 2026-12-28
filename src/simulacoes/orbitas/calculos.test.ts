import { describe, expect, it } from 'vitest';
import { circular, escape, naElipse, periodo, R0, RAIO, simular, trajetoria } from './calculos';

describe('órbitas', () => {
  it('velocidades circular e de escape', () => {
    expect(circular(R0)).toBeCloseTo(7.56, 2);
    expect(escape(R0) / circular(R0)).toBeCloseTo(Math.SQRT2);
    expect(escape(RAIO)).toBeCloseTo(11.19, 2);
  });
  it('classifica o lançamento', () => {
    expect([5, 7.6, 9, 10.6, 10.8].map((v) => trajetoria(v).destino)).toEqual(['cai', 'orbita', 'orbita', 'orbita', 'escapa']);
  });
  it('a simulação fecha a órbita e conserva a energia', () => {
    const s = simular(9);
    const f = s.at(-1)!;
    expect(Math.hypot(f.x - R0, f.y)).toBeLessThan(150);
    expect(Math.max(...s.map((p) => Math.hypot(p.x, p.y)))).toBeCloseTo(trajetoria(9).outro, -2);
    const e = (p: (typeof s)[0]) => p.v ** 2 / 2 - 398600 / Math.hypot(p.x, p.y);
    for (const p of s) expect(e(p) / e(s[0])).toBeCloseTo(1, 3);
    expect(Math.hypot(simular(5).at(-1)!.x, simular(5).at(-1)!.y)).toBeLessThan(RAIO);
  });
  it('Kepler: áreas iguais em tempos iguais e T² = a³', () => {
    const area = (f1: number, f2: number) => { let s = 0; for (let i = 0; i < 400; i++) { const [p, q] = [0, 1].map((k) => naElipse(1, 0.6, f1 + ((f2 - f1) * (i + k)) / 400)); s += (p.x * q.y - q.x * p.y) / 2; } return s; };
    expect(area(0, 0.1)).toBeCloseTo(area(0.45, 0.55), 4);
    expect(naElipse(1, 0.6, 0).r).toBeCloseTo(0.4);
    expect(naElipse(1, 0.6, 0.5).r).toBeCloseTo(1.6);
    expect(naElipse(1, 0.6, 0).v / naElipse(1, 0.6, 0.5).v).toBeCloseTo(4);
    expect(periodo(1.524)).toBeCloseTo(1.88, 2);
  });
});
