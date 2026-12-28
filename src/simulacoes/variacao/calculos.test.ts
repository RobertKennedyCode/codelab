import { describe, expect, it } from 'vitest';
import { natureza, RELACOES, tabela } from './calculos';

describe('variação de grandezas', () => {
  it('classifica cada situação', () => {
    expect(Object.fromEntries(RELACOES.map((r) => [r.id, natureza(tabela(r))]))).toEqual({
      feira: 'direta', obra: 'inversa', taxi: 'nenhuma', viagem: 'inversa', quadrado: 'nenhuma', idade: 'nenhuma',
    });
  });
  it('crescer junto não basta para ser proporcional', () => {
    const taxi = RELACOES[2];
    expect(taxi.f(4)).not.toBe(2 * taxi.f(2));
  });
  it('na inversa, dobrar x divide y por dois', () => {
    expect(RELACOES[1].f(6)).toBe(RELACOES[1].f(3) / 2);
  });
});
