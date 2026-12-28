import { describe, expect, it } from 'vitest';
import { ANOS, BIOMAS, simular, situacao } from './calculos';

const fim = (s: ReturnType<typeof simular>) => s[ANOS];
const minimo = (s: ReturnType<typeof simular>, k: 'plantas' | 'herbivoros' | 'carnivoros') => Math.min(...s.map((x) => x[k]));

describe('ecossistemas', () => {
  it('tem os seis biomas', () => expect(Object.keys(BIOMAS)).toHaveLength(6));
  it('sem impacto, fica em equilíbrio', () => {
    const s = simular('nenhum');
    expect(s).toHaveLength(ANOS + 1);
    for (const k of ['plantas', 'herbivoros', 'carnivoros'] as const) expect(fim(s)[k]).toBeGreaterThan(95);
    for (const k of ['plantas', 'herbivoros', 'carnivoros'] as const) expect(fim(s)[k]).toBeLessThan(105);
  });
  it('o desmatamento reduz toda a cadeia, principalmente o topo', () => {
    const f = fim(simular('desmatamento'));
    expect(f.plantas).toBeLessThan(80);
    expect(f.carnivoros).toBeLessThan(30);
  });
  it('a queimada derruba as plantas e elas se recuperam', () => {
    const s = simular('queimada');
    expect(s[6].plantas).toBeLessThan(60);
    expect(fim(s).plantas).toBeGreaterThan(80);
  });
  it('sem predadores, os herbívoros aumentam e as plantas diminuem', () => {
    const f = fim(simular('caca'));
    expect(f.carnivoros).toBeLessThan(30);
    expect(f.herbivoros).toBeGreaterThan(110);
    expect(f.plantas).toBeLessThan(90);
  });
  it('seca e invasora derrubam os animais', () => {
    expect(minimo(simular('seca'), 'herbivoros')).toBeLessThan(85);
    expect(minimo(simular('invasora'), 'carnivoros')).toBeLessThan(60);
  });
  it('restaurar ajuda a recuperar', () => {
    expect(fim(simular('desmatamento', true)).carnivoros).toBeGreaterThan(fim(simular('desmatamento')).carnivoros);
  });
  it('classifica a situação', () => {
    expect([situacao(10), situacao(50), situacao(100), situacao(180)]).toEqual(['ameaçada', 'em queda', 'estável', 'muito acima']);
  });
});
