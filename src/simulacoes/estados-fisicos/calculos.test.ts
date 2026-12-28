import { describe, expect, it } from 'vitest';
import { energiaEm, estado, marcos, mudanca, nomeDoEstado, porId, SUBSTANCIAS } from './calculos';

describe('estados físicos', () => {
  it('a temperatura fica parada na fusão e na ebulição', () => {
    for (const s of SUBSTANCIAS) {
      const m = marcos(s);
      expect(estado(s, (m.a + m.b) / 2).temperatura).toBe(s.tf);
      expect(estado(s, (m.c + m.d) / 2).temperatura).toBe(s.tv);
    }
  });
  it('as frações das fases somam 1 e a temperatura nunca diminui ao receber calor', () => {
    for (const s of SUBSTANCIAS) {
      const { total } = marcos(s);
      let antes = -Infinity;
      for (let i = 0; i <= 200; i++) {
        const e = estado(s, (total * i) / 200);
        expect(e.solido + e.liquido + e.gas).toBeCloseTo(1);
        expect(e.temperatura).toBeGreaterThanOrEqual(antes - 1e-9);
        antes = e.temperatura;
      }
      expect(estado(s, total).temperatura).toBeCloseTo(s.tMax);
    }
  });
  it('acha a energia de uma temperatura', () => {
    const agua = porId('agua');
    for (const t of [-20, 25, 120]) expect(estado(agua, energiaEm(agua, t)).temperatura).toBeCloseTo(t);
  });
  it('vaporizar a água exige bem mais energia do que fundir', () => {
    const m = marcos(porId('agua'));
    expect((m.d - m.c) / (m.b - m.a)).toBeGreaterThan(6);
  });
  it('dá nome ao estado e à mudança', () => {
    const agua = porId('agua');
    const meio = estado(agua, marcos(agua).a + 100);
    expect(nomeDoEstado(meio)).toBe('Sólido e líquido juntos');
    expect([mudanca(meio, 1), mudanca(meio, -1), mudanca(meio, 0)]).toEqual(['Fusão', 'Solidificação', '']);
    expect(mudanca(estado(agua, marcos(agua).c + 100), -1)).toBe('Condensação');
  });
});
