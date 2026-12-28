import { describe, expect, it } from 'vitest';
import { aplicar, fator, reais, sinal, total } from './calculos';

describe('acréscimos e descontos', () => {
  it('usa o fator multiplicativo', () => {
    expect([fator(20), fator(-15), fator(0), fator(100)]).toEqual([1.2, 0.85, 1, 2]);
    expect(aplicar(8000, -25)).toBe(6000);
    expect(aplicar(12000, 15)).toBe(13800);
    expect(reais(13800).replace(/\s/g, ' ')).toBe('R$ 138,00');
    expect([sinal(10), sinal(-5), sinal(0)]).toEqual(['+10%', '−5%', '0%']);
  });
  it('compõe mudanças seguidas', () => {
    expect([total(20, -20), total(10, 10), total(-50, -50), total(25, -20)]).toEqual([-4, 21, -75, 0]);
  });
  it('torna os desafios possíveis', () => {
    expect(aplicar(20000, -35)).toBe(13000);
    expect(aplicar(8000, 45)).toBe(11600);
    expect(total(50, -30)).toBe(5);
  });
});
