import { describe, expect, it } from 'vitest';
import { bicepsComprimento, CAMINHOS, contrai, etapaEm, inicioDoMovimento, limitar, total, tricepsComprimento } from './calculos';

describe('corpo em movimento', () => {
  it('os músculos são antagonistas: um encurta enquanto o outro alonga', () => {
    expect(bicepsComprimento(120)).toBeLessThan(bicepsComprimento(30));
    expect(tricepsComprimento(120)).toBeGreaterThan(tricepsComprimento(30));
    expect([contrai(20, 90), contrai(90, 20), contrai(50, 50)]).toEqual(['biceps', 'triceps', null]);
  });
  it('o cotovelo tem limites', () => expect([limitar(-30), limitar(300)]).toEqual([10, 140]));
  it('o reflexo não passa pelo cérebro antes de agir e é mais rápido', () => {
    const antes = CAMINHOS.reflexo.slice(0, 2).flatMap((e) => [e.de, e.para]);
    expect(antes).not.toContain('cerebro');
    expect(inicioDoMovimento('reflexo')).toBeLessThan(inicioDoMovimento('voluntario'));
  });
  it('acha a etapa de cada instante', () => {
    expect(etapaEm('reflexo', 0)).toEqual({ indice: 0, fracao: 0 });
    expect(etapaEm('reflexo', 15).indice).toBe(1);
    expect(etapaEm('reflexo', total('reflexo'))).toEqual({ indice: 3, fracao: 1 });
  });
});
