import { describe, expect, it } from 'vitest';
import { celula, compor, contar, decimal, fracao, limitar, parte, preco, preencher, reais } from './calculos';

describe('porcentagem', () => {
  it('liga porcentagem, fração e decimal', () => {
    expect([fracao(25), fracao(35), fracao(100), fracao(0)]).toEqual([[1, 4], [7, 20], [1, 1], [0, 1]]);
    expect([decimal(35), decimal(50), decimal(7), decimal(100)]).toEqual(['0,35', '0,5', '0,07', '1']);
  });
  it('calcula a parte de um total', () => {
    expect(parte(35, 200)).toBe(70);
    expect(parte(5, 60)).toBe(3);
  });
  it('compõe qualquer porcentagem', () => {
    expect(compor(37)).toEqual([10, 10, 10, 5, 1, 1]);
    for (let p = 0; p <= 100; p++) expect(compor(p).reduce((a, b) => a + b, 0)).toBe(p);
  });
  it('aplica desconto e aumento em centavos', () => {
    expect(preco(8000, 25, 'desconto')).toEqual({ variacao: 2000, final: 6000 });
    expect(preco(12990, 10, 'aumento')).toEqual({ variacao: 1299, final: 14289 });
    expect(reais(6000).replace(/\s/g, ' ')).toBe('R$ 60,00');
  });
  it('trata a malha', () => {
    expect(contar(preencher(42))).toBe(42);
    expect([celula(0, 0), celula(9, 9), limitar(130), limitar(-2)]).toEqual([0, 99, 100, 0]);
  });
});
