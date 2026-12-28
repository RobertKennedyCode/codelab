import { describe, expect, it } from 'vitest';
import { anguloEntre, dipolos, girar, ligacao, MOLECULAS } from './calculos';

describe('moléculas', () => {
  it('tipos de ligação', () => {
    expect([['Na', 'Cl'], ['H', 'Cl'], ['O', 'O'], ['C', 'H'], ['H', 'F'], ['Mg', 'O'], ['Na', 'K']].map(([a, b]) => ligacao(a, b))).toEqual(['iônica', 'covalente polar', 'covalente apolar', 'covalente apolar', 'covalente polar', 'iônica', 'metálica']);
  });
  it('os ângulos do desenho são os declarados', () => {
    for (const m of MOLECULAS) if (m.angulo) for (const a of m.pontas) for (const b of m.pontas) if (a !== b) expect(anguloEntre(a.v, b.v)).toBeCloseTo(m.angulo, 0);
  });
  it('polaridade pela soma dos dipolos', () => {
    expect(MOLECULAS.filter((m) => dipolos(m).polar).map((m) => m.id)).toEqual(['h2o', 'so2', 'nh3', 'ch3cl']);
  });
  it('girar conserva o comprimento', () => expect(Math.hypot(...girar([1, 2, 3], 0.7, -0.4))).toBeCloseTo(Math.sqrt(14)));
});
