import { describe, expect, it } from 'vitest';
import { adoeceram, anticorpos, CIDADES, coberturaNecessaria, DIAS, doente, limiar, RODADAS, surto, virus } from './calculos';

const pico = (f: (d: number) => number) => Math.max(...Array.from({ length: DIAS * 4 + 1 }, (_, i) => f(i / 4)));
const media = (d: 'sarampo' | 'polio' | 'gripe', c: number) => [1, 2, 3, 4, 5].reduce((t, s) => t + adoeceram(surto(d, c, s)[RODADAS]), 0) / 5;

describe('vacinas', () => {
  it('a vacina não causa a doença e cria memória para uma resposta mais rápida e forte', () => {
    for (let d = 0; d < 30; d++) expect(virus(d, true)).toBe(0);
    expect(anticorpos(20, true)).toBeGreaterThan(20);
    expect(anticorpos(36, true)).toBeGreaterThan(anticorpos(36, false) + 50);
    expect(pico((d) => virus(d, true))).toBeLessThan(pico((d) => virus(d, false)) / 4);
    expect(pico((d) => anticorpos(d, true))).toBeGreaterThan(pico((d) => anticorpos(d, false)));
  });
  it('sem vacina há doença; vacinado não chega a adoecer neste exemplo', () => {
    expect(doente(37, false)).toBe(true);
    expect(pico((d) => (doente(d, true) ? 1 : 0))).toBe(0);
  });
  it('calcula o limiar de imunidade coletiva', () => {
    expect(limiar('sarampo')).toBeCloseTo(0.933, 2);
    expect(coberturaNecessaria('sarampo')).toBeGreaterThan(0.95);
    expect(limiar('polio')).toBeCloseTo(0.833, 2);
  });
  it('cobertura alta segura o surto e protege quem não pôde se vacinar', () => {
    expect(media('sarampo', 0.3)).toBeGreaterThan(120);
    expect(media('sarampo', 0.98)).toBeLessThan(15);
    expect(media('polio', 0.95)).toBeLessThan(15);
    expect(surto('sarampo', 0.5, 7)).toEqual(surto('sarampo', 0.5, 7));
  });
  it('as cidades têm três anos em cada indicador', () => {
    for (const c of CIDADES) for (const v of Object.values(c.dados)) expect(v).toHaveLength(3);
  });
});
