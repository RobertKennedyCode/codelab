import { describe, expect, it } from 'vitest';
import { deposito, global, metal, METAIS, pilha } from './calculos';

describe('eletroquímica', () => {
  it('pilha de Daniell: 1,10 V, com o zinco no ânodo', () => {
    for (const p of [pilha(metal('Zn'), metal('Cu')), pilha(metal('Cu'), metal('Zn'))]) {
      expect(p.ddp).toBeCloseTo(1.1);
      expect([p.anodo.id, p.catodo.id]).toEqual(['Zn', 'Cu']);
    }
    expect(pilha(metal('Mg'), metal('Ag')).ddp).toBeCloseTo(3.17);
    expect(pilha(metal('Cu'), metal('Cu')).ddp).toBe(0);
  });
  it('a lista está em ordem de potencial', () => expect(METAIS.map((m) => m.e0)).toEqual([...METAIS.map((m) => m.e0)].sort((a, b) => a - b)));
  it('equação global balanceada', () => {
    expect(global(pilha(metal('Zn'), metal('Cu')))).toBe('Zn + Cu²⁺ → Zn²⁺ + Cu');
    expect(global(pilha(metal('Cu'), metal('Ag')))).toBe('Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag');
  });
  it('lei de Faraday', () => {
    expect(deposito(metal('Cu'), 2, 30)).toBeCloseTo(1.19, 2);
    expect(deposito(metal('Ag'), 1, 96485 / 60)).toBeCloseTo(107.87);
    expect(deposito(metal('Cu'), 4, 30)).toBeCloseTo(deposito(metal('Cu'), 2, 60));
  });
});
