import { describe, expect, it } from 'vitest';
import { cd4, certas, gravidezes, IDS, indetectavel, ISTS, LIMITE_AIDS, METODOS, ordemDosPontos, SITUACOES } from './calculos';

describe('métodos contraceptivos', () => {
  it('uso perfeito nunca falha mais que o típico', () => {
    for (const id of IDS) expect(METODOS[id].falhaPerfeita, id).toBeLessThanOrEqual(METODOS[id].falhaTipica);
  });
  it('em 12 meses chega ao valor anual e cresce aos poucos', () => {
    expect(gravidezes('camisinhaExterna', false, 12)).toBeCloseTo(13);
    expect(gravidezes('nenhum', false, 0)).toBe(0);
    expect(gravidezes('pilula', false, 6)).toBeGreaterThan(3);
    expect(gravidezes('pilula', false, 6)).toBeLessThan(7);
  });
  it('só as camisinhas protegem contra ISTs', () => {
    expect(IDS.filter((i) => METODOS[i].protegeIst)).toEqual(['camisinhaExterna', 'camisinhaInterna']);
  });
  it('os 100 pontos aparecem uma vez cada', () => expect(new Set(ordemDosPontos).size).toBe(100));
});

describe('ISTs e HIV', () => {
  it('as curáveis são as bacterianas', () => {
    for (const i of Object.values(ISTS)) expect(i.curavel, i.nome).toBe(i.agente === 'Bactéria');
  });
  it('sem tratamento as defesas caem abaixo de 200; com tratamento se recuperam', () => {
    expect(cd4(0, false)).toBe(900);
    expect(cd4(10, false)).toBeLessThan(LIMITE_AIDS);
    expect(cd4(10, true)).toBeGreaterThan(600);
    expect(indetectavel(3, true)).toBe(false);
    expect(indetectavel(4, true)).toBe(true);
    expect(indetectavel(4, false)).toBe(false);
  });
  it('situações: metade ou menos transmite, e a conferência conta acertos', () => {
    expect(SITUACOES.filter((s) => s.transmite)).toHaveLength(3);
    expect(certas(Object.fromEntries(SITUACOES.map((s) => [s.id, s.transmite])))).toBe(SITUACOES.length);
  });
});
