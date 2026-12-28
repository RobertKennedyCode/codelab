import { describe, expect, it } from 'vitest';
import { aplicar, escrever, expressao, inclinacao, nosDois, resolver, resolvida, type Equacao } from './calculos';

const e: Equacao = { esq: { caixas: 3, pesos: 2 }, dir: { caixas: 1, pesos: 8 }, x: 3 };

describe('equações', () => {
  it('escreve a equação', () => {
    expect(escrever(e)).toBe('3x + 2 = x + 8');
    expect([expressao(0, 0), expressao(2, -5), expressao(-1, 0)]).toEqual(['0', '2x − 5', '−x']);
  });
  it('resolve mantendo o equilíbrio', () => {
    let atual = e;
    for (const p of ['caixa', 'peso', 'peso', 'dividir2'] as const) {
      atual = nosDois(atual, p)!;
      expect(inclinacao(atual)).toBe(0);
    }
    expect(escrever(atual)).toBe('x = 3');
    expect(resolvida(atual)).toBe(true);
    expect(resolvida(e)).toBe(false);
  });
  it('recusa o que não dá para fazer', () => {
    expect(nosDois(e, 'dividir3')).toBeNull();
    expect(nosDois({ ...e, esq: { caixas: 1, pesos: 0 } }, 'peso')).toBeNull();
  });
  it('desfaz a máquina, inclusive com negativos', () => {
    expect(resolver({ a: 3, b: 5, c: 20 })).toBe(5);
    expect(resolver({ a: 2, b: 7, c: 1 })).toBe(-3);
    expect(aplicar({ a: 2, b: 7, c: 1 }, -3)).toBe(1);
  });
  it('torna os desafios possíveis', () => {
    const passos = (q: Equacao, lista: Parameters<typeof nosDois>[1][]) => lista.reduce((s, p) => nosDois(s, p)!, q);
    expect(resolvida(passos({ esq: { caixas: 2, pesos: 5 }, dir: { caixas: 0, pesos: 13 }, x: 4 }, ['peso', 'peso', 'peso', 'peso', 'peso', 'dividir2']))).toBe(true);
    expect(resolvida(passos({ esq: { caixas: 4, pesos: 3 }, dir: { caixas: 1, pesos: 15 }, x: 4 }, ['caixa', 'peso', 'peso', 'peso', 'dividir3']))).toBe(true);
  });
});
