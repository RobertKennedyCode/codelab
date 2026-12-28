import { describe, expect, it } from 'vitest';
import { MAXIMO, contar, decompor, digito, digitos, egipcio, escrever, partesRomanas, porOrdens, romano, trocarDigito } from './calculos';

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

describe('trocas no quadro', () => {
  const tipos = (c: number, o: number, s: 1 | -1) => contar(c, o, s).map((e) => e.tipo);
  it('299 + 1: duas trocas até 300', () => {
    const l = contar(29900, 3, 1);
    expect(l.map((e) => e.tipo)).toEqual(['cai', 'junta', 'junta']);
    expect(l[0].depois).toEqual([0, 2, 9, 10, 0, 0]);
    expect(l.at(-1)!.depois).toEqual(digitos(30000));
  });
  it('300 − 1: a centena se abre, depois a dezena', () => {
    expect(tipos(30000, 3, -1)).toEqual(['abre', 'abre', 'sai']);
    expect(contar(30000, 3, -1)[0].depois).toEqual([0, 2, 10, 0, 0, 0]);
  });
  it('sempre termina no resultado certo, e respeita os limites', () => {
    for (const c of [0, 99, 100, 32400, 99999, 204500, 999900]) for (let o = 0; o < 6; o++) for (const s of [1, -1] as const) {
      const v = c + s * [100000, 10000, 1000, 100, 10, 1][o];
      const l = contar(c, o, s);
      if (v < 0 || v > MAXIMO) expect(l).toEqual([]);
      else expect(l.at(-1)!.depois).toEqual(digitos(v));
    }
  });
  it('pedaços romanos', () => {
    expect(partesRomanas(44)).toEqual([{ valor: 40, letras: 'XL' }, { valor: 4, letras: 'IV' }]);
    for (const n of [1, 999, 1994, 3888]) expect(partesRomanas(n).map((x) => x.letras).join('')).toBe(romano(n));
  });
});
