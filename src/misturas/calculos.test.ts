import { describe, expect, it } from 'vitest';
import { avaliar, DESAFIOS, explicar, homogenea, MATERIAIS, METODOS, type Material } from './calculos';

const todos = Object.keys(MATERIAIS) as Material[];
const pares = todos.flatMap((a, i) => todos.slice(i + 1).map((b) => [a, b] as const));

describe('misturas', () => {
  it('só água com sal e água com açúcar são homogêneas', () => {
    expect(pares).toHaveLength(15);
    expect(pares.filter(([a, b]) => homogenea(a, b))).toEqual([
      ['agua', 'sal'],
      ['agua', 'acucar'],
    ]);
  });

  it('a ordem dos materiais não muda o resultado', () => {
    for (const [a, b] of pares) {
      expect(homogenea(a, b)).toBe(homogenea(b, a));
      expect(explicar(a, b)).toBe(explicar(b, a));
    }
  });

  it('cada desafio de separação tem um método da lista', () => {
    const metodos = METODOS.map(([m]) => m);
    for (const d of DESAFIOS) expect(metodos).toContain(d.certo);
    expect(new Set(DESAFIOS.map((d) => d.certo)).size).toBe(DESAFIOS.length);
  });

  it('decantar água com areia funciona em parte; filtrar é o certo', () => {
    const [areia, oleo] = DESAFIOS;
    expect(avaliar(areia, 'filtracao')).toBe('certo');
    expect(avaliar(areia, 'decantacao')).toBe('parcial');
    expect(avaliar(areia, 'ima')).toBe('errado');
    expect(avaliar(oleo, 'decantacao')).toBe('certo');
  });
});
