import { describe, expect, it } from 'vitest';
import { equacao, equilibrada, escreverPrato, nosDois, operar, resolvida, type Balanca } from './calculos';
import { EQUACOES } from './equacoes';

const b: Balanca = { esq: { caixas: 3, pesos: 2 }, dir: { caixas: 0, pesos: 14 }, x: 4 };

describe('balança da igualdade', () => {
  it('mantém o equilíbrio operando nos dois lados', () => {
    let atual = b;
    for (const op of ['tirar-peso', 'tirar-peso', 'dividir3'] as const) {
      atual = nosDois(atual, op)!;
      expect(equilibrada(atual)).toBe(true);
    }
    expect(resolvida(atual)).toBe(true);
    expect(atual.dir.pesos).toBe(4);
    expect(equilibrada(nosDois(b, 'dobrar')!)).toBe(true);
  });
  it('desequilibra quando muda um lado só', () => {
    expect(equilibrada({ ...b, esq: operar(b.esq, 'tirar-peso')! })).toBe(false);
  });
  it('recusa operações impossíveis', () => {
    expect(nosDois(b, 'tirar-caixa')).toBeNull();
    expect(nosDois(b, 'dividir2')).toBeNull();
  });
  it('escreve a equação', () => {
    expect(equacao(b)).toBe('3x + 2 = 14');
    expect([escreverPrato({ caixas: 1, pesos: 0 }), escreverPrato({ caixas: 0, pesos: 0 })]).toEqual(['x', '0']);
  });
  it('todas as equações prontas começam equilibradas', () => {
    for (const q of EQUACOES) expect(equilibrada(q)).toBe(true);
  });
});
