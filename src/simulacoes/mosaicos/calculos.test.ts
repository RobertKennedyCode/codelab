import { describe, expect, it } from 'vitest';
import { areaDe, caminho, encaixe, externo, fecha, interno, ladrilhar, METAS, sobrepoe, somaInternos } from './calculos';

const janela = { x0: 0, y0: 0, x1: 600, y1: 600 };
/** Fração de um quadrado central coberta pelas peças (amostragem de pontos). */
function cobertura(n: number) {
  const pecas = ladrilhar(n, 50, janela);
  let dentro = 0;
  let total = 0;
  for (let x = 203; x < 400; x += 7)
    for (let y = 203; y < 400; y += 7) {
      total++;
      const ponto = [{ x: x - 1, y: y - 1 }, { x: x + 1, y: y - 1 }, { x, y: y + 1 }];
      if (pecas.some((f) => sobrepoe(f, ponto))) dentro++;
    }
  return dentro / total;
}

describe('polígonos regulares', () => {
  it('calcula os ângulos', () => {
    expect([somaInternos(3), somaInternos(6), interno(5), interno(8), externo(10)]).toEqual([180, 720, 108, 135, 36]);
    for (let n = 3; n <= 12; n++) expect(interno(n) + externo(n)).toBeCloseTo(180, 9);
  });
  it('só triângulo, quadrado e hexágono cobrem o plano sozinhos', () => {
    for (const n of [3, 4, 6]) expect(cobertura(n)).toBe(1);
    for (const n of [5, 7, 8]) expect(cobertura(n)).toBeLessThan(0.99);
  });
  it('não sobrepõe peças', () => {
    const pecas = ladrilhar(5, 60, janela);
    for (let i = 0; i < pecas.length; i++) for (let j = i + 1; j < pecas.length; j++) expect(sobrepoe(pecas[i], pecas[j])).toBe(false);
    expect(areaDe(pecas[0])).toBeCloseTo((5 * 60 * 60) / (4 * Math.tan(Math.PI / 5)), 6);
  });
  it('o robô só fecha quando as voltas somam 360', () => {
    const p = caminho(6, 60);
    expect(Math.hypot(p[6].x, p[6].y)).toBeCloseTo(0, 9);
    expect(fecha(6, 120)).toBe(false);
  });
  it('os desafios têm solução', () => {
    expect(encaixe([5, 5, 5])).toBe('buraco');
    expect(METAS.doisTipos([3, 3, 3, 4, 4])).toBe(true);
    expect(METAS.octogonos([8, 8, 4])).toBe(true);
    expect(METAS.dodecagono([12, 12, 3])).toBe(true);
    expect(METAS.hexagono(6, 60)).toBe(true);
    expect(METAS.interno140(9, 40)).toBe(true);
  });
});
