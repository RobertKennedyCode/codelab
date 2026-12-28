import { describe, expect, it } from 'vitest';
import { ATE_A_TELA, atravessar, COLUNAS, css, FILTROS, LINHAS, nomeDaCor, nomeDaLuz, objeto, paisagem, refletir, SOL, sombra, somar, trechos, type RGB } from './calculos';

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
  it('dá nome às cores intermediárias', () => {
    expect([[1, 0.5, 0], [0.5, 0, 1], [1, 0, 1], [0, 1, 1], [1, 0.6, 0.6], [0.3, 0, 0]].map((c) => nomeDaCor(c as RGB))).toEqual(['laranja', 'violeta', 'magenta', 'ciano', 'vermelha-clara', 'vermelha-escura']);
    expect([[0, 0, 0], [0.4, 0.4, 0.4], [0.3, 0, 0], [1, 1, 1]].map((c) => nomeDaLuz(c as RGB))).toEqual(['nenhuma luz', 'branca fraca', 'vermelha fraca', 'branca']);
    // Nenhuma combinação dos controles fica sem nome.
    for (let r = 0; r <= 10; r++) for (let g = 0; g <= 10; g++) for (let b = 0; b <= 10; b++) expect(nomeDaCor([r / 10, g / 10, b / 10])).toBeTruthy();
  });
  it('filtros só retiram cores, e a ordem não importa', () => {
    const branca: RGB = [1, 1, 1];
    expect(atravessar(branca, ['amarelo', 'ciano'])).toEqual(G);
    expect(atravessar(branca, ['magenta', 'amarelo'])).toEqual(R);
    expect(atravessar(branca, ['vermelho', 'verde'])).toEqual([0, 0, 0]);
    expect(atravessar(branca, [null, null])).toEqual(branca);
    expect(trechos(branca, ['amarelo', 'ciano'])).toEqual([branca, [1, 1, 0], G]);
    for (const a of FILTROS) for (const b of FILTROS) {
      const sai = atravessar([0.8, 0.5, 0.3], [a.id, b.id]);
      expect(sai).toEqual(atravessar([0.8, 0.5, 0.3], [b.id, a.id]));
      sai.forEach((v, i) => expect(v).toBeLessThanOrEqual([0.8, 0.5, 0.3][i]));
    }
  });
  it('lâmpada, objeto e sombra ficam em linha reta', () => {
    for (const [obj, lamp, d] of [[450, 200, 1], [600, 800, 0.4], [500, 500, 1.5]]) {
      const s = sombra(obj, lamp, d);
      // No caminho da lâmpada (distância 3) à tela (0), a reta passa pelo objeto em d.
      expect(s.x + ((lamp - s.x) * d) / ATE_A_TELA).toBeCloseTo(obj);
      expect(s.escala).toBeGreaterThan(1);
    }
    expect(sombra(450, 200, 0).x).toBe(450);
  });
  it('a paisagem tem só valores que os controles alcançam, e o sol é amarelo', () => {
    for (let c = 0; c < COLUNAS; c++) for (let l = 0; l < LINHAS; l++) for (const v of paisagem(c, l)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
      expect(Math.abs(v * 10 - Math.round(v * 10))).toBeLessThan(1e-9);
    }
    expect(nomeDaCor(paisagem(SOL.c, SOL.l))).toBe('amarela');
  });
});
