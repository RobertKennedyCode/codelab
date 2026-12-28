import { describe, expect, it } from 'vitest';
import { audivel, dentroDoCone, deslocamento, doppler, exposicao, intensidade, lambda, nivel, pressao } from './calculos';

describe('som', () => {
  it('Doppler', () => {
    expect(doppler(600, 0, 1)).toBe(600);
    expect(doppler(600, 40, 1)).toBeCloseTo(680);
    expect(doppler(600, 40, -1)).toBeCloseTo(536.84, 2);
    expect(doppler(600, 340, 1)).toBe(Infinity);
    expect(doppler(600, 340, -1)).toBe(300);
  });
  it('a pressão é maior onde as partículas se juntam', () => {
    // Compressão = −(variação do deslocamento com x).
    for (const f of [0, 0.7, 2, 3.1, 5]) expect(pressao(f)).toBeCloseTo(-(deslocamento(f + 1e-5) - deslocamento(f - 1e-5)) / 2e-5, 4);
  });
  it('cone supersônico', () => {
    expect(dentroDoCone(0.5, -100, 50)).toBe(true);
    expect([dentroDoCone(Math.SQRT2, 90, 100), dentroDoCone(Math.SQRT2, 110, 100)]).toEqual([false, true]);
  });
  it('comprimento de onda e faixas', () => {
    expect(lambda(340)).toBe(1);
    expect([10, 440, 30000].map(audivel)).toEqual(['infrassom', 'audível', 'ultrassom']);
  });
  it('decibéis: dobrar a distância tira 6 dB; +10 dB é 10 vezes a intensidade', () => {
    expect(nivel(100, 1)).toBe(100);
    expect(nivel(100, 1) - nivel(100, 2)).toBeCloseTo(6.02, 2);
    expect(nivel(100, 10)).toBeCloseTo(80);
    expect(intensidade(70) / intensidade(60)).toBeCloseTo(10);
    expect(intensidade(0)).toBeCloseTo(1e-12, 20);
  });
  it('tabela da NR-15', () => {
    expect([85, 90, 95, 100, 105, 110].map(exposicao)).toEqual([8, 4, 2, 1, 0.5, 0.25]);
    expect([exposicao(70), exposicao(120)]).toEqual([Infinity, 0]);
  });
});
