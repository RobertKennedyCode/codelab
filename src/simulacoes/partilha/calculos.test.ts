import { ordemDeEntrega } from './desenho';
import { describe, expect, it } from 'vitest';
import { porDiferenca, porRazao, razao } from './calculos';

describe('partilha', () => {
  it('simplifica razões', () => {
    expect([razao(12, 18), razao(8, 24), razao(0, 10), razao(0, 0)]).toEqual([[2, 3], [1, 3], [0, 1], [0, 0]]);
  });
  it('divide na razão dada', () => {
    expect(porRazao(30, 2, 3)).toEqual([12, 18]);
    for (let a = 1; a <= 6; a++)
      for (let b = 1; b <= 6; b++) {
        const [x, y] = porRazao(4 * (a + b), a, b);
        expect([x + y, x * b]).toEqual([4 * (a + b), y * a]);
      }
  });
  it('resolve pela diferença', () => {
    expect(porDiferenca(20, 4)).toEqual([12, 8]);
    expect(porDiferenca(21, 4)).toBeNull();
    expect(porDiferenca(4, 6)).toBeNull();
  });
});

describe('entrega em rodadas', () => {
  it('cada adesivo sai uma vez, e a rodada respeita a razão', () => {
    const l = ordemDeEntrega(20, 8, [2, 3]);
    expect(l.map((x) => x.vez).sort((p, q) => p - q)).toEqual(Array.from({ length: 20 }, (_, i) => i));
    for (let r = 0; r < 4; r++) { expect(l.slice(0, 8).filter((x) => x.rodada === r)).toHaveLength(2); expect(l.slice(8).filter((x) => x.rodada === r)).toHaveLength(3); }
  });
  it('na diferença, os a mais saem primeiro e depois é um para cada', () => {
    const l = ordemDeEntrega(26, 16, undefined, 6);
    expect(l.filter((x) => x.rodada === 0)).toHaveLength(6);
    for (let r = 1; r <= 10; r++) expect(l.filter((x) => x.rodada === r)).toHaveLength(2);
  });
});
