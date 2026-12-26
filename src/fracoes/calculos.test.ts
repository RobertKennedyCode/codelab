import { describe, expect, it } from 'vitest';
import { comparar, denominadorComum, divisao, limitar, mdc, limitarPartilha, partilhar, simplificar, entregaCerta, PEDIDOS } from './calculos';

const f = (num: number, den: number) => ({ num, den });

describe('frações', () => {
  it('calcula o mdc e simplifica', () => {
    expect(mdc(12, 18)).toBe(6);
    expect(simplificar(f(6, 8))).toEqual(f(3, 4));
    expect(simplificar(f(0, 5))).toEqual(f(0, 1));
  });

  it('compara, inclusive equivalentes', () => {
    expect(comparar(f(1, 2), f(2, 4))).toBe('=');
    expect(comparar(f(1, 3), f(1, 2))).toBe('<');
    expect(comparar(f(7, 4), f(3, 2))).toBe('>');
  });

  it('confere a comparação para todos os valores da simulação', () => {
    for (let d1 = 1; d1 <= 12; d1++)
      for (let d2 = 1; d2 <= 12; d2++)
        for (let n1 = 0; n1 <= 2 * d1; n1++)
          for (let n2 = 0; n2 <= 2 * d2; n2++) {
            const [a, b] = denominadorComum(f(n1, d1), f(n2, d2));
            expect(a.den).toBe(b.den);
            expect(comparar(f(n1, d1), f(n2, d2))).toBe(comparar(a, b));
          }
  });

  it('mostra a fração como divisão', () => {
    expect(divisao(f(3, 4))).toBe('3 ÷ 4 = 0,75');
    expect(divisao(f(1, 3))).toBe('1 ÷ 3 ≈ 0,333');
  });

  it('respeita os limites', () => {
    expect(limitar(f(30, 12))).toEqual(f(24, 12));
    expect(limitar(f(5, 2))).toEqual(f(4, 2));
    expect(limitar(f(-1, 0))).toEqual(f(0, 1));
    expect(limitar(f(1, 13))).toEqual(f(1, 12));
  });
});

describe('partilha de pizzas', () => {
  it('as partes de todos os amigos somam o total de pizzas', () => {
    for (let pizzas = 1; pizzas <= 6; pizzas++)
      for (let amigos = 1; amigos <= 8; amigos++) {
        const { porAmigo, inteiras, resto } = partilhar({ pizzas, amigos });
        expect(porAmigo).toEqual(f(pizzas, amigos));
        expect(inteiras * amigos + resto.num).toBe(pizzas);
      }
  });

  it('respeita os limites', () => {
    expect(limitarPartilha({ pizzas: 0, amigos: 9 })).toEqual({ pizzas: 1, amigos: 8 });
    expect(limitarPartilha({ pizzas: 7, amigos: 0 })).toEqual({ pizzas: 6, amigos: 1 });
  });
});

describe('desafio da pizzaria', () => {
  it('todo pedido tem exatamente uma quantidade certa de fatias', () => {
    for (const pedido of PEDIDOS) {
      const certas = Array.from({ length: pedido.fatias + 1 }, (_, n) => n).filter((n) => entregaCerta(n, pedido));
      expect(certas).toEqual([(pedido.num * pedido.fatias) / pedido.den]);
    }
  });
});
