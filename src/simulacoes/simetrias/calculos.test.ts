import { describe, expect, it } from 'vitest';
import { aplicar, dentro, entre, FIGURAS, girar, iguais, limitarDeslocamento, METAS, multiplicar, refletir, transladar, type Comando, type P } from './calculos';

const p: P[] = [[3, 2]];
describe('transformações', () => {
  it('segue as regras das coordenadas', () => {
    expect(transladar(p, -5, 1)).toEqual([[-2, 3]]);
    expect(refletir(p, 'x')).toEqual([[3, -2]]);
    expect(refletir(p, 'y')).toEqual([[-3, 2]]);
    expect(refletir(p, 'origem')).toEqual([[-3, -2]]);
    expect(girar(p, 90)).toEqual([[-2, 3]]);
    expect(girar(p, 180)).toEqual(refletir(p, 'origem'));
    expect(girar(p, 270)).toEqual([[2, -3]]);
    expect(multiplicar(p, -2, 2)).toEqual([[-6, 4]]);
  });
  it('anima do começo ao fim e não sai da malha', () => {
    expect(entre([[0, 0]], [[4, 2]], 0.5)).toEqual([[2, 1]]);
    expect(limitarDeslocamento(FIGURAS[0].pontos, 20, -20)).toEqual([4, -7]);
    for (const f of FIGURAS)
      for (const a of [-2, -1, 1, 2]) for (const b of [-2, -1, 1, 2]) expect(dentro(multiplicar(f.pontos, a, b))).toBe(true);
  });
  it('todo desafio tem solução com os comandos', () => {
    const solucoes: Record<keyof typeof METAS, Comando[]> = {
      mover: [...Array<Comando>(6).fill('esq'), ...Array<Comando>(5).fill('baixo')],
      espelhar: ['espY'],
      meiaVolta: ['girar', 'girar'],
      ampliar: ['dobrar'],
      combinar: ['espX', 'esq', 'esq', 'esq', 'esq', 'esq'],
    };
    for (const k of Object.keys(METAS) as Array<keyof typeof METAS>)
      expect(iguais(solucoes[k].reduce(aplicar, FIGURAS[0].pontos), METAS[k])).toBe(true);
  });
});
