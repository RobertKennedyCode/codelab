import { describe, expect, it } from 'vitest';
import { cinetica, corDaLuz, corrente, faixa, foton, frequencia, limiar } from './calculos';
describe('efeito fotoelétrico', () => {
  it('energia do fóton e limiar', () => {
    expect(foton(400)).toBeCloseTo(3.1, 1);
    expect(frequencia(500)).toBeCloseTo(6, 1);
    expect(cinetica(limiar(2.3) + 1, 2.3)).toBe(0);
    expect(cinetica(limiar(2.3) - 1, 2.3)).toBeGreaterThan(0);
  });
  it('abaixo do limiar, luz forte não adianta; acima, a corrente cresce com a luz', () => {
    expect(corrente(100, 700, 2.1, 5)).toBe(0);
    expect(corrente(80, 400, 2.1, 0)).toBe(2 * corrente(40, 400, 2.1, 0));
  });
  it('o potencial de corte é igual à energia cinética máxima e não depende da luz', () => {
    const k = cinetica(300, 2.1);
    for (const luz of [10, 100]) { expect(corrente(luz, 300, 2.1, -k)).toBeCloseTo(0); expect(corrente(luz, 300, 2.1, -k + 0.1)).toBeGreaterThan(0); }
  });
  it('cores', () => { for (let n = 200; n < 900; n += 7) expect(corDaLuz(n)).toMatch(/^(#|rgb\(\d+,\d+,\d+\))/); expect(faixa(530)).toBe('verde'); });
});
