import { describe, expect, it } from 'vitest';
import { densidade, distanciaNoMapa, dividir, espalhar, kmReais, nivel, tempoParaEncher, velocidadeMedia } from './calculos';

describe('razões e proporções', () => {
  it('velocidade e densidade', () => {
    expect([velocidadeMedia(150, 2), velocidadeMedia(210, 3)]).toEqual([75, 70]);
    expect([densidade(3600, 36), densidade(2000, 10)]).toEqual([100, 200]);
  });
  it('torneiras e tempo são inversamente proporcionais', () => {
    for (let n = 1; n <= 6; n++) expect(n * tempoParaEncher(n)).toBe(12);
    expect(nivel(3, 2)).toBe(0.5);
    expect(nivel(6, 10)).toBe(1);
  });
  it('escala', () => {
    expect(distanciaNoMapa({ x: 0, y: 0 }, { x: 120, y: 160 })).toBe(5);
    expect(kmReais(3, 1_000_000)).toBe(30);
  });
  it('divisão proporcional', () => expect(dividir(600, [2, 3])).toEqual([240, 360]));
  it('os pontos ficam dentro do quadrado', () => expect(espalhar(60).every(([x, y]) => x >= 0 && x < 1 && y >= 0 && y < 1)).toBe(true));
});
