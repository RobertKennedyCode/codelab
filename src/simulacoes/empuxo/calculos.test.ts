import { describe, expect, it } from 'vitest';
import { aparente, calado, empuxo, LIQUIDOS, peso, SOLIDOS, submersa } from './calculos';
describe('empuxo', () => {
  it('boiando, o empuxo é igual ao peso', () => {
    for (const s of SOLIDOS) for (const l of LIQUIDOS) if (s.d < l.d) expect(empuxo(2 * submersa(s.d, l.d), l.d)).toBeCloseTo(peso(2, s.d));
  });
  it('cerca de nove décimos do gelo ficam embaixo no mar', () => expect(submersa(0.92, 1.03)).toBeCloseTo(0.893, 3));
  it('ferro afunda na água e boia no mercúrio; ouro afunda nos dois', () => { expect(submersa(7.9, 1)).toBe(1); expect(submersa(7.9, 13.6)).toBeLessThan(1); expect(submersa(19.3, 13.6)).toBe(1); });
  it('o peso aparente é a diferença entre peso e empuxo', () => { expect(aparente(1, 2.7, 1)).toBeCloseTo(16.66); expect(aparente(1, 0.6, 1)).toBe(0); });
  it('o barco afunda quando a massa total passa da água que cabe no volume dele', () => { expect(calado(1, 2, 4, 1)).toBeCloseTo(0.75); expect(calado(1, 4, 4, 1)).toBeGreaterThan(1); });
});
