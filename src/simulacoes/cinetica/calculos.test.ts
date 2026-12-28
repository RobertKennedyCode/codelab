import { describe, expect, it } from 'vitest';
import { acima, concentracao, densidade, fator, restante, tempoDoComprimido } from './calculos';

describe('cinética', () => {
  it('10 °C a mais quase dobram a velocidade; o catalisador ajuda muito', () => {
    expect(fator(25, false)).toBeCloseTo(1);
    expect(fator(35, false)).toBeGreaterThan(1.8);
    expect(fator(35, false)).toBeLessThan(2.1);
    expect(fator(25, true)).toBeGreaterThan(100);
  });
  it('a distribuição soma 1 e alarga com a temperatura', () => {
    expect(acima(0, 1)).toBeCloseTo(1, 2);
    expect(acima(0, 1.4)).toBeCloseTo(1, 2);
    expect(acima(4, 1.3)).toBeGreaterThan(acima(4, 1));
    expect(acima(2.5, 1)).toBeGreaterThan(acima(4, 1));
    expect(densidade(0.5, 1)).toBeGreaterThan(densidade(4, 1));
  });
  it('comprimido: quente e em pó acabam antes', () => {
    expect(tempoDoComprimido(60, false)).toBeLessThan(tempoDoComprimido(5, false));
    expect(tempoDoComprimido(25, true)).toBeLessThan(tempoDoComprimido(25, false));
    expect([restante(0, 60), restante(60, 60), restante(90, 60)]).toEqual([1, 0, 0]);
  });
  it('primeira ordem', () => expect(concentracao(1, Math.LN2 / 10, 20)).toBeCloseTo(0.25));
});
