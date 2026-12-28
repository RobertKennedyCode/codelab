import { describe, expect, it } from 'vitest';
import { ALTURA, celsius, Gas, GELO, LARGO, QUENTE, T0, type Fonte } from './gas';

const depois = (fonte: Fonte, s: number, n = 50) => { const g = new Gas(n, 'ar'); g.avancar(s, fonte); return g; };
describe('moléculas no recipiente', () => {
  it('começa a 20 °C e, sem fonte, a energia se conserva', () => {
    expect(new Gas(50, 'ar').temperatura).toBeCloseTo(T0);
    expect(depois(0, 10).temperatura).toBeCloseTo(T0);
  });
  it('a chama acelera, o gelo leva a perto de 0 °C, com limites', () => {
    expect(depois(1, 5).temperatura).toBeGreaterThan(T0 + 80);
    expect(depois(1, 40).temperatura).toBeLessThan(QUENTE * 1.05);
    const g = depois(1, 15);
    g.avancar(30, -1);
    expect(Math.abs(g.temperatura - GELO)).toBeLessThan(20);
  });
  it('o frio extremo chega ao zero absoluto: tudo para e a pressão zera', () => {
    for (const antes of [0, 1] as const) {
      const g = depois(antes, 12);
      g.avancar(10, -2);
      expect(g.temperatura).toBe(0);
      expect(g.pressao).toBe(0);
      expect(g.mols.every((m) => m.vx === 0 && m.vy === 0)).toBe(true);
      const onde = g.mols.map((m) => [m.x, m.y]);
      g.avancar(3, 0);
      expect(g.mols.map((m) => [m.x, m.y])).toEqual(onde);
      expect(g.batidasPorSegundo).toBe(0);
    }
    expect(celsius(0)).toBeCloseTo(-273.15);
  });
  it('do zero absoluto dá para voltar: chama e até gelo aquecem', () => {
    for (const f of [1, -1] as const) { const g = depois(-2, 10); g.avancar(20, f); expect(g.temperatura).toBeGreaterThan(200); }
  });
  it('no zero absoluto, trocar ou acrescentar moléculas não as põe em movimento', () => {
    const g = depois(-2, 10);
    g.quantidade(80);
    g.trocar('leve');
    expect(g.temperatura).toBe(0);
  });
  it('mais quente: mais batidas por segundo nas paredes', () => {
    const conta = (f: Fonte) => { const g = depois(f, 12); let s = 0; for (let i = 0; i < 10; i++) { g.avancar(1, 0); s += g.batidasPorSegundo; } return s; };
    expect(conta(1)).toBeGreaterThan(1.3 * conta(0));
  });
  it('a pressão do medidor combina com os empurrões medidos nas paredes', () => {
    const medir = (g: Gas) => { g.avancar(2, 0); g.impulso = 0; g.avancar(30, 0); return g.impulso / 30 / (2 * (g.largura + ALTURA)); };
    const [a, b] = [new Gas(50, 'ar'), depois(1, 12)];
    const razao = medir(b) / medir(a);
    expect(razao / (b.pressao / a.pressao)).toBeGreaterThan(0.85);
    expect(razao / (b.pressao / a.pressao)).toBeLessThan(1.15);
    expect(new Gas(50, 'ar', LARGO / 2).pressao).toBeCloseTo(2);
  });
  it('na mesma temperatura, as leves são mais rápidas', () => {
    const g = new Gas(30, 'pesada');
    const v = g.velocidade(g.mols[0]);
    g.trocar('leve');
    expect(g.temperatura).toBeCloseTo(T0);
    expect(g.velocidade(g.mols[0])).toBeGreaterThan(2 * v);
  });
  it('ninguém escapa', () => { for (const m of depois(1, 30, 100).mols) { expect(m.x).toBeGreaterThan(0); expect(m.x).toBeLessThan(LARGO); expect(m.y).toBeGreaterThan(0); expect(m.y).toBeLessThan(ALTURA); } });
});
