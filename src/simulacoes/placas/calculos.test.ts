import { describe, expect, it } from 'vitest';
import { deslocamentoKm, encaixou, limitarTempo, separacao } from './calculos';

describe('tectônica', () => {
  it('5 cm por ano em 10 milhões de anos são 500 km', () => expect(deslocamentoKm(10)).toBe(500));
  it('limita o tempo', () => expect([limitarTempo(-1), limitarTempo(99)]).toEqual([0, 10]));
  it('separação dos continentes vai de 0 a 1', () => expect([separacao(200), separacao(130), separacao(65), separacao(0)]).toEqual([0, 0, 0.5, 1]));
  it('encaixa quando está perto', () => expect([encaixou(10, 10), encaixou(40, 0)]).toEqual([true, false]));
});
