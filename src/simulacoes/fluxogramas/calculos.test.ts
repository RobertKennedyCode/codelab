import { describe, expect, it } from 'vitest';
import { algoritmo, chegou, comprimento, executar, menorCaminho, type Comando } from './calculos';

describe('fluxogramas', () => {
  it('decide paridade e múltiplo de 3', () => {
    for (let n = 0; n <= 60; n++) {
      expect(algoritmo('par', n).sim).toBe(n % 2 === 0);
      expect(algoritmo('multiplo3', n).sim).toBe(n % 3 === 0);
    }
    expect(algoritmo('par', 7).caminho).toEqual([0, 1, 2, 3, 5, 6]);
    expect(algoritmo('multiplo3', 14).conta).toBe('14 ÷ 3 = 4, resto 2');
  });
  it('leva o robô até a estrela desviando das pedras', () => {
    const a: Comando = 'andar';
    const rota: Comando[] = [a, 'esquerda', a, a, 'direita', a, a, 'esquerda', a, a, 'direita', a];
    expect(executar(rota).some((e) => e.bateu)).toBe(false);
    expect(chegou(rota)).toBe(true);
    expect(chegou([a, a])).toBe(false);
    expect(executar([a, a])[2]).toMatchObject({ x: 1, y: 5, bateu: true });
    expect(executar(['direita', a])[2].bateu).toBe(true);
  });
  it('acha a estrada mais curta', () => {
    expect(menorCaminho(0, 4)).toEqual({ km: 90, rota: [0, 1, 3, 5, 4] });
    expect(comprimento([0, 1, 3, 4])).toBe(95);
  });
});
