import { describe, expect, it } from 'vitest';
import { ensaio, ENSAIOS, figuras, leitura, reagir, sintese, SINTESES } from './calculos';

describe('massas nas reações', () => {
  it('em frasco fechado a massa se conserva', () => {
    for (const e of ENSAIOS) expect(leitura(e, true, 1)).toBe(e.antes);
  });
  it('aberto, o gás sai ou entra', () => {
    expect(leitura(ensaio('vinagre'), false, 1)).toBeCloseTo(15.4);
    expect(leitura(ensaio('palha'), false, 1)).toBeCloseTo(8);
    expect(leitura(ensaio('precipitado'), false, 1)).toBe(30);
  });
  it('a água se forma na proporção 1:8 e o excesso sobra', () => {
    const r = reagir(sintese('agua'), 3, 16);
    expect([r.usadoA, r.usadoB, r.produto, r.sobraA, r.sobraB]).toEqual([2, 16, 18, 1, 0]);
  });
  it('3 g de carbono e 8 g de oxigênio dão 11 g de gás carbônico; magnésio 3:2', () => {
    expect(reagir(sintese('carbono'), 3, 8).produto).toBeCloseTo(11);
    const m = reagir(sintese('magnesio'), 24, 16);
    expect([m.produto, m.sobraA, m.sobraB]).toEqual([40, 0, 0]);
  });
  it('a massa total se conserva e as figuras são inteiras em todos os ajustes', () => {
    for (const s of SINTESES)
      for (let a = 0; a <= s.a.max; a += s.a.passo)
        for (let b = 0; b <= s.b.max; b += s.b.passo) {
          const r = reagir(s, a, b);
          expect(r.produto + r.sobraA + r.sobraB).toBeCloseTo(a + b);
          expect(a / s.a.molar / 0.125).toBeCloseTo(figuras(a, s.a.molar));
          expect(b / s.b.molar / 0.125).toBeCloseTo(figuras(b, s.b.molar));
        }
  });
});
