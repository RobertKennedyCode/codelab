import { describe, expect, it } from 'vitest';
import { angulos, classesDoQuadrilatero, convexo, descrever, paralelos, pe, regular, regularDe, valido } from './calculos';

const p = (...n: number[]) => Array.from({ length: n.length / 2 }, (_, i) => ({ x: n[2 * i], y: n[2 * i + 1] }));

describe('polígonos', () => {
  it('soma os ângulos internos (n − 2) × 180°, nos dois sentidos e em não convexos', () => {
    const seta = p(0, 0, 4, 2, 0, 4, 1, 2);
    for (const v of [seta, [...seta].reverse(), regularDe(7, 0, 0, 5), p(0, 0, 3, 0, 0, 4)])
      expect(angulos(v).reduce((s, a) => s + a, 0)).toBeCloseTo((v.length - 2) * 180);
    expect(convexo(seta)).toBe(false);
  });
  it('classifica triângulos', () => {
    expect(descrever(p(0, 0, 3, 0, 0, 4))).toBe('Triângulo escaleno e retângulo');
    expect(descrever(p(0, 0, 4, 0, 2, -5))).toBe('Triângulo isósceles e acutângulo');
    expect(descrever(p(0, 0, 6, 0, -2, -1))).toContain('obtusângulo');
    expect(descrever(regularDe(3, 0, 0, 3))).toBe('Triângulo equilátero e acutângulo');
  });
  it('reconhece a inclusão das classes de quadriláteros', () => {
    expect(classesDoQuadrilatero(p(0, 0, 2, 0, 2, 2, 0, 2))).toEqual(['quadrado', 'retângulo', 'losango', 'paralelogramo', 'quadrilátero']);
    expect(classesDoQuadrilatero(p(0, 0, 4, 0, 4, 2, 0, 2))[0]).toBe('retângulo');
    expect(classesDoQuadrilatero(p(0, 0, 2, -3, 4, 0, 2, 3))[0]).toBe('losango');
    expect(classesDoQuadrilatero(p(0, 0, 4, 0, 5, 2, 1, 2))[0]).toBe('paralelogramo');
    expect(classesDoQuadrilatero(p(0, 0, 6, 0, 4, 2, 1, 2))[0]).toBe('trapézio');
    expect(paralelos(p(0, 0, 6, 0, 4, 2, 1, 2))).toEqual([[0, 2]]);
  });
  it('distingue regular de não regular', () => {
    for (let n = 3; n <= 8; n++) expect(regular(regularDe(n, 1, 2, 4))).toBe(true);
    expect(regular(p(0, 0, 2, -3, 4, 0, 2, 3))).toBe(false);
  });
  it('recusa lados cruzados e vértices alinhados', () => {
    expect(valido(p(0, 0, 2, 2, 2, 0, 0, 2))).toBe(false);
    expect(valido(p(0, 0, 1, 0, 2, 0))).toBe(false);
    expect(valido(p(0, 0, 4, 0, 4, 4, 2, 0))).toBe(false);
    expect(valido(p(0, 0, 4, 0, 0, 3))).toBe(true);
  });
  it('acha o pé da perpendicular', () => {
    expect(pe({ x: 3, y: 5 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toEqual({ x: 3, y: 0 });
  });
});
