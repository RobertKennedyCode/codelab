import { describe, expect, it } from 'vitest';
import { decompor, digito, egipcio, escrever, porOrdens, romano, trocarDigito } from './calculos';

describe('valor posicional', () => {
  it('lê e troca algarismos', () => {
    expect([0, 1, 2, 3].map((i) => digito(204500, i))).toEqual([2, 0, 4, 5]);
    expect(trocarDigito(204500, 1, 3)).toBe(234500);
    expect(trocarDigito(204500, 5, 12)).toBe(204509);
  });
  it('escreve e decompõe naturais e decimais', () => {
    expect([escrever(204500), escrever(307), escrever(50)]).toEqual(['2.045', '3,07', '0,5']);
    expect(decompor(204500)).toBe('2.000 + 40 + 5');
    expect(decompor(307)).toBe('3 + 0,07');
    expect(porOrdens(100020)).toBe('1 milhar, 2 décimos');
    expect(decompor(0)).toBe('0');
  });
  it('escreve em outros sistemas', () => {
    expect([romano(1994), romano(2026), romano(48), romano(3999)]).toEqual(['MCMXCIV', 'MMXXVI', 'XLVIII', 'MMMCMXCIX']);
    for (let n = 1; n < 2000; n += 37) expect(egipcio(n).reduce((s, x) => s + x.valor * x.vezes, 0)).toBe(n);
  });
});
