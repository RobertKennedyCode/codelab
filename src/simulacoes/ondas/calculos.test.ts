import { describe, expect, it } from 'vitest';
import { C, comprimento, comPrefixo, E_MAX, E_MIN, elongacao, faixaDe, FAIXAS, USOS } from './calculos';

describe('ondas e radiações', () => {
  it('v = λ·f', () => {
    expect(comprimento(2, 0.5)).toBe(4);
    expect(comprimento(C, 100e6)).toBeCloseTo(3, 1);
  });
  it('a onda se repete a cada λ e a cada período', () => {
    const y = elongacao(1, 2, 3, 0.4, 0.1);
    expect(elongacao(1, 2, 3, 0.4 + 1.5, 0.1)).toBeCloseTo(y);
    expect(elongacao(1, 2, 3, 0.4, 0.6)).toBeCloseTo(y);
  });
  it('as faixas cobrem o espectro sem buracos', () => {
    expect(FAIXAS[0].de).toBe(E_MIN);
    expect(FAIXAS.at(-1)!.ate).toBe(E_MAX);
    FAIXAS.slice(1).forEach((f, i) => expect(f.de).toBeCloseTo(FAIXAS[i].ate));
  });
  it('classifica por frequência', () => {
    expect(faixaDe(Math.log10(100e6)).id).toBe('radio');
    expect(faixaDe(Math.log10(2.45e9)).id).toBe('micro');
    expect(faixaDe(Math.log10(5.5e14)).id).toBe('visivel');
    expect(faixaDe(18).id).toBe('x');
  });
  it('escreve com prefixo', () => {
    expect(comPrefixo(100e6, 'Hz')).toBe('100 MHz');
    expect(comPrefixo(5e-7, 'm')).toBe('500 nm');
  });
  it('ultrassom não é eletromagnético; só raios X e radioterapia são ionizantes', () => {
    expect(USOS.filter((u) => !u.eletromagnetica).map((u) => u.id)).toEqual(['ultrassom']);
    expect(USOS.filter((u) => u.ionizante).map((u) => u.id)).toEqual(['raiox', 'radioterapia']);
  });
});
