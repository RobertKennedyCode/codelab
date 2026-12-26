import { describe, expect, it } from 'vitest';
import { areaDaSala, conflitos, encaixar, encostado, ocupa, perimetroDaSala, type Movel } from './calculos';

const sala = { largura: 8, comprimento: 6 };
const m = (nome: Movel['nome'], x: number, y: number, girado = false): Movel => ({ nome, x, y, girado, na: true });

describe('planta baixa', () => {
  it('calcula área e perímetro em metros', () => {
    expect(areaDaSala(sala)).toBe(12);
    expect(perimetroDaSala(sala)).toBe(14);
  });
  it('gira e mantém o móvel dentro da sala', () => {
    expect(ocupa(m('cama', 0, 0, true))).toEqual({ c: 4, l: 3 });
    expect(encaixar(m('cama', 20, -3), sala)).toMatchObject({ x: 5, y: 0 });
  });
  it('avisa móveis sobrepostos e porta bloqueada', () => {
    expect(conflitos([m('mesa', 3, 0), m('cadeira', 4, 1)], sala).batem).toBe(true);
    expect(conflitos([m('mesa', 3, 0), m('cadeira', 5, 1), m('tapete', 3, 0)], sala)).toEqual({ batem: false, naPorta: false });
    expect(conflitos([m('cadeira', 2, 5)], sala).naPorta).toBe(true);
    expect(encostado(m('guarda', 5, 2), sala)).toBe(true);
    expect(encostado(m('mesa', 3, 2), sala)).toBe(false);
  });
});
