import { describe, expect, it } from 'vitest';
import { celulasFinais, combinacoes, CROMATIDES, MEIOSE, MITOSE } from './calculos';

const nome = (c: { par: number; origem: string }) => `${c.par}${c.origem}`;
describe('divisão celular', () => {
  it('parte de 4 cromossomos duplicados', () => expect(CROMATIDES).toHaveLength(8));
  it('a mitose gera duas células iguais, com os 4 cromossomos', () => {
    const g = celulasFinais(MITOSE, false).map((l) => l.map(nome).sort().join());
    expect(g).toEqual(['0m,0p,1m,1p', '0m,0p,1m,1p']);
  });
  it('a meiose gera quatro células com um cromossomo de cada par', () => {
    for (const t of [false, true]) {
      const g = celulasFinais(MEIOSE, t);
      expect(g).toHaveLength(4);
      for (const l of g) expect(l.map((c) => c.par).sort()).toEqual([0, 1]);
    }
  });
  it('a orientação dos pares muda as combinações', () => {
    const tipos = (t: boolean) => [...new Set(celulasFinais(MEIOSE, t).map((l) => l.map(nome).sort().join()))].sort();
    expect(tipos(false)).toEqual(['0m,1m', '0p,1p']);
    expect(tipos(true)).toEqual(['0m,1p', '0p,1m']);
    expect([combinacoes(2), combinacoes(23)]).toEqual([4, 8_388_608]);
  });
  it('as irmãs só se separam na anáfase da mitose e na anáfase II', () => {
    const juntas = (f: (typeof MITOSE)[0]) => { const [a, b] = CROMATIDES.slice(0, 2).map((c) => f.lugar(c, false)); return Math.hypot(a.x - b.x, a.y - b.y) < 20; };
    expect(MITOSE.map(juntas)).toEqual([true, true, true, false, false]);
    expect(MEIOSE.map(juntas)).toEqual([true, true, true, true, true, true, false, false]);
  });
});
