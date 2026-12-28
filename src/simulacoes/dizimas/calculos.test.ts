import { describe, expect, it } from 'vitest';
import { aplicar, digitosDe, escrever, expandir, geratriz } from './calculos';

describe('dízimas e porcentagens', () => {
  it('separa anteperíodo e período', () => {
    expect(expandir(1, 6)).toMatchObject({ inteiro: 0, ante: '1', periodo: '6' });
    expect(expandir(3, 11)).toMatchObject({ ante: '', periodo: '27' });
    expect(expandir(3, 8)).toMatchObject({ ante: '375', periodo: '' });
    expect(expandir(1, 7).periodo).toBe('142857');
    expect(escrever(expandir(5, 3))).toBe('1,6666…');
    expect(digitosDe(expandir(1, 6), 5)).toBe('16666');
  });
  it('a fração geratriz devolve a fração original', () => {
    for (let d = 2; d <= 13; d++)
      for (let n = 1; n < 2 * d; n++) {
        const x = expandir(n, d);
        if (!x.periodo) continue;
        const [a, b] = geratriz(x).fracao;
        expect(a * d, `${n}/${d}`).toBe(n * b);
      }
  });
  it('0,999… é 1', () => {
    expect(geratriz({ inteiro: 0, ante: '', periodo: '9' }).fracao).toEqual([1, 1]);
  });
  it('aplica a taxa em centavos', () => {
    expect(aplicar(25000, -12)).toBe(22000);
    expect(aplicar(8000, 2.5)).toBe(8200);
  });
});
