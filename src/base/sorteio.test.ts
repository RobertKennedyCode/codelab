import { describe, expect, it } from 'vitest';
import { embaralhar } from './sorteio';

describe('embaralhar', () => {
  it('mantém os itens e não altera a lista original', () => {
    const lista = [1, 2, 3, 4];
    expect([...embaralhar(lista)].sort()).toEqual(lista);
    expect(lista).toEqual([1, 2, 3, 4]);
  });
  it('a primeira opção pode ir para qualquer posição', () => {
    const posicoes = new Set([0, 0.4, 0.99].flatMap((a) => [0, 0.99].map((b) => {
      const fila = [a, b];
      return embaralhar(['certa', 'x', 'y'], () => fila.shift()!).indexOf('certa');
    })));
    expect(posicoes).toEqual(new Set([0, 1, 2]));
  });
});
