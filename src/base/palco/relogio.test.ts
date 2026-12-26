import { describe, expect, it } from 'vitest';
import { criarRelogio } from './relogio';

const novo = (tocando = false) => criarRelogio({ duracao: 10, porSegundo: 2, passo: 1 }, tocando);

describe('relógio de simulação', () => {
  it('pausado não anda', () => {
    const r = novo();
    r.avancar(0.1);
    expect([r.tempo, r.tocando]).toEqual([0, false]);
  });
  it('anda conforme a velocidade', () => {
    const r = novo(true);
    r.avancar(0.1);
    expect(r.tempo).toBeCloseTo(0.2);
    r.definirVelocidade('rapida');
    r.avancar(0.1);
    expect(r.tempo).toBeCloseTo(0.8);
    r.definirVelocidade('lenta');
    r.avancar(0.1);
    expect(r.tempo).toBeCloseTo(0.85);
  });
  it('não salta depois de uma longa espera', () => {
    const r = novo(true);
    r.avancar(60);
    expect(r.tempo).toBeCloseTo(0.2);
  });
  it('um passo pausa e anda; voltar zera', () => {
    const r = novo(true);
    r.passo();
    expect([r.tempo, r.tocando]).toEqual([1, false]);
    r.voltar();
    expect(r.tempo).toBe(0);
  });
  it('para no fim e tocar recomeça', () => {
    const r = novo();
    r.irPara(99);
    expect(r.tempo).toBe(10);
    r.tocar();
    expect([r.tempo, r.tocando]).toEqual([0, true]);
    r.irPara(9.9);
    r.tocar();
    r.avancar(0.1);
    expect([r.tempo, r.tocando]).toEqual([10, false]);
  });
  it('avisa só o tempo que realmente passou', () => {
    const r = novo();
    const andou: number[] = [];
    r.observar((d) => andou.push(d));
    r.irPara(5);
    r.passo();
    r.voltar();
    expect(andou).toEqual([0, 1, 0]);
  });
  it('trocar a configuração volta ao início', () => {
    const r = novo();
    r.irPara(5);
    r.configurar({ duracao: 200, porSegundo: 10, passo: 5 });
    expect([r.tempo, r.duracao, r.passoFixo]).toEqual([0, 200, 5]);
  });
});
