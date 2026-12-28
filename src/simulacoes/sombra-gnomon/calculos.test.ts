import { estacaoNoSul } from './calculos';
import { describe, expect, it } from 'vitest';
import { dataDoDia, declinacao, horaEscrita, maiorSombra, posicaoDoSol, rumo, sombra, sombraDoMeioDia } from './calculos';

const SP = -23.55;

describe('Sol e gnômon', () => {
  it('a declinação é zero nos equinócios e extrema nos solstícios', () => {
    expect(Math.abs(declinacao(81))).toBeLessThan(0.5);
    expect(declinacao(172)).toBeCloseTo(23.44, 1);
    expect(declinacao(355)).toBeCloseTo(-23.44, 1);
  });
  it('o Sol nasce a leste e se põe a oeste no equinócio', () => {
    expect(posicaoDoSol(SP, 81, 6.5).azimute).toBeCloseTo(87, 0);
    expect(posicaoDoSol(SP, 81, 17.5).azimute).toBeGreaterThan(265);
  });
  it('em São Paulo, ao meio-dia de junho o Sol está ao norte e a sombra aponta para o sul', () => {
    const sol = posicaoDoSol(SP, 172, 12);
    expect(sol.altura).toBeCloseTo(43, 0);
    expect(Math.cos((sol.azimute * Math.PI) / 180)).toBeCloseTo(1, 5);
    const s = sombra(sol);
    expect(rumo(s.leste, s.norte)).toBe('sul');
    expect(s.comprimento).toBeCloseTo(1.07, 1);
  });
  it('de manhã a sombra aponta para o oeste; à tarde, para o leste', () => {
    expect(sombra(posicaoDoSol(SP, 81, 8)).leste).toBeLessThan(0);
    expect(sombra(posicaoDoSol(SP, 81, 16)).leste).toBeGreaterThan(0);
  });
  it('a sombra é mais curta ao meio-dia e não existe à noite', () => {
    const c = (h: number) => sombra(posicaoDoSol(SP, 1, h)).comprimento;
    expect(c(12)).toBeLessThan(c(9));
    expect(c(12)).toBeLessThan(c(15));
    expect(c(2)).toBe(Infinity);
  });
  it('a sombra do meio-dia muda com o ano e com a cidade', () => {
    expect([maiorSombra(SP), maiorSombra(-5.09), maiorSombra(0)]).toEqual(['junho', 'junho', 'iguais']);
    expect(sombraDoMeioDia(SP, 355).comprimento).toBeLessThan(0.01);
    // Em Teresina, em dezembro, o Sol passa ao sul e a sombra vai para o norte.
    expect(sombraDoMeioDia(-5.09, 355).norte).toBeGreaterThan(0);
  });
  it('datas e horas', () => {
    expect([dataDoDia(1), dataDoDia(172), dataDoDia(355), dataDoDia(366)]).toEqual(['1 de jan', '21 de jun', '21 de dez', '1 de jan']);
    expect(horaEscrita(9.5)).toBe('9h30');
  });
});

it('estações no hemisfério sul', () => {
  expect([10, 100, 200, 300, 360].map(estacaoNoSul)).toEqual(['verão', 'outono', 'inverno', 'primavera', 'verão']);
});
