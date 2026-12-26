import { describe, expect, it } from 'vitest';
import { equacao, exemplo, explicita, pertence, resolver, retaPorPontos, simplificar } from './calculos';

describe('retas e sistemas', () => {
  it('acha a reta por dois pontos', () => {
    const r = retaPorPontos({ x: 0, y: 2 }, { x: 3, y: 5 });
    expect(r).toEqual({ a: 1, b: -1, c: -2 });
    expect(pertence(r, { x: -2, y: 0 })).toBe(true);
    expect(pertence(r, { x: 1, y: 1 })).toBe(false);
  });
  it('simplifica e normaliza o sinal', () => expect(simplificar({ a: -2, b: -4, c: 6 })).toEqual({ a: 1, b: 2, c: -3 }));
  it('escreve as formas da equação', () => {
    expect(equacao({ a: 1, b: -1, c: -2 })).toBe('x − y = −2');
    expect(explicita({ a: 1, b: -1, c: -2 })).toBe('y = x + 2');
    expect(explicita({ a: 1, b: 0, c: 3 })).toBe('reta vertical: x = 3');
    expect(explicita({ a: 2, b: 4, c: 0 })).toBe('y = −0,50x');
  });
  it('escolhe um ponto da reta que ainda não está marcado', () => {
    expect(exemplo({ a: 1, b: -1, c: -2 }, [{ x: 3, y: 5 }])).toEqual({ x: 1, y: 3 });
    expect(exemplo({ a: 1, b: 0, c: 3 })).toBeNull();
  });
  it('classifica sistemas', () => {
    const s = { a: 1, b: 1, c: 3 };
    expect(resolver(s, { a: 1, b: -1, c: -1 })).toEqual({ tipo: 'uma', ponto: { x: 1, y: 2 } });
    expect(resolver(s, { a: 1, b: 1, c: 5 }).tipo).toBe('nenhuma');
    expect(resolver(s, { a: 2, b: 2, c: 6 }).tipo).toBe('infinitas');
  });
});
