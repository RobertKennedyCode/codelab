import { describe, expect, it } from 'vitest';
import { anguloDeVisao, anguloDosPonteiros, classificar, conferirMedicao, continuar, direcao, polar, sortearAngulo } from './calculos';

describe('ângulos', () => {
  it('classifica pela abertura', () => {
    expect([0, 1, 89, 90, 91, 179, 180, 181, 359, 360].map(classificar)).toEqual(
      ['nulo', 'agudo', 'agudo', 'reto', 'obtuso', 'obtuso', 'raso', 'côncavo', 'côncavo', 'de uma volta']);
  });

  it('mede direções na tela, com y para baixo', () => {
    const v = { x: 0, y: 0 };
    expect(direcao(v, { x: 1, y: 0 })).toBeCloseTo(0);
    expect(direcao(v, { x: 0, y: -1 })).toBeCloseTo(90);
    expect(direcao(v, { x: 0, y: 1 })).toBeCloseTo(270);
    expect(direcao(v, polar(v, 50, 137))).toBeCloseTo(137);
  });

  it('o ângulo de visão não depende do comprimento e diminui ao se afastar', () => {
    const a = { x: -1, y: 0 };
    const b = { x: 1, y: 0 };
    expect(anguloDeVisao({ x: 0, y: 1 }, a, b)).toBeCloseTo(90);
    expect(anguloDeVisao({ x: 0, y: 4 }, a, b)).toBeLessThan(anguloDeVisao({ x: 0, y: 2 }, a, b));
  });

  it('não pula ao cruzar o zero', () => {
    expect(continuar(350, 5)).toBe(360);
    expect(continuar(5, 355)).toBe(0);
    expect(continuar(100, 120)).toBe(120);
  });

  it('diz o que deu errado na medição', () => {
    const base = { vertice: { x: 500, y: 300 }, centro: { x: 500, y: 300 }, inicio: 20, abertura: 55, giro: 20, resposta: 55 };
    expect(conferirMedicao(base)).toBe('certo');
    expect(conferirMedicao({ ...base, resposta: 125 })).toBe('outraEscala');
    expect(conferirMedicao({ ...base, resposta: 70, centro: { x: 530, y: 300 } })).toBe('centro');
    expect(conferirMedicao({ ...base, resposta: 70, giro: 0 })).toBe('alinhamento');
    expect(conferirMedicao({ ...base, resposta: 70 })).toBe('leitura');
    // Zero de fora sobre o lado final (75°): a base aponta para 75 − 180.
    expect(conferirMedicao({ ...base, resposta: 70, giro: 255 })).toBe('leitura');
  });

  it('sorteia dentro do transferidor', () => {
    expect(sortearAngulo(() => 0).abertura).toBe(20);
    expect(sortearAngulo(() => 0.9999).abertura).toBe(160);
  });

  it('calcula o ângulo dos ponteiros', () => {
    expect(anguloDosPonteiros(3, 0)).toBe(90);
    expect(anguloDosPonteiros(6, 0)).toBe(180);
    expect(anguloDosPonteiros(3, 30)).toBe(75);
  });
});
