import { describe, expect, it } from 'vitest';
import { alturaDoMeioDia, anguloNaOrbita, dataDoDia, declinacao, desenhoDaFase, diaNoAngulo, distancia, duracaoDoDia, eclipse, estacao, iluminada, ladoIluminado, latitudeDaLua, nasce, nomeDaFase, sePoe } from './calculos';

describe('fases da Lua', () => {
  it('nova, quartos e cheia', () => {
    expect([0, 90, 180, 270].map(nomeDaFase)).toEqual(['Lua nova', 'Quarto crescente', 'Lua cheia', 'Quarto minguante']);
    expect([0, 90, 180].map(iluminada).map((v) => Math.round(v * 100))).toEqual([0, 50, 100]);
    expect(nomeDaFase(45)).toBe('Lua crescente');
    expect(nomeDaFase(315)).toBe('Lua minguante');
  });
  it('no hemisfério sul a crescente é iluminada à esquerda (forma de C); no norte, à direita', () => {
    expect(ladoIluminado(90, 'sul')).toBe('esquerda');
    expect(ladoIluminado(270, 'sul')).toBe('direita');
    expect(ladoIluminado(90, 'norte')).toBe('direita');
    expect(ladoIluminado(270, 'norte')).toBe('esquerda');
  });
  it('o desenho segue o lado certo', () => {
    // Crescente fina no sul: borda e terminador passam pela esquerda.
    expect(desenhoDaFase(45, 10)).toMatch(/A10 10 0 0 0 0 10A[\d.]+ 10 0 0 1 0 -10Z/);
    // Gibosa crescente: o terminador passa pela direita.
    expect(desenhoDaFase(135, 10)).toMatch(/A10 10 0 0 0 0 10A[\d.]+ 10 0 0 0 0 -10Z/);
    // Minguante fina no sul: tudo pela direita.
    expect(desenhoDaFase(315, 10)).toMatch(/A10 10 0 0 1 0 10A[\d.]+ 10 0 0 0 0 -10Z/);
  });
  it('a cheia nasce quando o Sol se põe', () => {
    expect(nasce(180)).toBe(18);
    expect(sePoe(180)).toBe(6);
    expect(nasce(90)).toBe(12);
    expect(nasce(270)).toBe(0);
  });
});

describe('eclipses', () => {
  it('só há eclipse perto dos nós da órbita', () => {
    expect(eclipse('nova', 0)).toBe('solar');
    expect(eclipse('cheia', 180)).toBe('lunar');
    expect(eclipse('nova', 90)).toBe('nenhum');
    expect(eclipse('cheia', 45)).toBe('nenhum');
    expect(latitudeDaLua(90)).toBeCloseTo(5.14);
  });
});

describe('estações', () => {
  it('solstícios e equinócios', () => {
    expect(declinacao(355)).toBeCloseTo(-23.44, 1);
    expect(declinacao(172)).toBeCloseTo(23.44, 1);
    expect(Math.abs(declinacao(80))).toBeLessThan(1.5);
  });
  it('em dezembro é verão no sul, com dias mais longos e Sol mais alto', () => {
    expect(estacao(360, 'sul')).toBe('verão');
    expect(estacao(360, 'norte')).toBe('inverno');
    expect(estacao(200, 'sul')).toBe('inverno');
    expect(duracaoDoDia(-23.5, 355)).toBeGreaterThan(13);
    expect(duracaoDoDia(-23.5, 172)).toBeLessThan(11);
    expect(alturaDoMeioDia(-23.5, 355)).toBeGreaterThan(alturaDoMeioDia(-23.5, 172));
  });
  it('sem inclinação não há diferença entre os meses', () => {
    expect(duracaoDoDia(-23.5, 355, 0)).toBeCloseTo(12);
    expect(duracaoDoDia(-23.5, 172, 0)).toBeCloseTo(12);
  });
  it('a distância não explica o verão do sul nem o do norte: a Terra está mais perto em janeiro', () => {
    expect(distancia(3)).toBeLessThan(distancia(185));
    expect(estacao(3, 'norte')).toBe('inverno');
  });
  it('a órbita põe junho à esquerda e dezembro à direita', () => {
    expect(anguloNaOrbita(172)).toBeCloseTo(180);
    expect(Math.abs(anguloNaOrbita(355) % 360)).toBeLessThan(2);
    for (const d of [1, 80, 172, 266, 355]) expect(diaNoAngulo(anguloNaOrbita(d))).toBe(d);
    expect(dataDoDia(172)).toBe('21 de jun');
  });
});
