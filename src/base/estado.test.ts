import { describe, expect, it } from 'vitest';
import { criarEstado } from './estado';

describe('estado da simulação', () => {
  it('avisa a tela a cada mudança', () => {
    const estado = criarEstado({ valor: 5 });
    const vistos: number[] = [];
    estado.observar((e) => vistos.push(e.valor));
    estado.mudar({ valor: 8 });
    expect(vistos).toEqual([5, 8]);
  });

  it('reiniciar volta ao início, inclusive listas', () => {
    const estado = criarEstado({ lista: [1] });
    estado.ler().lista.push(2);
    estado.reiniciar();
    expect(estado.ler().lista).toEqual([1]);
  });
});
