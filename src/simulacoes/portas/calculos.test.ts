import { describe, expect, it } from 'vitest';
import { calcular, cumpre, LINHAS2, LINHAS3, meioSomador, PORTAS, SITUACOES, tabela, type Porta } from './calculos';

const colunas: Record<Porta, string> = { e: '0001', ou: '0111', nao: '1100', xou: '0110', nae: '1110', nou: '1000' };
describe('portas', () => {
  it.each(Object.keys(PORTAS) as Porta[])('tabela-verdade de %s', (p) => expect(LINHAS2.map(([a, b]) => Number(calcular(p, a, b))).join('')).toBe(colunas[p]));
  it('leis de De Morgan', () => {
    for (const [a, b] of LINHAS2) {
      expect(calcular('nae', a, b)).toBe(calcular('ou', !a, !b));
      expect(calcular('nou', a, b)).toBe(calcular('e', !a, !b));
    }
  });
  it('o meio somador soma dois bits', () => {
    for (const [a, b] of LINHAS2) { const s = meioSomador(a, b); expect(Number(s.vaiUm) * 2 + Number(s.soma)).toBe(Number(a) + Number(b)); }
  });
});
describe('situações', () => {
  it('as linhas estão em ordem binária', () => expect(LINHAS3.map((l) => l.map(Number).join('')).join(' ')).toBe('000 001 010 011 100 101 110 111'));
  it.each(SITUACOES.map((s) => [s.titulo, s] as const))('%s: o exemplo cumpre o pedido', (_, s) => {
    expect(cumpre(s, s.exemplo)).toBe(true);
    expect(new Set(tabela(s.exemplo)).size).toBe(2);
    expect(cumpre(s, { ...s.exemplo, naoC: !s.exemplo.naoC })).toBe(false);
  });
});
