import { describe, expect, it } from 'vitest';
import { arredondar, avaliar, espalhar, gerador, reais, vizinhos } from './calculos';

describe('estimativa e arredondamento', () => {
  it('acha os vizinhos e arredonda', () => {
    expect(vizinhos(347, 10)).toEqual({ antes: 340, depois: 350 });
    expect([arredondar(347, 10), arredondar(347, 100), arredondar(350, 100), arredondar(2499, 1000), arredondar(2500, 1000), arredondar(45, 10)]).toEqual([350, 300, 400, 2000, 3000, 50]);
  });
  it('avalia a estimativa', () => {
    expect([avaliar(95, 100), avaliar(120, 100), avaliar(50, 100)]).toEqual(['muito perto', 'perto', 'longe']);
  });
  it('espalha sem repetir lugar', () => {
    const p = espalhar(150, 24, 14, gerador(7));
    expect(new Set(p.map((x) => `${x.coluna},${x.linha}`)).size).toBe(150);
    expect(p).toEqual(espalhar(150, 24, 14, gerador(7)));
  });
  it('escreve reais', () => expect(reais(1990)).toBe('R$ 19,90'));
});
