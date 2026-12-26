import { describe, expect, it } from 'vitest';
import { css, nomeDaCor, objeto, refletir, somar, type RGB } from './calculos';

const R: RGB = [1, 0, 0];
const G: RGB = [0, 1, 0];
const B: RGB = [0, 0, 1];

describe('luz e cor', () => {
  it('soma as cores primárias da luz', () => {
    expect(nomeDaCor(somar(R, G))).toBe('amarela');
    expect(nomeDaCor(somar(G, B))).toBe('ciano');
    expect(nomeDaCor(somar(R, B))).toBe('magenta');
    expect(nomeDaCor(somar(R, G, B))).toBe('branca');
  });
  it('a cor do objeto depende da luz', () => {
    const maca = objeto('maca').refletancia;
    expect(nomeDaCor(refletir([1, 1, 1], maca))).toBe('vermelha');
    expect(nomeDaCor(refletir(G, maca))).toBe('preta');
    expect(nomeDaCor(refletir(R, objeto('papel').refletancia))).toBe('vermelha');
    expect(nomeDaCor(refletir(R, objeto('banana').refletancia))).toBe('vermelha');
  });
  it('nomeia cinza e escreve em CSS', () => {
    expect(nomeDaCor([0.4, 0.4, 0.4])).toBe('cinza');
    expect(css([1, 0.5, 0])).toBe('rgb(255 128 0)');
  });
});
