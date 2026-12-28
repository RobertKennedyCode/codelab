import { describe, expect, it } from 'vitest';
import { acertos, APARELHOS, CAIXAS, casaInicial, consumo, consumoDe, ITENS, maiorGasto, total, USINAS, usaTurbina } from './calculos';

describe('consumo de energia', () => {
  it('é potência vezes tempo, em kWh', () => {
    expect(consumo(1000, 1, 1)).toBe(1);
    expect(consumo(5500, 0.5, 30)).toBeCloseTo(82.5);
    expect(consumo(40, 24, 30)).toBeCloseTo(28.8);
  });
  it('o chuveiro gasta mais que a geladeira, mesmo ligado pouco tempo', () => {
    const casa = casaInicial();
    expect(maiorGasto(casa).id).toBe('chuveiro');
  });
  it('o total soma os aparelhos e cresce com os dias', () => {
    const casa = casaInicial();
    expect(total(casa)).toBeCloseTo(APARELHOS.reduce((s, a) => s + consumoDe(a, casa), 0));
    expect(total(casa, 15)).toBeCloseTo(total(casa) / 2);
  });
  it('a meta do desafio é possível sem desligar a geladeira', () => {
    const casa = casaInicial();
    expect(total(casa)).toBeGreaterThan(150);
    for (const id of Object.keys(casa)) casa[id].economico = true;
    expect(total(casa)).toBeLessThan(150);
    expect(casa.geladeira.horas).toBe(24);
  });
});

describe('classificação e usinas', () => {
  it('cada caixa recebe dois equipamentos', () => {
    for (const c of CAIXAS) expect(ITENS.filter((i) => i.caixa === c)).toHaveLength(2);
    expect(acertos(Object.fromEntries(ITENS.map((i) => [i.id, i.caixa])))).toBe(ITENS.length);
  });
  it('renováveis e não renováveis', () => {
    expect(Object.values(USINAS).filter((u) => u.renovavel).map((u) => u.nome)).toEqual(['Hidrelétrica', 'Eólica', 'Solar fotovoltaica']);
    expect(usaTurbina('solar')).toBe(false);
    expect(usaTurbina('nuclear')).toBe(true);
  });
});
