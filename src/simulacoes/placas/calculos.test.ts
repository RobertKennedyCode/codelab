import { describe, expect, it } from 'vitest';
import { deslocamento, deslocamentoKm, haQuanto, idadeDaCrosta, profundidadeKm, relevo, separacao, tempoPara, temArco } from './calculos';

describe('tectônica', () => {
  it('5 cm por ano em 10 Ma são 500 km, ou 50 unidades do desenho', () => {
    expect(deslocamentoKm(10, 5)).toBe(500);
    expect(deslocamento(10, 5)).toBe(50);
    expect(tempoPara(50, 5)).toBe(10);
  });
  it('a crosta a 250 km da dorsal tem 10 Ma se as placas se afastam 5 cm por ano', () => {
    expect(idadeDaCrosta(250, 5)).toBe(10);
    expect(idadeDaCrosta(-250, 5)).toBe(10);
  });
  it('o fundo do mar aprofunda com a idade', () => expect(profundidadeKm(40)).toBeGreaterThan(profundidadeKm(4)));
  it('separação dos continentes', () => expect([separacao(200), separacao(130), separacao(65), separacao(0)]).toEqual([0, 0, 0.5, 1]));
  it('o tempo vai da Pangeia até hoje', () => expect([haQuanto(0), haQuanto(200), haQuanto(300)]).toEqual([200, 0, 0]));
  it('montanhas crescem com o encurtamento, sem passar do limite', () => {
    expect(relevo(0)).toBe(0);
    expect(relevo(500)).toBeLessThan(relevo(2000));
    expect(relevo(1e6)).toBeLessThanOrEqual(1);
  });
  it('o arco vulcânico demora a aparecer', () => expect([temArco(100), temArco(300)]).toEqual([false, true]));
});
