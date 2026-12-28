import { describe, expect, it } from 'vitest';
import { aproximado, comparar, decimal, doTodo, simplificar } from './calculos';

describe('razão e fração', () => {
  it('separa parte-parte de parte-todo', () => {
    expect(doTodo(2, 3)).toEqual([2, 5]);
    expect(doTodo(3, 3)).toEqual([1, 2]);
    expect(simplificar(6, 8)).toEqual([3, 4]);
  });
  it('compara misturas', () => {
    expect(comparar(2, 3, 3, 5)).toBe(1);
    expect(comparar(1, 2, 3, 6)).toBe(0);
    expect(comparar(1, 4, 1, 3)).toBe(-1);
  });
  it('escreve decimais', () => {
    expect([decimal(3, 8), decimal(1, 3)]).toEqual(['0,375', '0,333']);
    expect([aproximado(3, 8), aproximado(1, 3)]).toEqual([false, true]);
  });
  it('torna os desafios possíveis', () => {
    expect(comparar(2, 4, 1, 2)).toBe(0);
    expect(doTodo(3, 1)).toEqual([3, 4]);
    expect(simplificar(3, 4)).toEqual([3, 4]);
  });
});
