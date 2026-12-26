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
