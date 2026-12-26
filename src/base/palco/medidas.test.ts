import { describe, expect, it } from 'vitest';
import { criarCronometro, distancia, numero } from './medidas';

describe('instrumentos', () => {
  it('mede com a escala de cada eixo', () => expect(distancia({ x: 0, y: 0 }, { x: 3, y: 4 }, { x: 10, y: 10, unidade: 'km' })).toBe(50));
  it('mede só na horizontal quando a vertical está fora de escala', () => expect(distancia({ x: 100, y: 0 }, { x: 40, y: 500 }, { x: 10, y: null, unidade: 'km' })).toBe(600));
  it('escreve no padrão brasileiro', () => expect([numero(1500), numero(2.5, 1)]).toEqual(['1.500', '2,5']));
  it('o cronômetro só conta ligado', () => {
    const c = criarCronometro();
    c.avancar(5);
    c.alternar();
    c.avancar(2);
    c.avancar(3);
    c.alternar();
    c.avancar(9);
    expect(c.total).toBe(5);
    c.zerar();
    expect([c.total, c.ligado]).toEqual([0, false]);
  });
});
