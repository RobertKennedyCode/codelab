import { describe, expect, it } from 'vitest';
import { areaDaForma, areaPoligono, FIGURAS, litros, METAS, volume } from './calculos';

describe('área e volume', () => {
  it('calcula o volume do bloco', () => {
    expect(volume(4, 3, 2)).toBe(24);
    expect(litros(volume(30, 20, 10))).toBe(6);
  });
  it('usa as fórmulas de área', () => {
    expect(areaDaForma('paralelogramo', 6, 4, 0)).toBe(24);
    expect(areaDaForma('triangulo', 6, 4, 0)).toBe(12);
    expect(areaDaForma('trapezio', 6, 4, 3)).toBe(18);
    expect(areaDaForma('losango', 8, 5, 0)).toBe(20);
  });
  it('as partes somam a área da figura inteira', () => {
    for (const f of FIGURAS) expect(f.partes.reduce((s, p) => s + areaPoligono(p.pontos), 0)).toBe(areaPoligono(f.contorno));
  });
  it('os desafios têm solução nos controles', () => {
    expect(METAS.bloco24(4, 3, 2)).toBe(true);
    expect(METAS.base(3, 3, 4)).toBe(true);
    expect(METAS.triangulo12('triangulo', 6, 4, 1)).toBe(true);
    expect(METAS.trapezio18('trapezio', 6, 4, 3)).toBe(true);
  });
});
