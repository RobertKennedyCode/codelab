import { describe, expect, it } from 'vitest';
import { analisar, correnteNoTeste, OBJETOS } from './calculos';

const base = { tensao: 6, fechado: true, lampadas: [true, true] };

describe('circuitos', () => {
  it('em série a corrente é V/(nR) e igual em todas', () => {
    const r = analisar({ ...base, ligacao: 'serie' });
    expect(r.correntes).toEqual([0.3, 0.3]);
    expect(r.total).toBeCloseTo(0.3);
  });
  it('em paralelo cada uma recebe toda a tensão', () => {
    const r = analisar({ ...base, ligacao: 'paralelo' });
    expect(r.total).toBeCloseTo(1.2);
    expect(r.potencias[0]).toBeCloseTo(3.6);
  });
  it('sem uma lâmpada: série apaga, paralelo não', () => {
    expect(analisar({ ...base, ligacao: 'serie', lampadas: [false, true] }).total).toBe(0);
    expect(analisar({ ...base, ligacao: 'paralelo', lampadas: [false, true] }).correntes).toEqual([0, 0.6]);
  });
  it('chave aberta não passa corrente', () => expect(analisar({ ...base, ligacao: 'paralelo', fechado: false }).total).toBe(0));
  it('condutores e isolantes', () => {
    const o = (id: string) => OBJETOS.find((x) => x.id === id);
    expect(correnteNoTeste(6, o('moeda'))).toBeCloseTo(0.6);
    expect(correnteNoTeste(6, o('grafite'))).toBeCloseTo(0.3);
    expect(correnteNoTeste(6, o('borracha'))).toBe(0);
    expect(correnteNoTeste(6, undefined)).toBe(0);
  });
});
