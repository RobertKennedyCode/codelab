import { describe, expect, it } from 'vitest';
import { alturaPelaSombra, candidato, CASOS, medidas, semelhantes, sombraDe, vertices, type Caso } from './calculos';

const referencia = vertices(7, 8);
describe('semelhança', () => {
  it('a referência tem os lados 5, 8 e 7', () => expect(medidas(referencia).lados.map((v) => Math.round(v * 1e6) / 1e6)).toEqual([5, 8, 7]));
  it('os casos que garantem mantêm a forma, os outros não', () => {
    for (const caso of Object.keys(CASOS) as Caso[]) {
      const todos = [0, 0.25, 0.5, 0.75, 1].every((l) => semelhantes(referencia, candidato(caso, l)));
      expect(todos, caso).toBe(CASOS[caso].garante);
    }
  });
  it('no caso ambíguo, os dois triângulos cumprem os dados', () => {
    for (const l of [0, 1]) {
      const m = medidas(candidato('lla', l));
      expect(m.lados[0]).toBeCloseTo(4, 9);
      expect(m.lados[2]).toBeCloseTo(5.6, 9);
      expect(m.angulos[0]).toBeCloseTo(medidas(referencia).angulos[0], 9);
    }
  });
  it('sombras', () => {
    expect(alturaPelaSombra(1.6, 2, 10)).toBe(8);
    for (const sol of [25, 45, 70]) expect(alturaPelaSombra(1.6, sombraDe(1.6, sol), sombraDe(6, sol))).toBeCloseTo(6, 9);
  });
});
