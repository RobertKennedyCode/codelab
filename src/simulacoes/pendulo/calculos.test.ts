import { describe, expect, it } from 'vitest';
import { duplo, em, energiaDuplo, energias, PASSO, periodo, periodoReal, separacao, simples } from './calculos';

/** Período medido na trajetória: tempo entre duas passagens seguidas pelo centro no mesmo sentido. */
function medido(l: number, g: number, graus: number) {
  const s = simples(l, g, graus, 12);
  const cruza: number[] = [];
  for (let i = 1; i < s.length; i++) if (s[i - 1][0] > 0 && s[i][0] <= 0) cruza.push((i - 1 + s[i - 1][0] / (s[i - 1][0] - s[i][0])) * PASSO);
  return cruza[1] - cruza[0];
}

describe('pêndulo simples', () => {
  it('1 m na Terra bate segundos: período de cerca de 2 s', () => expect(periodo(1, 9.8)).toBeCloseTo(2.007, 3));
  it.each([[1, 9.8, 5], [1, 9.8, 60], [2, 1.6, 30], [0.5, 24.8, 80]])('l=%f g=%f %i°: a trajetória confirma o período', (l, g, a) => expect(medido(l, g, a)).toBeCloseTo(periodoReal(l, g, a), 2));
  it('comprimento 4 vezes maior dobra o período', () => expect(periodo(2, 9.8) / periodo(0.5, 9.8)).toBeCloseTo(2));
  it('a amplitude quase não muda o período até 20°', () => {
    expect(periodoReal(1, 9.8, 20) / periodo(1, 9.8)).toBeLessThan(1.01);
    expect(periodoReal(1, 9.8, 80) / periodo(1, 9.8)).toBeGreaterThan(1.1);
  });
  it('a energia mecânica se conserva', () => {
    const s = simples(1.5, 9.8, 70, 30);
    const total = (t: number) => { const e = energias(2, 1.5, 9.8, em(s, t)); return e.cinetica + e.potencial; };
    for (const t of [0, 3.3, 12.7, 29.9]) expect(total(t)).toBeCloseTo(total(0), 1);
  });
});

describe('pêndulo duplo', () => {
  it('conserva a energia por 30 s', () => {
    const s = duplo(1, 9.8, 120, 100, 30);
    const e0 = energiaDuplo(1, 9.8, s[0]);
    for (const x of s) expect(Math.abs(energiaDuplo(1, 9.8, x) - e0)).toBeLessThan(0.05);
  });
  it('é sensível ao começo: 0,1° de diferença some no início e cresce depois', () => {
    const [p, q] = [duplo(1, 9.8, 120, 100, 20), duplo(1, 9.8, 120.1, 100, 20)];
    expect(separacao(1, em(p, 0.5), em(q, 0.5))).toBeLessThan(0.02);
    expect(Math.max(...p.map((x, i) => separacao(1, x, q[i])))).toBeGreaterThan(1);
  });
  it('com ângulos pequenos, não há caos', () => {
    const [p, q] = [duplo(1, 9.8, 10, 10, 20), duplo(1, 9.8, 10.1, 10, 20)];
    expect(Math.max(...p.map((x, i) => separacao(1, x, q[i])))).toBeLessThan(0.05);
  });
});
