import { describe, expect, it } from 'vitest';
import { alternativas, anularPares, calcular, comSinal, conta, explicar, limitar } from './calculos';

describe('operações com inteiros', () => {
  it('soma e subtrai', () => {
    expect(calcular(-3, '+', 5)).toBe(2);
    expect(calcular(-2, '-', -7)).toBe(5);
    expect(calcular(4, '-', 9)).toBe(-5);
  });
  it('escreve com sinal', () => {
    expect(comSinal(-4)).toBe('−4');
    expect(conta(-3, '-', 2)).toBe('(−3) − (+2)');
  });
  it('limita o intervalo', () => expect(limitar(-20)).toBe(-8));
  it('explica a subtração pelo oposto', () => expect(explicar(1, '-', -3)).toContain('somar o oposto, (+3)'));
  it('oferece três alternativas diferentes com a certa', () => {
    for (let a = -8; a <= 8; a++)
      for (let b = -8; b <= 8; b++)
        for (const op of ['+', '-'] as const) {
          const lista = alternativas(a, op, b);
          expect(new Set(lista).size).toBe(3);
          expect(lista).toContain(calcular(a, op, b));
        }
  });
  it('anula pares de zero', () => expect(anularPares(3, 5)).toEqual({ pares: 3, positivas: 0, negativas: 2, valor: -2 }));
});
