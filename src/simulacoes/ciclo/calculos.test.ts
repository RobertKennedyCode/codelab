import { describe, expect, it } from 'vitest';
import { altura, cosseno, emPi, exato, exatoCos, periodo, quadrante, seno, tangente, valor } from './calculos';

describe('ciclo trigonométrico', () => {
  it('relação fundamental e quadrantes', () => {
    for (let g = 0; g <= 360; g += 15) expect(seno(g) ** 2 + cosseno(g) ** 2).toBeCloseTo(1);
    expect([30, 120, 210, 300, 90].map(quadrante)).toEqual(['1º quadrante', '2º quadrante', '3º quadrante', '4º quadrante', 'sobre um eixo']);
    expect(tangente(90)).toBeNull();
    expect(tangente(45)).toBeCloseTo(1);
  });
  it('valores exatos batem com os decimais', () => {
    const n = (s: string) => { const t = s.replace('−', ''); const v = t.includes('√') ? Math.sqrt(Number(t[1])) / 2 : t === '1/2' ? 0.5 : Number(t); return s.startsWith('−') ? -v : v; };
    for (let g = 0; g <= 360; g += 15) {
      const [s, c] = [exato(g), exatoCos(g)];
      expect(s === null).toBe(g % 30 !== 0 && g % 45 !== 0);
      if (s) expect(n(s)).toBeCloseTo(seno(g));
      if (c) expect(n(c)).toBeCloseTo(cosseno(g));
    }
  });
  it('escreve em radianos', () => expect([0, 30, 45, 60, 90, 135, 180, 270, 360].map(emPi)).toEqual(['0', 'π/6', 'π/4', 'π/3', 'π/2', '3π/4', 'π', '3π/2', '2π']));
  it('período e roda-gigante', () => {
    const o = { a: 2, b: 3, d: 1 };
    expect(valor(o, 0.7 + periodo(o))).toBeCloseTo(valor(o, 0.7));
    const r = { raio: 20, centro: 22, volta: 60 };
    expect([0, 15, 30, 60].map((t) => Math.round(altura(r, t)))).toEqual([2, 22, 42, 2]);
  });
});
