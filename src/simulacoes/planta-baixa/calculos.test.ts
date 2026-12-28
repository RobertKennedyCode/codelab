import { caminhoAte, porta as portaDa } from './calculos';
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

describe('caminho pelo quarto', () => {
  const sala = { largura: 8, comprimento: 7 };
  const base = (nome: 'cama' | 'mesa' | 'guarda' | 'sofa', x: number, y: number, girado = false) => ({ nome, x, y, girado, na: true });
  it('vai da porta até encostar no móvel, um quadradinho por vez', () => {
    const r = caminhoAte('cama', [base('cama', 5, 0)], sala)!;
    expect(r[0][1]).toBe(6);
    expect([portaDa(sala).x, portaDa(sala).x + 1]).toContain(r[0][0]);
    for (let i = 1; i < r.length; i++) expect(Math.abs(r[i][0] - r[i - 1][0]) + Math.abs(r[i][1] - r[i - 1][1])).toBe(1);
    expect(r).toHaveLength(6);
  });
  it('desvia dos móveis e avisa quando não há passagem', () => {
    const parede = [base('sofa', 0, 3), base('cama', 4, 2)];
    expect(caminhoAte('mesa', [...parede, base('mesa', 0, 0)], sala)).not.toBeNull();
    // Sofá e guarda-roupa fecham a largura de 7: nada passa.
    expect(caminhoAte('mesa', [base('sofa', 0, 3), base('guarda', 4, 4), base('mesa', 0, 0)], { largura: 7, comprimento: 7 })).toBeNull();
    expect(caminhoAte('mesa', [{ ...base('mesa', 0, 0), na: false }], sala)).toBeNull();
  });
});
