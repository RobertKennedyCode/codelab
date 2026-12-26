import { describe, expect, it } from 'vitest';
import { casas, comparar, decimal, encaixar, fracao, janela, leitura, limitar, primeiraCasaDiferente, saltos, valorNoX, xNaReta } from './calculos';

describe('reta numérica', () => {
  it('escreve decimais com vírgula', () => {
    expect([decimal(0), decimal(250), decimal(305), decimal(1000), decimal(250, 2)]).toEqual(['0', '2,5', '3,05', '10', '2,50']);
  });
  it('simplifica a fração', () => {
    expect(fracao(250)).toEqual([5, 2]);
    expect(fracao(75)).toEqual([3, 4]);
    expect(fracao(300)).toEqual([3, 1]);
    expect(fracao(7)).toEqual([7, 100]);
  });
  it('lê por extenso', () => {
    expect(leitura(347)).toBe('três inteiros e quarenta e sete centésimos');
    expect(leitura(110)).toBe('um inteiro e um décimo');
    expect(leitura(5)).toBe('cinco centésimos');
    expect(leitura(1000)).toBe('dez');
  });
  it('limita, encaixa e separa as casas', () => {
    expect([limitar(-3), limitar(1200), encaixar(347, 10), encaixar(347, 1, 300, 340)]).toEqual([0, 1000, 350, 340]);
    expect(casas(347)).toEqual({ unidades: 3, decimos: 4, centesimos: 7 });
  });
  it('escolhe o trecho ampliado, sem passar do fim', () => {
    expect([janela(347, 100), janela(347, 10), janela(1000, 100), janela(1000, 10)]).toEqual([300, 340, 900, 990]);
  });
  it('converte posição e valor', () => {
    expect(xNaReta(500, 0, 1000, 100, 900)).toBe(500);
    expect(valorNoX(500, 0, 1000, 100, 900)).toBe(500);
  });
  it('os saltos somam o número', () => {
    for (const c of [0, 7, 90, 347, 1000]) expect(saltos(c).reduce((s, p) => s + p.tamanho, 0)).toBe(c);
    expect(saltos(347)).toHaveLength(14);
    expect(saltos(347).at(-1)?.ate).toBe(347);
  });
  it('compara casa a casa', () => {
    expect([comparar(250, 245), comparar(30, 300), comparar(50, 50)]).toEqual(['>', '<', '=']);
    expect(primeiraCasaDiferente(250, 245)).toBe('decimos');
    expect(primeiraCasaDiferente(250, 250)).toBeNull();
  });
});
