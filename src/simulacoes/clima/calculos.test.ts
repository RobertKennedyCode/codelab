import { describe, expect, it } from 'vitest';
import { ACOES, alagamento, aquecimento, AQUECIMENTO_HOJE, calorDaCidade, chuvaAcumulada, cinturao, em2100, insolacao, OBRAS, rumoDoVento, tempoEm, type Acao, type Obra } from './calculos';

describe('aquecimento desigual e ventos', () => {
  it('o Equador recebe mais energia por área que os polos', () => {
    expect(insolacao(0)).toBe(1);
    expect(insolacao(60)).toBeCloseTo(0.5);
    expect(insolacao(-23.44, -23.44)).toBe(1);
  });
  it('no hemisfério sul os alísios sopram de sudeste e os ventos de oeste, de noroeste', () => {
    expect(rumoDoVento(-15)).toEqual({ leste: -1, norte: 1 });
    expect(rumoDoVento(-45)).toEqual({ leste: 1, norte: -1 });
    expect(rumoDoVento(15)).toEqual({ leste: -1, norte: -1 });
    expect(cinturao(-70)).toBe('polares');
  });
});

describe('frente fria', () => {
  it('antes: quente, vento de norte; depois: frio, vento de sul, pressão alta', () => {
    const antes = tempoEm(12);
    const depois = tempoEm(60);
    expect(antes.direcao).toBe('norte');
    expect(depois.direcao).toBe('sul');
    expect(antes.temperatura - depois.temperatura).toBeGreaterThan(7);
    expect(depois.pressao).toBeGreaterThan(antes.pressao);
  });
  it('a pressão cai antes da chegada e chove na passagem', () => {
    expect(tempoEm(34).pressao).toBeLessThan(tempoEm(12).pressao - 5);
    expect(tempoEm(36).chuva).toBeGreaterThan(5);
    expect(tempoEm(10).chuva).toBe(0);
    expect(chuvaAcumulada(72)).toBeGreaterThan(20);
    for (let h = 0; h <= 72; h++) expect(tempoEm(h).umidade).toBeLessThanOrEqual(100);
  });
});

describe('planeta e cidade', () => {
  const todas = new Set(Object.keys(ACOES) as Acao[]);
  it('ações reduzem o aquecimento, que começa no valor de hoje', () => {
    expect(aquecimento(2025, new Set())).toBe(AQUECIMENTO_HOJE);
    expect(em2100(new Set())).toBeCloseTo(3);
    expect(em2100(todas)).toBeCloseTo(1.4);
    expect(aquecimento(2100, todas)).toBeLessThan(2);
  });
  it('a meta de ficar abaixo de 2 °C é possível', () => expect(em2100(todas)).toBeLessThan(2));
  it('obras reduzem calor e alagamento', () => {
    const obras = new Set(Object.keys(OBRAS) as Obra[]);
    expect(calorDaCidade(obras)).toBeLessThan(calorDaCidade(new Set()));
    expect(alagamento(60, new Set())).toBe(1);
    expect(alagamento(60, obras)).toBeLessThan(0.25);
    expect(alagamento(0, new Set())).toBe(0);
  });
});
