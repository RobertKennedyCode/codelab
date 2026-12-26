import { describe, expect, it } from 'vitest';
import { comparar, denominadorComum, divisao, limitar, mdc, distribuir, FATIAS_PIZZA, limitarCortes, limitarPartilha, palpites, partilhar, simplificar, entregaCerta, PEDIDOS } from './calculos';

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
    let erros = 0;
    const valor = (x: { num: number; den: number }) => Math.round((x.num / x.den) * 1e9);
    for (let d1 = 1; d1 <= 24; d1++)
      for (let d2 = 1; d2 <= 24; d2++)
        for (let n1 = 0; n1 <= 2 * d1; n1 += 1)
          for (let n2 = 0; n2 <= 2 * d2; n2 += 1) {
            const esperado = Math.sign(valor(f(n1, d1)) - valor(f(n2, d2)));
            const obtido = { '<': -1, '=': 0, '>': 1 }[comparar(f(n1, d1), f(n2, d2))];
            if (esperado !== obtido) erros++;
          }
    expect(erros).toBe(0);
  });

  it('usa o mesmo denominador sem mudar o valor', () => {
    const [a, b] = denominadorComum(f(5, 6), f(3, 8));
    expect([a, b]).toEqual([f(20, 24), f(9, 24)]);
  });

  it('mostra a fração como divisão', () => {
    expect(divisao(f(3, 4))).toBe('3 ÷ 4 = 0,75');
    expect(divisao(f(1, 3))).toBe('1 ÷ 3 ≈ 0,333');
  });

  it('respeita os limites', () => {
    expect(limitar(f(30, 12))).toEqual(f(24, 12));
    expect(limitar(f(5, 2))).toEqual(f(4, 2));
    expect(limitar(f(-1, 0))).toEqual(f(0, 1));
    expect(limitar(f(1, 25))).toEqual(f(1, 24));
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

describe('cortes em mais pedaços', () => {
  it('não passa de 24 pedaços por inteiro', () => {
    for (let amigos = 1; amigos <= 8; amigos++) expect(limitarCortes(99, amigos) * amigos).toBeLessThanOrEqual(24);
    expect(limitarCortes(0, 4)).toBe(1);
  });
});

describe('pizza em 8, 10, 12 ou 24 pedaços', () => {
  it('distribui igual e guarda o resto', () => {
    expect(distribuir({ pizzas: 3, amigos: 4 }, 8)).toEqual({ cada: 6, sobra: 0 });
    expect(distribuir({ pizzas: 1, amigos: 3 }, 8)).toEqual({ cada: 2, sobra: 2 });
    for (const pedacos of FATIAS_PIZZA)
      for (let pizzas = 1; pizzas <= 6; pizzas++)
        for (let amigos = 1; amigos <= 8; amigos++) {
          const { cada, sobra } = distribuir({ pizzas, amigos }, pedacos);
          expect(cada * amigos + sobra).toBe(pizzas * pedacos);
          expect(sobra).toBeLessThan(amigos);
        }
  });
});

describe('palpites da turma', () => {
  it('são três valores diferentes e um deles é o certo', () => {
    for (let pizzas = 1; pizzas <= 6; pizzas++)
      for (let amigos = 1; amigos <= 8; amigos++) {
        const opcoes = palpites({ pizzas, amigos });
        expect(opcoes).toHaveLength(3);
        expect(new Set(opcoes.map((o) => o.num / o.den)).size).toBe(3);
        expect(opcoes.filter((o) => comparar(o, f(pizzas, amigos)) === '=')).toHaveLength(1);
      }
  });
});
